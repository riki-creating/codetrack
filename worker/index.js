import { accountRoute } from './account.js';
// The edge deployment serves the same assets and JSON contract as Spring Boot.
// This copy of the feed adapters also lets it refresh when a Java snapshot is stale.
const host = {
  Codeforces: 'https://codeforces.com/contest/',
  LeetCode: 'https://leetcode.com/contest/',
  CodeChef: 'https://www.codechef.com/',
  AtCoder: 'https://atcoder.jp/contests/',
};
const feeds = {
  Codeforces: 'https://codeforces.com/api/contest.list?gym=false',
  LeetCode: 'https://leetcode.com/graphql',
  CodeChef: 'https://www.codechef.com/api/list/contests/all',
  AtCoder: 'https://atcoder.jp/contests/?lang=en',
};
function contest(platform, slug, title, start, end) {
  if (
    !slug ||
    !/^[a-zA-Z0-9_-]{1,120}$/.test(slug) ||
    !title?.trim() ||
    !(start > 0 && end > start && Number.isSafeInteger(end))
  )
    return null;
  return {
    id: platform + ':' + slug,
    platform,
    title: title.trim(),
    start,
    end,
    url: host[platform] + slug,
  };
}
function atCoder(html) {
  const tables = html.split(/<div\s+id=["']contest-table-(?:active|upcoming)["']/i).slice(1);
  if (!tables.length) throw Error('No table');
  return tables
    .flatMap((table) =>
      table
        .split('</table>')[0]
        .split('<tr>')
        .slice(1)
        .map((row) => {
          const time = row.match(/<time[^>]*>([^<]+)/i)?.[1];
          const link = row.match(/href=["']\/contests\/([\w-]+)["'][^>]*>([^<]+)/);
          const length = row.match(/<td[^>]*>\s*(\d+):(\d\d)\s*<\/td>/);
          if (!time || !link || !length) return null;
          const start = Date.parse(time.replace(' ', 'T').replace(/(\+\d\d)(\d\d)$/, '$1:$2'));
          const title = link[2]
            .replaceAll('&amp;', '&')
            .replaceAll('&#39;', "'")
            .replaceAll('&quot;', '"');
          return contest(
            'AtCoder',
            link[1],
            title,
            start,
            start + (+length[1] * 60 + +length[2]) * 60000,
          );
        }),
    )
    .filter(Boolean);
}
export function parse(platform, body) {
  if (platform === 'AtCoder') {
    const rows = atCoder(body);
    if (!rows.length) throw Error('No valid contest rows');
    return rows;
  }
  const json = JSON.parse(body);
  let rows;
  if (platform === 'LeetCode') {
    rows = json.data.upcomingContests.map((c) =>
      contest(platform, c.titleSlug, c.title, +c.startTime * 1000, (+c.startTime + +c.duration) * 1000),
    );
  } else if (platform === 'Codeforces') {
    rows = json.result
      .filter((c) => c.phase !== 'FINISHED')
      .map((c) =>
        contest(
          platform,
          c.id,
          c.name,
          +c.startTimeSeconds * 1000,
          (+c.startTimeSeconds + +c.durationSeconds) * 1000,
        ),
      );
  } else {
    rows = json.future_contests
      .concat(json.present_contests || [])
      .map((c) =>
        contest(
          platform,
          c.contest_code,
          c.contest_name,
          Date.parse(c.contest_start_date_iso),
          Date.parse(c.contest_end_date_iso),
        ),
      );
  }
  if (rows.length && !rows.some(Boolean)) throw Error('Unrecognized contest data');
  return rows.filter(Boolean);
}
const bytes = (asset) => Uint8Array.from(atob(asset.base64), (c) => c.charCodeAt(0));
let memo,
  pending,
  expires = 0;
async function load(platform) {
  const options = {
    signal: AbortSignal.timeout(7500),
    headers: { 'User-Agent': 'CodeTrack/1.0 (+https://github.com/riki-creating/codetrack)' },
  };
  if (platform === 'LeetCode') {
    options.method = 'POST';
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify({
      query: 'query { upcomingContests { title titleSlug startTime duration } }',
    });
  }
  const response = await fetch(feeds[platform], options);
  if (!response.ok) throw Error('HTTP ' + response.status);
  return parse(platform, await response.text());
}
// A scheduled Java job maintains a provider-by-provider recovery point.
async function javaFeed() {
  const url = 'https://raw.githubusercontent.com/riki-creating/codetrack/contest-feed/schedule.json';
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(3200) });
    if (!response.ok) return null;
    const snapshot = await response.json();
    if (!snapshot.sources || !Array.isArray(snapshot.contests)) return null;
    // Rebuild links from known platform paths. Ignore links in the downloaded JSON.
    snapshot.contests = snapshot.contests
      .map((c) => {
        const [p, slug] = c.id.split(':');
        return Object.hasOwn(host, p) ? contest(p, slug, c.title, c.start, c.end) : null;
      })
      .filter(Boolean);
    return snapshot;
  } catch {
    return null;
  }
}
async function refresh() {
  const old = memo || JSON.parse(new TextDecoder().decode(bytes(bundle['/schedule.json'])));
  const snapshot = await javaFeed();
  const result = { sources: {}, contests: [] };
  await Promise.all(
    Object.keys(feeds).map(async (p) => {
      const latest =
        Number(snapshot?.sources[p]?.updated) > (old.sources[p]?.updated || 0) ? snapshot : old;
      const previous = latest.contests.filter((c) => c.platform === p && c.end > Date.now());
      if (
        latest === snapshot &&
        !latest.sources[p].stale &&
        Date.now() - latest.sources[p].updated < 900000
      ) {
        result.sources[p] = latest.sources[p];
        result.contests.push(...previous);
        return;
      }
      try {
        const rows = await load(p);
        const unique = new Map(
          previous
            .filter((c) => c.start <= Date.now())
            .concat(rows)
            .map((c) => [c.id, c]),
        );
        result.contests.push(...unique.values());
        result.sources[p] = { updated: Date.now(), stale: false };
      } catch {
        result.sources[p] = { updated: latest.sources[p]?.updated || 0, stale: true };
        result.contests.push(...previous);
      }
    }),
  );
  result.contests.sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
  expires = Date.now() + (Object.values(result.sources).some((s) => s.stale) ? 180000 : 900000);
  return (memo = result);
}
export default {
  async fetch(request, env = {}) {
    const { pathname, searchParams } = new URL(request.url);
    if (pathname === '/api/account' || pathname.startsWith('/api/account/')) {
      return accountRoute(request, env, async () => {
        if (!memo || expires <= Date.now())
          await (pending ||= refresh().finally(() => {
            pending = null;
          }));
        return memo.contests;
      });
    }
    if (!['GET', 'HEAD'].includes(request.method))
      return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
    if (pathname === '/api/health') return Response.json({ status: 'ok' });
    if (pathname === '/api/contests') {
      if (!memo || expires <= Date.now())
        await (pending ||= refresh().finally(() => {
          pending = null;
        }));
      const platform = (searchParams.get('platform') || '').toLowerCase();
      const q = (searchParams.get('q') || '').trim().toLowerCase();
      const contests = memo.contests.filter(
        (c) =>
          c.end > Date.now() &&
          (!platform || c.platform.toLowerCase() === platform) &&
          c.title.toLowerCase().includes(q),
      );
      return Response.json(
        { contests, sources: memo.sources },
        { headers: { 'Cache-Control': 'public, max-age=60' } },
      );
    }
    const asset = bundle[pathname === '/' ? '/index.html' : pathname];
    if (!asset?.base64) return new Response('Not found', { status: 404 });
    return new Response(request.method === 'HEAD' ? null : bytes(asset), {
      headers: {
        'Content-Type': asset.type,
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Cache-Control':
          asset.type.startsWith('text/') || asset.type.startsWith('application/json')
            ? 'no-cache'
            : 'public, max-age=3600',
      },
    });
  },
};

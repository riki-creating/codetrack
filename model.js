export const revisionTopics = [
  'C++ STL',
  'Searching & Sorting',
  'Prefix Sums & Difference Arrays',
  'Stacks, Queues & Deques',
  'Bit Manipulation',
  'Two Pointers',
  'Sliding Window',
  'Adv. Binary Search',
  'Greedy',
  'Ad-Hoc & Patterns',
  'Number Theory',
  'Combinatorics',
  'Probability & Expectation',
  'Recursion & Backtracking',
  'Trees',
  'Graphs',
  'Dynamic Programming',
  'Tries',
  'Segment Trees',
  'String Hashing',
];

// Match by name so changing the display order never reassigns a user's notes.
export function progressSummary(entries) {
  const byTopic = new Map(entries.map((item) => [item.id, item]));
  const total = revisionTopics.length;
  const done = revisionTopics.filter((topic) => byTopic.get(topic)?.done === true).length;
  const noted = revisionTopics.filter((topic) => byTopic.get(topic)?.weakness?.trim()).length;
  return { total, done, noted, remaining: total - done, percent: Math.round((done * 100) / total) };
}

export function mergeProgress(cloud, guest) {
  if (!cloud) return guest;
  const notes = [cloud.weakness, guest.weakness].filter(Boolean);
  const alreadyMerged =
    cloud.weakness === guest.weakness || cloud.weakness.endsWith('\n\n' + guest.weakness);
  const weakness = alreadyMerged ? cloud.weakness : notes.join('\n\n');
  return { ...cloud, done: cloud.done || guest.done, weakness };
}

const platformHosts = {
  'leetcode.com': 'LeetCode',
  'codechef.com': 'CodeChef',
  'codeforces.com': 'Codeforces',
  'atcoder.jp': 'AtCoder',
  'cses.fi': 'CSES',
  'geeksforgeeks.org': 'GeeksforGeeks',
  'hackerrank.com': 'HackerRank',
  'hackerearth.com': 'HackerEarth',
  'spoj.com': 'SPOJ',
  'naukri.com': 'Code360',
  'codingninjas.com': 'Code360',
  'kattis.com': 'Kattis',
  'takeuforward.org': 'takeUforward',
  'interviewbit.com': 'InterviewBit',
  'acmp.ru': 'ACMP',
};

// Never interpolate a pasted address as a link before checking its protocol.
export function problemLink(input) {
  if (typeof input !== 'string' || !input.trim() || input.length > 2048) return null;
  const raw = input.trim();
  if (/\s/.test(raw) || raw.includes('\\')) return null;
  try {
    const url = new URL(/^[a-z][\w+.-]*:/i.test(raw) ? raw : 'https://' + raw);
    if (
      !['https:', 'http:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      !url.hostname.includes('.') ||
      url.href.length > 2048
    )
      return null;
    const domain = url.hostname.replace(/^www\./, '');
    const host = Object.keys(platformHosts).find((key) => domain === key || domain.endsWith('.' + key));
    return { url: url.href, platform: platformHosts[host] || domain };
  } catch {
    return null;
  }
}

export const javaFeedUrl =
  'https://raw.githubusercontent.com/riki-creating/codetrack/contest-feed/schedule.json';
const host = {
  Codeforces: 'https://codeforces.com/contest/',
  LeetCode: 'https://leetcode.com/contest/',
  CodeChef: 'https://www.codechef.com/',
  AtCoder: 'https://atcoder.jp/contests/',
};
export function contest(platform, slug, title, start, end) {
  if (
    !Object.hasOwn(host, platform) ||
    !slug ||
    !/^[a-zA-Z0-9_-]{1,120}$/.test(slug) ||
    typeof title !== 'string' ||
    !title.trim() ||
    !Number.isSafeInteger(start) ||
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

// Both the static demo and the server rebuild links from the contest ID.
export function parseSchedule(snapshot) {
  if (!snapshot?.sources || !Array.isArray(snapshot.contests)) throw Error('Invalid schedule');
  const contests = [];
  for (const row of snapshot.contests) {
    if (typeof row?.id !== 'string') continue;
    const [platform, slug, extra] = row.id.split(':');
    if (extra !== undefined) continue;
    const entry = contest(platform, slug, row.title, row.start, row.end);
    if (entry) contests.push(entry);
  }
  if (snapshot.contests.length && !contests.length) throw Error('Invalid contest list');
  const sources = {};
  for (const platform of Object.keys(host)) {
    const source = snapshot.sources[platform];
    if (Number.isSafeInteger(source?.updated)) {
      sources[platform] = { updated: source.updated, stale: !!source.stale };
    }
  }
  if (!Object.keys(sources).length) throw Error('Missing schedule timestamps');
  return { contests, sources };
}

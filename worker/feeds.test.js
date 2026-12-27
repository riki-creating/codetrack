import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from './index.js';
import { readFileSync, existsSync } from 'node:fs';
import { parseSchedule } from '../src/main/resources/static/model.js';

test('Codeforces retains future rounds and drops finished rounds', () => {
  const rows = parse(
    'Codeforces',
    JSON.stringify({
      result: [
        { phase: 'FINISHED', id: 1, name: 'Ended', startTimeSeconds: 100, durationSeconds: 600 },
        { phase: 'BEFORE', id: 2, name: 'New', startTimeSeconds: 200, durationSeconds: 600 },
      ],
    }),
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].end, 800000);
});
test('CodeChef ISO offset equals AtCoder local time', () => {
  const at = parse(
    'AtCoder',
    '<div id="contest-table-upcoming"><table><tr><td><time>2026-12-27 21:00:00+0900</time></td><td><a href="/contests/abc">ABC</a></td><td>01:30</td></tr></table></div>',
  );
  const cc = parse(
    'CodeChef',
    JSON.stringify({
      future_contests: [
        {
          contest_code: 'A',
          contest_name: 'A',
          contest_start_date_iso: '2026-12-27T17:30:00+05:30',
          contest_end_date_iso: '2026-12-27T19:00:00+05:30',
        },
      ],
    }),
  );
  assert.equal(at[0].start, cc[0].start);
  assert.equal(at[0].end, cc[0].end);
});
test('LeetCode handles seconds and rejects unsafe slugs', () => {
  const row = { titleSlug: 'weekly-100', title: 'Weekly', startTime: 2000000000, duration: 5400 };
  const feed = JSON.stringify({ data: { upcomingContests: [row, { ...row, titleSlug: '../x' }] } });
  const result = parse('LeetCode', feed);
  assert.equal(result.length, 1);
  assert.equal(result[0].end - result[0].start, 5400000);
});
test('bad payloads signal an outage', () => {
  assert.throws(() => parse('AtCoder', '<html>unavailable</html>'));
  assert.throws(() => parse('Codeforces', '{"status":"FAILED"}'));
  assert.throws(() => parse('LeetCode', '{"errors":[]}'));
});

test('the demo reads the Java schedule and restores official contest links', () => {
  const schedule = JSON.parse(readFileSync('src/main/resources/static/schedule.json', 'utf8'));
  const entry = schedule.contests[0];
  const expected = entry.url;
  entry.url = 'https://invalid.example';
  schedule.contests.push({ ...entry, id: 'unknown:104' });
  const result = parseSchedule(schedule);
  assert.equal(result.contests.length, schedule.contests.length - 1);
  assert.equal(result.contests[0].url, expected);
  assert.throws(() => parseSchedule({ contests: [entry], sources: {} }));
});
test('dashboard assets resolve below the project URL', () => {
  const base = 'src/main/resources/static/';
  const page = new URL('https://example.org/codetrack/');
  for (const file of [
    'index.html',
    'style.css',
    'progress.css',
    'revision.css',
    'app.js',
    'progress.js',
  ]) {
    const source = readFileSync(base + file, 'utf8');
    for (const [, ref] of source.matchAll(
      /(?:href=|src=|url\(|from )["']([^"']+\.(?:svg|js|css|woff2|webp))["']/g,
    )) {
      const url = new URL(ref, page);
      assert.ok(url.href.startsWith(page.href), ref);
      assert.ok(existsSync(base + url.href.slice(page.href.length)), ref);
    }
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from './index.js';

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

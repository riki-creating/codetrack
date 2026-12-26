export const revisionTopics = [
  'C++ STL',
  'Searching & Sorting',
  'Stacks, Queues & Deques',
  'Prefix Sums & Difference Arrays',
  'Bit Manipulation',
  'Recursion & Backtracking',
  'Ad-Hoc & Patterns',
  'Number Theory',
  'Adv. Binary Search',
  'Sliding Window',
  'Two Pointers',
  'Greedy',
  'Combinatorics',
  'Probability & Expectation',
  'Dynamic Programming',
  'Trees',
  'Graphs',
  'Segment Trees',
  'String Hashing',
  'Tries',
];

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

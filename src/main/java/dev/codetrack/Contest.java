package dev.codetrack;

import java.util.List;
import java.util.Map;

/** Both timestamps use epoch milliseconds. URLs are built only from known hosts. */
public record Contest(String id, String platform, String title, long start, long end, String url) {
    static final Map<String, String> ROOTS = Map.of(
        "Codeforces", "https://codeforces.com/contest/",
        "LeetCode", "https://leetcode.com/contest/",
        "CodeChef", "https://www.codechef.com/",
        "AtCoder", "https://atcoder.jp/contests/"
    );

    static Contest of(String platform, String slug, String title, long start, long end) {
        if (!ROOTS.containsKey(platform) || !slug.matches("[a-zA-Z0-9_-]{1,120}") ||
            title == null || title.isBlank() || start <= 0 || end <= start)
            throw new IllegalArgumentException("Invalid contest data");
        return new Contest(platform + ":" + slug, platform, title.strip(), start, end,
                           ROOTS.get(platform) + slug);
    }

    public record Source(long updated, boolean stale) {}
    public record Schedule(List<Contest> contests, Map<String, Source> sources) {}
}

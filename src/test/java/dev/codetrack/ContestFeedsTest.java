package dev.codetrack;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.time.*;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.concurrent.atomic.AtomicBoolean;

class ContestFeedsTest {
    private final ObjectMapper mapper = new ObjectMapper();
    private final ContestFeeds feeds = new ContestFeeds(null, mapper);

    @Test void skipsFinishedOrInvalidRounds() throws Exception {
        var result = feeds.parse("Codeforces", """
          {"result":[{"id":1,"phase":"FINISHED"},{"id":2,"name":"invalid"},
            {"id":3,"name":"Round 3","startTimeSeconds":10,"durationSeconds":7200}]}
          """);
        assertEquals(1, result.size());
        assertEquals("Codeforces:3", result.getFirst().id());
        assertEquals(7210000, result.getFirst().end());
    }

    @Test void rejectsMalformedResponse() {
        assertThrows(IOException.class, () -> feeds.parse("LeetCode", "{\"errors\":[]}"));
        assertThrows(IOException.class, () -> feeds.parse("AtCoder", "<html>unavailable</html>"));
    }

    @Test void rejectsUntrustedPathSegments() {
        assertThrows(IllegalArgumentException.class,
            () -> Contest.of("AtCoder", "../bad", "Bad path", 1, 100));
    }

    @Test void normalizesOffsetsAndLongDurations() throws Exception {
        var chef = feeds.parse("CodeChef", """
          {"future_contests":[{"contest_code":"ABC","contest_name":"Test",
            "contest_start_date_iso":"2026-12-27T17:30:00+05:30",
            "contest_end_date_iso":"2026-12-27T19:00:00+05:30"}]}
          """).getFirst();
        var at = feeds.parse("AtCoder", """
          <div id="contest-table-upcoming"><table><tbody><tr>
          <td><time>2026-12-27 21:00:00+0900</time></td>
          <td><a href="/contests/at123">Test</a></td><td>27:15</td>
          </tr></tbody></table></div>
          """).getFirst();
        assertEquals(chef.start(), at.start());
        assertEquals(5400000, chef.end() - chef.start());
        assertEquals(98100000, at.end() - at.start());
    }

    @Test void convertsSecondsToMilliseconds() throws Exception {
        var lc = feeds.parse("LeetCode", """
          {"data":{"upcomingContests":[{"title":"Weekly","titleSlug":"weekly",
          "startTime":2000000000,"duration":5400}]}}
          """).getFirst();
        assertEquals(2_000_000_000_000L, lc.start());
        assertEquals(5_400_000L, lc.end() - lc.start());
    }

    @Test void mergesWithoutDuplicatesAndKeepsLastGoodSnapshot() throws Exception {
        var fails = new AtomicBoolean();
        var clock = Clock.fixed(Instant.ofEpochMilli(10000), ZoneOffset.UTC);
        var one = Contest.of("LeetCode", "weekly", "Weekly", 20000, 30000);
        var two = Contest.of("Codeforces", "123", "Round", 12000, 16000);
        var expired = Contest.of("Codeforces", "124", "Old", 100, 500);
        FeedLoader upstream = platform -> switch (platform) {
            case "LeetCode" -> {
                if (fails.get()) throw new IOException();
                yield List.of(one, one);
            }
            case "Codeforces" -> List.of(two, expired);
            default -> List.of();
        };
        var service = new ScheduleService(upstream, clock, mapper);
        service.refresh();
        assertEquals(List.of(two, one), service.query("", "").contests());
        fails.set(true);
        service.refresh();
        var result = service.query("leetcode", "week");
        assertEquals(List.of(one), result.contests());
        assertTrue(result.sources().get("LeetCode").stale());
        assertFalse(result.sources().get("Codeforces").stale());
        assertTrue(service.query("Codeforces", "week").contests().isEmpty());
    }
}

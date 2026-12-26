package dev.codetrack;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Element;
import org.springframework.stereotype.Component;

@Component
final class ContestFeeds implements FeedLoader {
    private static final Map<String, String> ENDPOINTS = Map.of(
        "Codeforces", "https://codeforces.com/api/contest.list?gym=false",
        "LeetCode", "https://leetcode.com/graphql",
        "CodeChef", "https://www.codechef.com/api/list/contests/all",
        "AtCoder", "https://atcoder.jp/contests/?lang=en");
    private static final DateTimeFormatter AT_TIME = DateTimeFormatter.ofPattern("uuuu-MM-dd HH:mm:ssxx");
    private final HttpClient client;
    private final ObjectMapper mapper;

    ContestFeeds(HttpClient client, ObjectMapper mapper) {
        this.client = client;
        this.mapper = mapper;
    }

    @Override public List<Contest> load(String platform) throws IOException, InterruptedException {
        var request = HttpRequest.newBuilder(URI.create(ENDPOINTS.get(platform)))
            .header("User-Agent", "CodeTrack/1.0 (+https://github.com/riki-creating/codetrack)")
            .timeout(Duration.ofSeconds(9));
        if (platform.equals("LeetCode")) {
            request.header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("""
                    {"query":"query { upcomingContests { title titleSlug startTime duration } }"}
                    """));
        }
        var response = client.send(request.build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        if (response.statusCode() != 200) throw new IOException("HTTP " + response.statusCode());
        return parse(platform, response.body());
    }

    List<Contest> parse(String platform, String body) throws IOException {
        if (platform.equals("AtCoder")) return parseAtCoder(body);
        var root = mapper.readTree(body);
        List<JsonNode> rows = new ArrayList<>();
        switch (platform) {
            case "Codeforces" -> addRows(rows, root.path("result"));
            case "LeetCode" -> addRows(rows, root.path("data").path("upcomingContests"));
            case "CodeChef" -> {
                addRows(rows, root.path("future_contests"));
                if (root.has("present_contests")) addRows(rows, root.path("present_contests"));
            }
            default -> throw new IOException("Unknown feed");
        }
        List<Contest> contests = new ArrayList<>();
        for (var node : rows) {
            try {
                if (platform.equals("Codeforces") && node.path("phase").asText().equals("FINISHED")) continue;
                if (platform.equals("CodeChef")) {
                    contests.add(Contest.of(platform, node.path("contest_code").asText(),
                        node.path("contest_name").asText(),
                        Instant.parse(node.path("contest_start_date_iso").asText()).toEpochMilli(),
                        Instant.parse(node.path("contest_end_date_iso").asText()).toEpochMilli()));
                } else {
                    boolean cf = platform.equals("Codeforces");
                    long start = node.path(cf ? "startTimeSeconds" : "startTime").asLong() * 1000;
                    long duration = node.path(cf ? "durationSeconds" : "duration").asLong() * 1000;
                    contests.add(Contest.of(platform, node.path(cf ? "id" : "titleSlug").asText(),
                        node.path(cf ? "name" : "title").asText(), start, start + duration));
                }
            } catch (IllegalArgumentException | DateTimeException badRow) {
                // Ignore one malformed item without losing the other contests.
            }
        }
        if (contests.isEmpty() && rows.stream().anyMatch(n -> !n.path("phase").asText().equals("FINISHED")))
            throw new IOException("Unreadable contest data");
        return contests;
    }

    private static void addRows(List<JsonNode> rows, JsonNode data) throws IOException {
        if (!data.isArray()) throw new IOException("Missing contest list");
        data.forEach(rows::add);
    }

    private static List<Contest> parseAtCoder(String html) throws IOException {
        var page = Jsoup.parse(html);
        var tables = page.select("#contest-table-upcoming, #contest-table-active");
        if (tables.isEmpty()) throw new IOException("Missing contest table");
        var rows = tables.select("tbody tr");
        var result = new ArrayList<Contest>();
        for (Element row : rows) {
            var link = row.selectFirst("a[href^=/contests/]");
            var time = row.selectFirst("time");
            if (time == null || link == null || row.childrenSize() < 3) continue;
            try {
                long start = OffsetDateTime.parse(time.text(), AT_TIME).toInstant().toEpochMilli();
                String[] parts = row.child(2).text().split(":");
                if (parts.length != 2) continue;
                long minutes = 60 * Long.parseLong(parts[0]) + Long.parseLong(parts[1]);
                result.add(Contest.of("AtCoder", link.attr("href").substring("/contests/".length()),
                    link.text(), start, start + minutes * 60000));
            } catch (IllegalArgumentException | DateTimeException badRow) {
                // Rows without a standard duration or timestamp are not actionable.
            }
        }
        if (!rows.isEmpty() && result.isEmpty()) throw new IOException("Unreadable contest table");
        return result;
    }
}

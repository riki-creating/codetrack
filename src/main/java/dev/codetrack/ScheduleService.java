package dev.codetrack;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.time.Clock;
import java.util.*;
import java.util.concurrent.*;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import static dev.codetrack.Contest.*;

@Service
final class ScheduleService {
    private final FeedLoader feeds;
    private final Clock clock;
    private volatile Schedule current;

    ScheduleService(FeedLoader feeds, Clock clock, ObjectMapper mapper) throws IOException {
        this.feeds = feeds;
        this.clock = clock;
        var seed = new ClassPathResource("static/schedule.json");
        try (var input = seed.getInputStream()) {
            var fallback = mapper.readValue(input, Schedule.class);
            Map<String, Source> status = new TreeMap<>();
            ROOTS.keySet().forEach(p -> status.put(p, new Source(
                fallback.sources().getOrDefault(p, new Source(0, true)).updated(), true)));
            current = new Schedule(fallback.contests(), status);
        }
    }

    // Publish a single immutable snapshot so concurrent readers never see a partial refresh.
    @Scheduled(fixedDelayString = "${codetrack.refresh-ms:900000}")
    void refresh() throws InterruptedException {
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            Map<String, Future<List<Contest>>> pending = new TreeMap<>();
            ROOTS.keySet().forEach(p -> pending.put(p, executor.submit(() -> feeds.load(p))));
            var sources = new TreeMap<String, Source>();
            Map<String, Contest> contests = new HashMap<>();
            for (var entry : pending.entrySet()) {
                String platform = entry.getKey();
                List<Contest> rows;
                try {
                    rows = new ArrayList<>(entry.getValue().get());
                    // Some hosts drop rounds from their upcoming feed as soon as they start.
                    long now = clock.millis();
                    current.contests().stream().filter(c -> c.platform().equals(platform)
                        && c.start() <= now && c.end() > now).forEach(rows::add);
                    sources.put(platform, new Source(now, false));
                } catch (ExecutionException ex) {
                    LoggerFactory.getLogger(ScheduleService.class).warn("{} unavailable: {}", platform,
                        ex.getCause().getClass().getSimpleName());
                    rows = current.contests().stream().filter(c -> c.platform().equals(platform)).toList();
                    sources.put(platform, new Source(current.sources().get(platform).updated(), true));
                }
                for (var row : rows) if (row.end() > clock.millis()) contests.putIfAbsent(row.id(), row);
            }
            current = new Schedule(contests.values().stream()
                .sorted(Comparator.comparingLong(Contest::start).thenComparing(Contest::id)).toList(),
                Map.copyOf(sources));
        }
    }

    Schedule query(String platform, String search) {
        var snapshot = current;
        long now = clock.millis();
        String term = search.strip().toLowerCase(Locale.ROOT);
        return new Schedule(snapshot.contests().stream()
            .filter(c -> c.end() > now)
            .filter(c -> platform.isBlank() || c.platform().equalsIgnoreCase(platform))
            .filter(c -> c.title().toLowerCase(Locale.ROOT).contains(term))
            .toList(), snapshot.sources());
    }
}

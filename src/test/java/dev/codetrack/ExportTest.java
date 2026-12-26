package dev.codetrack;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.http.HttpClient;
import java.nio.file.Path;
import java.time.Clock;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import static org.junit.jupiter.api.Assertions.*;

@EnabledIfEnvironmentVariable(named = "EXPORT_FEEDS", matches = "true")
class ExportTest {
    @Test void exportScheduleWhenAllProvidersRespond() throws Exception {
        var mapper = new ObjectMapper();
        var service = new ScheduleService(new ContestFeeds(HttpClient.newHttpClient(), mapper),
                                          Clock.systemUTC(), mapper);
        service.refresh();
        var result = service.query("", "");
        System.out.println(result.sources());
        assertTrue(result.sources().values().stream().noneMatch(Contest.Source::stale));
        assertFalse(result.contests().isEmpty());
        mapper.writerWithDefaultPrettyPrinter().writeValue(
            Path.of("src/main/resources/static/schedule.json").toFile(), result);
    }
}

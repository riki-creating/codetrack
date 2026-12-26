package dev.codetrack;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Path;
import java.time.Clock;
import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CodeTrack {
    public static void main(String[] args) throws Exception {
        if (args.length == 2 && args[0].equals("--export")) {
            var mapper = new ObjectMapper();
            var service = new ScheduleService(new ContestFeeds(HttpClient.newHttpClient(), mapper),
                                              Clock.systemUTC(), mapper);
            service.refresh();
            var result = service.query("", "");
            if (result.sources().values().stream().allMatch(Contest.Source::stale))
                throw new IllegalStateException("No providers responded, keeping the existing snapshot");
            mapper.writerWithDefaultPrettyPrinter().writeValue(Path.of(args[1]).toFile(), result);
            System.out.println("Collected " + result.contests().size() + " contests");
            return;
        }
        SpringApplication.run(CodeTrack.class, args);
    }

    @Bean Clock clock() { return Clock.systemUTC(); }

    @Bean HttpClient httpClient() {
        return HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4))
            .followRedirects(HttpClient.Redirect.NORMAL).build();
    }
}

package dev.codetrack;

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
    public static void main(String[] args) {
        SpringApplication.run(CodeTrack.class, args);
    }

    @Bean Clock clock() { return Clock.systemUTC(); }

    @Bean HttpClient httpClient() {
        return HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4))
            .followRedirects(HttpClient.Redirect.NORMAL).build();
    }
}

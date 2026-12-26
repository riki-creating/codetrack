package dev.codetrack;

import java.util.Map;
import java.util.concurrent.TimeUnit;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
class ContestController {
    private final ScheduleService service;
    ContestController(ScheduleService service) { this.service = service; }

    @GetMapping("/contests")
    ResponseEntity<Contest.Schedule> list(@RequestParam(defaultValue = "") String platform,
                                         @RequestParam(defaultValue = "") String q) {
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(60, TimeUnit.SECONDS).cachePublic())
            .body(service.query(platform, q));
    }

    @GetMapping("/health")
    Map<String,String> health() { return Map.of("status", "ok"); }
}

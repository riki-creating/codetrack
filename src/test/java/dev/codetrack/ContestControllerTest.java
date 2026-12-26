package dev.codetrack;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ContestControllerTest {
    @Test void exposesFilteredScheduleAndHealth() throws Exception {
        var clock = Clock.fixed(Instant.EPOCH, ZoneOffset.UTC);
        var service = new ScheduleService(
            platform -> List.of(Contest.of(platform, "1234", "Winter contest", 5000, 9000)),
            clock, new ObjectMapper());
        service.refresh();
        var mvc = MockMvcBuilders.standaloneSetup(new ContestController(service)).build();
        mvc.perform(get("/api/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ok"));
        mvc.perform(get("/api/contests").param("platform", "leetcode").param("q", "winter"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.contests.length()").value(1))
            .andExpect(jsonPath("$.contests[0].id").value("LeetCode:1234"))
            .andExpect(jsonPath("$.sources.LeetCode.stale").value(false));
    }
}

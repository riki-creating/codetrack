# CodeTrack

A competitive programming calendar for Codeforces, LeetCode, CodeChef and AtCoder.

The Java 21 service collects schedules concurrently, converts timestamps to UTC and caches each provider independently. Start with `mvn spring-boot:run` and query `GET /api/contests` on port 8080. Run `mvn clean verify` for the offline tests.

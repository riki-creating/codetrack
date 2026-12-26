# CodeTrack

Find the next competitive programming contest, plan your week and keep track of problems to revisit.

[Open the live dashboard](https://codetrack-riki.growninlet2048.chatgpt.site) · [Java schedule feed](https://github.com/riki-creating/codetrack/blob/contest-feed/schedule.json) · [Builds and tests](https://github.com/riki-creating/codetrack/actions)

## What you can do

- Browse live and upcoming rounds from Codeforces, LeetCode, CodeChef and AtCoder.
- Search by title, filter by platform or switch from list to monthly calendar.
- See the next round count down in your time zone. The initial setting is India Standard Time.
- Bookmark contests and open their official registration pages.
- Download one event or a filtered calendar as an iCalendar file with an optional alert.
- Log solved and unsolved problems. The practice tab suggests a topic based on the largest number of problems marked for review.

Bookmarks, practice entries, theme and time zone stay in the current browser. Import the downloaded `.ics` file into your calendar and enable notifications there. Imported events are snapshots. They do not receive later schedule changes.

## Run with Java 21

Install JDK 21 and Maven 3.9 or newer. No API keys, database or frontend build step are required.

```sh
git clone https://github.com/riki-creating/codetrack.git
cd codetrack
mvn clean verify
java -jar target/codetrack.jar
```

Open [localhost:8080](http://localhost:8080). Set `PORT` to change the HTTP port. To collect a snapshot without running the web server, use `java -jar target/codetrack.jar --export schedule.json`.

### Run with Docker

```sh
docker build -t codetrack .
docker run --rm -p 8080:8080 codetrack
```

## API

| Request | Result |
| --- | --- |
| `GET /api/contests` | Live and upcoming contests sorted by start time |
| `GET /api/contests?platform=Codeforces` | Filter by platform, ignoring case |
| `GET /api/contests?q=weekly` | Match text in the contest title |
| `GET /api/health` | Process health |

Both filters work together. The response has a `contests` array and a `sources` map. Each event has a stable `id`, `platform`, `title`, UTC epoch timestamps `start` and `end` in milliseconds, and a link to the official platform. Each source reports a last successful update timestamp and a `stale` flag.

## Architecture

**Spring Boot service.** The web server serves the dashboard and REST endpoints together. A scheduled job refreshes every 15 minutes using one Java virtual thread per platform. Jackson parses JSON, jsoup reads AtCoder's contest table, and each adapter normalizes start times and durations. The service merges rounds by platform and ID, drops expired events, and publishes one immutable snapshot for readers. A failed provider keeps its previous data and reports it as stale.

**Public deployment.** A GitHub Actions job runs the Java exporter every six hours and writes only public schedule data to the `contest-feed` branch. The live site runs a JavaScript Worker that serves the same UI and API contract. It uses the Java feed, refreshes older records directly from providers on demand, and falls back to the last available snapshot on failure. The Spring Boot server runs separately when you launch the JAR or Docker image.

**Limits.** Availability depends on each provider's public endpoints. Check the official contest page before participating. Practice history is entered manually, and clearing site data erases saved entries. No account credentials or problem submissions are collected.

## Testing

`mvn clean verify` exercises date normalization, malformed input, filtering, deduplication, outage recovery and Spring MVC endpoints using local fixtures. The optional network test `EXPORT_FEEDS=true mvn -Dtest=ExportTest test` refreshes the bundled schedule only when all four sources respond.

For the edge deployment, use Node.js 22 or newer and Bash. No npm dependencies are required.

```sh
npm test
npm run build
npm run validate
npm run dev
```

## Sources and credits

Schedules come from [Codeforces](https://codeforces.com/contests), [LeetCode](https://leetcode.com/contest/), [CodeChef](https://www.codechef.com/contests) and [AtCoder](https://atcoder.jp/contests/). CodeTrack is an independent project. Inter is bundled under the [SIL Open Font License](src/main/resources/static/inter-license.txt).

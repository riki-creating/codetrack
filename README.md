# CodeTrack

CodeTrack is a Java 21 and Spring Boot project that brings four coding contest calendars together. Bookmark rounds, track 20 topics and keep a revision notebook.

[Live demo](https://riki-creating.github.io/codetrack/) · [Java schedule feed](https://github.com/riki-creating/codetrack/blob/contest-feed/schedule.json) · [Builds and tests](https://github.com/riki-creating/codetrack/actions)

## What you can do

- Browse live and upcoming rounds from Codeforces, LeetCode, CodeChef and AtCoder.
- Search by title, filter by platform or switch from list to monthly calendar.
- See the next round count down in your time zone. The initial setting is India Standard Time.
- Bookmark contests and open their official registration pages.
- Download one event or a filtered calendar as an iCalendar file with an optional alert.
- Track [topic progress](https://riki-creating.github.io/codetrack/#progress) with a 20-topic checklist. Each tick adds five percentage points. Record a weakness for each topic and filter by completion or notes. Use the notebook icon to open that topic in Revision.
- Build a [revision notebook](https://riki-creating.github.io/codetrack/#revision) with 20 competitive programming topics, direct problem links, searchable notes, platform filters and review status.

## Where your data lives

Guest mode stores bookmarks, topic progress, weakness notes and revision questions in the current browser. Clearing site data removes guest entries.

On GitHub Pages, Google sign-in is available when the deployment has a Firebase web app configured. Choose **Sign in → Continue with Google** and use the same Google account on another device. Firestore sends changes as you make them. Use **Move to account** to import this browser’s guest entries. Imports keep both sets of topic notes and remove guest copies only after a successful transfer.

### Configure Google sign-in for GitHub Pages

1. Create a dedicated Firebase project on the Spark plan, register a web app and enable Google under Authentication. Authorize the Pages hostname, `riki-creating.github.io`, without a path.
2. Create the default Cloud Firestore database in production mode. Publish [firestore.rules](firestore.rules) in that project before enabling the client. The rules restrict documents to their Google account owner.
3. Set the web app’s public `apiKey`, `authDomain`, `projectId` and `appId` in [firebase-config.json](src/main/resources/static/firebase-config.json) and publish the same file to the root of `gh-pages`. Never put service account credentials or OAuth client secrets in this file. An empty object keeps the demo in guest mode.

The [emulator test](scripts/test-firestore.mjs) checks Google account isolation, validation, two clients, live updates and conflicting edits. Run it locally with Java 25 and Node 24.

```sh
npm install --no-save --package-lock=false firebase@13.5.1 @firebase/rules-unit-testing@6 firebase-tools@16
npx firebase emulators:exec --only firestore --project demo-codetrack "node scripts/test-firestore.mjs"
```

### Separate Worker deployment

A separate deployment supports sign-in and cross-device sync. **Move to account** imports guest entries saved on that same site. **My account → Sync now** refreshes the current device. Version checks keep a stale edit from overwriting a newer note.

For account sync, the Worker needs a trusted identity gateway and a private Cloudflare D1 binding named `DB`. Apply the [SQL migrations](drizzle/) in order. The gateway must strip client-supplied identity headers and attach the verified user ID and email. The deployment supplies its own `config/hosting.json` with the gateway's relative `signIn` and `signOut` paths and an optional `manifestDirectory`. The default build runs locally without a gateway.

## Contest reminders

Import the downloaded `.ics` file into your calendar and enable notifications there. Imported events are snapshots. They do not receive later schedule changes.

### Email delivery setup

The account-enabled deployment supports one-time email alerts with a verified Resend sender. Until then, it keeps calendar reminders available and makes no outbound email requests.

1. [Verify a sending domain](https://resend.com/domains) you control. Add the DNS records shown by Resend and wait for verification.
2. Create a sending key restricted to the verified domain. Configure the production site with the secret `RESEND_API_KEY` and a `REMINDER_FROM` address on that domain. Keep both settings out of the public source. Redeploy to apply the environment change.
3. Sign in, open the bell for an upcoming contest and schedule an email to your own account. Check delivery before relying on it. Review and cancel upcoming alerts under **My account**.

The server reads the recipient from the authenticated session and the event details from the public schedule. It accepts alerts up to 30 days ahead and uses the provider's [scheduled delivery](https://resend.com/docs/dashboard/emails/schedule-email). Times are fixed. If a round moves, cancel and set the reminder again. Removing a bookmark does not cancel an email.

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

**Schedule delivery.** A GitHub Actions job runs the Java exporter every six hours and writes only public schedule data to the `contest-feed` branch. GitHub Pages serves the files from `src/main/resources/static` on the `gh-pages` branch. The demo reads the Java feed directly and falls back to a bundled schedule. The separate account-enabled site runs a JavaScript Worker that serves the same UI and API contract. It uses the Java feed, refreshes older records directly from providers on demand, and falls back to the last available snapshot on failure. The Spring Boot server runs separately when you launch the JAR or Docker image.

**Limits.** Availability depends on each provider's public endpoints. Check the official contest page before participating. The site does not collect programming platform passwords or problem submissions.

## Testing

`mvn clean verify` exercises date normalization, malformed input, filtering, deduplication, outage recovery and Spring MVC endpoints using local fixtures. The optional network test `EXPORT_FEEDS=true mvn -Dtest=ExportTest test` refreshes the bundled schedule only when all four sources respond.

For the edge deployment, use Node.js 24 and Bash. No npm dependencies are required.

```sh
npm test
npm run build
npm run validate
npm run dev
```

The Node suite runs the SQL migrations against a temporary SQLite database. It checks the learning order, progress calculations, note merging, account isolation, version conflicts, input validation, guest restrictions and simulated email scheduling and cancellation. It sends no email.

## Sources and credits

Schedules come from [Codeforces](https://codeforces.com/contests), [LeetCode](https://leetcode.com/contest/), [CodeChef](https://www.codechef.com/contests) and [AtCoder](https://atcoder.jp/contests/). CodeTrack is an independent project. Inter is bundled under the [SIL Open Font License](src/main/resources/static/inter-license.txt).

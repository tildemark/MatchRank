# MatchRank — Agent & Developer Guide (`agents.md`)

This document is the authoritative architectural and operational guide for AI agents and developers working on **MatchRank** (`d:\code\matchrank`).

---

## 1. Project Overview & Evolution

**MatchRank** is a multi-sport ranking, live scoring, tournament, and venue management platform. It evolved from the original `StreetCred` web prototype (Next.js + SQLite/Postgres for casual Darts & Chess) into a full-featured monorepo consisting of:

1. **Native Android App (`mobile/`)** — Kotlin, Jetpack Compose, Material 3, offline-first state with Retrofit sync.
2. **Web Backend & REST API (`web/`)** — Next.js 14 (App Router), Prisma ORM, PostgreSQL, managed strictly with **`pnpm`** (never `npm`).

---

## 2. Monorepo Directory Structure

```text
d:\code\matchrank\
├── README.md                          # Quick-start guide
├── docs\
│   └── agents.md                      # This file (architecture, rules, API & agent instructions)
├── web\                               # Backend API & Web Hub (pnpm + Next.js + Postgres)
│   ├── package.json                   # pnpm scripts (dev, build, db:generate, db:push, db:migrate)
│   ├── docker-compose.yml             # Local PostgreSQL 16 container
│   ├── .env.example                   # DATABASE_URL template
│   ├── prisma\
│   │   └── schema.prisma              # Full PostgreSQL schema
│   ├── lib\
│   │   ├── db.ts                      # PrismaClient singleton
│   │   └── elo.ts                     # Ranked (K=32) & Casual (K=16) Elo math + draw support
│   └── app\
│       ├── layout.tsx                 # Root layout
│       ├── page.tsx                   # Web Hub status & endpoint overview
│       └── api\
│           ├── leaderboard\route.ts   # GET leaderboard by game & mode (RANKED | CASUAL)
│           ├── matches\route.ts       # GET matches, POST record match & update Elo
│           ├── tournaments\route.ts   # GET/POST tournaments
│           ├── venues\route.ts        # GET/POST venues & courts with lat/lng
│           ├── challenges\route.ts    # GET/POST/PATCH player challenges
│           └── rivals\route.ts        # GET head-to-head rival stats
└── mobile\                            # Native Android App (Kotlin + Jetpack Compose)
    ├── settings.gradle.kts
    ├── build.gradle.kts
    ├── gradle.properties
    └── app\
        ├── build.gradle.kts           # App config (applicationId: com.matchrank.app, SDK 35)
        └── src\main\
            ├── AndroidManifest.xml
            └── java\com\matchrank\app\
                ├── MainActivity.kt                        # 6-tab Material 3 Bottom Navigation
                ├── model\Models.kt                        # Core enums & data classes
                ├── domain\EloEngine.kt                    # Local Elo rating engine
                ├── domain\ScoringEngine.kt                # Sport-specific live scoring rules
                ├── data\MatchRankStore.kt                 # Offline-first reactive state & seed data
                ├── data\remote\MatchRankApi.kt            # Retrofit interface for web/ REST API
                └── ui\
                    ├── theme\Theme.kt                     # Material 3 dark sports theme
                    └── screens\
                        ├── LeaderboardScreen.kt           # 5-sport + Casual/Ranked leaderboard
                        ├── LiveScoreScreen.kt             # Interactive live scoreboard
                        ├── TournamentsScreen.kt           # Brackets, schedules & court allocation
                        ├── VenuesScreen.kt                # Venues, courts, map pin & social share
                        ├── ChallengesRivalsScreen.kt      # Challenges & Rival H2H stats
                        └── ProfileScreen.kt               # Player stats, streaks & QR/PIN
```

---

## 3. Supported Games & Sport-Specific Rules

All 5 games are first-class citizens across Prisma (`GameType`), TypeScript, and Kotlin (`GameType`):

| Game | Enum | Station Label | Scoring Rules Implemented |
| :--- | :--- | :--- | :--- |
| **Chess** | `CHESS` | `Board` | Win (`1 - 0`), Loss (`0 - 1`), Draw (`½ - ½`). Supports draws in Elo calculation (`0.5`). |
| **Darts** | `DARTS` | `Oche` | 501 / 301 countdown with bust protection (`next < 0` ignored) and leg tracking (Best of 3 legs). |
| **Badminton** | `BADMINTON` | `Court` | 21-point rally scoring, win by 2, hard cap at 30, Best of 3 sets. |
| **Tennis** | `TENNIS` | `Court` | `0 → 15 → 30 → 40 → AD` with automatic Deuce reset, games to 6 (win by 2). |
| **Pickleball** | `PICKLEBALL` | `Court` | 11-point games, win by 2, Best of 3 sets. |

---

## 4. Core Features & Business Logic

### 4.1 Casual vs. Ranked Modes (`MatchMode`)
- Every player maintains **separate** `Rating` records per `(userId, game, mode)`.
- **Ranked (`RANKED`)**: Competitive ladder using `K = 32`.
- **Casual (`CASUAL`)**: Friendly play using `K = 16`, kept separate from Ranked leaderboards so casual games never tank a player's competitive rank.
- Default starting Elo: `1200`.

### 4.2 Live Scoring & Match Recording
- `ScoringEngine.kt` manages live match state for all 5 sports.
- Submitting a completed match updates both players' Elo, `peakElo`, `wins`/`losses`/`draws`, `currentStreak`, `maxStreak`, and prepends a `MatchRecord` with `scoreSummary` and `courtName`.

### 4.3 Tournaments, Scheduling & Court/Table Allocation
- Formats supported: `SINGLE_ELIMINATION`, `DOUBLE_ELIMINATION`, `ROUND_ROBIN`, `SWISS`.
- Matches include `round`, `timeSlot`, `courtId`, and `courtName`.
- **Auto-Allocation (`autoAllocateCourts`)**: Automatically assigns `AVAILABLE` courts/boards/oches matching the tournament's `GameType` to unassigned scheduled matches.

### 4.4 Venues, Map Pinning & Social Media Sharing
- Users can add venues with:
  - Name, street address, latitude/longitude coordinates (map pin), and configurable courts/tables per sport.
- **Open Map Pin**: Launches `Intent.ACTION_VIEW` with `geo:lat,lng?q=VenueName` to open in Google Maps or any installed map app.
- **Share Location**: Launches Android's native `Intent.ACTION_SEND` share sheet (`text/plain`) with venue name, address, court count, and a clickable `https://maps.google.com/?q=lat,lng` link for sharing to Messenger, WhatsApp, X, Instagram, etc.

### 4.5 Player Challenges & Rival Head-to-Head Stats
- **Challenges**: Players can challenge opponents directly from the Leaderboard (1-tap) with game, mode (`RANKED`/`CASUAL`), venue, proposed time, and custom message. Recipients can `Accept` or `Decline`.
- **Rival Stats**: Computes head-to-head (`H2H`) totals against every opponent: `totalMatches`, `myWins`, `rivalWins`, `draws`, and `netEloExchanged`.

### 4.6 Player Profile & Digital Handshake
- Displays player bio, per-game Ranked ratings, peak Elo, win/loss/win-rate, best streak, and **Digital Handshake** identifiers (`qrCode` and 4-digit `pin` hashed with `bcryptjs` on the backend).

---

## 5. Backend REST API Contract (`web/app/api/`)

Base URL for Android Emulator: `http://10.0.2.2:3000/api/` (configured in `mobile/app/build.gradle.kts` via `BuildConfig.API_BASE_URL`).

| Endpoint | Method | Query / Body | Description |
| :--- | :--- | :--- | :--- |
| `/api/leaderboard` | `GET` | `?game=CHESS&mode=RANKED` | Top 100 players sorted by Elo desc |
| `/api/matches` | `GET` | `?game=...&mode=...` | Recent 50 matches with players & court/venue |
| `/api/matches` | `POST` | `{ game, mode, player1Id, player2Id, winnerId, isDraw, scoreSummary, scoreDetails, courtId, tournamentId, scheduledAt }` | Records match & atomically updates Elo in Prisma transaction |
| `/api/tournaments` | `GET` | — | Lists tournaments with venue, participants, and matches |
| `/api/tournaments` | `POST` | `{ name, game, mode, format, maxPlayers, startDate, venueId }` | Creates a new tournament |
| `/api/venues` | `GET` | — | Lists all venues with nested `courts` |
| `/api/venues` | `POST` | `{ name, address, latitude, longitude, description, courts: [...] }` | Creates a venue and its courts/tables |
| `/api/challenges` | `GET` | `?userId=...` | Lists incoming/outgoing challenges |
| `/api/challenges` | `POST` | `{ challengerId, challengedId, game, mode, venueId, proposedTime, message }` | Sends a new challenge |
| `/api/challenges` | `PATCH` | `{ id, status }` | Updates challenge status (`ACCEPTED`, `DECLINED`, `COMPLETED`) |
| `/api/rivals` | `GET` | `?player1Id=...&player2Id=...` | Returns H2H win/loss/draw record & recent 10 matches |

---

## 6. Agent & Developer Guidelines

### Strict Rules
1. **Package Manager**: Always use **`pnpm`** in `d:\code\matchrank\web`. Never run `npm install` or commit `package-lock.json`.
2. **Prisma Workflow**: Whenever `web/prisma/schema.prisma` is modified, always run `pnpm db:generate` before `pnpm build` so `@prisma/client` TypeScript types stay in sync.
3. **Android Architecture**:
   - Keep pure business logic (`EloEngine`, `ScoringEngine`) decoupled from Jetpack Compose UI.
   - Keep `GameType` and `MatchMode` enums synchronized between `web/prisma/schema.prisma` and `mobile/.../model/Models.kt`.
4. **Verification Commands**:
   - **Web**:
     ```powershell
     cd d:\code\matchrank\web
     pnpm db:generate
     pnpm build
     ```
   - **Android**: Open `d:\code\matchrank\mobile` in Android Studio (JDK 17, `compileSdk = 35`, `minSdk = 26`) or run `./gradlew assembleDebug` once Gradle wrapper is initialized.

---

## 7. Planned Roadmap / Next Enhancements

- [ ] **Room Database Persistence**: Back `MatchRankStore` with Android Room SQLite + background WorkManager sync to `/api/*`.
- [ ] **Interactive Map Picker**: Integrate Google Maps Compose SDK (`maps-compose`) in `VenuesScreen` for drag-to-pin venue creation.
- [ ] **Auth & Digital Handshake Scanner**: Add Google Sign-In + CameraX/ML Kit QR code scanner for instant match confirmation.
- [ ] **Live Bracket Generator**: Auto-advance winners in `SINGLE_ELIMINATION` / `DOUBLE_ELIMINATION` brackets and generate `ROUND_ROBIN` pairings automatically.
- [ ] **Push Notifications**: Firebase Cloud Messaging (FCM) for incoming Player Challenges and Court Assignment alerts.

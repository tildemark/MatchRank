# MatchRank

Multi-sport ranking, tournament, live scoring, and venue management platform for **Chess, Darts, Badminton, Tennis, and Pickleball**.

## Monorepo Structure

- **`web/`** — Next.js + Prisma (PostgreSQL) backend & REST API (managed with `pnpm`)
- **`mobile/`** — Native Android app (Kotlin + Jetpack Compose + Material 3 + Retrofit)

## Features

- **5 Supported Games**: Chess, Darts, Badminton, Tennis, Pickleball
- **Casual & Ranked Leaderboards**: Separate Elo ratings and win/loss/streak tracking per game & mode
- **Live Sport-Specific Scoring**: Chess (W/L/D), Darts (501/301 countdown), Badminton (21-pt rally), Tennis (0/15/30/40/Ad), Pickleball (11-pt games)
- **Tournaments & Scheduling**: Brackets, round-robin/Swiss formats, and one-tap **Court/Table Auto-Allocation**
- **Venues & Courts**: Add venues, configure courts/tables, pin on map (lat/lng + address), open in Maps, and **Share Location** to social media/messaging apps
- **Player Challenges & Rival Stats**: Send/accept/decline challenges and track head-to-head rival records & net Elo exchanged
- **Player Profile**: Per-game rankings, peak Elo, streaks, and Digital Handshake QR/PIN

## Quick Start

### 1. Web Backend (`web/`)
```bash
cd web
cp .env.example .env
docker compose up -d
pnpm install
pnpm db:push
pnpm dev
```

### 2. Android App (`mobile/`)
Open `d:\code\matchrank\mobile` in **Android Studio** (or build via Gradle) and run on an emulator or device.
The app ships with offline-first seed data out of the box and connects to `http://10.0.2.2:3000/api/` for PostgreSQL sync.

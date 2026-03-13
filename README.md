# ⚔️ MTG Internal Tournament

A **bold, broadcast-style internal tournament site** for Magic: The Gathering — built for small groups of 10–12 players running **Pioneer · Round Robin · Best-of-3**.

Live demo: [mtg-tournament-internal.web.app](https://mtg-tournament-internal.web.app)

---

## Features

- **Round Robin scheduling** — auto-generates the full match schedule using the circle method (supports 10–12 players, or any even/odd count)
- **Best-of-3 match tracking** — game-by-game result entry; match closes automatically on 2-0 or after game 3
- **Live standings** — match wins, game win % tiebreaker, real-time via Firestore `onSnapshot`
- **Player portraits** — upload custom card art via Firebase Storage
- **Broadcast UI** — dark MTG-themed design with Cinzel fonts, gold accents, live match badges
- **Admin mode** — toggle via the ⚙ button in the navbar; stored in `localStorage`, no login required (internal tool)
- **Real-time sync** — open two tabs; record a result in one and watch the other update instantly

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| Styling | Tailwind CSS v3 + custom MTG color tokens |
| Database | Firebase Firestore (real-time) |
| Storage | Firebase Storage (player portraits) |
| Hosting | Firebase Hosting |
| Routing | React Router v6 |
| Fonts | Cinzel, Cinzel Decorative, Inter |

---

## Getting Started

### Prerequisites

- Node.js 18+
- Firebase CLI: `npm install -g firebase-tools`
- A Firebase project (free Spark plan works)

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/mtg-internal-tournament.git
cd mtg-internal-tournament
npm install
```

### 2. Create a Firebase project

```bash
firebase login
firebase projects:create your-project-id
```

Or use an existing project.

### 3. Enable Firebase services

In the [Firebase Console](https://console.firebase.google.com), for your project:

1. **Firestore** — Create database → Start in test mode → choose a region
2. **Storage** — Go to Storage → Get started → accept defaults
3. **Hosting** — No action needed; the CLI handles it

### 4. Configure environment variables

Copy the example env file and fill in your Firebase config:

```bash
cp .env.example .env.local
```

Then open `.env.local` and add your values (from Firebase Console → Project Settings → Your apps → Web app):

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 5. Point Firebase CLI at your project

Edit `.firebaserc`:

```json
{
  "projects": {
    "default": "your-project-id"
  }
}
```

### 6. Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Deploy to Firebase Hosting

```bash
npm run build
firebase deploy
```

First deploy: run `firebase init` to configure Firestore rules and Hosting if you haven't already. Use the existing `firestore.rules`, `storage.rules`, and `firebase.json` in this repo.

---

## Admin Mode

The app has a simple admin toggle — **no login required** (designed for a trusted internal audience).

- Click the **⚙ Admin** button in the top-right navbar to enable admin mode
- Admin mode is stored in `localStorage` as `mtg_admin_mode`
- In admin mode you can:
  - Create tournaments and add players
  - Record game results (BO3 entry)
  - Upload player portraits
  - Advance rounds and mark tournaments as completed

To disable: click the button again, or clear `localStorage` in DevTools.

---

## Project Structure

```
src/
├── firebase/         # Firestore + Storage helpers, typed collection refs
├── types/            # TypeScript interfaces (Tournament, Player, Match, Round)
├── lib/
│   ├── roundRobin.ts     # Circle-method schedule generator
│   ├── matchLogic.ts     # BO3 state machine (pure functions)
│   ├── standings.ts      # Standings computation (client-side)
│   └── createTournament.ts  # Orchestrates full tournament creation in Firestore
├── hooks/            # useTournament, useMatch, useStandings, usePortraitUpload
├── context/          # AdminContext (localStorage toggle)
├── components/
│   ├── ui/           # Button, Badge, Modal, Spinner
│   ├── player/       # PlayerCard, ColorIdentityBadge, PortraitUpload
│   ├── match/        # MatchCard, MatchFaceoff, GameResultInput, MatchStatusBadge
│   ├── bracket/      # BracketGrid, RoundColumn
│   ├── standings/    # StandingsTable
│   ├── tournament/   # TournamentHeroBanner, RoundHeader
│   └── layout/       # AppShell, NavBar
└── pages/            # Route-level page components
```

---

## Firestore Data Model

```
/tournaments/{tid}
  name, format, matchFormat, status, playerIds[], currentRound, totalRounds, createdAt

/tournaments/{tid}/players/{pid}
  name, alias, portraitUrl, storagePath, colorIdentity[], seed, addedAt

/tournaments/{tid}/rounds/{roundNumber}
  roundNumber, status, matchIds[]

/tournaments/{tid}/matches/{mid}
  roundNumber, player1Id, player2Id, status,
  game1Winner, game2Winner, game3Winner,
  player1Games, player2Games, matchWinner,
  isBye, startedAt, completedAt

/tournaments/{tid}/standings/current
  updatedAt, entries[]
```

---

## Security

Firestore and Storage rules are open (`allow read, write: if true`) — this is intentional for an **internal-only tool**. If you expose this publicly, tighten the rules in `firestore.rules` and `storage.rules`.

---

## Contributing

PRs welcome! Some ideas:

- [ ] Swiss pairing format
- [ ] Playoff / top-cut bracket after Round Robin
- [ ] Discord webhook notifications when a match completes
- [ ] Export standings to CSV
- [ ] Color-coded bracket by match status
- [ ] Dark/light theme toggle
- [ ] Per-player stats history across multiple tournaments

### Dev workflow

```bash
npm run dev       # local dev server with HMR
npm run build     # production build to dist/
npm run preview   # preview production build locally
```

---

## License

MIT — free to use, fork, and adapt.

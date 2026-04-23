# Alt Connections

Alt Connections is a full-stack product with two distinct experiences:

- Workshop: imports the daily human-made NYT Connections board words and provides an admin-led editorial workflow.
- Speed Rounds: a daily timed game built from original boards created for this site.

## Product boundaries

- The NYT Connections puzzle is human-made.
- This app does not generate or claim authorship of the NYT daily puzzle.
- The Chrome extension reads only the visible words from the page the user already opened.
- No server-side NYT scraping is implemented.
- Workshop and Speed Rounds are separate systems.

## Access model update

Workshop category creation is admin-only in this MVP.

- Public users can import words and submit petitions.
- Admin signs in at `/admin/login` and then uses `/workshop/admin/new` to create category boards.

## Stack

- Next.js 14 + TypeScript
- Tailwind CSS + shadcn-style UI primitives
- Prisma + PostgreSQL
- Zod validation
- Chrome Extension Manifest v3

## Main routes

- `/` product landing
- `/workshop` workshop home
- `/workshop/new` petition page (from manual input or extension)
- `/workshop/admin/new` admin board editor
- `/workshop/drafts` local admin drafts
- `/speed-rounds` daily game
- `/speed-rounds/results` latest local result summary
- `/speed-rounds/leaderboard` daily leaderboard
- `/speed-rounds/submit` community board submission form
- `/admin/speed-rounds` admin board + submission queue dashboard
- `/admin/speed-rounds/schedule` daily set scheduler
- `/admin/login` admin sign-in page

## API routes

### Workshop

- `POST /api/workshop/create`
- `POST /api/workshop/save-draft`

### Speed Rounds

- `GET /api/speed-rounds/today`
- `POST /api/speed-rounds/submit-score`
- `POST /api/speed-rounds/submit-board`
- `GET /api/speed-rounds/leaderboard`

### Admin

- `POST /api/speed-rounds/create-board`
- `POST /api/speed-rounds/update-board`
- `POST /api/speed-rounds/approve-board`
- `POST /api/speed-rounds/reject-board`
- `POST /api/speed-rounds/schedule-set`
- `GET /api/speed-rounds/backlog`
- `GET /api/speed-rounds/boards`
- `GET /api/speed-rounds/submissions`
- `POST /api/speed-rounds/duplicate-from-submission`

## Speed Rounds scoring rules implemented

- Base values: yellow 4, green 7, blue 10, purple 13.
- Round timer: 60 seconds.
- Wrong guess penalty: -5 seconds.
- Time bonus tiers:
  - 0–5 sec: +6
  - 6–10 sec: +5
  - 11–15 sec: +4
  - 16–20 sec: +3
  - 21–30 sec: +2
  - 31–45 sec: +1
  - 46–59 sec: +0
  - timeout: 0

## Database schema

Prisma models included:

- `UserScore`
- `SpeedBoard`
- `SpeedGroup`
- `DailySet`
- `DailySetBoard`
- `SpeedSubmission`
- `WorkshopPetition`

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy env file and fill database credentials:

```bash
cp .env.example .env
```

Set these admin variables in `.env`:

- `ADMIN_LOGIN_PASSWORD` (admin sign-in password)
- `ADMIN_SESSION_TOKEN` (long random secret used for HttpOnly admin session cookie)

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Run migrations:

```bash
npm run prisma:migrate
```

5. Seed development data (12+ boards):

```bash
npm run db:seed
```

6. Start app:

```bash
npm run dev
```

### One-command launch

You can now launch the full local stack with one command:

```bash
npm run launch
```

Or from anywhere in terminal:

```bash
altconnections
```

Clean reset + launch from anywhere:

```bash
altconnections clean
```

This script will:

- start `postgresql@16` via Homebrew (if needed)
- ensure the database in `DATABASE_URL` exists
- run Prisma generate
- apply migrations
- run seed data
- start Next.js dev server

## Share publicly (Vercel)

Your production URL is:

- `https://altconnections.vercel.app`

To make database-backed routes work publicly, connect any hosted Postgres and then run:

```bash
altconnections share "postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require"
```

This command will:

- set/update `DATABASE_URL` in Vercel production env
- deploy production
- print the live site and admin login URLs

## Import boards from local JSON

To import boards from a local `connections.json` file (no scraping), run:

```bash
npm run import:connections -- /Users/vikrantbakaya/Downloads/connections.json
```

If no path is provided, the importer defaults to:

- `/Users/vikrantbakaya/Downloads/connections.json`

What it does:

- reads each board with 4 groups of 4 words
- normalizes words to uppercase
- skips invalid boards (not exactly 16 unique words)
- skips duplicate boards already in DB by matching `sourceWords`
- creates `SpeedBoard` + `SpeedGroup` rows with approved status

## Chrome extension setup

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `extension/` folder.
5. Open NYT Connections.
6. Click extension and open Workshop.

Extension open target:

- `/workshop/new?words=...`

If your app is not on `http://localhost:3000`, update `APP_BASE_URL` in `extension/popup.js`.

## Testing checklist covered by implementation

- 16-word validation
- no duplicate words
- 4 groups of 4
- one-use-per-word structural checks
- scoring formula and penalties
- timer countdown
- leaderboard sorting by score then total time remaining then completion timestamp

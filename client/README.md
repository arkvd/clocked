# Clocked

A full-stack shift tracker. Log a shift from your iPhone in one tap, and see your hours for each pay period on a web dashboard. Multi-user, with accounts, admin approval, and a live deployment on my own domain.

**Live:** [clocked.byarkive.tech](https://clocked.byarkive.tech)

![Dashboard](media/dashboard.png) ![Edit a shift](media/edit.png) ![Set up Shortcut](media/setup.png)

**Stack:** React · TypeScript · Vite · Tailwind · shadcn/ui · Node · Express 5 · PostgreSQL · Zod · JWT · bcrypt · Heroku · Apple Shortcuts

## Highlights

- **Designed, built, and deployed solo:** frontend, REST API, database schema, auth, and production hosting with a custom domain and HTTPS
- **Real users, real use:** I log my own shifts with it every workday, from a Back Tap on my iPhone
- **Multi-user and secure:** hashed passwords, JWT auth, admin approval for new accounts, and every query scoped to the logged-in user
- **Validated end to end:** every request is checked with Zod before it touches the database, and one error handler makes sure database errors never reach the client
- **Two clients, one API:** the iPhone Shortcut and the React dashboard use the same REST API
## Why I built this

I'm a restaurant manager, and we're paid twice a month: the 1st to the 15th, and the 16th to the end of the month. At work, hours were often counted from memory: the owner would ask the kitchen staff when people came in and left. Memory isn't a record, and mistakes end up on someone's paycheque. I wanted my own accurate record, and a way to check my hours before payday.

I started with an Apple Shortcut. I tapped it after each shift, picked full day, half day, or custom hours, and it saved the shift to a note and calculated my total for the pay period. It did the job, but it had limits:

- The data lived in one note on one phone
- Fixing a wrong entry meant editing text by hand
So I kept the Shortcut for what it's good at, one-tap input, and moved everything else to a real backend and database, with a dashboard on top. Then I made it multi-user so coworkers could use it too.

## Features

- **One-tap logging** from an iPhone Shortcut (works with Back Tap, the Action button, Control Center, or a location automation)
- **Pay period dashboard:** total hours and the list of shifts for the selected period
- **Browse past periods** with arrows that skip periods with no shifts
- **Edit and delete shifts** (date, type, hours), with a confirmation before deleting
- **Sign up and admin approval:** new accounts can't log in until an admin approves them
- **Admin approvals page**
- **Shortcut setup page:** copy your token, install the Shortcut from an iCloud link, and paste the token once when it asks
- **Feedback for every action:** toasts for saves, deletes, and errors, including when the server can't be reached
## Architecture

```
iPhone Shortcut ──POST /api/shifts──▶ Express API ──▶ PostgreSQL
                                          ▲
React dashboard ──────────/api/...────────┘
```

- In production, Express serves the React build too, so the app is **one server on one URL**. This avoids CORS and keeps hosting simple
- The server is split into `config/`, `controllers/`, `middleware/`, `schemas/`, and `utils/`, and routes are grouped under `/api` with an Express Router
- Request flow for protected routes: `authenticateToken` → (`requireAdmin`) → controller → error handler
## Security

- Passwords hashed with **bcrypt**
- **JWT** authentication. Secrets come from environment variables, and the server refuses to start if one is missing
- **Admin-only routes** check the user's role in the database, not just the token
- **Per-user data:** every shift query includes `user_id`, so users can't read or change each other's shifts (protects against IDOR)
- **New accounts need approval** before they can log in
- **Zod validation** on every body and URL parameter, with friendly error messages
- Only the needed columns are returned from the users table, so password hashes never leave the server
- HTTPS only in production
## Design decisions

- **Pay periods as a first-class concept.** Shifts are grouped into semi-monthly pay periods on both the server (date ranges for SQL) and the client (navigation and labels), and the logic handles months of any length.
- **Validate at the edge.** All input is parsed with Zod schemas before it reaches a controller, so handlers work with typed, trusted data, and every failure returns a consistent error shape.
- **Centralized error handling.** Controllers throw typed HTTP errors, and one Express error middleware maps them, plus known Postgres errors, to the right status codes.
- **One deployable unit.** Express serves the API and the built React app from one server, which keeps hosting, HTTPS, and auth simple.
- **Environment-driven config.** Database, secrets, and SSL settings all come from the environment, so the same code runs locally and in production without changes.
## API

All routes start with `/api`. Everything except register and login needs `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| POST | `/users/register` | Create an account (pending approval) |
| POST | `/users/login` | Log in and receive a token |
| GET | `/users` | List users (admin) |
| PUT | `/users/approve/:id` | Approve a user (admin) |
| POST | `/shifts` | Add a shift (date optional, defaults to now) |
| GET | `/shifts` | All of your shifts |
| GET | `/shifts/:id` | One shift |
| PUT | `/shifts/:id` | Edit a shift |
| DELETE | `/shifts/:id` | Delete a shift |
| GET | `/shifts/period/:period/sum` | Total hours in a pay period |
| GET | `/shifts/period/:period/list` | Shifts in a pay period |

## Run it locally

You need Node and PostgreSQL.

1. Create the database:
```bash
createdb clocked
psql clocked < server/db/schema.sql
```

2. Add `server/.env`:
```
DATABASE_URL=postgresql://localhost:5432/clocked
ACCESS_JWT_KEY=<a long random string>
PORT=3000
ORIGIN=http://localhost:5173
```

3. Start both, in two terminals:
```bash
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```

4. Open `http://localhost:5173`. Vite forwards `/api` to the server.
The first account has to be approved and made admin directly in the database, since there's no admin yet.

## What's next

- **Team version (idea):** staff clock in and out on a shared tablet, and the owner sees everyone's hours in one place
## License

MIT


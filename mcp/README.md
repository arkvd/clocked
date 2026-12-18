# Clocked MCP server

This MCP server lets Claude log shifts and check hours in Clocked. You just ask in plain English:

> "Log a full day shift today, 8 hours."
> "How many hours did I work this pay period?"

Claude picks the tool and fills in the inputs from the tool descriptions. The server then calls the Clocked API.

## Tools

| Tool | What it does | Inputs |
|---|---|---|
| `create_shift` | Logs a shift for the signed-in user | `shiftDate` (optional, `YYYY-MM-DD`, defaults to today), `shiftType` (`fullDay`, `halfDay`, `customDay`), `shiftHours` (0–8, one decimal) |
| `get_hours` | Total hours in one pay period | `period` as `YYYY-MM-N`, where 1 is the 1st–15th and 2 is the 16th–end of month (e.g. `2026-12-2`) |

## How it works

```
Claude  →  MCP server (stdio)  →  Clocked API  →  Postgres
```

- It runs over stdio. Claude starts it as a local program and they talk through standard input and output.
- It calls the Clocked API, not the database, so the same login checks and Zod validation apply as in the web app.
- Input schemas are imported from the server (`BaseShiftSchema`, `PeriodSchema`), so the tools and the API accept the same input.
- When the API returns an error (for example, an expired token), the tool returns the API's message with `isError: true`, so Claude can tell you what went wrong.

## Setup

1. Start the Clocked server (`cd server && npm run dev`).
2. Install dependencies:
   ```
   cd mcp
   npm install
   ```
3. Create `mcp/.env` with your Clocked token. Log in to the web app and copy the token from your browser's local storage:
   ```
   TOKEN=your-token-here
   ```

## Testing with the MCP Inspector

```
npm run inspector
```

This opens the Inspector in your browser. Connect, open **Tools**, and run `create_shift` or `get_hours` by hand.

## Connecting to Claude Code

Use full paths, because Claude Code starts the server from another folder:

```
claude mcp add clocked -- node --env-file=/full/path/to/mcp/.env /full/path/to/mcp/src/index.ts
```

Then run `/mcp` in Claude Code to check that `clocked` is connected.

## What I learned building it

Testing with Claude showed me a bug in Clocked itself. Claude sent dates like `2026-12-15T00:00:00Z` (midnight UTC), which is the evening of Dec 14 in Toronto, so shifts landed on the wrong day. I had stored `shift_date` as a `timestamptz`, which is a moment in time, but a shift is really just a calendar day. I changed the column to `date`, migrated the existing rows using the Toronto timezone, and the tool now takes plain `YYYY-MM-DD` dates.

## Limitations

- It only runs locally and expects the Clocked API at `http://localhost:3000`.
- You copy the token from the web app by hand, so you have to replace it when it expires.

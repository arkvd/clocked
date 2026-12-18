# Clocked
Shift tracker: log work shifts and see hours per pay period.

## Structure
- `client/` – React + Vite + Tailwind
- `server/` – Express + Postgres (pg) + Zod + JWT auth
- `mcp/` – MCP server that calls the Clocked API (never the database directly)

## Commands
- Server: `cd server && npm run dev`
- Client: `cd client && npm run dev`
- MCP Inspector: `cd mcp && npm run inspector`

## Rules
- Only change what I ask. If something else should change, ask me first.
- After each change, explain why you did it this way, not just what changed.
- Don't add new packages without asking.
- SQL must use parameters ($1, $2), never string building.
- Never read, print or commit `.env` files.

## Git
- Commit format: `type(scope): summary`, scopes: client, server, db, mcp

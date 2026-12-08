# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Cursor, Windsurf, Copilot, Gemini CLI and the rest) working in this repository or using RedTik from a project of their own.

## What this repository is

Client configuration for the RedTik MCP server, two skills, plugin manifests and a set of free local tools. The hosted server is run by RedTik at `https://redtik.io/mcp/public` (no sign-in) and `https://redtik.io/mcp` (OAuth 2.1, the user's RedTik account). The manifests need no build. The free tools in `tools/` run on your own machine with Node 20 or later, have no runtime dependencies and never call RedTik.

Layout:

- `plugin.json`, `mcp.json`, `skills/`: an Agent Plugins package (https://agent-plugins.org). `mcp.json` names the public server; `skills/redtik/SKILL.md` is the skill for chat apps and `skills/redtik-organiser/SKILL.md` covers the signed-in organiser tools.
- `.mcp.json`: the same server for Claude Code and Cursor (`claude mcp add --transport http redtik https://redtik.io/mcp/public`).
- `.claude-plugin/`, `.cursor-plugin/`: client manifests. `gemini-extension.json`: Gemini CLI.
- `server.json`: the Official MCP Registry entry, name `io.redtik/mcp`. `glama.json`: Glama.
- `chatgpt-plugin/`: the package uploaded to the ChatGPT apps directory.
- `tools/`: free local tools (`redtik-tools`), see below.
- `llms-install.md`: install notes for Cline and other agents.
- `README.md`: the human setup guide.

## Rules for changes here

- The server's tools are the source of truth. Before editing a manifest, call `tools/list` on `https://redtik.io/mcp/public` (7 tools) and, with a token, on `https://redtik.io/mcp` (12 tools). Never list a tool the server does not have, and copy descriptions verbatim.
- Keep `plugin.json` within the Agent Plugins 1.0.0 schema: only the fields it allows at the top level; anything else goes under `extensions`.
- Bump `version` in `plugin.json`, `package.json`, `server.json` and `gemini-extension.json` together.
- No em dashes in any file. No prices or claims that are not on https://redtik.io or in https://redtik.io/llms.txt.
- Do not add secrets, tokens or account details. The public server needs none and the account server uses OAuth with dynamic client registration.

## Using RedTik from your own code

- Read in this order: https://redtik.io/llms.txt, https://redtik.io/agents.md, https://redtik.io/.well-known/mcp/server-card.json.
- Open data: https://github.com/Kelin-Studio/sg-events-feed has upcoming public Singapore shows as JSON and ICS, with a source link and last-checked date on every row.
- Facts to keep straight:
  - No tool buys, holds, publishes or refunds anything. The person completes the purchase on redtik.io.
  - A result with `type: "other_ticketer_listing"` is a show RedTik does not sell. Link its `ticket_url` and say so.
  - Ticket counts are never published, only availability levels.
  - Organiser tools reach only the organisers the signed-in person belongs to.

## Free local tools (`tools/`)

Small modules in plain JavaScript with JSDoc types. No build step, no runtime dependencies, no account, no network.
Run any of them from Claude, Codex or Cursor as a local stdio MCP server, or import the module.

| Module | What it does | Rebuild from |
|---|---|---|
| `src/ics.js` | `generateIcs`, `validateIcs`: events to a calendar file and a checker | RFC 5545 |
| `src/jsonld.js` | `generateEventJsonLd`, `checkEventJsonLd`: schema.org Event and Google's Event rich result rules | schema.org Event, Google Search Central |
| `src/seo-check.js` | `checkEventPage`: title, description, H1, canonical, Open Graph, Twitter card and JSON-LD on a page's HTML | Same |
| `src/ticket-qr.js` | `createTicketToken`, `verifyTicketToken`, `tokenToQrSvg`: HMAC-signed tickets a door scanner checks offline | HMAC-SHA256, optional `qrcode` |
| `src/pricing.js` | `calculateEventEconomics`: revenue, profit and break-even from tiers, fees and costs | Plain arithmetic in cents |
| `src/mcp-server.js` | Local stdio MCP server exposing all of the above (8 tools) | MCP 2025-06-18 |

- Run the server: `node tools/src/mcp-server.js`. Add it to a client as `{"command": "node", "args": ["tools/src/mcp-server.js"]}`, or `npx redtik-tools` once published.
- Test: `cd tools && node --test test/`. Add a test with every change; the tests are the spec.
- Rebuild any tool: read its module's header comment, the "Rebuild from" source above and `tools/THIRD_PARTY_NOTICES.md`. Every function takes plain objects and returns plain objects.
- Licences: the code is MIT. Ideas taken from MIT, ISC and Apache-2.0 projects are listed in `tools/THIRD_PARTY_NOTICES.md`. Do not copy code from AGPL or other copyleft ticketing projects.
- Left out on purpose: a Singapore public and school holiday helper, because the official dates change each year and must come from MOM and MOE, not from a bundled table.

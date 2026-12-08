# RedTik MCP server

<img src="assets/logo.png" width="72" alt="RedTik logo" align="right">

Live events in Asia, inside your AI app. Ask Claude, ChatGPT, Gemini, Cursor or any MCP client what is on and [RedTik](https://redtik.io) finds concerts, club nights, theatre, comedy, festivals and family shows in Singapore, Malaysia, Thailand, Hong Kong, Macau, Batam and Tokyo, with dates, prices, availability and the link to buy.

For Singapore it also covers shows other ticketers sell, clearly marked as not sold by RedTik, with the official ticket link, the source page and the date it was last checked.

[![Add to Cursor](https://img.shields.io/badge/Cursor-Add_RedTik-000000?logo=cursor&logoColor=white)](https://cursor.com/install-mcp?name=redtik&config=eyJ1cmwiOiJodHRwczovL3JlZHRpay5pby9tY3AvcHVibGljIn0)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_RedTik-007ACC?logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=redtik&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A//redtik.io/mcp/public%22%7D)
[![RedTik MCP server on Glama](https://glama.ai/mcp/servers/Kelin-Studio/redtik-mcp/badge)](https://glama.ai/mcp/servers/Kelin-Studio/redtik-mcp)
[![Official MCP Registry](https://img.shields.io/badge/MCP_Registry-io.redtik%2Fmcp-E8112D)](https://registry.modelcontextprotocol.io/v0/servers?search=io.redtik)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-green)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/Kelin-Studio/redtik-mcp)](https://github.com/Kelin-Studio/redtik-mcp/releases)

Cline and other agents: see [llms-install.md](llms-install.md).

## Connect

No sign-in needed:

```
https://redtik.io/mcp/public
```

| App | How |
| --- | --- |
| Claude | Settings → Connectors → **Add custom connector**, paste the address |
| ChatGPT | Settings → Apps → Advanced → **Developer mode**, create an app with the address, **No authentication** |
| Claude Code | `claude mcp add --transport http redtik https://redtik.io/mcp/public`, or the plugin (below) |
| Codex | `codex mcp add redtik --url https://redtik.io/mcp/public` |
| Cursor | [Add to Cursor](https://cursor.com/install-mcp?name=redtik&config=eyJ1cmwiOiJodHRwczovL3JlZHRpay5pby9tY3AvcHVibGljIn0), or the server from `.mcp.json` in this repo |
| Gemini CLI | `gemini extensions install https://github.com/Kelin-Studio/redtik-mcp` |
| GitHub Copilot, Perplexity, other remote MCP clients | Add `https://redtik.io/mcp/public` as a remote (Streamable HTTP) server |
| Any Agent Plugins client | This repo is an [Agent Plugins](https://agent-plugins.org) package: `plugin.json` + `mcp.json` + `skills/` |
| VS Code | [Install in VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=redtik&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A//redtik.io/mcp/public%22%7D), or `.vscode/mcp.json`: `{"servers":{"redtik":{"type":"http","url":"https://redtik.io/mcp/public"}}}` |

Have a RedTik account? Use `https://redtik.io/mcp` instead: it signs in with your account (OAuth 2.1) and adds ticket quotes, your orders and, for organisers, sales, attendee lists and event drafts. No tool ever buys tickets, publishes an event or refunds an order.

### Claude Code plugin and Gemini CLI

```
/plugin marketplace add Kelin-Studio/redtik-mcp#release
/plugin install redtik@redtik
```

```
gemini extensions install https://github.com/Kelin-Studio/redtik-mcp --ref release
```

## Try it

- "What is on in Singapore this weekend?"
- "Find club nights in Bangkok in December."
- "Comedy shows in Singapore under S$60."
- "Is the Bloop Bloop show on RedTik? Give me the link."
- "What is on at the Esplanade next month, and who sells the tickets?"

## Tools

| Tool | Sign-in | What it does |
| --- | --- | --- |
| `search_events` | no | Search by text, city, category, dates and price; RedTik events and other-ticketer listings, soonest first |
| `get_event` | no | One RedTik event: dates, ticket types, prices, availability, refund policy, buy link |
| `list_whats_on` | no | Singapore shows for a window (today, this weekend, next 7 days, a month) |
| `get_artist` | no | An artist's upcoming dates |
| `get_venue` | no | A venue and its upcoming events |
| `list_cities_and_categories` | no | The valid city and category values, with counts |
| `get_buy_link` | no | The link where a person buys: redtik.io, or the official seller for another ticketer's show |
| `quote_tickets` | yes | Price a basket (fees and total) without reserving anything |
| `get_my_orders` | yes | Your own orders, with a link to your tickets |
| `get_organiser_sales` | yes | Sales per event and ticket type for your organisers |
| `list_attendees` | yes | An attendee list for one of your own events (admin or owner) |
| `create_event_draft` | yes | A private event draft; a person adds tickets and publishes in the console |

Every tool is read-only except `create_event_draft`, which creates a private draft and nothing else. Ticket counts are never published, only availability levels. Limits: 120 calls a minute per IP on the public server, 60 a minute per account on the signed-in one.

## Free tools (run locally, no account)

The `tools/` folder holds small tools that run on your own machine. They never call RedTik and need no sign-in. Run them as a local MCP server with `node tools/src/mcp-server.js`, or import the modules.

| Tool | What it does |
| --- | --- |
| `make_ics`, `check_ics` | Turn events into a calendar file, and check one for mistakes |
| `make_event_jsonld`, `check_event_jsonld` | Build and check schema.org Event data against Google's Event rich result rules |
| `check_event_page` | Check an event page's title, description, headings, canonical, link preview tags and structured data |
| `make_ticket_token`, `verify_ticket_token` | Signed ticket codes a door scanner can check without internet |
| `price_event` | Revenue, profit and break-even from ticket tiers, fees and costs, in SGD or MYR |

Tests: `cd tools && node --test test/`. Sources and licences: [tools/THIRD_PARTY_NOTICES.md](tools/THIRD_PARTY_NOTICES.md).

## Pricing and privacy

The servers are free to use. Searching needs no account and RedTik keeps no profile of you from it; requests are rate limited per IP. The signed-in server acts as your RedTik account under the same access rules as the website: you see your own orders, and organisers see only their own events. You can disconnect an app at any time. [Privacy policy](https://redtik.io/legal/privacy).

## Open data

[`Kelin-Studio/sg-events-feed`](https://github.com/Kelin-Studio/sg-events-feed) publishes upcoming public Singapore shows as JSON and ICS under CC BY 4.0, with a source link and a last-checked date on every row.

## Versions and development

- `main` is the working branch. `release` is the stable branch that the install commands above point at; each release is tagged.
- The hosted server is run by RedTik, so the manifests need no build. The free tools in `tools/` need Node 20 or later and nothing else. Before editing a manifest, check it against `tools/list` on the live server (see [AGENTS.md](AGENTS.md)).

## Links

- Developers page: https://redtik.io/developers
- Server card: https://redtik.io/.well-known/mcp/server-card.json
- For coding agents: [AGENTS.md](AGENTS.md), https://redtik.io/llms.txt, https://redtik.io/agents.md
- Official MCP Registry: `io.redtik/mcp`
- ChatGPT plugin package: [`chatgpt-plugin/`](chatgpt-plugin/)
- Support: hello@redtik.io
- Privacy: https://redtik.io/legal/privacy

This repo holds the client configuration, two skills (`npx skills add Kelin-Studio/redtik-mcp`: `redtik` for finding events, `redtik-organiser` for organiser accounts), an Agent Plugins manifest and the plugin manifests for Cursor, Claude Code and Gemini CLI. The server itself is hosted by RedTik.

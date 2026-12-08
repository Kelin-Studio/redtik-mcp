---
name: redtik
description: Find live events in Asia with the RedTik MCP server and hand over a link to buy. Use when the user asks what is on, for tickets, or for concerts, club nights, theatre, comedy, festivals or family shows in Singapore, Kuala Lumpur, Bangkok, Hong Kong, Macau, Batam or Tokyo.
---

# Finding events on RedTik

1. For "what is on" in Singapore over a window (this weekend, next month), call `list_whats_on`. For anything else, or any filter (city, category, dates, price), call `search_events`.
2. Call `get_event` for the details of one RedTik event: dates, ticket types, prices and availability, refund policy.
3. Give the user the `buy_url` (or call `get_buy_link`). They choose tickets and pay on redtik.io. You cannot buy, hold or reserve tickets.

Two kinds of result:

- RedTik events (`redtik_sells_tickets: true`): tickets are sold on redtik.io.
- Listings (`type: "other_ticketer_listing"`): shows RedTik does not sell. Say so, and link `ticket_url`, the official seller. Cite `source_url` and `verified_at`.

Never quote ticket counts (RedTik publishes availability levels only). Prices are face value in the stated currency; tell the user to confirm on the page before buying. `local_start` is the venue's local time.

`list_cities_and_categories` returns the valid city and category values.

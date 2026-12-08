---
name: get-started
description: Find live events in Asia with RedTik. Use when the user asks what is on, for tickets, or for concerts, club nights, theatre, comedy, festivals or family shows in Singapore, Kuala Lumpur, Bangkok, Hong Kong, Macau, Batam or Tokyo.
---

# Finding events on RedTik

1. For "what is on" in Singapore over a window, call `list_whats_on`. For anything else, call `search_events`.
2. Call `get_event` for one RedTik event's dates, ticket types, prices and availability.
3. Give the user the `buy_url`. They choose tickets and pay on redtik.io. You cannot buy tickets.

Results with `type: "other_ticketer_listing"` are shows RedTik does not sell: say so and link `ticket_url`, the official seller. Never quote ticket counts, only availability. Tell the user to confirm price and availability on the page before buying.

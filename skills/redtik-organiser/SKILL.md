---
name: redtik-organiser
description: Help an event organiser with their RedTik account over the signed-in MCP server: sales per event, attendee lists for event day, and drafting a new event. Use when the user runs events on RedTik and asks about sales, tickets sold, who is coming, or wants to start an event.
---

# RedTik organiser tools

These need the signed-in server, `https://redtik.io/mcp`, which signs in with the user's RedTik account (OAuth 2.1). Organiser tools reach only the organisers the signed-in person belongs to.

- `get_organiser_sales`: tickets sold, capacity, gross, vouchers and refunds per event and per ticket type, and days to sell out. Any member of the organiser can read it.
- `list_attendees`: the attendee list for one of the organiser's own events. Needs an admin or owner role. It holds personal data: use it for that event's door and check-in work only, never to contact people for anything else.
- `create_event_draft`: creates a private draft (title, slug, optional first date). It publishes nothing. Tell the user to add tickets and publish in the console at https://redtik.io/console.
- `quote_tickets`: prices a basket (fees and total) without reserving anything.
- `get_my_orders`: the signed-in person's own orders, with a link to their tickets.

No tool buys tickets, publishes events or refunds orders. When the user asks for any of those, give them the console link and stop.

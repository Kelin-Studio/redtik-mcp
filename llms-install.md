# RedTik MCP: install for Cline and other agents

RedTik is a remote MCP server. There is nothing to clone, build or install, and no API key.

Add this to the Cline MCP settings (`cline_mcp_settings.json`):

```json
{
  "mcpServers": {
    "redtik": {
      "url": "https://redtik.io/mcp/public",
      "type": "streamableHttp"
    }
  }
}
```

Tools: `search_events`, `get_event`, `list_whats_on`, `get_artist`, `get_venue`, `list_cities_and_categories`, `get_buy_link` (all read-only).

Optional account endpoint with OAuth 2.1 (dynamic client registration): `https://redtik.io/mcp`.
It adds `quote_tickets`, `get_my_orders` and, for organiser accounts, `get_organiser_sales`, `list_attendees` and `create_event_draft`.
No tool buys tickets, publishes events or refunds orders.

Check it works: ask "What is on in Singapore this weekend?"

# Install the YU HOME MCP server

This is a remote server. Nothing to clone or configure, and no API key.

- URL: `https://yuhome-mcp.vercel.app/api/mcp`
- Transport: Streamable HTTP
- Authentication: none

Cline: MCP Servers > Remote Servers, name `yuhome`, URL `https://yuhome-mcp.vercel.app/api/mcp`, transport Streamable HTTP. Or add to `cline_mcp_settings.json`:

```json
{ "mcpServers": { "yuhome": { "type": "streamableHttp", "url": "https://yuhome-mcp.vercel.app/api/mcp" } } }
```

Check it works by calling `get_company_info`.

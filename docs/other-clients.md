# YU HOME in other MCP apps

Any app that takes a remote (Streamable HTTP) MCP server works: URL `https://yuhome-mcp.vercel.app/api/mcp`, no authentication.

- VS Code and GitHub Copilot, `.vscode/mcp.json`: `{"servers":{"yuhome":{"type":"http","url":"https://yuhome-mcp.vercel.app/api/mcp"}}}`
- Copilot Studio: Add a tool > Model Context Protocol, server URL `https://yuhome-mcp.vercel.app/api/mcp`, authentication None.
- Cline: see [llms-install.md](../llms-install.md).

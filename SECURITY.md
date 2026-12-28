# Security policy

## Reporting a vulnerability

Please do not report exploitable vulnerabilities in a public issue. Use GitHub's **Report a vulnerability** action on this repository to send a private advisory. Include the affected version, impact, and a minimal reproduction when possible.

## Security notes

- Configure `YGS_ALLOWED_ROOTS` with only the project folders the local MCP server needs.
- Keep credentials in local environment variables; never commit secrets or private creator data.
- The server's path checks do not replace normal operating-system permissions.
- Publishing to YouTube is not implemented by this plugin.

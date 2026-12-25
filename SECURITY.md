# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `0.2.x` | Yes |

## Reporting a Vulnerability

Please do **not** open a public GitHub issue for security vulnerabilities.

Email **hello@shortscutai.com** with:
- A concise description of the issue and affected MCP tool or CLI subcommand
- Minimal local reproduction steps
- Expected impact

We will acknowledge receipt within 72 hours and coordinate a fix before public disclosure.

## Operational Scope

- `freefall-anywhere` runs locally over `stdio` with zero npm runtime dependencies.
- Generated configuration templates never hardcode or transmit user API keys; `check_vision_endpoint` only probes the endpoint explicitly specified by the user.

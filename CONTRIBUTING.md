# Contributing

Thanks for helping improve YouTube Growth & Production Studio.

## Before opening a change

- Open an issue first for major feature changes so the workflow and capability boundaries can be discussed.
- Keep claims evidence-aware. Do not make the plugin invent trend metrics, performance data, or research citations.
- Keep publishing manual and preserve creator approval gates.
- Never add API keys, OAuth tokens, private analytics, personal media, or generated customer data.
- Update the relevant docs when a command, agent, environment variable, or capability changes.

## Local checks

Run the same checks used by CI from the repository root:

```powershell
node scripts/check-agent-refs.mjs
cd servers/production-mcp
npm install
npm test
cd ../..
node tests/e2e/render-e2e.mjs
```

If you change the plugin manifest or marketplace metadata, validate the JSON and run `claude plugin validate .` when Claude Code CLI is available.

## Pull requests

Describe the user problem, the change, and checks you ran. Include a screenshot or diagram only when it shows a real interface or clearly label it as an illustration. Do not claim unsupported compatibility or tested behavior.

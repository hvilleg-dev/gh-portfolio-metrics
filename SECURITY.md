# Security

**English** · [Español](SECURITY.es.md)

Please report security problems privately through [GitHub security advisories](https://github.com/hvilleg-dev/gh-portfolio-metrics/security/advisories/new), not in public issues. Include the command you ran, what happened and the Node.js version.

## Supported versions

Fixes go into the newest release. Please upgrade to the latest version before reporting.

## What gh-portfolio-metrics does with your data

- It only reads public data from the GitHub REST API (`api.github.com`). It never writes to GitHub.
- Your token is sent only to `api.github.com`, in the `Authorization` header. It is never logged or saved.
- It has no dependencies and no telemetry.
- Prefer `GITHUB_TOKEN` or `GH_TOKEN` over `--token`, so the token doesn't end up in your shell history. A token with no scopes is enough.

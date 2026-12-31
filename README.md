# gh-portfolio-metrics

**English** · [Español](README.es.md)

> Stars, forks, languages, licenses and recent activity for the public repositories of any GitHub user, as a markdown report or a quick terminal summary. CLI and GitHub Action, no dependencies.

[![CI](https://github.com/hvilleg-dev/gh-portfolio-metrics/actions/workflows/ci.yml/badge.svg)](https://github.com/hvilleg-dev/gh-portfolio-metrics/actions/workflows/ci.yml)
[![CodeQL](https://github.com/hvilleg-dev/gh-portfolio-metrics/actions/workflows/codeql.yml/badge.svg)](https://github.com/hvilleg-dev/gh-portfolio-metrics/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Node.js 20+](https://img.shields.io/badge/node-%3E%3D20-blue.svg)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen.svg)

<p align="center">
  <img src="docs/summary-octocat.svg" alt="Terminal running gh-portfolio-metrics summary octocat: 6 public repositories, 22,806 stars, 172,277 forks, most starred Spoon-Knife" width="760">
</p>

<sub>Real numbers for <code>@octocat</code> from the GitHub API on December 31, 2026.</sub>

## What it does

You want to know how your public work looks at a glance: which repositories people star, which languages you use most, what you touched this month. GitHub shows this spread over many pages. `gh-portfolio-metrics` reads every public repository of a user from the GitHub API and puts it in one report you can paste into a README, a profile or a portfolio page.

<p align="center">
  <img src="docs/how-it-works.svg" alt="How it works: GitHub user, GitHub REST API, metrics, then a markdown report or a summary" width="760">
</p>

- **Real data:** every number comes from the GitHub REST API, with all pages read.
- **Forks left out** by default, so the numbers show your own work (`--include-forks` to count them).
- **Three outputs:** markdown report, short terminal summary, or JSON for your own scripts.
- **GitHub Action:** refresh the report on a schedule and commit it to your profile repository.
- **No dependencies:** plain Node.js 20+, nothing to audit but this repository.

## Quick start

Run it without installing anything:

```bash
npx github:hvilleg-dev/gh-portfolio-metrics summary octocat
```

Write a full markdown report to a file:

```bash
npx github:hvilleg-dev/gh-portfolio-metrics report your-username -o PORTFOLIO.md
```

> The version on npm (1.0.0) is the older one and doesn't work. Until the next npm release, run it from GitHub as above.

A token is optional. Without one, GitHub allows 60 requests an hour, which is enough for a few runs. To get more, set a token with no scopes:

```bash
export GITHUB_TOKEN=your-token   # PowerShell: $env:GITHUB_TOKEN = "your-token"
```

## Commands

| Command | What you get |
|---|---|
| `report <username>` | Markdown report: summary, top repositories, languages, licenses, topics, recent activity |
| `summary <username>` | The key numbers in the terminal |

| Option | Meaning |
|---|---|
| `-o, --output <file>` | Write to a file instead of the terminal |
| `--json` | Print the metrics as JSON |
| `--include-forks` | Count forked repositories too |
| `--token <token>` | GitHub token (prefer `GITHUB_TOKEN` or `GH_TOKEN`) |
| `-h, --help` / `-v, --version` | Help and version |

Exit codes: `0` success, `1` GitHub error (user not found, rate limit, bad token), `2` wrong usage.

## Example report

This is the start of `report octocat`, with real data:

```markdown
# GitHub portfolio metrics: The Octocat (@octocat)

Generated on 2026-12-31 from the GitHub API.

## Summary

| Metric | Value |
|---|---:|
| Public repositories | 6 |
| Stars | 22,806 |
| Forks | 172,277 |
| Open issues and pull requests | 30,262 |
| Average stars per repository | 3,801 |

## Top repositories

| Repository | Stars | Forks | Language | Description |
|---|---:|---:|---|---|
| [Spoon-Knife](https://github.com/octocat/Spoon-Knife) | 14,395 | 162,762 | HTML | This repo is for demonstration purposes only. |
| [Hello-World](https://github.com/octocat/Hello-World) | 5,127 | 8,292 | — | My first repository on GitHub! |
| [octocat.github.io](https://github.com/octocat/octocat.github.io) | 1,244 | 626 | CSS | — |
| [hello-worId](https://github.com/octocat/hello-worId) | 864 | 320 | — | My first repository on GitHub. |
| [git-consortium](https://github.com/octocat/git-consortium) | 652 | 214 | — | This repo is for demonstration purposes only. |

```

## GitHub Action

Keep a report up to date in your profile repository:

```yaml
name: Portfolio metrics
on:
  schedule:
    - cron: '0 6 * * 1'   # every Monday
  workflow_dispatch:

permissions:
  contents: write

jobs:
  metrics:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: hvilleg-dev/gh-portfolio-metrics@master
        id: metrics
        with:
          username: ${{ github.repository_owner }}
          output-file: PORTFOLIO_METRICS.md
      - run: echo "Stars: ${{ steps.metrics.outputs.total-stars }}"
      - name: Commit the report
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add PORTFOLIO_METRICS.md
          git commit -m "docs: update portfolio metrics" || echo "No changes"
          git push
```

The report also appears in the run's summary page.

| Input | Default | Meaning |
|---|---|---|
| `username` | repository owner | User to report on |
| `github-token` | workflow token | Token for the GitHub API |
| `output-file` | `PORTFOLIO_METRICS.md` | Where to write the report |
| `include-forks` | `false` | Count forks too |

Outputs: `repo-count`, `total-stars`, `total-forks`, `report-file`, `metrics` (JSON) and `report` (markdown).

## Use it from code

Install it from GitHub (`npm install github:hvilleg-dev/gh-portfolio-metrics`), then:

```js
const { getPortfolioMetrics, formatMarkdown } = require('gh-portfolio-metrics');

const { username, user, metrics } = await getPortfolioMetrics('octocat', { token: process.env.GITHUB_TOKEN });
console.log(metrics.totalStars);
console.log(formatMarkdown(username, metrics, { user }));
```

## Upgrading from 1.0.0

Version 1.0.0 showed fixed example numbers and its command was missing from the package. Version 2 reads real data. The username is now the argument: `report <username>` replaces `collect <token> --username <user>`. The old form still works for now and prints a notice. The token goes in `GITHUB_TOKEN`. The "closed issues" count was removed because it was never real.

## Contributing

Ideas and fixes are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md) and the [security policy](SECURITY.md).

## License

[MIT](LICENSE) © Harold Villegas

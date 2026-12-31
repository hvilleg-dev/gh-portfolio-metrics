# Contributing to gh-portfolio-metrics

**English** · [Español](CONTRIBUTING.es.md)

Thanks for helping. Small, focused pull requests are easiest to review.

## Setup

There is nothing to install: the project has no dependencies.

```bash
git clone https://github.com/hvilleg-dev/gh-portfolio-metrics.git
cd gh-portfolio-metrics
npm test
node bin/gh-portfolio-metrics.js summary octocat
```

You need Node.js 20 or newer.

## Making changes

1. Create a branch: `git checkout -b feat/new-metric`.
2. Add or update tests in `tests/`. They use the built-in `node:test` runner and a fake `fetch`, so they never call GitHub.
3. Run `npm test`.
4. Use [Conventional Commits](https://www.conventionalcommits.org/): `feat: add language bytes`, `fix: handle empty users`.
5. Open a pull request against `master`. CI runs on Linux, Windows and macOS with Node.js 20, 22 and 24.

## Where things live

- `src/fetcher.js` reads repositories and the user profile from the GitHub API.
- `src/analyzer.js` turns them into metrics.
- `src/report.js` writes the markdown report and the terminal summary.
- `src/cli.js` is the command, `src/action.js` the GitHub Action.

Please keep the project free of runtime dependencies.

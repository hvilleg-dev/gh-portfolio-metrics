# Changelog

## [2.0.0] - 2026-12-31

### Fixed

- The `gh-portfolio-metrics` command now exists. In 1.0.0 the package pointed to a file that was missing.
- Reports use real data from the GitHub API. 1.0.0 showed fixed example numbers.
- CI now runs on the `master` branch, on Linux, Windows and macOS with Node.js 20, 22 and 24, and also runs the CLI and the Action against the real GitHub API.
- The GitHub Action works: it pointed to a `dist/action.js` file that didn't exist.

### Changed

- `report <username>` and `summary <username>` replace `collect <token>`. The old form still works with a notice.
- The token goes in `GITHUB_TOKEN` or `GH_TOKEN` (or `--token`) and is optional.
- Forks are left out unless you pass `--include-forks`.
- Removed the "closed issues" count, which was never real.
- No dependencies. Requires Node.js 20 or newer.
- Removed the automatic npm release on push. Releases to npm are done by hand.

### Added

- Markdown report with summary, top repositories, languages, licenses, topics and recent activity.
- `--json` and `--output` options.
- README in English and Spanish, security policy, code of conduct.

## [1.0.0] - 2026-11-03

### Added

- Initial release with core metrics collection
- `collect` command for portfolio analytics
- `summary` command for quick overview
- Markdown report generation
- GitHub Action ready
- Full TypeScript implementation
- Jest tests with 80%+ coverage
- GitHub Actions CI/CD pipeline
- MIT License

[1.0.0]: https://github.com/hvilleg-dev/gh-portfolio-metrics/releases/tag/v1.0.0

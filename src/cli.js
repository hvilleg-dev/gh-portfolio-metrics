'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { version } = require('../package.json');
const { fetchAllRepos, fetchUser } = require('./fetcher');
const { analyzeRepos } = require('./analyzer');
const { formatMarkdown, formatSummary } = require('./report');

const HELP = `gh-portfolio-metrics ${version}

Metrics for the public repositories of any GitHub user: stars, forks,
languages, licenses, topics and recent activity, straight from the GitHub API.

Usage:
  gh-portfolio-metrics report <username> [options]   Markdown report
  gh-portfolio-metrics summary <username> [options]  Short summary in the terminal

Options:
  -o, --output <file>   Write the report to a file instead of the terminal
      --json            Print the metrics as JSON
      --include-forks   Count forked repositories too (left out by default)
      --token <token>   GitHub token (better: set GITHUB_TOKEN or GH_TOKEN)
  -h, --help            Show this help
  -v, --version         Show the version

A token is optional. Without one, GitHub allows 60 requests an hour.

Examples:
  npx github:hvilleg-dev/gh-portfolio-metrics summary torvalds
  GITHUB_TOKEN=... gh-portfolio-metrics report hvilleg-dev -o PORTFOLIO.md
`;

class UsageError extends Error {}

function parseArgs(argv) {
  const opts = { positionals: [], json: false, includeForks: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const takeValue = () => {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('-')) throw new UsageError(`${arg} needs a value.`);
      i += 1;
      return value;
    };
    if (arg === '-h' || arg === '--help') opts.help = true;
    else if (arg === '-v' || arg === '--version') opts.version = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--include-forks') opts.includeForks = true;
    else if (arg === '-o' || arg === '--output') opts.output = takeValue();
    else if (arg === '--token') opts.token = takeValue();
    else if (arg === '--username') opts.username = takeValue();
    else if (arg.startsWith('-')) throw new UsageError(`Unknown option: ${arg}`);
    else opts.positionals.push(arg);
  }
  return opts;
}

/**
 * Resolve the command and username. `collect` is kept for version 1.0.0
 * users: `collect <token> --username <user>` still works.
 */
function resolveCommand(opts, stderr) {
  const [command, first] = opts.positionals;
  if (opts.positionals.length > 2) throw new UsageError('Too many arguments.');
  if (command === 'collect') {
    stderr.write('Note: "collect" is deprecated. Use "report <username>".\n');
    if (opts.username) return { command: 'report', username: opts.username, legacyToken: first };
    return { command: 'report', username: first };
  }
  if (command !== 'report' && command !== 'summary') {
    throw new UsageError(command ? `Unknown command: ${command}` : 'Missing command.');
  }
  return { command, username: first || opts.username };
}

/**
 * Run the CLI. Returns the exit code.
 * @param {string[]} argv arguments after the program name
 * @param {{ env?: object, stdout?: object, stderr?: object, fetchImpl?: Function, now?: number }} [io]
 */
async function main(argv, io = {}) {
  const env = io.env || process.env;
  const stdout = io.stdout || process.stdout;
  const stderr = io.stderr || process.stderr;

  let opts;
  let resolved;
  try {
    opts = parseArgs(argv);
    if (opts.help) {
      stdout.write(HELP);
      return 0;
    }
    if (opts.version) {
      stdout.write(`${version}\n`);
      return 0;
    }
    resolved = resolveCommand(opts, stderr);
    if (!resolved.username) throw new UsageError('Missing GitHub username.');
  } catch (err) {
    if (err instanceof UsageError) {
      stderr.write(`Error: ${err.message}\n\n${HELP}`);
      return 2;
    }
    throw err;
  }

  const token = opts.token || resolved.legacyToken || env.GITHUB_TOKEN || env.GH_TOKEN || undefined;
  const { username, command } = resolved;

  try {
    const fetchOpts = { token, includeForks: opts.includeForks, fetchImpl: io.fetchImpl };
    const [repos, user] = await Promise.all([fetchAllRepos(username, fetchOpts), fetchUser(username, fetchOpts)]);
    const metrics = analyzeRepos(repos, { now: io.now });

    let output;
    if (opts.json) output = `${JSON.stringify({ username, ...metrics }, null, 2)}\n`;
    else if (command === 'summary') output = formatSummary(username, metrics);
    else output = formatMarkdown(username, metrics, { user, generatedAt: io.now ? new Date(io.now) : new Date() });

    if (opts.output) {
      const file = path.resolve(opts.output);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, output, 'utf8');
      stderr.write(`Saved ${metrics.repoCount} repositories to ${opts.output}\n`);
    } else {
      stdout.write(output);
    }
    return 0;
  } catch (err) {
    stderr.write(`Error: ${err.message}\n`);
    return 1;
  }
}

module.exports = { main, parseArgs, HELP };

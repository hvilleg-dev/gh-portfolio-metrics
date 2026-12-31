'use strict';

// Entry point for the GitHub Action (see action.yml). No dependencies:
// inputs come from INPUT_* variables and outputs go to $GITHUB_OUTPUT.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { getPortfolioMetrics, formatMarkdown } = require('./index');

function writeOutputs(file, outputs) {
  const chunks = [];
  for (const [name, value] of Object.entries(outputs)) {
    const text = String(value);
    if (text.includes('\n')) {
      const delimiter = `EOF_${crypto.randomBytes(8).toString('hex')}`;
      chunks.push(`${name}<<${delimiter}\n${text}\n${delimiter}\n`);
    } else {
      chunks.push(`${name}=${text}\n`);
    }
  }
  fs.appendFileSync(file, chunks.join(''), 'utf8');
}

async function run(env = process.env, { fetchImpl, now } = {}) {
  const username = (env.INPUT_USERNAME || env.GITHUB_REPOSITORY_OWNER || '').trim();
  if (!username) throw new Error('Set the "username" input.');
  const token = (env.INPUT_GITHUB_TOKEN || '').trim() || undefined;
  const includeForks = String(env.INPUT_INCLUDE_FORKS || 'false').toLowerCase() === 'true';
  const outputFile = (env.INPUT_OUTPUT_FILE || 'PORTFOLIO_METRICS.md').trim();

  const { user, metrics } = await getPortfolioMetrics(username, { token, includeForks, fetchImpl });
  const report = formatMarkdown(username, metrics, { user, generatedAt: now ? new Date(now) : new Date() });

  const target = path.resolve(env.GITHUB_WORKSPACE || process.cwd(), outputFile);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, report, 'utf8');

  const outputs = {
    'repo-count': metrics.repoCount,
    'total-stars': metrics.totalStars,
    'total-forks': metrics.totalForks,
    'report-file': outputFile,
    metrics: JSON.stringify({ username, ...metrics }),
    report,
  };
  if (env.GITHUB_OUTPUT) writeOutputs(env.GITHUB_OUTPUT, outputs);
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${report}\n`, 'utf8');
  return { metrics, report, target };
}

if (require.main === module) {
  run().then(
    ({ metrics, target }) => {
      process.stdout.write(`Wrote ${metrics.repoCount} repositories to ${target}\n`);
    },
    (err) => {
      process.stdout.write(`::error::${err.message}\n`);
      process.exitCode = 1;
    }
  );
}

module.exports = { run, writeOutputs };

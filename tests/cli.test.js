'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { main, parseArgs } = require('../src/cli');
const { version } = require('../package.json');
const { NOW, repo, fakeFetch, sink } = require('./helpers');

const BIN = path.join(__dirname, '..', 'bin', 'gh-portfolio-metrics.js');

async function run(args, { env = {}, fetchImpl = fakeFetch({ pages: [[repo('alpha', { stargazers_count: 2 })]] }) } = {}) {
  const stdout = sink();
  const stderr = sink();
  const code = await main(args, { env, stdout, stderr, fetchImpl, now: NOW });
  return { code, out: stdout.text, err: stderr.text, fetchImpl };
}

test('the installed command exists and starts', () => {
  const res = spawnSync(process.execPath, [BIN, '--version'], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  assert.equal(res.stdout.trim(), version);
  const pkg = require('../package.json');
  assert.ok(fs.existsSync(path.join(__dirname, '..', pkg.bin['gh-portfolio-metrics'])));
});

test('bad usage exits with code 2 and shows help', () => {
  const res = spawnSync(process.execPath, [BIN, 'report'], { encoding: 'utf8' });
  assert.equal(res.status, 2);
  assert.match(res.stderr, /Missing GitHub username/);
});

test('parseArgs reads options', () => {
  const o = parseArgs(['report', 'octo', '-o', 'x.md', '--json', '--include-forks', '--token', 't']);
  assert.deepEqual(o.positionals, ['report', 'octo']);
  assert.equal(o.output, 'x.md');
  assert.equal(o.json, true);
  assert.equal(o.includeForks, true);
  assert.equal(o.token, 't');
  assert.throws(() => parseArgs(['--output']), /needs a value/);
  assert.throws(() => parseArgs(['--nope']), /Unknown option/);
});

test('help and version', async () => {
  assert.match((await run(['--help'])).out, /Usage:/);
  assert.equal((await run(['-v'])).out.trim(), version);
});

test('report prints markdown with real data', async () => {
  const { code, out } = await run(['report', 'octo']);
  assert.equal(code, 0);
  assert.match(out, /# GitHub portfolio metrics: Octo Cat \(@octo\)/);
  assert.match(out, /\[alpha\]/);
});

test('summary prints the key numbers', async () => {
  const { code, out } = await run(['summary', 'octo']);
  assert.equal(code, 0);
  assert.match(out, /Stars\s+2/);
});

test('--json prints metrics', async () => {
  const { out } = await run(['summary', 'octo', '--json']);
  const data = JSON.parse(out);
  assert.equal(data.username, 'octo');
  assert.equal(data.totalStars, 2);
});

test('--output writes a file', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gpm-'));
  const file = path.join(dir, 'nested', 'report.md');
  const { code, out, err } = await run(['report', 'octo', '--output', file]);
  assert.equal(code, 0);
  assert.equal(out, '');
  assert.match(err, /Saved 1 repositories/);
  assert.match(fs.readFileSync(file, 'utf8'), /## Top repositories/);
});

test('token comes from GITHUB_TOKEN or GH_TOKEN', async () => {
  const a = await run(['summary', 'octo'], { env: { GITHUB_TOKEN: 'one' } });
  assert.equal(a.fetchImpl.calls[0].headers.Authorization, 'Bearer one');
  const b = await run(['summary', 'octo'], { env: { GH_TOKEN: 'two' } });
  assert.equal(b.fetchImpl.calls[0].headers.Authorization, 'Bearer two');
});

test('version 1 "collect <token> --username" still works', async () => {
  const { code, err, fetchImpl, out } = await run(['collect', 'legacy-token', '--username', 'octo']);
  assert.equal(code, 0);
  assert.match(err, /deprecated/);
  assert.match(fetchImpl.calls[0].url, /users\/octo\/repos/);
  assert.equal(fetchImpl.calls[0].headers.Authorization, 'Bearer legacy-token');
  assert.match(out, /# GitHub portfolio metrics/);
});

test('API errors exit with code 1 and a clear message', async () => {
  const { code, err } = await run(['report', 'ghost'], { fetchImpl: fakeFetch({ status: 404 }) });
  assert.equal(code, 1);
  assert.match(err, /not found/);
});

test('unknown command exits with code 2', async () => {
  assert.equal((await run(['explode', 'octo'])).code, 2);
});

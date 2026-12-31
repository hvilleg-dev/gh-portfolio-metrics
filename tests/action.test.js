'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../src/action');
const { NOW, repo, fakeFetch } = require('./helpers');

test('action writes the report and its outputs', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gpm-action-'));
  const outputFile = path.join(dir, 'outputs.txt');
  const summaryFile = path.join(dir, 'summary.md');
  const env = {
    INPUT_USERNAME: 'octo',
    INPUT_GITHUB_TOKEN: 'tok',
    INPUT_OUTPUT_FILE: 'reports/metrics.md',
    INPUT_INCLUDE_FORKS: 'false',
    GITHUB_WORKSPACE: dir,
    GITHUB_OUTPUT: outputFile,
    GITHUB_STEP_SUMMARY: summaryFile,
  };
  const fetchImpl = fakeFetch({ pages: [[repo('alpha', { stargazers_count: 4, forks_count: 1 }), repo('f', { fork: true })]] });
  await run(env, { fetchImpl, now: NOW });

  const report = fs.readFileSync(path.join(dir, 'reports', 'metrics.md'), 'utf8');
  assert.match(report, /## Top repositories/);
  const outputs = fs.readFileSync(outputFile, 'utf8');
  assert.match(outputs, /^repo-count=1$/m);
  assert.match(outputs, /^total-stars=4$/m);
  assert.match(outputs, /^total-forks=1$/m);
  assert.match(outputs, /^report-file=reports\/metrics.md$/m);
  assert.match(outputs, /^report<<EOF_[0-9a-f]+$/m);
  assert.match(fs.readFileSync(summaryFile, 'utf8'), /GitHub portfolio metrics/);
  assert.equal(fetchImpl.calls[0].headers.Authorization, 'Bearer tok');
});

test('action needs a username', async () => {
  await assert.rejects(run({}, { fetchImpl: fakeFetch() }), /username/);
});

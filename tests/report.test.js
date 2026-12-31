'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { analyzeRepos } = require('../src/analyzer');
const { formatMarkdown, formatSummary, cell } = require('../src/report');
const { NOW, repo } = require('./helpers');

const metrics = analyzeRepos(
  [
    repo('alpha', { stargazers_count: 3, topics: ['cli'], description: 'Has a | pipe\nand a newline' }),
    repo('beta', { language: 'Python', stargazers_count: 1 }),
  ],
  { now: NOW }
);

test('markdown report has every section', () => {
  const md = formatMarkdown('octo', metrics, { user: { name: 'Octo Cat', followers: 7 }, generatedAt: new Date(NOW) });
  assert.match(md, /^# GitHub portfolio metrics: Octo Cat \(@octo\)/);
  assert.match(md, /Generated on 2026-12-31/);
  for (const heading of ['## Summary', '## Top repositories', '## Languages', '## Licenses', '## Top topics', '## Updated in the last 30 days']) {
    assert.ok(md.includes(heading), heading);
  }
  assert.match(md, /\| Stars \| 4 \|/);
  assert.match(md, /\| Followers \| 7 \|/);
  assert.match(md, /\[alpha\]\(https:\/\/github.com\/octo\/alpha\) \| 3 \|/);
  assert.match(md, /\| JavaScript \| 1 \| 50% \|/);
});

test('table cells are escaped and shortened', () => {
  assert.equal(cell('a | b\nc'), 'a \\| b c');
  assert.equal(cell(''), '—');
  assert.equal(cell('x'.repeat(100), 10).length, 10);
  const md = formatMarkdown('octo', metrics, { generatedAt: new Date(NOW) });
  assert.ok(md.includes('Has a \\| pipe and a newline'));
});

test('no repositories gives a short report', () => {
  const md = formatMarkdown('empty', analyzeRepos([], { now: NOW }), { generatedAt: new Date(NOW) });
  assert.match(md, /No public repositories found/);
  assert.ok(!md.includes('## Top repositories'));
});

test('summary is plain text with the key numbers', () => {
  const text = formatSummary('octo', metrics);
  assert.match(text, /GitHub portfolio of @octo/);
  assert.match(text, /Public repositories\s+2/);
  assert.match(text, /Stars\s+4/);
  assert.match(text, /Most starred\s+alpha \(3\)/);
  assert.match(text, /Top languages\s+JavaScript 50%, Python 50%/);
});

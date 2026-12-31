'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { analyzeRepos } = require('../src/analyzer');
const { NOW, repo } = require('./helpers');

test('empty input gives zeroed metrics', () => {
  const m = analyzeRepos([], { now: NOW });
  assert.equal(m.repoCount, 0);
  assert.equal(m.totalStars, 0);
  assert.equal(m.averageStarsPerRepo, 0);
  assert.deepEqual(m.topRepos, []);
  assert.deepEqual(analyzeRepos(undefined).languageDistribution, {});
});

test('totals come from the real API fields', () => {
  const m = analyzeRepos(
    [
      repo('a', { stargazers_count: 10, forks_count: 2, open_issues_count: 1 }),
      repo('b', { stargazers_count: 5, forks_count: 1, open_issues_count: 3 }),
    ],
    { now: NOW }
  );
  assert.equal(m.repoCount, 2);
  assert.equal(m.totalStars, 15);
  assert.equal(m.totalForks, 3);
  assert.equal(m.totalOpenIssues, 4);
  assert.equal(m.averageStarsPerRepo, 7.5);
});

test('languages, licenses and topics are counted', () => {
  const m = analyzeRepos(
    [
      repo('a', { language: 'TypeScript', topics: ['cli', 'ai'] }),
      repo('b', { language: 'TypeScript', topics: ['cli'], license: null }),
      repo('c', { language: null }),
    ],
    { now: NOW }
  );
  assert.deepEqual(m.languageDistribution, { TypeScript: 2, Unknown: 1 });
  assert.deepEqual(m.licenseDistribution, { MIT: 2, None: 1 });
  assert.deepEqual(m.topicFrequency, { cli: 2, ai: 1 });
});

test('top repositories are sorted by stars, then forks', () => {
  const m = analyzeRepos(
    [
      repo('low', { stargazers_count: 1 }),
      repo('high', { stargazers_count: 9 }),
      repo('tie-more-forks', { stargazers_count: 1, forks_count: 4 }),
    ],
    { now: NOW }
  );
  assert.deepEqual(m.topRepos.map((r) => r.name), ['high', 'tie-more-forks', 'low']);
});

test('top list is capped', () => {
  const many = Array.from({ length: 15 }, (_, i) => repo(`r${i}`, { stargazers_count: i }));
  assert.equal(analyzeRepos(many, { now: NOW }).topRepos.length, 10);
  assert.equal(analyzeRepos(many, { now: NOW, top: 3 }).topRepos.length, 3);
});

test('recently updated only keeps the last 30 days, newest first', () => {
  const m = analyzeRepos(
    [
      repo('old', { pushed_at: '2026-10-01T00:00:00Z' }),
      repo('new', { pushed_at: '2026-12-30T00:00:00Z' }),
      repo('mid', { pushed_at: '2026-12-10T00:00:00Z' }),
      repo('never', { pushed_at: null }),
    ],
    { now: NOW }
  );
  assert.deepEqual(m.recentlyUpdated.map((r) => r.name), ['new', 'mid']);
});

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchAllRepos, fetchUser, GitHubError } = require('../src/fetcher');
const { repo, fakeFetch } = require('./helpers');

test('follows pagination and leaves out forks and private repos', async () => {
  const fetchImpl = fakeFetch({
    pages: [
      [repo('a'), repo('fork', { fork: true })],
      [repo('b'), repo('secret', { private: true })],
    ],
  });
  const repos = await fetchAllRepos('octo', { fetchImpl });
  assert.deepEqual(repos.map((r) => r.name), ['a', 'b']);
  assert.equal(fetchImpl.calls.length, 2);
  assert.match(fetchImpl.calls[0].url, /users\/octo\/repos\?type=owner&per_page=100/);
});

test('includeForks keeps forks', async () => {
  const fetchImpl = fakeFetch({ pages: [[repo('a'), repo('fork', { fork: true })]] });
  const repos = await fetchAllRepos('octo', { fetchImpl, includeForks: true });
  assert.equal(repos.length, 2);
});

test('sends the token only when there is one', async () => {
  const withToken = fakeFetch({ pages: [[]] });
  await fetchAllRepos('octo', { fetchImpl: withToken, token: 'abc' });
  assert.equal(withToken.calls[0].headers.Authorization, 'Bearer abc');

  const without = fakeFetch({ pages: [[]] });
  await fetchAllRepos('octo', { fetchImpl: without });
  assert.equal(without.calls[0].headers.Authorization, undefined);
});

test('usernames are escaped in the URL', async () => {
  const fetchImpl = fakeFetch({ pages: [[]] });
  await fetchAllRepos('a/b', { fetchImpl });
  assert.match(fetchImpl.calls[0].url, /users\/a%2Fb\/repos/);
});

test('clear errors for missing users, bad tokens and rate limits', async () => {
  await assert.rejects(fetchAllRepos('ghost', { fetchImpl: fakeFetch({ status: 404 }) }), /not found/);
  await assert.rejects(fetchAllRepos('octo', { fetchImpl: fakeFetch({ status: 401 }) }), /token/);
  await assert.rejects(
    fetchAllRepos('octo', { fetchImpl: fakeFetch({ status: 403, rateLimited: true }) }),
    /rate limit/
  );
  await assert.rejects(fetchAllRepos('octo', { fetchImpl: fakeFetch({ status: 500 }) }), (err) => {
    assert.ok(err instanceof GitHubError);
    assert.equal(err.status, 500);
    return true;
  });
  await assert.rejects(fetchAllRepos('', { fetchImpl: fakeFetch() }), /username is required/);
});

test('fetchUser returns the profile, or null on errors other than 404', async () => {
  assert.equal((await fetchUser('octo', { fetchImpl: fakeFetch() })).name, 'Octo Cat');
  assert.equal(await fetchUser('octo', { fetchImpl: fakeFetch({ status: 500 }) }), null);
  await assert.rejects(fetchUser('ghost', { fetchImpl: fakeFetch({ status: 404 }) }), /not found/);
});

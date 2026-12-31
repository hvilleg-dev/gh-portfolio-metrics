'use strict';

const { version } = require('../package.json');

const BASE_URL = 'https://api.github.com';
const USER_AGENT = `gh-portfolio-metrics/${version}`;

class GitHubError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
  }
}

function buildHeaders(token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': USER_AGENT,
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function request(url, { token, fetchImpl = globalThis.fetch } = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('fetch is not available. Use Node.js 20 or newer.');
  }
  const res = await fetchImpl(url, { headers: buildHeaders(token) });
  if (res.ok) return res;

  const remaining = res.headers && res.headers.get ? res.headers.get('x-ratelimit-remaining') : null;
  if (res.status === 404) {
    throw new GitHubError('GitHub user not found.', 404);
  }
  if (res.status === 401) {
    throw new GitHubError('GitHub rejected the token (401). Check GITHUB_TOKEN.', 401);
  }
  if ((res.status === 403 || res.status === 429) && remaining === '0') {
    throw new GitHubError(
      'GitHub API rate limit reached. Set GITHUB_TOKEN (or pass --token) to get a higher limit.',
      res.status
    );
  }
  throw new GitHubError(`GitHub API error: ${res.status} ${res.statusText || ''}`.trim(), res.status);
}

/**
 * Fetch every public repository owned by a user, following pagination.
 * Forks are left out unless includeForks is true.
 */
async function fetchAllRepos(username, { token, includeForks = false, fetchImpl } = {}) {
  if (!username) throw new Error('A GitHub username is required.');
  const repos = [];
  let page = 1;

  for (;;) {
    const url =
      `${BASE_URL}/users/${encodeURIComponent(username)}/repos` +
      `?type=owner&per_page=100&sort=updated&page=${page}`;
    const res = await request(url, { token, fetchImpl });
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    repos.push(...batch);

    const link = (res.headers && res.headers.get && res.headers.get('link')) || '';
    if (!link.includes('rel="next"')) break;
    page += 1;
  }

  return repos.filter((r) => !r.private && (includeForks || !r.fork));
}

/** Fetch the public profile of a user. Returns null when it can't be read. */
async function fetchUser(username, { token, fetchImpl } = {}) {
  try {
    const res = await request(`${BASE_URL}/users/${encodeURIComponent(username)}`, { token, fetchImpl });
    return await res.json();
  } catch (err) {
    if (err instanceof GitHubError && err.status === 404) throw err;
    return null;
  }
}

module.exports = { fetchAllRepos, fetchUser, GitHubError, BASE_URL };

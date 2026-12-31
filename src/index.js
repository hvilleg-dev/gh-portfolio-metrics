'use strict';

const { fetchAllRepos, fetchUser, GitHubError } = require('./fetcher');
const { analyzeRepos } = require('./analyzer');
const { formatMarkdown, formatSummary } = require('./report');

/**
 * Fetch and analyze the public repositories of a GitHub user.
 * @param {string} username
 * @param {{ token?: string, includeForks?: boolean, fetchImpl?: Function }} [options]
 */
async function getPortfolioMetrics(username, options = {}) {
  const [repos, user] = await Promise.all([fetchAllRepos(username, options), fetchUser(username, options)]);
  return { username, user, metrics: analyzeRepos(repos) };
}

module.exports = {
  getPortfolioMetrics,
  fetchAllRepos,
  fetchUser,
  analyzeRepos,
  formatMarkdown,
  formatSummary,
  GitHubError,
};

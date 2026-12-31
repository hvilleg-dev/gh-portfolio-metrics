'use strict';

const DAY_MS = 24 * 60 * 60 * 1000;

function countBy(items, keyOf) {
  const counts = {};
  for (const item of items) {
    const key = keyOf(item);
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

/**
 * Turn the repositories returned by the GitHub API into portfolio metrics.
 * @param {object[]} repos repositories as returned by GET /users/{user}/repos
 * @param {{ now?: number, recentDays?: number, top?: number }} [options]
 */
function analyzeRepos(repos, { now = Date.now(), recentDays = 30, top = 10 } = {}) {
  const list = Array.isArray(repos) ? repos : [];
  const totalStars = list.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = list.reduce((sum, r) => sum + (r.forks_count || 0), 0);
  const totalOpenIssues = list.reduce((sum, r) => sum + (r.open_issues_count || 0), 0);

  const languageDistribution = countBy(list, (r) => r.language || 'Unknown');
  const licenseDistribution = countBy(list, (r) => (r.license && r.license.spdx_id) || 'None');

  const topicFrequency = {};
  for (const repo of list) {
    for (const topic of repo.topics || []) {
      topicFrequency[topic] = (topicFrequency[topic] || 0) + 1;
    }
  }

  const topRepos = [...list]
    .sort(
      (a, b) =>
        (b.stargazers_count || 0) - (a.stargazers_count || 0) ||
        (b.forks_count || 0) - (a.forks_count || 0) ||
        String(b.pushed_at || '').localeCompare(String(a.pushed_at || ''))
    )
    .slice(0, top)
    .map((r) => ({
      name: r.name,
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      language: r.language || '—',
      description: r.description || '',
      url: r.html_url,
    }));

  const since = now - recentDays * DAY_MS;
  const recentlyUpdated = list
    .filter((r) => r.pushed_at && Date.parse(r.pushed_at) >= since)
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .slice(0, top)
    .map((r) => ({ name: r.name, pushedAt: r.pushed_at, language: r.language || '—', url: r.html_url }));

  return {
    repoCount: list.length,
    totalStars,
    totalForks,
    totalOpenIssues,
    averageStarsPerRepo: list.length > 0 ? +(totalStars / list.length).toFixed(1) : 0,
    languageDistribution,
    licenseDistribution,
    topRepos,
    recentlyUpdated,
    recentDays,
    topicFrequency,
  };
}

module.exports = { analyzeRepos };

'use strict';

/** Make text safe to put inside a markdown table cell. */
function cell(text, max = 80) {
  let value = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if (value.length > max) value = `${value.slice(0, max - 1).trimEnd()}…`;
  return value.replace(/\\/g, '\\\\').replace(/\|/g, '\\|') || '—';
}

const num = (n) => Number(n || 0).toLocaleString('en-US');

function sortedEntries(counts) {
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function percent(part, total) {
  return total > 0 ? `${Math.round((part / total) * 100)}%` : '0%';
}

/**
 * Build the markdown report.
 * @param {string} username
 * @param {ReturnType<import('./analyzer').analyzeRepos>} m metrics
 * @param {{ user?: object|null, generatedAt?: Date }} [options]
 */
function formatMarkdown(username, m, { user = null, generatedAt = new Date() } = {}) {
  const lines = [];
  const name = user && user.name ? `${user.name} (@${username})` : `@${username}`;
  lines.push(`# GitHub portfolio metrics: ${name}`, '');
  lines.push(`Generated on ${generatedAt.toISOString().slice(0, 10)} from the GitHub API.`, '');

  lines.push('## Summary', '', '| Metric | Value |', '|---|---:|');
  lines.push(`| Public repositories | ${num(m.repoCount)} |`);
  lines.push(`| Stars | ${num(m.totalStars)} |`);
  lines.push(`| Forks | ${num(m.totalForks)} |`);
  lines.push(`| Open issues and pull requests | ${num(m.totalOpenIssues)} |`);
  lines.push(`| Average stars per repository | ${num(m.averageStarsPerRepo)} |`);
  if (user && typeof user.followers === 'number') lines.push(`| Followers | ${num(user.followers)} |`);
  lines.push('');

  if (m.repoCount === 0) {
    lines.push('No public repositories found.', '');
    return lines.join('\n');
  }

  lines.push('## Top repositories', '', '| Repository | Stars | Forks | Language | Description |', '|---|---:|---:|---|---|');
  for (const r of m.topRepos) {
    const repoName = r.url ? `[${cell(r.name)}](${r.url})` : cell(r.name);
    lines.push(`| ${repoName} | ${num(r.stars)} | ${num(r.forks)} | ${cell(r.language)} | ${cell(r.description)} |`);
  }
  lines.push('');

  lines.push('## Languages', '', '| Language | Repositories | Share |', '|---|---:|---:|');
  for (const [lang, count] of sortedEntries(m.languageDistribution)) {
    lines.push(`| ${cell(lang)} | ${count} | ${percent(count, m.repoCount)} |`);
  }
  lines.push('');

  lines.push('## Licenses', '', '| License | Repositories |', '|---|---:|');
  for (const [license, count] of sortedEntries(m.licenseDistribution)) {
    lines.push(`| ${cell(license)} | ${count} |`);
  }
  lines.push('');

  const topics = sortedEntries(m.topicFrequency).slice(0, 15);
  if (topics.length > 0) {
    lines.push('## Top topics', '', topics.map(([t, c]) => `\`${t}\` (${c})`).join(' · '), '');
  }

  lines.push(`## Updated in the last ${m.recentDays} days`, '');
  if (m.recentlyUpdated.length === 0) {
    lines.push('No repository was updated in this period.', '');
  } else {
    for (const r of m.recentlyUpdated) {
      const repoName = r.url ? `[${r.name}](${r.url})` : r.name;
      lines.push(`- ${repoName}, ${r.pushedAt.slice(0, 10)} (${r.language})`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/** Short plain-text summary for the terminal. */
function formatSummary(username, m) {
  const languages = sortedEntries(m.languageDistribution)
    .slice(0, 3)
    .map(([lang, count]) => `${lang} ${percent(count, m.repoCount)}`)
    .join(', ');
  const best = m.topRepos[0];
  const rows = [
    ['Public repositories', num(m.repoCount)],
    ['Stars', num(m.totalStars)],
    ['Forks', num(m.totalForks)],
    ['Open issues and PRs', num(m.totalOpenIssues)],
    [`Updated (${m.recentDays} days)`, num(m.recentlyUpdated.length)],
  ];
  if (languages) rows.push(['Top languages', languages]);
  if (best) rows.push(['Most starred', `${best.name} (${num(best.stars)})`]);
  const out = [`GitHub portfolio of @${username}`, ...rows.map(([k, v]) => `  ${k.padEnd(21)}${v}`)];
  return `${out.join('\n')}\n`;
}

module.exports = { formatMarkdown, formatSummary, cell };

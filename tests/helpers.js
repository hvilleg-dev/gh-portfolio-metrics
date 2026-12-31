'use strict';

const NOW = Date.parse('2026-12-31T12:00:00Z');

function repo(name, extra = {}) {
  return {
    name,
    html_url: `https://github.com/octo/${name}`,
    private: false,
    fork: false,
    stargazers_count: 0,
    forks_count: 0,
    open_issues_count: 0,
    language: 'JavaScript',
    license: { spdx_id: 'MIT' },
    topics: [],
    pushed_at: '2026-12-20T10:00:00Z',
    description: `${name} description`,
    ...extra,
  };
}

/** A fake fetch that serves pages of repos and a user profile. */
function fakeFetch({ pages = [[]], user = { login: 'octo', name: 'Octo Cat', followers: 7 }, status, rateLimited } = {}) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, headers: init.headers });
    const headers = new Map();
    if (status) {
      if (rateLimited) headers.set('x-ratelimit-remaining', '0');
      return { ok: false, status, statusText: 'Error', headers, json: async () => ({}) };
    }
    if (/\/repos\?/.test(url)) {
      const page = Number(new URL(url).searchParams.get('page'));
      if (page < pages.length) headers.set('link', `<https://api.github.com/x?page=${page + 1}>; rel="next"`);
      return { ok: true, status: 200, headers, json: async () => pages[page - 1] || [] };
    }
    return { ok: true, status: 200, headers, json: async () => user };
  };
  impl.calls = calls;
  return impl;
}

function sink() {
  const s = { text: '', write(chunk) { s.text += chunk; return true; } };
  return s;
}

module.exports = { NOW, repo, fakeFetch, sink };

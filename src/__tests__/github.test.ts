/// <reference types="jest" />
import { languagesToSkills } from '@/lib/catalog';
import { fetchGithubStats, GithubError, gradeFor, isValidUsername, topLanguages } from '@/lib/github';

function mockFetch(routes: Record<string, { status?: number; body: unknown }>) {
  return jest.fn(async (url: string) => {
    const key = Object.keys(routes).find((k) => url.includes(k));
    const r = key ? routes[key] : { status: 404, body: {} };
    return { ok: (r.status ?? 200) < 400, status: r.status ?? 200, json: async () => r.body } as Response;
  }) as unknown as typeof fetch;
}

const user = {
  login: 'octo',
  name: 'Octo Cat',
  avatar_url: 'https://example.com/a.png',
  bio: 'I code',
  public_repos: 12,
  followers: 30,
  created_at: '2019-01-01T00:00:00Z',
};
const repos = [
  { language: 'TypeScript', fork: false, stargazers_count: 10 },
  { language: 'TypeScript', fork: false, stargazers_count: 5 },
  { language: 'Python', fork: false, stargazers_count: 1 },
  { language: 'Go', fork: true, stargazers_count: 999 }, // forks don't count
  { language: null, fork: false, stargazers_count: 0 },
];

describe('fetchGithubStats', () => {
  it('builds stats from the public API', async () => {
    const f = mockFetch({
      '/users/octo/repos': { body: repos },
      '/users/octo': { body: user },
      'is%3Amerged': { body: { total_count: 7 } },
      '/search/issues': { body: { total_count: 9 } },
    });
    const s = await fetchGithubStats('@octo ', f);
    expect(s).toMatchObject({ login: 'octo', name: 'Octo Cat', publicRepos: 12, stars: 16, prsOpened: 9, prsMerged: 7 });
    expect(s.topLanguages).toEqual(['TypeScript', 'Python']);
    expect(s.accountYears).toBeGreaterThan(5);
    expect(['A+', 'A', 'B', 'C', 'D']).toContain(s.grade);
  });

  it('degrades gracefully when search is rate-limited', async () => {
    const f = mockFetch({
      '/users/octo/repos': { body: repos },
      '/users/octo': { body: user },
      '/search/issues': { status: 403, body: {} },
    });
    const s = await fetchGithubStats('octo', f);
    expect(s.prsOpened).toBeNull();
    expect(s.prsMerged).toBeNull();
  });

  it('reports unknown users and invalid names', async () => {
    await expect(fetchGithubStats('ghost-user-404', mockFetch({}))).rejects.toMatchObject({ kind: 'not_found' });
    await expect(fetchGithubStats('bad name!', mockFetch({}))).rejects.toBeInstanceOf(GithubError);
  });

  it('reports rate limiting on the profile call', async () => {
    await expect(fetchGithubStats('octo', mockFetch({ '/users/octo': { status: 403, body: {} } }))).rejects.toMatchObject({ kind: 'rate_limited' });
  });

  it('reports network failures', async () => {
    const f = jest.fn(async () => {
      throw new TypeError('offline');
    }) as unknown as typeof fetch;
    await expect(fetchGithubStats('octo', f)).rejects.toMatchObject({ kind: 'network' });
  });
});

it('validates usernames like GitHub does', () => {
  expect(isValidUsername('octo-cat')).toBe(true);
  expect(isValidUsername('-octo')).toBe(false);
  expect(isValidUsername('octo--cat')).toBe(false);
  expect(isValidUsername('a'.repeat(40))).toBe(false);
});

it('grades activity on a log scale', () => {
  expect(gradeFor({ publicRepos: 0, followers: 0, stars: 0, prsMerged: 0, accountYears: 0 })).toBe('D');
  expect(gradeFor({ publicRepos: 200, followers: 5000, stars: 20000, prsMerged: 800, accountYears: 12 })).toBe('A+');
});

it('ignores forks when ranking languages', () => {
  expect(topLanguages(repos)).not.toContain('Go');
});

it('maps languages to catalog skills without duplicates', () => {
  expect(languagesToSkills(['TypeScript', 'HTML', 'CSS', 'Klingon'])).toEqual(['TypeScript', 'HTML/CSS']);
});

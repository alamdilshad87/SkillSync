/**
 * Real GitHub stats from the public REST API (no token needed).
 * Unauthenticated limits: 60 core requests/hour and 10 search requests/minute,
 * so PR counts degrade gracefully to null when rate-limited.
 */
import type { GithubStats, Grade } from './types';

const API = 'https://api.github.com';
const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export class GithubError extends Error {
  constructor(
    message: string,
    public kind: 'invalid' | 'not_found' | 'rate_limited' | 'network',
  ) {
    super(message);
  }
}

export function isValidUsername(username: string): boolean {
  return USERNAME_RE.test(username.trim());
}

type Fetch = typeof fetch;

async function getJson(fetchFn: Fetch, url: string) {
  let res: Response;
  try {
    res = await fetchFn(url, { headers: { Accept: 'application/vnd.github+json' } });
  } catch {
    throw new GithubError("Couldn't reach GitHub. Check your internet connection.", 'network');
  }
  if (res.status === 404) throw new GithubError('No GitHub user with that username.', 'not_found');
  if (res.status === 403 || res.status === 429) {
    throw new GithubError('GitHub is rate-limiting requests. Please try again in a few minutes.', 'rate_limited');
  }
  if (!res.ok) throw new GithubError(`GitHub returned an error (${res.status}).`, 'network');
  return res.json();
}

async function prCount(fetchFn: Fetch, login: string, merged: boolean): Promise<number | null> {
  const q = encodeURIComponent(`author:${login} type:pr${merged ? ' is:merged' : ''}`);
  try {
    const data = await getJson(fetchFn, `${API}/search/issues?q=${q}&per_page=1`);
    return typeof data.total_count === 'number' ? data.total_count : null;
  } catch {
    return null;
  }
}

export function topLanguages(repos: { language: string | null; fork: boolean }[], max = 6): string[] {
  const counts = new Map<string, number>();
  for (const r of repos) {
    if (r.fork || !r.language) continue;
    counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, max).map(([l]) => l);
}

/** A rough, transparent activity grade. Log-scaled so huge accounts don't dominate. */
export function gradeFor(s: { publicRepos: number; followers: number; stars: number; prsMerged: number | null; accountYears: number }): Grade {
  const points =
    Math.log2(1 + s.publicRepos) * 2 +
    Math.log2(1 + s.stars) * 2 +
    Math.log2(1 + s.followers) * 1.5 +
    Math.log2(1 + (s.prsMerged ?? 0)) * 2.5 +
    Math.min(s.accountYears, 8);
  if (points >= 40) return 'A+';
  if (points >= 30) return 'A';
  if (points >= 20) return 'B';
  if (points >= 10) return 'C';
  return 'D';
}

export function gradeProgress(grade: Grade): number {
  return { 'A+': 1, A: 0.85, B: 0.65, C: 0.45, D: 0.25 }[grade];
}

export async function fetchGithubStats(username: string, fetchFn: Fetch = fetch): Promise<GithubStats> {
  const login = username.trim().replace(/^@/, '');
  if (!isValidUsername(login)) throw new GithubError('That doesn\'t look like a valid GitHub username.', 'invalid');

  const user = await getJson(fetchFn, `${API}/users/${encodeURIComponent(login)}`);
  const repos: { language: string | null; fork: boolean; stargazers_count: number }[] = await getJson(
    fetchFn,
    `${API}/users/${encodeURIComponent(login)}/repos?per_page=100&sort=pushed`,
  );
  const [prsOpened, prsMerged] = await Promise.all([prCount(fetchFn, user.login, false), prCount(fetchFn, user.login, true)]);

  const stars = repos.filter((r) => !r.fork).reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const created = new Date(user.created_at).getTime();
  const accountYears = Number.isFinite(created) ? Math.max(0, (Date.now() - created) / (365.25 * 24 * 3600 * 1000)) : 0;

  const base = {
    login: user.login as string,
    name: (user.name as string | null) ?? null,
    avatarUrl: user.avatar_url as string,
    bio: (user.bio as string | null) ?? null,
    publicRepos: user.public_repos as number,
    followers: user.followers as number,
    stars,
    topLanguages: topLanguages(repos),
    prsOpened,
    prsMerged,
    accountYears: Math.round(accountYears * 10) / 10,
  };
  return { ...base, grade: gradeFor(base), fetchedAt: new Date().toISOString() };
}

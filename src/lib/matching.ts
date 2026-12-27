/**
 * SkillSync matching: we reward *complementary* skills, not identical ones.
 * A great teammate knows what you're looking for, and needs what you know.
 */
import type { Developer, Profile, Project } from './types';

export type MatchResult = {
  score: number; // 0-100
  theyOffer: string[]; // their skills you're looking for
  youOffer: string[]; // your skills they're looking for
  sharedInterests: string[];
  reasons: string[];
};

type Person = Pick<Profile, 'role' | 'skills' | 'lookingFor' | 'interests'>;

const norm = (s: string) => s.trim().toLowerCase();
const intersect = (a: string[], b: string[]) => {
  const set = new Set(b.map(norm));
  return a.filter((x) => set.has(norm(x)));
};

// Role pairs that naturally complement each other on a team.
const COMPLEMENTARY_ROLES: [string, string][] = [
  ['Frontend Developer', 'Backend Developer'],
  ['Frontend Developer', 'UI/UX Designer'],
  ['Mobile Developer', 'Backend Developer'],
  ['Mobile Developer', 'UI/UX Designer'],
  ['Full-stack Developer', 'UI/UX Designer'],
  ['Full-stack Developer', 'DevOps Engineer'],
  ['Backend Developer', 'DevOps Engineer'],
  ['Data Scientist', 'Backend Developer'],
  ['Data Scientist', 'Frontend Developer'],
  ['ML Engineer', 'Full-stack Developer'],
  ['ML Engineer', 'Mobile Developer'],
  ['Product Manager', 'Full-stack Developer'],
  ['Product Manager', 'UI/UX Designer'],
  ['Game Developer', 'UI/UX Designer'],
  ['Blockchain Developer', 'Frontend Developer'],
];

export function rolesComplement(a: string, b: string): boolean {
  return COMPLEMENTARY_ROLES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

export function matchScore(me: Person, them: Person): MatchResult {
  const theyOffer = intersect(them.skills, me.lookingFor);
  const youOffer = intersect(me.skills, them.lookingFor);
  const sharedInterests = intersect(me.interests, them.interests);

  const offerScore = me.lookingFor.length ? theyOffer.length / me.lookingFor.length : 0;
  const needScore = them.lookingFor.length ? youOffer.length / them.lookingFor.length : 0;
  const union = new Set([...me.interests, ...them.interests].map(norm)).size;
  const interestScore = union ? sharedInterests.length / union : 0;
  const roleScore = rolesComplement(me.role, them.role) ? 1 : me.role === them.role ? 0.3 : 0.5;

  const score = Math.round(100 * (0.45 * offerScore + 0.3 * needScore + 0.15 * interestScore + 0.1 * roleScore));

  const reasons: string[] = [];
  if (theyOffer.length) reasons.push(`Knows ${listify(theyOffer)}, which you're looking for`);
  if (youOffer.length) reasons.push(`Needs your ${listify(youOffer)} skills`);
  if (rolesComplement(me.role, them.role)) reasons.push(`${them.role} + ${me.role} is a strong pairing`);
  if (sharedInterests.length) reasons.push(`You both like ${listify(sharedInterests)}`);

  return { score: Math.min(100, score), theyOffer, youOffer, sharedInterests, reasons };
}

/** Would this developer swipe right on you? Deterministic and explainable. */
export function likesBack(me: Person, them: Person): boolean {
  const r = matchScore(them, me); // from their point of view
  return r.theyOffer.length > 0 || (r.sharedInterests.length >= 2 && r.score >= 25);
}

export function rankDevelopers(me: Person, devs: Developer[]) {
  return devs
    .map((dev) => ({ dev, match: matchScore(me, dev) }))
    .sort((a, b) => b.match.score - a.match.score || a.dev.name.localeCompare(b.dev.name));
}

/** How well a developer covers what a project still needs. */
export function projectFit(project: Pick<Project, 'skillsNeeded'>, dev: Pick<Developer, 'skills'>) {
  const covered = intersect(dev.skills, project.skillsNeeded);
  const score = project.skillsNeeded.length ? Math.round((100 * covered.length) / project.skillsNeeded.length) : 0;
  return { score, covered };
}

export function searchDevelopers(devs: Developer[], query: string): Developer[] {
  const q = norm(query);
  if (!q) return devs;
  return devs.filter((d) =>
    [d.name, d.role, d.location, ...d.skills, ...d.interests].some((field) => norm(field).includes(q)),
  );
}

export function listify(items: string[], max = 3): string {
  const shown = items.slice(0, max);
  const extra = items.length - shown.length;
  if (extra > 0) return `${shown.join(', ')} +${extra}`;
  if (shown.length <= 1) return shown.join('');
  return `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}`;
}

/** Gamified "level" shown on cards, derived from activity. */
export function level(stats: { contributions: number; prsMerged: number; questionsSolved: number }): number {
  return Math.max(1, Math.min(99, Math.round(Math.sqrt(stats.contributions) + stats.prsMerged / 2 + stats.questionsSolved / 10)));
}

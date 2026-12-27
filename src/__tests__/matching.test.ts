/// <reference types="jest" />
import { likesBack, listify, matchScore, projectFit, rankDevelopers, rolesComplement, searchDevelopers } from '@/lib/matching';
import { DEMO_DEVELOPERS, developerById } from '@/lib/seed';

const me = {
  role: 'Frontend Developer',
  skills: ['React', 'TypeScript', 'Figma'],
  lookingFor: ['Node.js', 'PostgreSQL'],
  interests: ['Cricket', 'Open Source'],
};

describe('matchScore', () => {
  it('rewards complementary skills over identical ones', () => {
    const backend = { role: 'Backend Developer', skills: ['Node.js', 'PostgreSQL'], lookingFor: ['React'], interests: [] };
    const twin = { role: 'Frontend Developer', skills: ['React', 'TypeScript', 'Figma'], lookingFor: ['React'], interests: [] };
    expect(matchScore(me, backend).score).toBeGreaterThan(matchScore(me, twin).score);
  });

  it('explains why two people match', () => {
    const r = matchScore(me, developerById('d01')!); // Aarav: Node/Postgres backend who wants React
    expect(r.theyOffer).toEqual(['Node.js', 'PostgreSQL']);
    expect(r.youOffer).toEqual(['React']);
    expect(r.sharedInterests).toEqual(expect.arrayContaining(['Cricket', 'Open Source']));
    expect(r.reasons[0]).toBe("Knows Node.js and PostgreSQL, which you're looking for");
    expect(r.score).toBe(75); // 45 offer + 10 need + 10 interests + 10 role
  });

  it('is case-insensitive and stays within 0-100', () => {
    for (const dev of DEMO_DEVELOPERS) {
      const s = matchScore(me, dev).score;
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    }
    expect(matchScore({ ...me, lookingFor: ['node.js'] }, developerById('d01')!).theyOffer).toEqual(['Node.js']);
  });

  it('handles empty profiles without dividing by zero', () => {
    const empty = { role: '', skills: [], lookingFor: [], interests: [] };
    expect(matchScore(empty, empty).score).toBe(3); // only the same-role weight (0.3 x 10)
  });
});

describe('likesBack', () => {
  it('matches when you have what they are looking for', () => {
    expect(likesBack(me, developerById('d01')!)).toBe(true);
  });
  it('does not match with nothing in common', () => {
    const stranger = { role: 'Game Developer', skills: ['Unity'], lookingFor: ['Solidity'], interests: ['Cooking'] };
    expect(likesBack(stranger, developerById('d01')!)).toBe(false);
  });
});

it('ranks the deck best-first', () => {
  const ranked = rankDevelopers(me, DEMO_DEVELOPERS);
  expect(ranked).toHaveLength(DEMO_DEVELOPERS.length);
  for (let i = 1; i < ranked.length; i++) expect(ranked[i - 1].match.score).toBeGreaterThanOrEqual(ranked[i].match.score);
  expect(ranked[0].match.theyOffer.length).toBeGreaterThan(0);
});

it('searches by name, skill, role and city', () => {
  expect(searchDevelopers(DEMO_DEVELOPERS, 'solidity').map((d) => d.id)).toEqual(['d11']);
  expect(searchDevelopers(DEMO_DEVELOPERS, 'hyderabad')).toHaveLength(2);
  expect(searchDevelopers(DEMO_DEVELOPERS, '  ')).toHaveLength(DEMO_DEVELOPERS.length);
});

it('scores project fit by coverage', () => {
  expect(projectFit({ skillsNeeded: ['React', 'Node.js'] }, { skills: ['Node.js'] })).toEqual({ score: 50, covered: ['Node.js'] });
  expect(projectFit({ skillsNeeded: [] }, { skills: ['Node.js'] }).score).toBe(0);
});

it('knows complementary roles in both directions', () => {
  expect(rolesComplement('Backend Developer', 'Frontend Developer')).toBe(true);
  expect(rolesComplement('Frontend Developer', 'Backend Developer')).toBe(true);
  expect(rolesComplement('Frontend Developer', 'Frontend Developer')).toBe(false);
});

it('formats lists naturally', () => {
  expect(listify(['A'])).toBe('A');
  expect(listify(['A', 'B'])).toBe('A and B');
  expect(listify(['A', 'B', 'C', 'D'])).toBe('A, B, C +1');
});

it('seed data is consistent', () => {
  const ids = new Set(DEMO_DEVELOPERS.map((d) => d.id));
  expect(ids.size).toBe(DEMO_DEVELOPERS.length);
  for (const d of DEMO_DEVELOPERS) {
    expect(d.skills.length).toBeGreaterThan(0);
    expect(d.lookingFor.length).toBeGreaterThan(0);
  }
});

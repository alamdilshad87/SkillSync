/// <reference types="jest" />
import { profileChecklist } from '@/lib/profile';
import { DEMO_DEVELOPERS, profilePhoto } from '@/lib/seed';
import type { GithubStats, Profile } from '@/lib/types';

const base: Profile = {
  name: 'Asha',
  role: 'Frontend Developer',
  experience: 'Intermediate',
  skills: ['React'],
  lookingFor: ['Node.js'],
  interests: [],
  bio: '',
  location: '',
  github: null,
  photoUri: null,
};
const github = { avatarUrl: 'https://example.com/gh.png' } as GithubStats;

describe('profilePhoto', () => {
  it('prefers your own photo, then GitHub, then nothing', () => {
    expect(profilePhoto(base)).toBeNull();
    expect(profilePhoto({ ...base, github })).toBe('https://example.com/gh.png');
    expect(profilePhoto({ ...base, github, photoUri: 'data:image/jpeg;base64,xx' })).toBe('data:image/jpeg;base64,xx');
  });

  it('copes with profiles saved before photos existed', () => {
    const { photoUri: _drop, ...old } = base;
    expect(profilePhoto(old)).toBeNull();
  });
});

describe('profileChecklist', () => {
  it('starts mostly incomplete and suggests a photo first', () => {
    const list = profileChecklist(base);
    expect(list.filter((c) => c.done)).toHaveLength(0);
    expect(list.find((c) => !c.done)?.label).toMatch(/photo/i);
  });

  it('is complete for a filled-in profile', () => {
    const full: Profile = {
      ...base,
      github,
      bio: 'Building a campus marketplace app with friends.',
      skills: ['React', 'TypeScript', 'Figma'],
      interests: ['Cricket', 'Hackathons'],
      location: 'Pune',
    };
    expect(profileChecklist(full).every((c) => c.done)).toBe(true);
  });
});

it('every demo developer has a portrait URL', () => {
  for (const d of DEMO_DEVELOPERS) expect(d.photo).toMatch(/^https:\/\/i\.pravatar\.cc\/600\?img=\d+$/);
  expect(new Set(DEMO_DEVELOPERS.map((d) => d.photo)).size).toBe(DEMO_DEVELOPERS.length);
});

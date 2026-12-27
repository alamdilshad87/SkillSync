import type { Experience } from './catalog';

export type GithubStats = {
  login: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  publicRepos: number;
  followers: number;
  stars: number;
  topLanguages: string[];
  prsOpened: number | null; // null when GitHub's search API was rate-limited
  prsMerged: number | null;
  accountYears: number;
  grade: Grade;
  fetchedAt: string;
};

export type Grade = 'A+' | 'A' | 'B' | 'C' | 'D';

export type Profile = {
  name: string;
  role: string;
  experience: Experience;
  skills: string[];
  lookingFor: string[];
  interests: string[];
  bio: string;
  location: string;
  github: GithubStats | null;
  /** Photo you picked (a small data URI). Falls back to your GitHub avatar. */
  photoUri?: string | null;
};

/** Anyone you can match with: demo developers ship with the app. */
export type Developer = {
  id: string;
  name: string;
  role: string;
  experience: Experience;
  skills: string[];
  lookingFor: string[];
  interests: string[];
  bio: string;
  location: string;
  avatarColor: string;
  /** Portrait for the demo profile; the avatar falls back to initials if it can't load. */
  photo: string;
  githubLogin: string;
  stats: { contributions: number; prsOpened: number; prsMerged: number; questionsSolved: number };
};

export type Message = { id: string; from: 'me' | 'them'; text: string; at: string };

export type Project = {
  id: string;
  title: string;
  description: string;
  skillsNeeded: string[];
  createdAt: string;
  invited: string[];
};

export type SwipeDecision = 'like' | 'pass';

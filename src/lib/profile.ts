import { profilePhoto } from './seed';
import type { Profile } from './types';

/** What's missing from a profile, most valuable first. */
export function profileChecklist(p: Profile) {
  return [
    { done: !!profilePhoto(p), label: 'Add a profile photo' },
    { done: !!p.github, label: 'Connect GitHub to show real stats' },
    { done: p.bio.trim().length >= 20, label: 'Write a short bio about what you want to build' },
    { done: p.skills.length >= 3, label: 'List at least 3 skills you bring' },
    { done: p.interests.length >= 2, label: 'Pick 2 or more interests' },
    { done: !!p.location.trim(), label: 'Add your city' },
  ];
}

/// <reference types="jest" />
// jest.mock is hoisted above imports, and its factory must use require().
/* eslint-disable @typescript-eslint/no-require-imports, import/first */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { initialState, reducer, type State } from '@/lib/store';
import type { Profile } from '@/lib/types';

const profile: Profile = {
  name: 'Asha',
  role: 'Frontend Developer',
  experience: 'Intermediate',
  skills: ['React', 'TypeScript'],
  lookingFor: ['Node.js'],
  interests: ['Cricket'],
  bio: '',
  location: '',
  github: null,
};
const ready: State = { ...initialState, hydrated: true, onboarded: true, profile };

describe('store reducer', () => {
  it('creates a match and an opening message when they like you back', () => {
    const s = reducer(ready, { type: 'swipe', devId: 'd01', decision: 'like', at: '2026-01-01T00:00:00Z' });
    expect(s.swipes.d01).toBe('like');
    expect(s.matches).toEqual(['d01']);
    expect(s.messages.d01).toHaveLength(1);
    expect(s.messages.d01[0].from).toBe('them');
    expect(s.unread.d01).toBe(1);
  });

  it('records a pass without matching', () => {
    const s = reducer(ready, { type: 'swipe', devId: 'd01', decision: 'pass' });
    expect(s.matches).toEqual([]);
  });

  it('does not match when they would not like you back', () => {
    const s = reducer({ ...ready, profile: { ...profile, skills: ['Unity'], interests: [] } }, { type: 'swipe', devId: 'd01', decision: 'like' });
    expect(s.swipes.d01).toBe('like');
    expect(s.matches).toEqual([]);
  });

  it('only lets you message matches, and trims input', () => {
    let s = reducer(ready, { type: 'send', devId: 'd01', text: 'hi' });
    expect(s.messages.d01).toBeUndefined();
    s = reducer(reducer(ready, { type: 'swipe', devId: 'd01', decision: 'like' }), { type: 'send', devId: 'd01', text: '  hello  ' });
    expect(s.messages.d01.at(-1)).toMatchObject({ from: 'me', text: 'hello' });
    expect(reducer(s, { type: 'send', devId: 'd01', text: '   ' })).toBe(s);
  });

  it('tracks unread messages', () => {
    let s = reducer(ready, { type: 'swipe', devId: 'd01', decision: 'like' });
    s = reducer(s, { type: 'receive', devId: 'd01', text: 'ping' });
    expect(s.unread.d01).toBe(2);
    expect(reducer(s, { type: 'markRead', devId: 'd01' }).unread.d01).toBe(0);
  });

  it('unmatch removes the conversation', () => {
    let s = reducer(ready, { type: 'swipe', devId: 'd01', decision: 'like' });
    s = reducer(s, { type: 'unmatch', devId: 'd01' });
    expect(s.matches).toEqual([]);
    expect(s.messages.d01).toBeUndefined();
    expect(s.swipes.d01).toBe('pass');
  });

  it('resetSwipes brings back passed developers but keeps matches', () => {
    let s = reducer(ready, { type: 'swipe', devId: 'd01', decision: 'like' });
    s = reducer(s, { type: 'swipe', devId: 'd09', decision: 'pass' });
    s = reducer(s, { type: 'resetSwipes' });
    expect(s.swipes).toEqual({ d01: 'like' });
  });

  it('manages projects and invites idempotently', () => {
    const project = { id: 'p1', title: 'App', description: 'x'.repeat(30), skillsNeeded: ['Node.js'], createdAt: '', invited: [] };
    let s = reducer(ready, { type: 'addProject', project });
    s = reducer(s, { type: 'invite', projectId: 'p1', devId: 'd01' });
    s = reducer(s, { type: 'invite', projectId: 'p1', devId: 'd01' });
    expect(s.projects[0].invited).toEqual(['d01']);
    expect(reducer(s, { type: 'deleteProject', id: 'p1' }).projects).toEqual([]);
  });

  it('reset wipes everything but stays hydrated', () => {
    const s = reducer(reducer(ready, { type: 'swipe', devId: 'd01', decision: 'like' }), { type: 'reset' });
    expect(s).toEqual({ ...initialState, hydrated: true });
  });
});

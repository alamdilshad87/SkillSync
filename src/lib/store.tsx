/**
 * App state: a reducer persisted to AsyncStorage (works on iOS, Android and web).
 * The reducer is pure so it can be unit-tested without React.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';

import { matchScore, likesBack } from './matching';
import { demoReply, developerById, openingLine } from './seed';
import type { Message, Profile, Project, SwipeDecision } from './types';

const STORAGE_KEY = 'skillsync/state/v1';

export type State = {
  hydrated: boolean;
  onboarded: boolean;
  profile: Profile | null;
  swipes: Record<string, SwipeDecision>;
  matches: string[]; // developer ids, newest first
  messages: Record<string, Message[]>;
  unread: Record<string, number>;
  projects: Project[];
};

export const initialState: State = {
  hydrated: false,
  onboarded: false,
  profile: null,
  swipes: {},
  matches: [],
  messages: {},
  unread: {},
  projects: [],
};

export type Action =
  | { type: 'hydrate'; state: Partial<State> }
  | { type: 'saveProfile'; profile: Profile }
  | { type: 'finishOnboarding' }
  | { type: 'swipe'; devId: string; decision: SwipeDecision; at?: string }
  | { type: 'undoSwipe'; devId: string }
  | { type: 'resetSwipes' }
  | { type: 'send'; devId: string; text: string; at?: string }
  | { type: 'receive'; devId: string; text: string; at?: string }
  | { type: 'markRead'; devId: string }
  | { type: 'unmatch'; devId: string }
  | { type: 'addProject'; project: Project }
  | { type: 'deleteProject'; id: string }
  | { type: 'invite'; projectId: string; devId: string }
  | { type: 'reset' };

let counter = 0;
export const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}_${(counter++).toString(36)}`;

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return { ...state, ...action.state, hydrated: true };
    case 'saveProfile':
      return { ...state, profile: action.profile };
    case 'finishOnboarding':
      return { ...state, onboarded: true };
    case 'swipe': {
      const swipes = { ...state.swipes, [action.devId]: action.decision };
      const dev = developerById(action.devId);
      if (action.decision !== 'like' || !dev || !state.profile || state.matches.includes(dev.id)) {
        return { ...state, swipes };
      }
      if (!likesBack(state.profile, dev)) return { ...state, swipes };
      const m = matchScore(state.profile, dev);
      const opener: Message = { id: uid('m'), from: 'them', text: openingLine(dev, m.theyOffer, m.youOffer), at: action.at ?? new Date().toISOString() };
      return {
        ...state,
        swipes,
        matches: [dev.id, ...state.matches],
        messages: { ...state.messages, [dev.id]: [opener] },
        unread: { ...state.unread, [dev.id]: 1 },
      };
    }
    case 'undoSwipe': {
      const { [action.devId]: _removed, ...swipes } = state.swipes;
      return { ...state, swipes };
    }
    case 'resetSwipes': {
      // Keep matches; only bring back people you passed on or haven't matched.
      const swipes = Object.fromEntries(Object.entries(state.swipes).filter(([id]) => state.matches.includes(id)));
      return { ...state, swipes };
    }
    case 'send':
    case 'receive': {
      const text = action.text.trim().slice(0, 2000);
      if (!text || !state.matches.includes(action.devId)) return state;
      const msg: Message = { id: uid('m'), from: action.type === 'send' ? 'me' : 'them', text, at: action.at ?? new Date().toISOString() };
      const unread = action.type === 'receive' ? { ...state.unread, [action.devId]: (state.unread[action.devId] ?? 0) + 1 } : state.unread;
      return { ...state, messages: { ...state.messages, [action.devId]: [...(state.messages[action.devId] ?? []), msg] }, unread };
    }
    case 'markRead':
      return state.unread[action.devId] ? { ...state, unread: { ...state.unread, [action.devId]: 0 } } : state;
    case 'unmatch': {
      const { [action.devId]: _m, ...messages } = state.messages;
      const { [action.devId]: _u, ...unread } = state.unread;
      return { ...state, matches: state.matches.filter((id) => id !== action.devId), messages, unread, swipes: { ...state.swipes, [action.devId]: 'pass' } };
    }
    case 'addProject':
      return { ...state, projects: [action.project, ...state.projects] };
    case 'deleteProject':
      return { ...state, projects: state.projects.filter((p) => p.id !== action.id) };
    case 'invite':
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.projectId && !p.invited.includes(action.devId) ? { ...p, invited: [...p.invited, action.devId] } : p,
        ),
      };
    case 'reset':
      return { ...initialState, hydrated: true };
  }
}

/** typing: demo developers currently "typing" a reply (not persisted). */
type Ctx = { state: State; dispatch: (a: Action) => void; typing: Record<string, boolean> };
const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(reducer, initialState);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [typing, setTyping] = useState<Record<string, boolean>>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => rawDispatch({ type: 'hydrate', state: raw ? JSON.parse(raw) : {} }))
      .catch(() => rawDispatch({ type: 'hydrate', state: {} }));
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated: _h, ...persisted } = state;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(persisted)).catch(() => {});
  }, [state]);

  const value = useMemo<Ctx>(() => {
    const dispatch = (action: Action) => {
      rawDispatch(action);
      // Demo developers reply to your first few messages.
      if (action.type === 'send' && action.text.trim()) {
        const dev = developerById(action.devId);
        const mine = (state.messages[action.devId] ?? []).filter((m) => m.from === 'me').length;
        if (dev && mine < 3) {
          timers.current.push(setTimeout(() => setTyping((t) => ({ ...t, [dev.id]: true })), 500));
          timers.current.push(
            setTimeout(() => {
              setTyping((t) => ({ ...t, [dev.id]: false }));
              rawDispatch({ type: 'receive', devId: dev.id, text: demoReply(dev, mine) });
            }, 1900),
          );
        }
      }
    };
    return { state, dispatch, typing };
  }, [state, typing]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

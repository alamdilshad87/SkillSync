# SkillSync

**Connect, Collaborate, Create.** SkillSync helps developers find teammates. It matches them on
*complementary* skills: someone who has what you need and needs what you have. People who
already know the same things as you aren't treated as good matches.

Built with Expo (SDK 58) and Expo Router. It runs on iOS, Android and the web.

## Features

- **GitHub import.** Enter a username and SkillSync reads the public GitHub profile: repos, stars,
  pull requests, followers and top languages. It turns these into a grade, and the languages
  pre-fill your skills. No login or token is needed.
- **Profile.** Add a photo (or use your GitHub avatar), then set your role, experience, the skills
  you bring, the skills you're looking for, and your interests. A completeness meter on Home
  suggests what to add next.
- **Explore.** A swipe deck of photo cards (drag, tap ✕ / ♥, or use the ← → keys on web), ranked by
  match score. Each card says why it's a match. Search by name, skill, role or city, filter by
  role, and **undo** any swipe.
- **Matches.** You match when the other developer would also want to work with you. That means
  you have a skill they're looking for, or you share interests.
- **Chats** with your matches. Suggested openers help you start, a "typing…" indicator shows a
  reply is coming, and there are unread badges.
- **Projects.** Post an idea and list the skills it needs. You get the developers who cover those
  skills best, and you can invite them.
- **Settings.** Refresh or disconnect GitHub, edit your profile, bring back developers you passed
  on, or reset the app.

## Design

An "after dark" look in the spirit of modern dating apps: near-black plum surfaces with hot pink to
violet neon gradients. Swipe cards are full-screen portraits with the name, a "why you click" prompt
and skills laid over the photo; dragging washes the card pink (BUILD) or dims it (NOPE). Profiles
use Hinge-style prompt cards, and a match plays a full-screen animation with floating hearts.
Colours, gradients, type and spacing all live in `src/lib/theme.ts`.

## UX principles applied

The interface was reviewed against Nielsen's 10 usability heuristics:

- **Visibility of status:** onboarding progress steps, toasts after every action, typing indicator,
  "N developers left" counter, profile-completeness meter.
- **User control:** undo for swipes, back buttons on every step, confirmation before unmatching,
  deleting a project, disconnecting GitHub or resetting the app.
- **Recognition over recall:** labelled tab bar, "why you match" reasons on every card, chat
  starters, green chips where skills complement each other.
- **Error prevention and recovery:** inline validation that names the missing fields, clear GitHub
  errors (not found, rate-limited, offline), photos fall back to initials when they can't load.
- **Help:** a "How matching works" explainer in Settings.

Everything is stored on the device with AsyncStorage. The other developers are **demo profiles**
(fictional people, marked "Demo profile" in the app), because there is no backend yet. Their
portraits are free placeholder photos from [pravatar.cc](https://pravatar.cc), loaded at runtime.

## How matching works

`src/lib/matching.ts` scores each developer from 0 to 100:

| Weight | Signal |
| --- | --- |
| 45% | Their skills that you're looking for |
| 30% | Your skills that they're looking for |
| 15% | Shared interests |
| 10% | Role fit (complementary 1.0, same role 0.3, otherwise 0.5) |

They like you back if you offer something they want, or if you share at least 2 interests and
score 25 or more.

## Run it

```bash
npm install
npx expo start          # then press w for web, or scan the QR code with Expo Go
npx expo start --web    # web only
```

## Checks

```bash
npm test                # Jest: matching, GitHub client, store reducer, profile helpers
npm run typecheck       # tsc --noEmit
npx expo lint
```

## Project layout

```
src/
  app/            routes (Expo Router)
    onboarding/   welcome → intro → GitHub → profile
    (tabs)/       home, explore, projects, team, chats
    dev/[id]      developer profile (modal)
    chat/[id]     conversation
    project/      new project (modal), project detail
    settings.tsx
  components/     UI kit, toasts, confirm dialog, swipe deck, developer card, GitHub stats card,
                  profile form, onboarding steps
  lib/            theme, catalog, matching, GitHub client, demo data, store, photo picker
  __tests__/
design/           original mockups
```

## Limits and next steps

- The GitHub API allows 60 unauthenticated requests an hour. When search is rate-limited, PR
  counts show as "–".
- To go multi-user, swap the demo profiles and the local store for a backend (Supabase or
  Firebase, for example), with real-time chat and push notifications.

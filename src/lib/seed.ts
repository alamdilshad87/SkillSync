/**
 * Demo developers so the app is usable without a backend.
 * All people here are fictional; the app labels them as demo profiles.
 */
import type { Developer } from './types';

type Row = [
  id: string, name: string, role: string, experience: Developer['experience'], location: string,
  skills: string, lookingFor: string, interests: string, bio: string,
  stats: [contributions: number, prsOpened: number, prsMerged: number, questionsSolved: number],
];

// Free placeholder portraits from pravatar.cc (600px, sharp enough for full-bleed cards).
// One image number per developer, in ROWS order (rows alternate men / women).
const PORTRAITS = [12, 44, 13, 47, 18, 16, 51, 35, 53, 26, 59, 32, 60, 36, 68, 45, 8, 49, 3, 5, 54, 27, 14, 28];

const PALETTE = ['#DD88CF', '#8FCBF8', '#F4A261', '#7BC8A4', '#B39DDB', '#F28B82', '#81D4FA', '#FFD54F'];

const ROWS: Row[] = [
  ['d01', 'Aarav Mehta', 'Backend Developer', 'Advanced', 'Bengaluru', 'Node.js, Express, PostgreSQL, Docker, AWS, TypeScript', 'React, React Native, UI Design', 'Cricket, Open Source, Hackathons', 'I build APIs that scale. Looking for a frontend partner for a fintech side project.', [612, 88, 71, 140]],
  ['d02', 'Priya Nair', 'UI/UX Designer', 'Intermediate', 'Kochi', 'Figma, UI Design, UX Research, HTML/CSS', 'React, React Native, Flutter', 'Art, Photography, Travel', 'Product designer who loves turning messy flows into delightful ones.', [140, 12, 9, 20]],
  ['d03', 'Rohan Gupta', 'Mobile Developer', 'Intermediate', 'Delhi', 'React Native, TypeScript, Firebase, JavaScript', 'Node.js, PostgreSQL, Figma', 'Gaming, Music, Hackathons', 'Shipping cross-platform apps. Need a backend buddy for a campus app.', [455, 60, 47, 85]],
  ['d04', 'Sara Khan', 'Data Scientist', 'Advanced', 'Hyderabad', 'Python, Machine Learning, Data Analysis, SQL, TensorFlow', 'React, FastAPI, Docker', 'Reading, Writing, Languages', 'Turning data into decisions. Want to build an ML-powered health dashboard.', [380, 40, 33, 210]],
  ['d05', 'Kabir Singh', 'Frontend Developer', 'Advanced', 'Pune', 'React, Next.js, TypeScript, Tailwind, GraphQL', 'Node.js, Python, Docker', 'Football, Fitness, Startups', 'Pixel-perfect UIs and fast web apps. Building a dev-tools startup.', [720, 110, 96, 160]],
  ['d06', 'Meera Iyer', 'ML Engineer', 'Advanced', 'Chennai', 'Python, PyTorch, Deep Learning, Machine Learning, Docker', 'React Native, Flutter, Node.js', 'Music, Nature, Reading', 'Computer vision nerd. Want to put a model on phones for farmers.', [510, 52, 44, 190]],
  ['d07', 'Arjun Das', 'DevOps Engineer', 'Intermediate', 'Kolkata', 'Docker, Kubernetes, AWS, Linux, CI/CD, Go', 'React, Python, Product Strategy', 'Open Source, Gaming, Cooking', 'I make deploys boring. Happy to set up infra for ambitious projects.', [330, 70, 58, 60]],
  ['d08', 'Ananya Rao', 'Full-stack Developer', 'Intermediate', 'Mumbai', 'JavaScript, React, Node.js, MongoDB, Express', 'Figma, UI Design, Machine Learning', 'Hackathons, Startups, Photography', 'MERN stack all day. Looking for a designer for my next hackathon.', [290, 45, 38, 120]],
  ['d09', 'Vikram Joshi', 'Game Developer', 'Intermediate', 'Ahmedabad', 'Unity, C#, C++, Figma', 'UI Design, Music, Node.js', 'Gaming, Music, Art', 'Making small, weird games. Need a UI artist and someone for multiplayer.', [210, 18, 15, 40]],
  ['d10', 'Isha Kapoor', 'Product Manager', 'Advanced', 'Gurugram', 'Product Strategy, UX Research, Data Analysis, SQL', 'React, Node.js, Flutter', 'Startups, Writing, Travel', 'Ex-founder. I know what to build next and need builders to do it with.', [60, 5, 4, 30]],
  ['d11', 'Dev Patel', 'Blockchain Developer', 'Intermediate', 'Surat', 'Solidity, JavaScript, TypeScript, Node.js', 'React, Figma, UI Design', 'Startups, Gaming, Fitness', 'Smart contracts and web3 tooling. Building a transparent donations platform.', [260, 34, 27, 55]],
  ['d12', 'Fatima Sheikh', 'Backend Developer', 'Beginner', 'Lucknow', 'Python, Django, SQL, PostgreSQL', 'React, HTML/CSS, Figma', 'Reading, Cooking, Languages', 'Second-year CS student learning Django. Want a first real project with a team.', [95, 10, 7, 75]],
  ['d13', 'Neel Sharma', 'Frontend Developer', 'Beginner', 'Jaipur', 'HTML/CSS, JavaScript, React, Tailwind', 'Node.js, Firebase, Python', 'Football, Music, Hackathons', 'Learning React and loving it. Looking for my first hackathon team.', [80, 9, 6, 50]],
  ['d14', 'Zoya Ali', 'Mobile Developer', 'Advanced', 'Bengaluru', 'Kotlin, Swift, Flutter, Dart, Firebase', 'Go, Node.js, UX Research', 'Photography, Travel, Nature', 'Native mobile for 6 years. Want to build an offline-first travel journal.', [640, 75, 66, 130]],
  ['d15', 'Harsh Verma', 'Full-stack Developer', 'Advanced', 'Noida', 'TypeScript, Next.js, Node.js, PostgreSQL, Docker, GraphQL', 'Machine Learning, Figma, Product Strategy', 'Open Source, Cricket, Startups', 'Open-source maintainer. Building an AI code-review tool, need an ML partner.', [980, 150, 131, 220]],
  ['d16', 'Tanvi Kulkarni', 'UI/UX Designer', 'Advanced', 'Pune', 'Figma, UI Design, UX Research', 'React Native, Next.js, Node.js', 'Art, Writing, Nature', 'Design systems and accessibility. I want to ship, not just mock up.', [120, 8, 8, 15]],
  ['d17', 'Yash Malhotra', 'Backend Developer', 'Intermediate', 'Chandigarh', 'Java, Spring, SQL, Kubernetes', 'React, Flutter, UI Design', 'Cricket, Fitness, Gaming', 'Spring Boot microservices by day. Want to build a sports league app.', [300, 41, 35, 95]],
  ['d18', 'Kavya Reddy', 'Data Scientist', 'Intermediate', 'Hyderabad', 'Python, Data Analysis, SQL, Machine Learning', 'React, Next.js, Docker', 'Reading, Music, Languages', 'Analytics + storytelling. Looking to build public-data visualisations.', [175, 20, 16, 160]],
  ['d19', 'Ishaan Bose', 'DevOps Engineer', 'Advanced', 'Kolkata', 'AWS, GCP, Docker, Kubernetes, CI/CD, Python', 'React, Mobile Development, Figma', 'Open Source, Travel, Football', 'Cloud architect. I can take your prototype to production.', [450, 90, 82, 70]],
  ['d20', 'Riya Sen', 'Frontend Developer', 'Intermediate', 'Bhubaneswar', 'Vue, JavaScript, HTML/CSS, Figma', 'Node.js, Firebase, Python', 'Art, Music, Photography', 'Vue fan who also designs. Looking for a backend partner.', [230, 30, 24, 65]],
  ['d21', 'Aditya Kumar', 'ML Engineer', 'Beginner', 'Patna', 'Python, Machine Learning, Data Analysis', 'React, Flask, Docker', 'Cricket, Reading, Hackathons', 'Kaggle grinder learning to deploy models. Need someone to help build the app around it.', [110, 6, 4, 140]],
  ['d22', 'Nisha Thomas', 'Full-stack Developer', 'Intermediate', 'Thiruvananthapuram', 'Python, Flask, React, SQL, Firebase', 'UI Design, Kotlin, Machine Learning', 'Nature, Cooking, Writing', 'Building tools for local NGOs. Always happy to pair on social-good ideas.', [270, 38, 31, 90]],
  ['d23', 'Om Prakash', 'Mobile Developer', 'Beginner', 'Indore', 'Flutter, Dart, Firebase', 'Node.js, Figma, Python', 'Gaming, Fitness, Music', 'Flutter beginner with big ideas. Learning fast.', [70, 7, 5, 35]],
  ['d24', 'Simran Kaur', 'Product Manager', 'Intermediate', 'Amritsar', 'Product Strategy, UX Research, Figma', 'React Native, Node.js, Machine Learning', 'Startups, Travel, Languages', 'PM who codes a little. Looking for a technical co-founder for an edtech idea.', [45, 3, 3, 25]],
];

const split = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

export const DEMO_DEVELOPERS: Developer[] = ROWS.map(([id, name, role, experience, location, skills, lookingFor, interests, bio, s], i) => ({
  id,
  name,
  role,
  experience,
  location,
  skills: split(skills),
  lookingFor: split(lookingFor),
  interests: split(interests),
  bio,
  avatarColor: PALETTE[i % PALETTE.length],
  photo: `https://i.pravatar.cc/600?img=${PORTRAITS[i]}`,
  githubLogin: name.toLowerCase().replace(/[^a-z]+/g, '-'),
  stats: { contributions: s[0], prsOpened: s[1], prsMerged: s[2], questionsSolved: s[3] },
}));

export const developerById = (id: string) => DEMO_DEVELOPERS.find((d) => d.id === id);

/** The avatar to show for the current user: their own photo, else their GitHub avatar. */
export const profilePhoto = (p: { photoUri?: string | null; github: { avatarUrl: string } | null }) => p.photoUri || p.github?.avatarUrl || null;

/** First message a new match sends, based on why you matched. */
export function openingLine(dev: Developer, theyOffer: string[], youOffer: string[]): string {
  if (youOffer.length) return `Hey! I saw you know ${youOffer[0]}. That's exactly what I've been looking for. Want to team up? 🚀`;
  if (theyOffer.length) return `Hi! Happy to help with ${theyOffer[0]}. What are you building?`;
  return `Hey! Looks like we have a lot in common. Fancy building something together?`;
}

const REPLIES = [
  'Sounds great! When are you free for a quick call this week?',
  "Love it. Let's set up a shared repo and a Figma board.",
  'Nice! I can start on my part this weekend. 💪',
  "Cool idea. Let's break it down into tasks first?",
];

export function demoReply(dev: Developer, myMessageCount: number): string {
  return REPLIES[(myMessageCount + dev.id.charCodeAt(2)) % REPLIES.length];
}

export const ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full-stack Developer',
  'Mobile Developer',
  'UI/UX Designer',
  'Data Scientist',
  'ML Engineer',
  'DevOps Engineer',
  'Game Developer',
  'Blockchain Developer',
  'Product Manager',
] as const;
export type Role = (typeof ROLES)[number];

export const SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'React Native', 'Next.js', 'Vue', 'Angular', 'HTML/CSS', 'Tailwind',
  'Node.js', 'Express', 'Python', 'Django', 'Flask', 'FastAPI', 'Java', 'Spring', 'Kotlin', 'Swift', 'Flutter',
  'Dart', 'Go', 'Rust', 'C++', 'C#', 'PHP', 'Ruby', 'SQL', 'PostgreSQL', 'MongoDB', 'Firebase', 'GraphQL',
  'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Linux', 'CI/CD', 'Machine Learning', 'Deep Learning',
  'Data Analysis', 'TensorFlow', 'PyTorch', 'Figma', 'UI Design', 'UX Research', 'Unity', 'Solidity',
  'Product Strategy',
] as const;

export const INTERESTS = [
  { label: 'Football', emoji: '⚽' },
  { label: 'Nature', emoji: '🌿' },
  { label: 'Languages', emoji: '🗣️' },
  { label: 'Photography', emoji: '📸' },
  { label: 'Music', emoji: '🎵' },
  { label: 'Writing', emoji: '✍️' },
  { label: 'Gaming', emoji: '🎮' },
  { label: 'Open Source', emoji: '🌐' },
  { label: 'Hackathons', emoji: '🏆' },
  { label: 'Startups', emoji: '🚀' },
  { label: 'Fitness', emoji: '💪' },
  { label: 'Travel', emoji: '✈️' },
  { label: 'Art', emoji: '🎨' },
  { label: 'Cricket', emoji: '🏏' },
  { label: 'Reading', emoji: '📚' },
  { label: 'Cooking', emoji: '🍳' },
] as const;

export const interestEmoji = (label: string) => INTERESTS.find((i) => i.label === label)?.emoji ?? '✨';

export const EXPERIENCE = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type Experience = (typeof EXPERIENCE)[number];

/** Map GitHub repository languages to catalog skills. */
const LANGUAGE_TO_SKILL: Record<string, string> = {
  JavaScript: 'JavaScript', TypeScript: 'TypeScript', Python: 'Python', Java: 'Java', Kotlin: 'Kotlin',
  Swift: 'Swift', Dart: 'Dart', Go: 'Go', Rust: 'Rust', 'C++': 'C++', C: 'C++', 'C#': 'C#', PHP: 'PHP',
  Ruby: 'Ruby', HTML: 'HTML/CSS', CSS: 'HTML/CSS', SCSS: 'HTML/CSS', Vue: 'Vue', Solidity: 'Solidity',
  'Jupyter Notebook': 'Data Analysis', Dockerfile: 'Docker', Shell: 'Linux', PLpgSQL: 'PostgreSQL',
};

export function languagesToSkills(languages: string[]): string[] {
  const out: string[] = [];
  for (const lang of languages) {
    const skill = LANGUAGE_TO_SKILL[lang];
    if (skill && !out.includes(skill)) out.push(skill);
  }
  return out;
}

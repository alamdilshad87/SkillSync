import { StyleSheet, Text, View } from 'react-native';

import { gradeProgress } from '@/lib/github';
import { colors, fonts, radius, space } from '@/lib/theme';
import type { GithubStats } from '@/lib/types';

import { Ionicons, Stat } from './ui';

/** The pink "Github Stats" card from the profile mockup, with real data. */
export function GithubStatsCard({ stats, title = 'GitHub Stats' }: { stats: GithubStats; title?: string }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="logo-github" size={20} color="#fff" />
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.grid}>
        <Stat light value={stats.publicRepos} label="Public repos" />
        <Stat light value={stats.stars} label="Stars earned" />
        <Stat light value={stats.prsOpened ?? '–'} label="PRs raised" />
        <Stat light value={stats.prsMerged ?? '–'} label="PRs merged" />
      </View>
      <View style={styles.footer}>
        <GradeRing grade={stats.grade} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.footText}>
            {stats.followers} followers · {stats.accountYears} yrs on GitHub
          </Text>
          {stats.topLanguages.length ? (
            <Text style={styles.footText} numberOfLines={2}>
              Top languages: {stats.topLanguages.join(', ')}
            </Text>
          ) : null}
          {stats.prsOpened === null ? (
            <Text style={styles.small}>PR counts unavailable (GitHub rate limit). Refresh later.</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export function GradeRing({ grade }: { grade: GithubStats['grade'] }) {
  const pct = gradeProgress(grade);
  return (
    <View style={styles.ringWrap} accessibilityLabel={`Grade ${grade}`}>
      <View style={styles.ring}>
        <Text style={styles.grade}>{grade}</Text>
      </View>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${pct * 100}%` }]} />
      </View>
      <Text style={styles.small}>Grade</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.pink, borderRadius: radius.xl, padding: space.xl, gap: space.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontFamily: fonts.bold, fontSize: 22, color: '#fff' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: space.sm },
  footText: { fontFamily: fonts.medium, fontSize: 13, color: '#fff' },
  small: { fontFamily: fonts.medium, fontSize: 11, color: 'rgba(255,255,255,0.85)' },
  ringWrap: { alignItems: 'center', gap: 6 },
  ring: { width: 72, height: 72, borderRadius: 36, borderWidth: 6, borderColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  grade: { fontFamily: fonts.bold, fontSize: 22, color: colors.slate },
  bar: { width: 64, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)', overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: '#fff' },
});

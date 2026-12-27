import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GithubStatsCard } from '@/components/github-stats-card';
import { AppText, Avatar, Button, Card, Chip, IconButton, Ionicons, Row, Screen, SectionHeader } from '@/components/ui';
import { interestEmoji } from '@/lib/catalog';
import { rankDevelopers } from '@/lib/matching';
import { DEMO_DEVELOPERS, profilePhoto } from '@/lib/seed';
import { useStore } from '@/lib/store';
import { colors, fonts, gradients, radius, shadow, space } from '@/lib/theme';
import { profileChecklist } from '@/lib/profile';

/** Your profile dashboard, from the "Backend Developer" mockups (8, 9, 10). */
export default function Home() {
  const { state } = useStore();
  const p = state.profile!;
  const insets = useSafeAreaInsets();
  const liked = Object.values(state.swipes).filter((d) => d === 'like').length;
  const top = rankDevelopers(p, DEMO_DEVELOPERS.filter((d) => !state.swipes[d.id])).slice(0, 3);
  const checklist = profileChecklist(p);
  const doneCount = checklist.filter((c) => c.done).length;
  const pct = Math.round((doneCount / checklist.length) * 100);
  const nextStep = checklist.find((c) => !c.done);

  return (
    <Screen edges={[]} glow={false} bleed>
      <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.header, { paddingTop: insets.top + 64 }]}>
        <View pointerEvents="none" style={[styles.orb, { top: -60, right: -40 }]} />
        <View pointerEvents="none" style={[styles.orb, { bottom: -90, left: -70, width: 200, height: 200 }]} />
        <View style={[styles.headerTop, { top: insets.top + 12 }]}>
          <View style={{ width: 42 }} />
          <Text style={styles.brand}>{'{ }'} SkillSync</Text>
          <IconButton icon="settings-outline" color="#fff" label="Settings and edit profile" onPress={() => router.push('/settings')} style={styles.glassBtn} />
        </View>
        <Pressable onPress={() => router.push('/settings')} accessibilityRole="button" accessibilityLabel="Edit profile photo">
          <Avatar name={p.name} uri={profilePhoto(p)} size={112} ring ringColor="rgba(255,255,255,0.85)" />
          <View style={styles.editBadge}>
            <Ionicons name="camera" size={15} color={colors.plum} />
          </View>
        </Pressable>
        <Text style={styles.name}>{p.name}</Text>
        <Text style={styles.role}>
          {p.role} · {p.experience}
        </Text>
        {p.location || p.github ? (
          <Row gap={10}>
            {p.location ? (
              <Row gap={4}>
                <Ionicons name="location" size={13} color="rgba(255,255,255,0.8)" />
                <Text style={styles.meta}>{p.location}</Text>
              </Row>
            ) : null}
            {p.github ? (
              <Row gap={4}>
                <Ionicons name="logo-github" size={13} color="rgba(255,255,255,0.8)" />
                <Text style={styles.meta}>@{p.github.login}</Text>
              </Row>
            ) : null}
          </Row>
        ) : null}
        {p.bio ? <Text style={styles.bio}>{p.bio}</Text> : null}
        <View style={styles.pills}>
          <HeroStat value={liked} label="Liked" />
          <HeroStat value={state.matches.length} label="Matches" />
          <HeroStat value={state.projects.length} label="Projects" />
        </View>
      </LinearGradient>

      <View style={styles.body}>
        {pct < 100 && nextStep ? (
          <Card style={styles.complete}>
            <Row style={{ justifyContent: 'space-between' }}>
              <AppText variant="label">Profile {pct}% complete</AppText>
              <AppText variant="caption">
                {doneCount}/{checklist.length}
              </AppText>
            </Row>
            <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
              <View style={[styles.fill, { width: `${pct}%` }]} />
            </View>
            <Row gap={space.sm}>
              <Ionicons name="bulb-outline" size={16} color={colors.plum} />
              <AppText variant="caption" style={{ flex: 1, color: colors.plum }}>
                Next: {nextStep.label}
              </AppText>
              <Button small kind="secondary" title="Improve" onPress={() => (nextStep.label.includes('GitHub') ? router.push('/onboarding/github') : router.push('/settings'))} />
            </Row>
          </Card>
        ) : null}

        <SectionHeader title="Interests" action="Edit" onAction={() => router.push('/settings')} />
        <View style={styles.wrap}>
          {p.interests.length ? (
            p.interests.map((i) => <Chip key={i} label={i} emoji={interestEmoji(i)} />)
          ) : (
            <AppText variant="caption">No interests yet. Add some to get better matches.</AppText>
          )}
        </View>

        <SectionHeader title="Tech stack" action="Edit" onAction={() => router.push('/settings')} />
        <View style={styles.wrap}>
          {p.skills.map((s) => (
            <Chip key={s} label={s} tone="neutral" small />
          ))}
        </View>
        <AppText variant="label" style={{ marginTop: space.lg, marginBottom: space.sm }}>
          Looking for
        </AppText>
        <View style={styles.wrap}>
          {p.lookingFor.map((s) => (
            <Chip key={s} label={s} tone="blue" small />
          ))}
        </View>

        <View style={{ marginTop: space.xl }}>
          {p.github ? (
            <GithubStatsCard stats={p.github} />
          ) : (
            <Card style={{ gap: space.md, alignItems: 'center' }}>
              <Ionicons name="logo-github" size={32} color={colors.ink} />
              <AppText variant="heading">Show your GitHub stats</AppText>
              <AppText style={{ textAlign: 'center' }}>Connect your public GitHub profile to show repos, stars and PRs on your card.</AppText>
              <Button small title="Connect GitHub" icon="logo-github" onPress={() => router.push('/onboarding/github')} />
            </Card>
          )}
        </View>

        {top.length ? (
          <>
            <SectionHeader title="Top picks for you" action="See all" onAction={() => router.push('/explore')} />
            <View style={{ gap: space.sm }}>
              {top.map(({ dev, match }) => (
                <Pressable
                  key={dev.id}
                  onPress={() => router.push({ pathname: '/dev/[id]', params: { id: dev.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${dev.name}, ${dev.role}, ${match.score}% match`}
                  style={({ pressed }) => pressed && { opacity: 0.8 }}>
                  <Card style={{ padding: space.md }}>
                    <Row gap={space.md}>
                      <Avatar name={dev.name} color={dev.avatarColor} uri={dev.photo} size={52} />
                      <View style={{ flex: 1 }}>
                        <AppText variant="label">{dev.name}</AppText>
                        <AppText variant="caption" numberOfLines={1}>
                          {dev.role} · {match.reasons[0] ?? dev.location}
                        </AppText>
                      </View>
                      <View style={styles.pctPill}>
                        <Text style={styles.pct}>{match.score}%</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={colors.faint} />
                    </Row>
                  </Card>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}
      </View>
    </Screen>
  );
}

function HeroStat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillValue}>{value}</Text>
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingHorizontal: space.xl,
    paddingBottom: space.xl,
    gap: 6,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  orb: { position: 'absolute', width: 220, height: 220, borderRadius: 120, backgroundColor: 'rgba(255,255,255,0.08)' },
  headerTop: { position: 'absolute', left: space.lg, right: space.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontFamily: fonts.extrabold, fontSize: 15, color: '#fff', letterSpacing: 0.3 },
  glassBtn: { backgroundColor: 'rgba(255,255,255,0.16)' },
  editBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  name: { fontFamily: fonts.extrabold, fontSize: 26, color: '#fff', marginTop: space.md, textAlign: 'center', letterSpacing: -0.4 },
  role: { fontFamily: fonts.semibold, fontSize: 14.5, color: '#FCE3F5', textAlign: 'center' },
  meta: { fontFamily: fonts.medium, fontSize: 12.5, color: 'rgba(255,255,255,0.85)' },
  bio: { textAlign: 'center', color: 'rgba(255,255,255,0.88)', maxWidth: 420, fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, marginTop: 4 },
  pills: { flexDirection: 'row', gap: space.sm, marginTop: space.lg, alignSelf: 'stretch' },
  pill: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: radius.lg, paddingVertical: space.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  pillValue: { fontFamily: fonts.extrabold, fontSize: 22, color: '#fff' },
  pillLabel: { fontFamily: fonts.medium, fontSize: 11.5, color: 'rgba(255,255,255,0.8)' },
  body: { paddingHorizontal: 20 },
  complete: { gap: space.md, marginTop: space.lg },
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.pinkSoft, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.pinkDeep },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  pctPill: { backgroundColor: colors.greenSoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  pct: { fontFamily: fonts.bold, fontSize: 13, color: colors.green },
});

import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { confirmAction } from '@/components/confirm';
import { goBack, Header } from '@/components/header';
import { useToast } from '@/components/toast';
import { AppText, Badge, Button, Card, Chip, EmptyState, Ionicons, Row, Screen, SectionHeader, Stat } from '@/components/ui';
import { interestEmoji } from '@/lib/catalog';
import { level, likesBack, matchScore } from '@/lib/matching';
import { developerById } from '@/lib/seed';
import { useStore } from '@/lib/store';
import { colors, fonts, gradients, radius, shadow, space } from '@/lib/theme';

export default function DeveloperProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const toast = useToast();
  const dev = developerById(id);

  if (!dev || !state.profile) {
    return (
      <Screen>
        <Header close />
        <EmptyState icon="person-outline" title="Developer not found" body="This profile may have been removed." />
      </Screen>
    );
  }
  const m = matchScore(state.profile, dev);
  const matched = state.matches.includes(dev.id);
  const decision = state.swipes[dev.id];

  const first = dev.name.split(' ')[0];
  const swipe = (d: 'like' | 'pass') => {
    const willMatch = d === 'like' && likesBack(state.profile!, dev);
    dispatch({ type: 'swipe', devId: dev.id, decision: d });
    if (willMatch) {
      toast({ message: `It's a match! ${first} wants to build with you too.`, tone: 'success', action: { label: 'Chat', onPress: () => router.push({ pathname: '/chat/[id]', params: { id: dev.id } }) } });
    } else {
      toast({ message: d === 'like' ? `You liked ${first}.` : `Passed on ${first}.`, action: { label: 'Undo', onPress: () => dispatch({ type: 'undoSwipe', devId: dev.id }) } });
    }
    goBack('/explore');
  };
  const unmatch = () =>
    confirmAction({
      title: `Unmatch ${first}?`,
      message: 'Your chat will be deleted and they will leave your team.',
      confirmLabel: 'Unmatch',
      onConfirm: () => {
        dispatch({ type: 'unmatch', devId: dev.id });
        toast({ message: `Unmatched ${first}.` });
        goBack('/explore');
      },
    });

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        matched ? (
          <Button title={`Message ${dev.name.split(' ')[0]}`} icon="chatbubble-ellipses" onPress={() => router.replace({ pathname: '/chat/[id]', params: { id: dev.id } })} />
        ) : decision ? (
          <AppText variant="caption" style={{ textAlign: 'center' }}>
            {decision === 'like' ? `You liked ${dev.name}. If they like you back, you'll match.` : `You passed on ${dev.name}.`}
          </AppText>
        ) : (
          <Row gap={space.md}>
            <Button title="Pass" kind="ghost" icon="close" onPress={() => swipe('pass')} style={{ flex: 1 }} />
            <Button title="Like" icon="heart" onPress={() => swipe('like')} style={{ flex: 1 }} />
          </Row>
        )
      }>
      <Header close right={<Badge label="Demo" tone="blue" />} />
      <View style={[styles.cover, { backgroundColor: dev.avatarColor }]}>
        <Image source={{ uri: dev.photo }} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={200} accessibilityLabel={`${dev.name}'s photo`} />
        <LinearGradient colors={gradients.photo} locations={[0.4, 0.65, 1]} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={gradients.pink} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.matchPill}>
          <Ionicons name="flash" size={12} color="#fff" />
          <Text style={styles.matchText}>{m.score}% match</Text>
        </LinearGradient>
        <View style={styles.coverText}>
          <Text style={styles.name}>{dev.name}</Text>
          <Text style={styles.role}>{dev.role}</Text>
          <Row gap={4}>
            <Ionicons name="location" size={13} color="rgba(255,255,255,0.85)" />
            <Text style={styles.meta}>
              {dev.location} · {dev.experience}
            </Text>
          </Row>
        </View>
      </View>
      <Prompt label="What I'm building" text={dev.bio} />
      <Prompt label="Teammate I'm hunting for" text={`Someone who knows ${dev.lookingFor.slice(0, 3).join(', ')}.`} />
      <Prompt label="Off the keyboard" text={dev.interests.map((i) => `${interestEmoji(i)} ${i}`).join('   ')} />
      <View style={{ height: space.md }} />

      <Card style={{ gap: space.sm, backgroundColor: colors.pinkSoft, borderColor: colors.pinkBorder }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row gap={6}>
            <Ionicons name="sparkles" size={16} color={colors.pinkDeep} />
            <AppText variant="heading">Why you match</AppText>
          </Row>
          <Text style={styles.score}>{m.score}%</Text>
        </Row>
        {m.reasons.length ? (
          m.reasons.map((r) => (
            <Row key={r} gap={8} style={{ alignItems: 'flex-start' }}>
              <Ionicons name="checkmark-circle" size={18} color={colors.green} />
              <AppText style={{ flex: 1 }}>{r}</AppText>
            </Row>
          ))
        ) : (
          <AppText>Not much overlap yet, but different perspectives can be great too.</AppText>
        )}
      </Card>

      <View style={styles.stats}>
        <Stat value={level(dev.stats)} label="Level" />
        <Stat value={dev.stats.contributions} label="Contributions" />
        <Stat value={dev.stats.prsMerged} label="PRs merged" />
        <Stat value={dev.stats.questionsSolved} label="Questions solved" />
      </View>

      <SectionHeader title="Tech stack" />
      <View style={styles.wrap}>
        {dev.skills.map((s) => (
          <Chip key={s} label={s} tone={m.theyOffer.includes(s) ? 'green' : 'neutral'} small />
        ))}
      </View>
      <SectionHeader title="Looking for" />
      <View style={styles.wrap}>
        {dev.lookingFor.map((s) => (
          <Chip key={s} label={s} tone={m.youOffer.includes(s) ? 'green' : 'blue'} small />
        ))}
      </View>
      <SectionHeader title="Interests" />
      <View style={styles.wrap}>
        {dev.interests.map((i) => (
          <Chip key={i} label={i} emoji={interestEmoji(i)} selected={m.sharedInterests.includes(i)} />
        ))}
      </View>
      {matched ? (
        <Button
          title="Unmatch"
          kind="ghost"
          small
          style={{ marginTop: space.xxl, alignSelf: 'center' }}
          onPress={unmatch}
        />
      ) : null}
      <AppText variant="caption" style={{ textAlign: 'center', marginTop: space.xl }}>
        Green chips are where your skills complement each other.
      </AppText>
    </Screen>
  );
}

function Prompt({ label, text }: { label: string; text: string }) {
  return (
    <View style={styles.prompt}>
      <Text style={styles.promptLabel}>{label}</Text>
      <Text style={styles.promptText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  prompt: { marginTop: space.md, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space.lg, gap: 6 },
  promptLabel: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.4, color: colors.plum },
  promptText: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 27, color: colors.ink, letterSpacing: -0.3 },
  cover: { aspectRatio: 0.95, borderRadius: radius.xl, overflow: 'hidden', justifyContent: 'space-between', marginTop: space.sm, ...shadow },
  matchPill: { alignSelf: 'flex-end', margin: space.md, flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  matchText: { fontFamily: fonts.bold, fontSize: 12.5, color: '#fff' },
  coverText: { padding: space.lg, gap: 2 },
  name: { fontFamily: fonts.extrabold, fontSize: 30, color: '#fff', letterSpacing: -0.6 },
  role: { fontFamily: fonts.semibold, fontSize: 16, color: '#FCE3F5' },
  meta: { fontFamily: fonts.medium, fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  score: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.green },
  stats: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.xl, padding: space.md, marginTop: space.lg, ...shadow },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});

import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { OnboardingSteps } from '@/components/onboarding-steps';
import { AppText, Avatar, Button, Ionicons, Screen, type IconName } from '@/components/ui';
import { DEMO_DEVELOPERS } from '@/lib/seed';
import { colors, fonts, gradients, radius, space } from '@/lib/theme';

const STEPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'logo-github', title: 'Bring your GitHub', body: 'We read your public repos to suggest your skills and show real stats.' },
  { icon: 'swap-horizontal', title: 'Swipe on teammates', body: 'Cards are ranked by complementary skills, not lookalikes.' },
  { icon: 'chatbubbles', title: 'Match & build', body: 'Chat with matches and invite them to your project ideas.' },
];

// A few faces for the hero collage: [developer index, size, top, left].
const FACES: [number, number, number, number][] = [
  [1, 64, 18, 8],
  [4, 84, 6, 34],
  [7, 58, 64, 60],
  [10, 72, 52, 2],
  [13, 60, 4, 72],
  [16, 50, 70, 30],
];

/** From the "3. GET STARTED" mockup. */
export default function Intro() {
  return (
    <Screen edges={['top', 'bottom']} footer={<Button title="Let's get started" icon="arrow-forward" onPress={() => router.push('/onboarding/github')} />}>
      <OnboardingSteps step={1} />
      <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        {FACES.map(([i, size, top, left]) => {
          const d = DEMO_DEVELOPERS[i];
          return (
            <View key={d.id} style={[styles.face, { top: `${top}%`, left: `${left}%` }]}>
              <Avatar name={d.name} color={d.avatarColor} uri={d.photo} size={size} ring ringColor="rgba(255,255,255,0.85)" />
            </View>
          );
        })}
        <View style={styles.bubble}>
          <Text style={styles.wave}>👋</Text>
          <Text style={styles.bubbleText}>Hello World</Text>
        </View>
      </LinearGradient>

      <LinearGradient colors={[colors.cardHigh, colors.card, colors.bg]} style={styles.panel}>
        <AppText variant="title">Looking for a project partner?</AppText>
        <AppText>
          SkillSync matches you with developers who complement your expertise. Whether you&apos;re building an app or
          tackling a new idea, find the teammate who fills your gaps.
        </AppText>
        <View style={{ gap: space.lg, marginTop: space.sm }}>
          {STEPS.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <View style={styles.stepIcon}>
                <Ionicons name={s.icon} size={20} color={colors.plum} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="label">
                  {i + 1}. {s.title}
                </AppText>
                <AppText variant="caption">{s.body}</AppText>
              </View>
            </View>
          ))}
        </View>
      </LinearGradient>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { height: 220, marginTop: space.lg, borderRadius: radius.xl, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  face: { position: 'absolute' },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 2,
    borderColor: colors.ink,
  },
  wave: { fontSize: 22 },
  bubbleText: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  panel: { borderRadius: radius.xl, padding: space.xl, marginTop: space.xl, gap: space.md },
  step: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  stepIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.pinkSoft, alignItems: 'center', justifyContent: 'center' },
});

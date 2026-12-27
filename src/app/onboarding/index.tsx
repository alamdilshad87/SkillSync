import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppText, Button, Ionicons, Screen } from '@/components/ui';
import { DEMO_DEVELOPERS } from '@/lib/seed';
import { colors, fonts, gradients, radius, shadow, space } from '@/lib/theme';

// Three tilted portrait cards fanned out behind the headline.
const FAN = [
  { dev: DEMO_DEVELOPERS[1], rotate: '-12deg', x: -78, y: 18, z: 1 },
  { dev: DEMO_DEVELOPERS[2], rotate: '11deg', x: 78, y: 18, z: 1 },
  { dev: DEMO_DEVELOPERS[0], rotate: '0deg', x: 0, y: 0, z: 2 },
];

/** Welcome splash. */
export default function Welcome() {
  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <View style={{ gap: space.md }}>
          <Button title="Start matching" icon="flame" onPress={() => router.push('/onboarding/intro')} />
          <AppText variant="caption" style={{ textAlign: 'center' }}>
            Free · No account needed · Takes 1 minute
          </AppText>
        </View>
      }>
      <View style={styles.brandRow}>
        <Text style={styles.wordmark}>
          skill<Text style={{ color: colors.pink }}>sync</Text>
        </Text>
      </View>

      <View style={styles.fan}>
        <View style={styles.halo} />
        {FAN.map(({ dev, rotate, x, y, z }) => (
          <View key={dev.id} style={[styles.card, { zIndex: z, transform: [{ translateX: x }, { translateY: y }, { rotate }] }]}>
            <Image source={{ uri: dev.photo }} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={300} />
            <LinearGradient colors={gradients.photo} locations={[0.45, 0.65, 1]} style={StyleSheet.absoluteFill} />
            <View style={styles.cardText}>
              <Text style={styles.cardName}>{dev.name.split(' ')[0]}</Text>
              <Text style={styles.cardRole} numberOfLines={1}>
                {dev.role}
              </Text>
            </View>
          </View>
        ))}
        <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.likeBubble}>
          <Ionicons name="heart" size={26} color="#fff" />
        </LinearGradient>
      </View>

      <Text style={styles.headline}>
        Swipe right on{'\n'}your next{' '}
        <Text style={{ color: colors.pink }}>co-founder.</Text>
      </Text>
      <AppText style={styles.sub}>Match with developers whose skills fill your gaps. Chat, team up, ship the thing.</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brandRow: { alignItems: 'center', marginTop: space.md },
  wordmark: { fontFamily: fonts.extrabold, fontSize: 28, color: colors.ink, letterSpacing: -1.2 },
  fan: { height: 300, alignItems: 'center', justifyContent: 'center', marginTop: space.lg },
  halo: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(255,61,154,0.22)' },
  card: { position: 'absolute', width: 150, height: 210, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.15)', ...shadow },
  cardText: { position: 'absolute', left: 12, right: 12, bottom: 12 },
  cardName: { fontFamily: fonts.extrabold, fontSize: 20, color: '#fff' },
  cardRole: { fontFamily: fonts.semibold, fontSize: 11, color: colors.plum },
  likeBubble: {
    position: 'absolute',
    zIndex: 3,
    bottom: 6,
    right: '22%',
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.bg,
  },
  headline: { fontFamily: fonts.extrabold, fontSize: 38, lineHeight: 44, color: colors.ink, textAlign: 'center', marginTop: space.xl, letterSpacing: -1.2 },
  sub: { textAlign: 'center', color: colors.muted, marginTop: space.md, maxWidth: 340, alignSelf: 'center' },
});

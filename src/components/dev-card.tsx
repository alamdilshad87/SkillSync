import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { level, type MatchResult } from '@/lib/matching';
import { colors, fonts, gradients, radius, shadow, space } from '@/lib/theme';
import type { Developer } from '@/lib/types';

import { Ionicons } from './ui';

/** Full-bleed photo card: everything sits on the portrait, dating-app style. */
export function DevCard({ dev, match }: { dev: Developer; match: MatchResult }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const initials = dev.name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('');
  const hot = match.score >= 50;
  return (
    <View style={[styles.card, { backgroundColor: dev.avatarColor }]}>
      <Text style={styles.initials}>{initials}</Text>
      {!photoFailed ? (
        <Image
          source={{ uri: dev.photo }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition="top"
          transition={250}
          onError={() => setPhotoFailed(true)}
          accessibilityLabel={`${dev.name}'s photo`}
        />
      ) : null}
      <LinearGradient colors={['rgba(12,6,16,0.55)', 'rgba(12,6,16,0)']} locations={[0, 0.22]} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={gradients.photo} locations={[0.35, 0.55, 0.92]} style={StyleSheet.absoluteFill} />

      <View style={styles.topRow}>
        <View style={styles.glass}>
          <View style={styles.liveDot} />
          <Text style={styles.glassText}>Demo · active today</Text>
        </View>
        <LinearGradient colors={hot ? gradients.brand : ['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.12)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.matchPill}>
          <Ionicons name={hot ? 'flame' : 'flash'} size={13} color="#fff" />
          <Text style={styles.matchText}>{match.score}%</Text>
        </LinearGradient>
      </View>

      <View style={styles.bottom}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {dev.name.split(' ')[0]}
          </Text>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>Lv {level(dev.stats)}</Text>
          </View>
          <Ionicons name="checkmark-circle" size={20} color={colors.blue} />
        </View>
        <Text style={styles.role} numberOfLines={1}>
          {dev.role}
        </Text>
        <View style={styles.meta}>
          <Ionicons name="location" size={13} color="rgba(255,255,255,0.75)" />
          <Text style={styles.metaText} numberOfLines={1}>
            {dev.location} · {dev.experience} · {dev.stats.contributions} commits
          </Text>
        </View>

        {match.reasons[0] ? (
          <View style={styles.prompt}>
            <Text style={styles.promptLabel}>WHY YOU CLICK</Text>
            <Text style={styles.promptText} numberOfLines={2}>
              {match.reasons[0]}
            </Text>
          </View>
        ) : null}

        <View style={styles.skills}>
          {dev.skills.slice(0, 4).map((s) => {
            const fits = match.theyOffer.includes(s);
            return (
              <View key={s} style={[styles.skill, fits && styles.skillHot]}>
                {fits ? <Ionicons name="sparkles" size={11} color="#fff" /> : null}
                <Text style={styles.skillText}>{s}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: radius.xl, overflow: 'hidden', justifyContent: 'space-between', ...shadow },
  initials: { position: 'absolute', alignSelf: 'center', top: '32%', fontFamily: fonts.extrabold, fontSize: 72, color: 'rgba(255,255,255,0.9)' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: space.md },
  glass: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(12,6,16,0.5)',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green },
  glassText: { fontFamily: fonts.semibold, fontSize: 11, color: '#fff' },
  matchPill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  matchText: { fontFamily: fonts.extrabold, fontSize: 13, color: '#fff' },
  bottom: { padding: space.lg, paddingTop: 0, gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontFamily: fonts.extrabold, fontSize: 38, lineHeight: 44, color: '#fff', letterSpacing: -1, flexShrink: 1 },
  levelBadge: { backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: radius.sm, paddingHorizontal: 7, paddingVertical: 3 },
  levelText: { fontFamily: fonts.bold, fontSize: 12, color: '#fff' },
  role: { fontFamily: fonts.bold, fontSize: 16, color: colors.plum },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontFamily: fonts.medium, fontSize: 12.5, color: 'rgba(255,255,255,0.75)', flexShrink: 1 },
  prompt: {
    marginTop: space.md,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.md,
    gap: 3,
  },
  promptLabel: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 1.6, color: colors.plum },
  promptText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, color: '#fff' },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.sm },
  skill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  skillHot: { backgroundColor: 'rgba(255,61,154,0.55)' },
  skillText: { fontFamily: fonts.semibold, fontSize: 12, color: '#fff' },
});

import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, EmptyState, Ionicons, PageHeader, Screen } from '@/components/ui';
import { matchScore } from '@/lib/matching';
import { developerById } from '@/lib/seed';
import { useStore } from '@/lib/store';
import { colors, fonts, gradients, radius, shadow, space } from '@/lib/theme';

export default function Team() {
  const { state } = useStore();
  const devs = state.matches.map(developerById).filter((d) => !!d);

  return (
    <Screen>
      <PageHeader
        kicker="Your people"
        title="Team"
        subtitle={devs.length ? `${devs.length} match${devs.length === 1 ? '' : 'es'}. Tap someone to see their profile.` : 'People who liked you back show up here.'}
      />
      {devs.length ? (
        <View style={styles.grid}>
          {devs.map((dev) => {
            const m = matchScore(state.profile!, dev);
            return (
              // Two sibling buttons (profile, message): nesting buttons is invalid on the web.
              <View key={dev.id} style={styles.tile}>
                <Pressable
                  style={({ pressed }) => [styles.profileLink, pressed && { opacity: 0.8 }]}
                  onPress={() => router.push({ pathname: '/dev/[id]', params: { id: dev.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${dev.name}, ${dev.role}, ${m.score}% match. View profile`}>
                  <View style={[styles.photo, { backgroundColor: dev.avatarColor }]}>
                    <Image source={{ uri: dev.photo }} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={200} />
                    <LinearGradient colors={gradients.photo} locations={[0.3, 0.55, 1]} style={StyleSheet.absoluteFill} />
                    <View style={styles.scorePill}>
                      <Text style={styles.score}>{m.score}%</Text>
                    </View>
                    <View style={styles.caption}>
                      <Text style={styles.name} numberOfLines={1}>
                        {dev.name}
                      </Text>
                      <Text style={styles.role} numberOfLines={1}>
                        {dev.role}
                      </Text>
                    </View>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => router.push({ pathname: '/chat/[id]', params: { id: dev.id } })}
                  style={({ pressed }) => [styles.msg, pressed && { opacity: 0.8 }]}
                  accessibilityRole="button"
                  accessibilityLabel={`Message ${dev.name}`}>
                  <Ionicons name="chatbubble-ellipses" size={14} color="#fff" />
                  <Text style={styles.msgText}>Message</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : (
        <EmptyState
          icon="people-outline"
          title="No matches yet"
          body="Swipe right on developers in Explore. When they like you back, they'll join your team here."
          action={<Button small title="Go to Explore" onPress={() => router.push('/explore')} />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.md },
  tile: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  profileLink: { alignSelf: 'stretch' },
  photo: { aspectRatio: 0.85, borderRadius: radius.md, overflow: 'hidden', justifyContent: 'space-between' },
  scorePill: { alignSelf: 'flex-end', margin: 8, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  score: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.green },
  caption: { padding: 10 },
  name: { fontFamily: fonts.bold, fontSize: 15, color: '#fff' },
  role: { fontFamily: fonts.medium, fontSize: 11.5, color: 'rgba(255,255,255,0.85)' },
  msg: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: radius.md,
    backgroundColor: colors.pinkDeep,
  },
  msgText: { fontFamily: fonts.semibold, fontSize: 13, color: '#fff' },
});

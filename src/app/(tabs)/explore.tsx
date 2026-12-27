import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MatchCelebration } from '@/components/match-celebration';
import { SwipeDeck } from '@/components/swipe-deck';
import { useToast } from '@/components/toast';
import { AppText, Avatar, Button, Chip, EmptyState, IconButton, Row, Screen, TextField } from '@/components/ui';
import { ROLES } from '@/lib/catalog';
import { likesBack, matchScore, rankDevelopers, searchDevelopers } from '@/lib/matching';
import { DEMO_DEVELOPERS, developerById, profilePhoto } from '@/lib/seed';
import { useStore } from '@/lib/store';
import { colors, fonts, space } from '@/lib/theme';
import type { SwipeDecision } from '@/lib/types';

type LastSwipe = { devId: string; decision: SwipeDecision; matched: boolean };

export default function Explore() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const profile = state.profile!;
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<string | null>(null);
  const [newMatch, setNewMatch] = useState<string | null>(null);
  const [last, setLast] = useState<LastSwipe | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const deck = useMemo(() => {
    let devs = DEMO_DEVELOPERS.filter((d) => !state.swipes[d.id]);
    devs = searchDevelopers(devs, query);
    if (role) devs = devs.filter((d) => d.role === role);
    return rankDevelopers(profile, devs);
  }, [state.swipes, query, role, profile]);

  const unseen = DEMO_DEVELOPERS.filter((d) => !state.swipes[d.id]).length;
  const rolesInPool = ROLES.filter((r) => DEMO_DEVELOPERS.some((d) => d.role === r));
  const filtersActive = !!query || !!role;

  const undo = (s: LastSwipe) => {
    if (s.matched) dispatch({ type: 'unmatch', devId: s.devId });
    dispatch({ type: 'undoSwipe', devId: s.devId });
    setLast(null);
  };

  const decide = (devId: string, decision: SwipeDecision) => {
    const dev = developerById(devId);
    if (!dev) return;
    const matched = decision === 'like' && !state.matches.includes(devId) && likesBack(profile, dev);
    dispatch({ type: 'swipe', devId, decision });
    const swipe = { devId, decision, matched };
    setLast(swipe);
    const first = dev.name.split(' ')[0];
    if (matched) {
      setNewMatch(devId);
    } else if (decision === 'like') {
      toast({ message: `You liked ${first}. Not a match yet: they're looking for skills you haven't listed.`, icon: 'heart', action: { label: 'Undo', onPress: () => undo(swipe) } });
    } else {
      toast({ message: `Passed on ${first}.`, icon: 'close-circle', action: { label: 'Undo', onPress: () => undo(swipe) } });
    }
  };

  const matchDev = newMatch ? developerById(newMatch) : null;
  const matchReason = matchDev ? matchScore(profile, matchDev).reasons[0] : undefined;

  return (
    <Screen scroll={false} contentStyle={{ paddingBottom: 92, paddingHorizontal: 12 }}>
      <Row style={styles.topBar}>
        <Pressable onPress={() => router.push('/home')} accessibilityRole="button" accessibilityLabel="Your profile">
          <Avatar name={profile.name} uri={profilePhoto(profile)} size={40} ring ringColor={colors.pink} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.wordmark}>
            skill<Text style={{ color: colors.pink }}>sync</Text>
          </Text>
          <AppText variant="caption" numberOfLines={1} style={{ fontSize: 11 }}>
            {unseen ? `${unseen} builders near you` : 'You have seen everyone'}
            {unseen && Platform.OS === 'web' ? ' · ← → keys' : ''}
          </AppText>
        </View>
        <Row gap={6}>
          <IconButton
            icon="arrow-undo"
            label="Undo last swipe"
            onPress={() => last && undo(last)}
            color={last ? colors.ink : colors.faint}
            size={19}
            style={[styles.roundIcon, !last && { opacity: 0.5 }]}
          />
          <View>
            <IconButton
              icon="options"
              label={showFilters ? 'Hide filters' : 'Search and filter'}
              onPress={() => setShowFilters((v) => !v)}
              color={showFilters ? '#fff' : colors.ink}
              size={19}
              style={[styles.roundIcon, showFilters && { backgroundColor: colors.pinkDeep, borderColor: colors.pinkDeep }]}
            />
            {filtersActive && !showFilters ? <View style={styles.filterDot} /> : null}
          </View>
        </Row>
      </Row>

      {showFilters ? (
        <View style={{ gap: space.md, marginBottom: space.sm }}>
          <TextField
            icon="search"
            placeholder="Search name, skill, role or city"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoFocus
            clearButtonMode="while-editing"
            accessibilityLabel="Search developers by name, skill, role or city"
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            <Chip label="All roles" selected={!role} onPress={() => setRole(null)} small />
            {rolesInPool.map((r) => (
              <Chip key={r} label={r} selected={role === r} onPress={() => setRole(role === r ? null : r)} small />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <View style={{ flex: 1, marginTop: space.sm }}>
        {deck.length ? (
          <SwipeDeck items={deck} onDecide={decide} onOpen={(id) => router.push({ pathname: '/dev/[id]', params: { id } })} paused={!!matchDev} />
        ) : filtersActive ? (
          <EmptyState
            icon="search"
            title="No developers match"
            body="Nobody left matches that search. Try another skill, name, city or role."
            action={
              <Button
                small
                kind="secondary"
                title="Clear filters"
                onPress={() => {
                  setQuery('');
                  setRole(null);
                }}
              />
            }
          />
        ) : (
          <EmptyState
            icon="sparkles"
            title="You've seen everyone"
            body={`You have ${state.matches.length} match${state.matches.length === 1 ? '' : 'es'}. Bring back the people you passed on, or change what you're looking for to find new fits.`}
            action={
              <View style={{ gap: space.sm, alignSelf: 'stretch' }}>
                <Button title="Review passed developers" icon="refresh" onPress={() => dispatch({ type: 'resetSwipes' })} />
                <Button title="Edit what I'm looking for" kind="ghost" onPress={() => router.push('/settings')} />
              </View>
            }
          />
        )}
      </View>

      <MatchCelebration
        visible={!!matchDev}
        me={{ name: profile.name, photo: profilePhoto(profile) }}
        them={matchDev ? { name: matchDev.name, photo: matchDev.photo, color: matchDev.avatarColor } : null}
        reason={matchReason}
        onClose={() => setNewMatch(null)}
        onChat={() => {
          if (!matchDev) return;
          setNewMatch(null);
          router.push({ pathname: '/chat/[id]', params: { id: matchDev.id } });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { gap: space.md, paddingTop: space.sm, paddingBottom: space.md },
  wordmark: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.ink, letterSpacing: -1 },
  filterDot: { position: 'absolute', top: 2, right: 2, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.pink, borderWidth: 2, borderColor: colors.bg },
  roundIcon: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, width: 42, height: 42, borderRadius: 21 },
});

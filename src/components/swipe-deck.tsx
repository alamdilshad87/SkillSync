import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { MatchResult } from '@/lib/matching';
import { colors, fonts, glow, gradients, shadow, space } from '@/lib/theme';
import type { Developer, SwipeDecision } from '@/lib/types';

import { DevCard } from './dev-card';
import { Ionicons } from './ui';

const SWIPE_DISTANCE = 110;
const OFFSCREEN = 600;

export type Ranked = { dev: Developer; match: MatchResult };

/**
 * Tinder-style deck built on React Native's PanResponder + Animated, so it
 * behaves the same on iOS, Android and the web (mouse drag works too).
 */
export function SwipeDeck({
  items,
  onDecide,
  onOpen,
  paused = false,
}: {
  items: Ranked[];
  onDecide: (devId: string, decision: SwipeDecision) => void;
  onOpen: (devId: string) => void;
  /** Ignore keyboard shortcuts, e.g. while a dialog is open. */
  paused?: boolean;
}) {
  // Held in state (not a ref) so render can read it under the React Compiler rules.
  const [position] = useState(() => new Animated.ValueXY());
  const top = items[0];
  // Gestures only request a fling; the effect below runs it with the current props,
  // so no ref has to be read during render.
  const [flingDir, setFlingDir] = useState<SwipeDecision | null>(null);
  const [{ responder, justDragged }] = useState(() => createResponder(position, setFlingDir));
  const fling = (decision: SwipeDecision) => setFlingDir((d) => d ?? decision);

  useEffect(() => {
    // Buttons and gestures only exist while there is a top card.
    if (!flingDir || !top) return;
    const id = top.dev.id;
    Animated.timing(position, {
      toValue: { x: flingDir === 'like' ? OFFSCREEN : -OFFSCREEN, y: 40 },
      duration: 220,
      useNativeDriver: false,
    }).start(() => {
      onDecide(id, flingDir);
      position.setValue({ x: 0, y: 0 });
      setFlingDir(null);
    });
    // Run once per requested fling.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flingDir]);

  // Web keyboard shortcuts: ← pass, → like, Enter open. Ignored while typing in a field.
  useEffect(() => {
    if (Platform.OS !== 'web' || paused || !top) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (e.key === 'ArrowRight') fling('like');
      else if (e.key === 'ArrowLeft') fling('pass');
      else if (e.key === 'Enter') onOpen(top.dev.id);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!top) return null;
  const next = items[1];

  const rotate = position.x.interpolate({ inputRange: [-300, 0, 300], outputRange: ['-12deg', '0deg', '12deg'] });
  const likeOpacity = position.x.interpolate({ inputRange: [20, SWIPE_DISTANCE], outputRange: [0, 1], extrapolate: 'clamp' });
  const passOpacity = position.x.interpolate({ inputRange: [-SWIPE_DISTANCE, -20], outputRange: [1, 0], extrapolate: 'clamp' });
  const nextScale = position.x.interpolate({ inputRange: [-200, 0, 200], outputRange: [1, 0.94, 1], extrapolate: 'clamp' });

  return (
    <View style={styles.wrap}>
      <View style={styles.stack}>
        {next ? (
          <Animated.View style={[styles.card, styles.behind, { transform: [{ scale: nextScale }] }]} pointerEvents="none">
            <DevCard dev={next.dev} match={next.match} />
          </Animated.View>
        ) : null}
        <Animated.View
          key={top.dev.id}
          {...responder.panHandlers}
          style={[styles.card, { transform: [{ translateX: position.x }, { translateY: position.y }, { rotate }] }]}>
          <Pressable onPress={() => !justDragged() && onOpen(top.dev.id)} style={{ flex: 1 }} accessibilityHint="Opens full profile">
            <DevCard dev={top.dev} match={top.match} />
          </Pressable>
          <Animated.View style={[styles.wash, { opacity: likeOpacity }]} pointerEvents="none">
            <LinearGradient colors={['rgba(255,61,154,0.55)', 'rgba(161,60,255,0.15)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }} />
          </Animated.View>
          <Animated.View style={[styles.wash, { opacity: passOpacity, backgroundColor: 'rgba(12,6,16,0.45)' }]} pointerEvents="none" />
          <Animated.View style={[styles.stamp, styles.likeStamp, { opacity: likeOpacity }]} pointerEvents="none">
            <Text style={[styles.stampText, { color: colors.pink }]}>BUILD</Text>
          </Animated.View>
          <Animated.View style={[styles.stamp, styles.passStamp, { opacity: passOpacity }]} pointerEvents="none">
            <Text style={[styles.stampText, { color: colors.red }]}>NOPE</Text>
          </Animated.View>
        </Animated.View>
      </View>

      <View style={styles.actions}>
        <RoundButton icon="close" color={colors.red} label={`Pass on ${top.dev.name}`} onPress={() => fling('pass')} />
        <RoundButton icon="information" color={colors.plum} small label="View profile" onPress={() => onOpen(top.dev.id)} />
        <RoundButton icon="heart" color={colors.pink} label={`Like ${top.dev.name}`} onPress={() => fling('like')} />
      </View>
    </View>
  );
}

function createResponder(position: Animated.ValueXY, requestFling: (d: SwipeDecision) => void) {
  // On the web a mouse drag ends with a click; ignore taps right after a drag.
  let releasedAt = 0;
  const justDragged = () => Date.now() - releasedAt < 350;
  const responder = PanResponder.create({
    onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_e, g) => position.setValue({ x: g.dx, y: g.dy * 0.2 }),
    onPanResponderRelease: (_e, g) => {
      releasedAt = Date.now();
      if (g.dx > SWIPE_DISTANCE || g.vx > 0.8) requestFling('like');
      else if (g.dx < -SWIPE_DISTANCE || g.vx < -0.8) requestFling('pass');
      else Animated.spring(position, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }).start();
    },
    onPanResponderTerminate: () => Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start(),
  });
  return { responder, justDragged };
}

function RoundButton({
  icon,
  color,
  label,
  onPress,
  small,
}: {
  icon: 'close' | 'heart' | 'information';
  color: string;
  label: string;
  onPress: () => void;
  small?: boolean;
}) {
  const size = small ? 50 : 68;
  const like = icon === 'heart';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.round,
        { width: size, height: size, borderRadius: size / 2 },
        like && glow,
        pressed && { transform: [{ scale: 0.9 }] },
      ]}>
      {like ? (
        <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.roundFill, { borderRadius: size / 2 }]}>
          <Ionicons name="heart" size={32} color="#fff" />
        </LinearGradient>
      ) : (
        <Ionicons name={icon} size={small ? 22 : 30} color={color} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: space.md },
  stack: { flex: 1, minHeight: 440 },
  card: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  behind: { opacity: 0.9 },
  stamp: { position: 'absolute', top: 70, borderWidth: 4, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4, backgroundColor: 'rgba(12,6,16,0.35)' },
  wash: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 30, overflow: 'hidden' },
  likeStamp: { left: 24, borderColor: colors.pink, transform: [{ rotate: '-14deg' }] },
  passStamp: { right: 24, borderColor: colors.red, transform: [{ rotate: '14deg' }] },
  stampText: { fontFamily: fonts.extrabold, fontSize: 36, letterSpacing: 3 },
  actions: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space.xl, paddingBottom: space.sm },
  round: { backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.12)', ...shadow },
  roundFill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});

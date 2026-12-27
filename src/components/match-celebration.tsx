import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, gradients, space } from '@/lib/theme';

import { Avatar, Button } from './ui';

const native = Platform.OS !== 'web';
const HEARTS = [
  { left: '8%', size: 22, delay: 0 },
  { left: '22%', size: 16, delay: 500 },
  { left: '38%', size: 26, delay: 1100 },
  { left: '55%', size: 18, delay: 300 },
  { left: '70%', size: 24, delay: 800 },
  { left: '86%', size: 15, delay: 1400 },
] as const;

type Person = { name: string; photo: string | null; color?: string };

/** Full-screen "It's a match" moment: photos slide in and meet, hearts float up. */
export function MatchCelebration({
  visible,
  me,
  them,
  reason,
  onChat,
  onClose,
}: {
  visible: boolean;
  me: Person;
  them: Person | null;
  reason?: string;
  onChat: () => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible && !!them} transparent animationType="fade" onRequestClose={onClose}>
      {them ? <Content me={me} them={them} reason={reason} onChat={onChat} onClose={onClose} /> : null}
    </Modal>
  );
}

function Content({ me, them, reason, onChat, onClose }: { me: Person; them: Person; reason?: string; onChat: () => void; onClose: () => void }) {
  const [enter] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 6, tension: 60, useNativeDriver: native }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
        Animated.timing(pulse, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [enter, pulse]);

  const slide = (from: number) => enter.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
  const heartScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] });
  const first = them.name.split(' ')[0];

  return (
    <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={styles.screen}>
      {HEARTS.map((h, i) => (
        <FloatingHeart key={i} left={h.left} size={h.size} delay={h.delay} />
      ))}
      <View style={styles.center} accessibilityViewIsModal>
        <Animated.Text style={[styles.kicker, { opacity: enter }]}>NEW TEAMMATE UNLOCKED</Animated.Text>
        <Animated.Text style={[styles.title, { opacity: enter, transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
          It&apos;s a{'\n'}match!
        </Animated.Text>

        <View style={styles.pair}>
          <Animated.View style={{ transform: [{ translateX: slide(-160) }, { rotate: '-9deg' }] }}>
            <Avatar name={me.name} uri={me.photo} size={124} ring ringColor="#fff" />
          </Animated.View>
          <Animated.View style={[styles.heart, { transform: [{ scale: heartScale }] }]}>
            <LinearGradient colors={gradients.brand} style={styles.heartFill}>
              <Text style={{ fontSize: 22 }}>💞</Text>
            </LinearGradient>
          </Animated.View>
          <Animated.View style={{ transform: [{ translateX: slide(160) }, { rotate: '9deg' }] }}>
            <Avatar name={them.name} color={them.color} uri={them.photo} size={124} ring ringColor="#fff" />
          </Animated.View>
        </View>

        <Text style={styles.body}>
          You and {first} both want to build together.{reason ? `\n${reason}.` : ''}
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title={`Message ${first}`} icon="chatbubble-ellipses" onPress={onChat} style={{ alignSelf: 'stretch' }} />
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Keep swiping" hitSlop={10} style={styles.later}>
          <Text style={styles.laterText}>Keep swiping</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

function FloatingHeart({ left, size, delay }: { left: string; size: number; delay: number }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([Animated.delay(delay), Animated.timing(t, { toValue: 1, duration: 3200, easing: Easing.out(Easing.quad), useNativeDriver: native })]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, delay]);
  return (
    <Animated.Text
      pointerEvents="none"
      style={{
        position: 'absolute',
        bottom: 0,
        left: left as `${number}%`,
        fontSize: size,
        opacity: t.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 0.9, 0.5, 0] }),
        transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -620] }) }],
      }}>
      💗
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'space-between', padding: space.xl, paddingTop: 70, paddingBottom: 40, overflow: 'hidden' },
  center: { alignItems: 'center', gap: space.md, flex: 1, justifyContent: 'center' },
  kicker: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 3, color: colors.plum },
  title: { fontFamily: fonts.extrabold, fontSize: 56, lineHeight: 58, color: '#fff', textAlign: 'center', letterSpacing: -2 },
  pair: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: space.xl },
  heart: { zIndex: 2, marginHorizontal: -18 },
  heartFill: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
  body: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: 'rgba(255,255,255,0.88)', textAlign: 'center', maxWidth: 320 },
  actions: { gap: space.md, alignItems: 'center', width: '100%', maxWidth: 420, alignSelf: 'center' },
  later: { paddingVertical: space.sm },
  laterText: { fontFamily: fonts.bold, fontSize: 15, color: '#fff' },
});

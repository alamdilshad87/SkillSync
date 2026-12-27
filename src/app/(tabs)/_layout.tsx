import { LinearGradient } from 'expo-linear-gradient';
import { Redirect } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicons, type IconName } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, fonts, gradients, MAX_WIDTH, shadow } from '@/lib/theme';

const TABS: { name: string; href: '/home' | '/explore' | '/projects' | '/team' | '/chats'; icon: IconName; label: string }[] = [
  { name: 'home', href: '/home', icon: 'home', label: 'Home' },
  { name: 'explore', href: '/explore', icon: 'compass', label: 'Explore' },
  { name: 'projects', href: '/projects', icon: 'bulb', label: 'Projects' },
  { name: 'team', href: '/team', icon: 'people', label: 'Team' },
  { name: 'chats', href: '/chats', icon: 'chatbubble-ellipses', label: 'Chats' },
];

/** Floating plum pill tab bar; the active tab gets a pink gradient bubble. */
export default function TabsLayout() {
  const { state } = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // Centre the bar and cap its width on wide (web) screens.
  const side = Math.max(16, (width - (MAX_WIDTH - 32)) / 2);
  if (!state.onboarded || !state.profile) return <Redirect href="/onboarding" />;
  const unread = Object.values(state.unread).reduce((a, b) => a + b, 0);

  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      {/* Triggers must be direct children of TabList, so TabList itself is the floating pill. */}
      <TabList style={[styles.bar, { bottom: Math.max(insets.bottom, 12), left: side, right: side }]}>
        {TABS.map((t) => (
          <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
            <TabButton icon={t.icon} label={t.label} badge={t.name === 'chats' ? unread : 0} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

function TabButton({ icon, label, badge, isFocused, ref: _ref, ...props }: TabTriggerSlotProps & { icon: IconName; label: string; badge: number }) {
  return (
    <Pressable {...props} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: isFocused }} aria-selected={isFocused} style={styles.tab}>
      <View style={styles.iconWrap}>
        {isFocused ? <LinearGradient colors={gradients.pink} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.iconActive} /> : null}
        <Ionicons name={isFocused ? icon : (`${icon}-outline` as IconName)} size={21} color={isFocused ? '#fff' : 'rgba(255,255,255,0.62)'} />
        {badge > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[styles.label, isFocused && styles.labelActive]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: colors.plumDark,
    borderRadius: 40,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    ...shadow,
    shadowOpacity: 0.35,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.medium, fontSize: 10, color: 'rgba(255,255,255,0.62)' },
  labelActive: { fontFamily: fonts.bold, color: '#fff' },
  iconActive: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 22 },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.red,
    borderWidth: 2,
    borderColor: colors.plumDark,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#fff', fontFamily: fonts.bold, fontSize: 10 },
});

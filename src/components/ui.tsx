import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, fonts, glow, gradients, MAX_WIDTH, radius, shadow, space } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export { Ionicons };

// ---------- Text ----------
type Variant = 'display' | 'title' | 'heading' | 'body' | 'label' | 'caption' | 'kicker';
export function AppText({ variant = 'body', style, ...rest }: TextProps & { variant?: Variant }) {
  return <Text style={[styles.text, textVariants[variant], style]} {...rest} />;
}

const textVariants: Record<Variant, TextStyle> = {
  display: { fontFamily: fonts.extrabold, fontSize: 32, lineHeight: 39, color: colors.ink, letterSpacing: -0.8 },
  title: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, color: colors.ink, letterSpacing: -0.5 },
  heading: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.slate },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 19, color: colors.ink },
  caption: { fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 18, color: colors.muted },
  kicker: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, color: colors.pinkDeep, letterSpacing: 1.8, textTransform: 'uppercase' },
};

// ---------- Layout ----------
/** Soft blush glow behind the top of every screen. */
export function GlowBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={gradients.blush} style={styles.glow} />
      <View style={[styles.blob, { top: -80, right: -60, backgroundColor: 'rgba(255,79,179,0.16)' }]} />
      <View style={[styles.blob, { top: 60, left: -110, width: 220, height: 220, backgroundColor: 'rgba(161,60,255,0.14)' }]} />
    </View>
  );
}

export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  style,
  contentStyle,
  footer,
  glow: showGlow = true,
  bleed,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
  glow?: boolean;
  /** Let content run edge to edge (no side padding). */
  bleed?: boolean;
}) {
  return (
    <SafeAreaView edges={edges} style={[styles.screen, style]}>
      {showGlow ? <GlowBackground /> : null}
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.scrollContent, contentStyle]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[styles.column, bleed && { paddingHorizontal: 0 }]}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[styles.column, styles.fill, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={[styles.column, styles.footer]}>{footer}</View> : null}
    </SafeAreaView>
  );
}

/** Big page title used by every tab, with an optional kicker and right-hand action. */
export function PageHeader({ kicker, title, subtitle, right }: { kicker?: string; title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={styles.pageHeader}>
      <View style={{ flex: 1, gap: 4 }}>
        {kicker ? <AppText variant="kicker">{kicker}</AppText> : null}
        <AppText variant="display" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? <AppText variant="caption" style={{ fontSize: 13.5 }}>{subtitle}</AppText> : null}
      </View>
      {right}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <AppText variant="heading">{title}</AppText>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button" style={({ pressed }) => [styles.sectionAction, pressed && { opacity: 0.6 }]}>
          <AppText variant="label" style={{ color: colors.pinkDeep, fontSize: 13 }}>
            {action}
          </AppText>
          <Ionicons name="chevron-forward" size={14} color={colors.pinkDeep} />
        </Pressable>
      ) : null}
    </View>
  );
}

// ---------- Controls ----------
type ButtonKind = 'primary' | 'secondary' | 'ghost' | 'danger' | 'pink';
export function Button({
  title,
  onPress,
  kind = 'primary',
  icon,
  disabled,
  loading,
  style,
  small,
}: {
  title: string;
  onPress?: () => void;
  kind?: ButtonKind;
  icon?: IconName | ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const filled = kind === 'primary' || kind === 'danger' || kind === 'pink';
  const fg = filled ? '#fff' : kind === 'ghost' ? colors.slate : colors.plum;
  const content = loading ? (
    <ActivityIndicator color={fg} />
  ) : (
    <>
      {typeof icon === 'string' ? <Ionicons name={icon as IconName} size={small ? 16 : 19} color={fg} /> : icon}
      <Text style={[styles.buttonText, small && styles.buttonTextSmall, { color: fg }]}>{title}</Text>
    </>
  );
  const gradient = kind === 'primary' ? gradients.brand : kind === 'pink' ? gradients.pink : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading) }}
      style={({ pressed }) => [
        styles.buttonBase,
        small && styles.buttonSmall,
        filled && !small && glow,
        kind === 'primary' && { shadowColor: colors.plum },
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}>
      {gradient ? (
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.buttonInner, small && styles.buttonInnerSmall]}>
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.buttonInner, small && styles.buttonInnerSmall, buttonKinds[kind]]}>{content}</View>
      )}
    </Pressable>
  );
}

const buttonKinds: Record<ButtonKind, ViewStyle> = {
  primary: {},
  pink: {},
  secondary: { backgroundColor: colors.pinkSoft, borderColor: colors.pinkBorder, borderWidth: 1 },
  ghost: { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: colors.border, borderWidth: 1 },
  danger: { backgroundColor: colors.red },
};

export function IconButton({
  icon,
  onPress,
  label,
  color = colors.slate,
  size = 22,
  style,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed, style]}>
      <Ionicons name={icon} size={size} color={color} />
    </Pressable>
  );
}

export function Chip({
  label,
  emoji,
  selected,
  onPress,
  tone = 'pink',
  small,
}: {
  label: string;
  emoji?: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: 'pink' | 'blue' | 'neutral' | 'green';
  small?: boolean;
}) {
  const t = chipTones[tone];
  const content = (
    <>
      {selected && onPress ? <Ionicons name="checkmark" size={small ? 12 : 14} color="#fff" /> : null}
      <Text style={[styles.chipText, small && styles.chipTextSmall, { color: selected ? '#fff' : t.fg }]} numberOfLines={1}>
        {emoji ? `${emoji}  ` : ''}
        {label}
      </Text>
    </>
  );
  const style = [
    styles.chip,
    small && styles.chipSmall,
    { backgroundColor: selected ? t.selected : t.bg, borderColor: selected ? t.selected : t.border },
  ];
  if (!onPress) return <View style={style}>{content}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: !!selected }}
      aria-checked={!!selected}
      style={({ pressed }) => [...style, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const chipTones = {
  pink: { bg: colors.pinkSoft, border: colors.pinkBorder, fg: colors.plum, selected: colors.pinkDeep },
  blue: { bg: colors.blueSoft, border: colors.blueSoft, fg: colors.blueDeep, selected: colors.blueDeep },
  neutral: { bg: 'rgba(255,255,255,0.06)', border: colors.border, fg: colors.slate, selected: colors.violet },
  green: { bg: colors.greenSoft, border: colors.greenSoft, fg: colors.green, selected: colors.green },
};

export function TextField({
  label,
  hint,
  error,
  icon,
  style,
  onFocus,
  onBlur,
  ...rest
}: TextInputProps & { label?: string; hint?: string; error?: string | null; icon?: IconName }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 7 }}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <View style={[styles.inputWrap, focused && styles.inputFocused, error ? { borderColor: colors.red } : null]}>
        {icon ? <Ionicons name={icon} size={18} color={focused ? colors.pinkDeep : colors.faint} /> : null}
        <TextInput
          placeholderTextColor={colors.faint}
          accessibilityLabel={label}
          style={[styles.input, style]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
      </View>
      {error ? (
        <Row gap={4}>
          <Ionicons name="alert-circle" size={14} color={colors.red} />
          <AppText variant="caption" style={{ color: colors.red, flex: 1 }}>
            {error}
          </AppText>
        </Row>
      ) : hint ? (
        <AppText variant="caption">{hint}</AppText>
      ) : null}
    </View>
  );
}

// ---------- Display ----------
export function Avatar({
  name,
  color = colors.pink,
  uri,
  size = 56,
  ring,
  ringColor = colors.pink,
}: {
  name: string;
  color?: string;
  uri?: string | null;
  size?: number;
  ring?: boolean;
  ringColor?: string;
}) {
  // Remember which URI failed so a new one gets a fresh try.
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
  const inner = { width: size, height: size, borderRadius: size / 2 };
  const showImage = !!uri && failedUri !== uri;
  return (
    <View style={ring ? [styles.avatarRing, { borderRadius: size / 2 + 5, padding: 3, borderColor: ringColor }] : null}>
      <View style={[inner, styles.avatarFallback, { backgroundColor: color }]} accessibilityRole="image" accessibilityLabel={`${name}'s photo`}>
        {/* Initials sit underneath, so they show while the photo loads or if it fails. */}
        <Text style={[styles.avatarText, { fontSize: size * 0.36 }]}>{initials || '?'}</Text>
        {showImage ? (
          <Image source={{ uri }} style={[inner, StyleSheet.absoluteFill]} contentFit="cover" transition={200} onError={() => setFailedUri(uri)} />
        ) : null}
      </View>
    </View>
  );
}

export function Badge({ label, tone = 'pink', icon }: { label: string; tone?: 'pink' | 'green' | 'blue' | 'amber' | 'glass'; icon?: IconName }) {
  const map = {
    pink: [colors.pinkSoft, colors.plum],
    green: [colors.greenSoft, colors.green],
    blue: [colors.blueSoft, colors.blueDeep],
    amber: [colors.amberSoft, colors.amber],
    glass: ['rgba(12,6,16,0.55)', '#fff'],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={12} color={fg} /> : null}
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function Stat({ value, label, light }: { value: string | number; label: string; light?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, light && { color: '#fff' }]}>{value}</Text>
      <Text style={[styles.statLabel, light && { color: 'rgba(255,255,255,0.85)' }]}>{label}</Text>
    </View>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: IconName; title: string; body: string; action?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <LinearGradient colors={['rgba(255,79,179,0.25)', 'rgba(161,60,255,0.2)']} style={styles.emptyIcon}>
        <Ionicons name={icon} size={34} color={colors.pinkDeep} />
      </LinearGradient>
      <AppText variant="heading" style={{ textAlign: 'center', fontSize: 20 }}>
        {title}
      </AppText>
      <AppText style={{ textAlign: 'center', color: colors.muted, maxWidth: 320 }}>{body}</AppText>
      {action}
    </View>
  );
}

export function Row({ children, style, gap = space.sm }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  text: { includeFontPadding: false },
  screen: { flex: 1, backgroundColor: colors.bg },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: 320 },
  blob: { position: 'absolute', width: 260, height: 260, borderRadius: 200 },
  fill: { flex: 1 },
  scrollContent: { paddingBottom: 130, flexGrow: 1 },
  column: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 20 },
  footer: { paddingVertical: space.md },
  pageHeader: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md, marginTop: space.xl, marginBottom: space.xl },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, borderWidth: 1, borderColor: colors.border, ...shadow },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.xl + 4, marginBottom: space.md },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  buttonBase: { borderRadius: radius.pill },
  buttonInner: {
    minHeight: 56,
    borderRadius: radius.pill,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  buttonSmall: {},
  buttonInnerSmall: { minHeight: 40, paddingHorizontal: space.lg },
  buttonText: { fontFamily: fonts.bold, fontSize: 16, letterSpacing: 0.2 },
  buttonTextSmall: { fontSize: 13.5, fontFamily: fonts.semibold },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  iconButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxWidth: '100%',
  },
  chipSmall: { paddingHorizontal: 10, paddingVertical: 5, gap: 3 },
  chipText: { fontFamily: fonts.semibold, fontSize: 13.5 },
  chipTextSmall: { fontSize: 12 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: 14,
  },
  inputFocused: { borderColor: colors.pink, shadowColor: colors.pink, shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  input: { flex: 1, minHeight: 50, fontFamily: fonts.medium, fontSize: 15, color: colors.ink, paddingVertical: 10 },
  avatarRing: { borderWidth: 2.5 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarText: { color: '#fff', fontFamily: fonts.bold },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  badgeText: { fontFamily: fonts.bold, fontSize: 11.5 },
  stat: { alignItems: 'center', flex: 1, minWidth: 110, paddingVertical: space.sm },
  statValue: { fontFamily: fonts.extrabold, fontSize: 32, lineHeight: 38, color: colors.ink, letterSpacing: -0.5 },
  statLabel: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.slate, textAlign: 'center' },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl, paddingHorizontal: space.lg },
  emptyIcon: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
});

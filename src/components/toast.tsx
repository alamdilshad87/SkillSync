import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, MAX_WIDTH, radius, shadow, space } from '@/lib/theme';

import { Ionicons, type IconName } from './ui';

type Toast = {
  id: number;
  message: string;
  icon?: IconName;
  tone?: 'default' | 'success' | 'error';
  action?: { label: string; onPress: () => void };
};
type ShowToast = (t: Omit<Toast, 'id'>) => void;

const ToastContext = createContext<ShowToast>(() => {});

/** Short confirmation messages with an optional action (usually Undo). */
export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const nextId = useRef(0);
  const show = useCallback<ShowToast>((t) => setToast({ ...t, id: ++nextId.current }), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast ? <ToastView key={toast.id} toast={toast} onDone={() => setToast(null)} /> : null}
    </ToastContext.Provider>
  );
}

const DURATION = 4000;

function ToastView({ toast, onDone }: { toast: Toast; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const [anim] = useState(() => new Animated.Value(0));
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });

  const hide = useMemo(
    () => () => Animated.timing(anim, { toValue: 0, duration: 160, useNativeDriver: Platform.OS !== 'web' }).start(() => doneRef.current()),
    [anim],
  );

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: Platform.OS !== 'web', friction: 8 }).start();
    // Toasts with an action stay a bit longer so there's time to tap it.
    const t = setTimeout(hide, toast.action ? DURATION + 1500 : DURATION);
    return () => clearTimeout(t);
  }, [anim, hide, toast.action]);

  const icon = toast.icon ?? (toast.tone === 'success' ? 'checkmark-circle' : toast.tone === 'error' ? 'alert-circle' : 'information-circle');
  const iconColor = toast.tone === 'success' ? '#7EE2B0' : toast.tone === 'error' ? '#FF9AA8' : colors.pink;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { top: insets.top + 10 }]}>
      <Animated.View
        accessibilityLiveRegion="polite"
        aria-live="polite"
        role="status"
        style={[
          styles.toast,
          { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }] },
        ]}>
        <Ionicons name={icon} size={20} color={iconColor} />
        <Text style={styles.text}>{toast.message}</Text>
        {toast.action ? (
          <Pressable
            onPress={() => {
              toast.action!.onPress();
              hide();
            }}
            hitSlop={10}
            accessibilityRole="button"
            style={({ pressed }) => [styles.action, pressed && { opacity: 0.7 }]}>
            <Text style={styles.actionText}>{toast.action.label}</Text>
          </Pressable>
        ) : (
          <Pressable onPress={hide} hitSlop={10} accessibilityRole="button" accessibilityLabel="Dismiss">
            <Ionicons name="close" size={18} color="rgba(255,255,255,0.7)" />
          </Pressable>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: space.lg },
  toast: {
    width: '100%',
    maxWidth: MAX_WIDTH - 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.cardHigh,
    borderWidth: 1,
    borderColor: colors.pinkBorder,
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingVertical: 14,
    ...shadow,
    shadowOpacity: 0.25,
  },
  text: { flex: 1, color: '#fff', fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  action: { paddingHorizontal: 6, paddingVertical: 2 },
  actionText: { color: colors.pink, fontFamily: fonts.bold, fontSize: 14 },
});

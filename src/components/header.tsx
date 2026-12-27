import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, space } from '@/lib/theme';

import { AppText, IconButton } from './ui';

/** Go back, or to a sensible tab when the screen was opened directly (e.g. a web deep link). */
export function goBack(fallback: Href = '/explore') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/** Simple header with a back/close button for stack screens. */
export function Header({ title, close, right }: { title?: string; close?: boolean; right?: ReactNode }) {
  const back = () => goBack();
  return (
    <View style={styles.header}>
      <IconButton icon={close ? 'close' : 'chevron-back'} label={close ? 'Close' : 'Back'} onPress={back} color={colors.ink} size={26} />
      <AppText variant="heading" numberOfLines={1} style={styles.title}>
        {title ?? ''}
      </AppText>
      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm },
  title: { flex: 1, textAlign: 'center' },
  right: { minWidth: 40, alignItems: 'flex-end' },
});

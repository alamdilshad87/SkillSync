import { StyleSheet, View } from 'react-native';

import { goBack } from '@/components/header';
import { colors, radius, space } from '@/lib/theme';

import { AppText, IconButton } from './ui';

const LABELS = ['Welcome', 'GitHub', 'Profile'];

/** Back button plus "Step n of 3" progress for the onboarding flow. */
export function OnboardingSteps({ step }: { step: 1 | 2 | 3 }) {
  return (
    <View style={styles.row}>
      <IconButton icon="chevron-back" label="Back" onPress={() => goBack(step === 1 ? '/onboarding' : step === 2 ? '/onboarding/intro' : '/onboarding/github')} color={colors.ink} size={24} />
      <View style={{ flex: 1, gap: 6 }}>
        <View style={styles.bars} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: 3, now: step }}>
          {LABELS.map((l, i) => (
            <View key={l} style={[styles.bar, i < step && styles.barOn]} />
          ))}
        </View>
        <AppText variant="caption">
          Step {step} of 3 · {LABELS[step - 1]}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm },
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.border },
  barOn: { backgroundColor: colors.pink },
});

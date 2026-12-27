import { router } from 'expo-router';
import { View } from 'react-native';

import { OnboardingSteps } from '@/components/onboarding-steps';
import { emptyProfile, ProfileForm } from '@/components/profile-form';
import { AppText, Screen } from '@/components/ui';
import { useStore } from '@/lib/store';
import { space } from '@/lib/theme';

export default function ProfileSetup() {
  const { state, dispatch } = useStore();
  return (
    <Screen edges={['top', 'bottom']}>
      <OnboardingSteps step={3} />
      <View style={{ gap: space.sm, marginTop: space.lg, marginBottom: space.xl }}>
        <AppText variant="title">Set up your profile</AppText>
        <AppText>Tell us what you bring and who you need. This is what powers your matches.</AppText>
      </View>
      <ProfileForm
        initial={state.profile ?? emptyProfile}
        submitLabel="Start matching"
        onSubmit={(profile) => {
          dispatch({ type: 'saveProfile', profile });
          dispatch({ type: 'finishOnboarding' });
          router.replace('/explore');
        }}
      />
    </Screen>
  );
}

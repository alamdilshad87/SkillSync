import { Redirect } from 'expo-router';

import { useStore } from '@/lib/store';

export default function Index() {
  const { state } = useStore();
  if (state.onboarded && state.profile) return <Redirect href="/explore" />;
  return <Redirect href="/onboarding" />;
}

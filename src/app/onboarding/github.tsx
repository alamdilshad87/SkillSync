import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { GithubStatsCard } from '@/components/github-stats-card';
import { goBack, Header } from '@/components/header';
import { OnboardingSteps } from '@/components/onboarding-steps';
import { useToast } from '@/components/toast';
import { emptyProfile } from '@/components/profile-form';
import { AppText, Avatar, Button, Card, Ionicons, Row, Screen, TextField } from '@/components/ui';
import { languagesToSkills } from '@/lib/catalog';
import { fetchGithubStats, GithubError, isValidUsername } from '@/lib/github';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';
import type { GithubStats } from '@/lib/types';

export default function ConnectGithub() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [username, setUsername] = useState(state.profile?.github?.login ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<GithubStats | null>(state.profile?.github ?? null);

  const lookup = async () => {
    setError(null);
    const u = username.trim().replace(/^@/, '');
    if (!isValidUsername(u)) {
      setError("That doesn't look like a valid GitHub username.");
      return;
    }
    setLoading(true);
    try {
      setStats(await fetchGithubStats(u));
    } catch (e) {
      setStats(null);
      setError(e instanceof GithubError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const proceed = (gh: GithubStats | null) => {
    const base = state.profile ?? emptyProfile;
    const skills = gh && !base.skills.length ? languagesToSkills(gh.topLanguages) : base.skills;
    dispatch({
      type: 'saveProfile',
      profile: {
        ...base,
        github: gh,
        name: base.name || gh?.name || '',
        bio: base.bio || gh?.bio?.slice(0, 240) || '',
        skills,
      },
    });
    if (state.onboarded) {
      if (gh) toast({ message: `Connected GitHub as @${gh.login}.`, tone: 'success' });
      goBack('/settings');
    }
    else router.push('/onboarding/profile');
  };

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        stats ? (
          <Button title="Use this profile" icon="checkmark" onPress={() => proceed(stats)} />
        ) : (
          <Button title={state.onboarded ? 'Cancel' : 'Skip, set up manually'} kind="ghost" onPress={() => (state.onboarded ? goBack('/settings') : proceed(null))} />
        )
      }>
      {state.onboarded ? <Header title="GitHub" /> : <OnboardingSteps step={2} />}
      <View style={{ gap: space.lg, marginTop: space.lg }}>
        <Row>
          <Ionicons name="logo-github" size={34} color={colors.ink} />
          <AppText variant="title">Connect GitHub</AppText>
        </Row>
        <AppText>
          Enter your GitHub username. We&apos;ll read your <AppText variant="label">public</AppText> profile to show real
          stats and suggest your skills. No password or permissions needed.
        </AppText>
        <TextField
          icon="at"
          placeholder="your-username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={lookup}
          error={error}
          accessibilityLabel="GitHub username"
        />
        <Button title={stats ? 'Look up again' : 'Fetch my stats'} kind={stats ? 'secondary' : 'primary'} onPress={lookup} loading={loading} disabled={!username.trim()} />

        {stats ? (
          <View style={{ gap: space.lg }}>
            <Card>
              <Row gap={space.md}>
                <Avatar name={stats.name ?? stats.login} uri={stats.avatarUrl} size={56} />
                <View style={{ flex: 1 }}>
                  <AppText variant="heading">{stats.name ?? stats.login}</AppText>
                  <AppText variant="caption">@{stats.login}</AppText>
                </View>
              </Row>
              {stats.bio ? <AppText style={{ marginTop: space.md }}>{stats.bio}</AppText> : null}
            </Card>
            <GithubStatsCard stats={stats} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

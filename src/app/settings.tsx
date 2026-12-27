import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { confirmAction } from '@/components/confirm';
import { goBack, Header } from '@/components/header';
import { useToast } from '@/components/toast';
import { ProfileForm } from '@/components/profile-form';
import { AppText, Button, Card, Ionicons, Row, Screen, SectionHeader } from '@/components/ui';
import { fetchGithubStats, GithubError } from '@/lib/github';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

const HOW_IT_WORKS: [string, string][] = [
  ['45%', 'They have skills you are looking for'],
  ['30%', 'You have skills they are looking for'],
  ['15%', 'You share interests'],
  ['10%', 'Your roles complement each other'],
];

export default function Settings() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const profile = state.profile!;
  const [refreshing, setRefreshing] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const refreshGithub = async () => {
    if (!profile.github) return;
    setRefreshing(true);
    setNote(null);
    try {
      const github = await fetchGithubStats(profile.github.login);
      dispatch({ type: 'saveProfile', profile: { ...profile, github } });
      toast({ message: 'GitHub stats updated.', tone: 'success' });
    } catch (e) {
      setNote(e instanceof GithubError ? e.message : 'Could not refresh right now.');
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title="Settings" />

      <SectionHeader title="GitHub" />
      <Card style={{ gap: space.md }}>
        {profile.github ? (
          <>
            <AppText>
              Connected as <AppText variant="label">@{profile.github.login}</AppText>. Last updated{' '}
              {new Date(profile.github.fetchedAt).toLocaleDateString()}.
            </AppText>
            <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
              <Button small title="Refresh stats" icon="refresh" kind="secondary" onPress={refreshGithub} loading={refreshing} />
              <Button
                small
                title="Disconnect"
                kind="ghost"
                onPress={() =>
                  confirmAction({
                    title: 'Disconnect GitHub?',
                    message: 'Your GitHub stats will be removed from your profile. You can connect again any time.',
                    confirmLabel: 'Disconnect',
                    onConfirm: () => {
                      dispatch({ type: 'saveProfile', profile: { ...profile, github: null } });
                      toast({ message: 'GitHub disconnected.' });
                    },
                  })
                }
              />
            </View>
          </>
        ) : (
          <>
            <AppText>Not connected. Add your public GitHub profile to show real stats.</AppText>
            <Button small title="Connect GitHub" icon="logo-github" onPress={() => router.push('/onboarding/github')} />
          </>
        )}
        {note ? <AppText variant="caption">{note}</AppText> : null}
      </Card>

      <SectionHeader title="Edit profile" />
      <ProfileForm
        initial={profile}
        submitLabel="Save changes"
        onSubmit={(p) => {
          dispatch({ type: 'saveProfile', profile: { ...p, github: profile.github } });
          toast({ message: 'Profile saved. Your matches are updated.', tone: 'success' });
          goBack('/home');
        }}
      />

      <SectionHeader title="How matching works" />
      <Card style={{ gap: space.md }}>
        <AppText>Every developer gets a score from 0 to 100. Complementary skills count most, so you meet people who fill your gaps.</AppText>
        {HOW_IT_WORKS.map(([w, label]) => (
          <Row key={w} gap={space.md}>
            <View style={{ width: 52, alignItems: 'center', backgroundColor: colors.pinkSoft, borderRadius: 999, paddingVertical: 4 }}>
              <AppText variant="label" style={{ color: colors.plum }}>
                {w}
              </AppText>
            </View>
            <AppText style={{ flex: 1 }}>{label}</AppText>
          </Row>
        ))}
        <Row gap={space.sm} style={{ alignItems: 'flex-start' }}>
          <Ionicons name="heart" size={16} color={colors.pink} style={{ marginTop: 3 }} />
          <AppText variant="caption" style={{ flex: 1 }}>
            You match when they would like you back: you have a skill they want, or you share at least two interests.
          </AppText>
        </Row>
      </Card>

      <SectionHeader title="Data" />
      <Card style={{ gap: space.md }}>
        <AppText variant="caption">Everything is stored only on this device.</AppText>
        <Button
          small
          kind="ghost"
          title="Bring back passed developers"
          onPress={() => {
            dispatch({ type: 'resetSwipes' });
            toast({ message: 'Passed developers are back in your deck.' });
            router.push('/explore');
          }}
        />
        <Button
          small
          kind="danger"
          title="Reset app"
          onPress={() =>
            confirmAction({
              title: 'Reset SkillSync?',
              message: "This deletes your profile, matches, chats and projects from this device. This can't be undone.",
              confirmLabel: 'Reset',
              onConfirm: () => {
                dispatch({ type: 'reset' });
                router.replace('/onboarding');
              },
            })
          }
        />
      </Card>
      <AppText variant="caption" style={{ textAlign: 'center', marginTop: space.xl, color: colors.faint }}>
        SkillSync · Connect, Collaborate, Create
      </AppText>
    </Screen>
  );
}

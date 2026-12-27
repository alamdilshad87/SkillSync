import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { confirmAction } from '@/components/confirm';
import { goBack, Header } from '@/components/header';
import { useToast } from '@/components/toast';
import { AppText, Avatar, Button, Card, Chip, EmptyState, IconButton, Row, Screen, SectionHeader } from '@/components/ui';
import { projectFit } from '@/lib/matching';
import { DEMO_DEVELOPERS } from '@/lib/seed';
import { useStore } from '@/lib/store';
import { colors, fonts, space } from '@/lib/theme';

export default function ProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const toast = useToast();
  const project = state.projects.find((p) => p.id === id);

  if (!project) {
    return (
      <Screen>
        <Header />
        <EmptyState icon="bulb-outline" title="Project not found" body="It may have been deleted." />
      </Screen>
    );
  }

  const candidates = DEMO_DEVELOPERS.map((dev) => ({ dev, fit: projectFit(project, dev) }))
    .filter((c) => c.fit.score > 0)
    .sort((a, b) => b.fit.score - a.fit.score || a.dev.name.localeCompare(b.dev.name))
    .slice(0, 8);
  const covered = new Set(project.invited.flatMap((devId) => projectFit(project, DEMO_DEVELOPERS.find((d) => d.id === devId)!).covered));

  const remove = () =>
    confirmAction({
      title: 'Delete project?',
      message: `"${project.title}" and its invites will be removed. This can't be undone.`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        dispatch({ type: 'deleteProject', id: project.id });
        toast({ message: `Deleted "${project.title}".` });
        goBack('/projects');
      },
    });

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title="Project" right={<IconButton icon="trash-outline" label="Delete project" color={colors.red} onPress={remove} />} />
      <AppText variant="title" style={{ marginTop: space.md }}>
        {project.title}
      </AppText>
      <AppText style={{ marginTop: space.sm }}>{project.description}</AppText>

      <SectionHeader title="Skills needed" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {project.skillsNeeded.map((s) => (
          <Chip key={s} label={covered.has(s) ? `✓ ${s}` : s} tone={covered.has(s) ? 'green' : 'blue'} small />
        ))}
      </View>
      <AppText variant="caption" style={{ marginTop: space.sm }}>
        {covered.size}/{project.skillsNeeded.length} covered by invited teammates
      </AppText>

      <SectionHeader title="Best-fit developers" />
      {candidates.length ? (
        <View style={{ gap: space.sm }}>
          {candidates.map(({ dev, fit }) => {
            const invited = project.invited.includes(dev.id);
            return (
              <Card key={dev.id} style={{ padding: space.md }}>
                <Row gap={space.md}>
                  <Pressable onPress={() => router.push({ pathname: '/dev/[id]', params: { id: dev.id } })} accessibilityLabel={`View ${dev.name}`}>
                    <Avatar name={dev.name} color={dev.avatarColor} uri={dev.photo} size={46} />
                  </Pressable>
                  <View style={{ flex: 1 }}>
                    <AppText variant="label">{dev.name}</AppText>
                    <AppText variant="caption" numberOfLines={1}>
                      Covers {fit.covered.join(', ')}
                    </AppText>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={{ fontFamily: fonts.bold, color: colors.green }}>{fit.score}%</Text>
                    <Button
                      small
                      title={invited ? 'Invited' : 'Invite'}
                      kind={invited ? 'ghost' : 'primary'}
                      disabled={invited}
                      onPress={() => {
                        dispatch({ type: 'invite', projectId: project.id, devId: dev.id });
                        toast({ message: `Invited ${dev.name.split(' ')[0]} to ${project.title}.`, tone: 'success' });
                      }}
                    />
                  </View>
                </Row>
              </Card>
            );
          })}
        </View>
      ) : (
        <EmptyState icon="search" title="No fits yet" body="Nobody in the pool has these skills. Try broadening what you need." />
      )}
    </Screen>
  );
}

import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { AppText, Avatar, Button, Card, Chip, EmptyState, Ionicons, PageHeader, Row, Screen } from '@/components/ui';
import { projectFit } from '@/lib/matching';
import { DEMO_DEVELOPERS, developerById } from '@/lib/seed';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

export default function Projects() {
  const { state } = useStore();
  return (
    <Screen>
      <PageHeader kicker="Build something" title="Projects" subtitle="Post an idea and we'll find developers who fill the gaps." />
      <Button title="New project" icon="add" onPress={() => router.push('/project/new')} />

      <View style={{ gap: space.md, marginTop: space.xl }}>
        {state.projects.length ? (
          state.projects.map((p) => {
            const fits = DEMO_DEVELOPERS.filter((d) => projectFit(p, d).score >= 50).length;
            const team = p.invited.map(developerById).filter((d) => !!d);
            return (
              <Pressable key={p.id} onPress={() => router.push({ pathname: '/project/[id]', params: { id: p.id } })} accessibilityRole="button">
                <Card style={{ gap: space.sm }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: colors.pinkSoft, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="rocket" size={20} color={colors.pinkDeep} />
                    </View>
                    <AppText variant="heading" style={{ flex: 1 }} numberOfLines={1}>
                      {p.title}
                    </AppText>
                    <Ionicons name="chevron-forward" size={20} color={colors.faint} />
                  </Row>
                  <AppText numberOfLines={2}>{p.description}</AppText>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {p.skillsNeeded.map((s) => (
                      <Chip key={s} label={s} small tone="blue" />
                    ))}
                  </View>
                  <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
                    <AppText variant="caption">
                      {fits} strong fit{fits === 1 ? '' : 's'} · {team.length ? `${team.length} invited` : 'No one invited yet'}
                    </AppText>
                    <Row gap={0}>
                      {team.slice(0, 4).map((d, i) => (
                        <View key={d!.id} style={{ marginLeft: i ? -10 : 0 }}>
                          <Avatar name={d!.name} color={d!.avatarColor} uri={d!.photo} size={28} ring ringColor="#fff" />
                        </View>
                      ))}
                    </Row>
                  </Row>
                </Card>
              </Pressable>
            );
          })
        ) : (
          <EmptyState icon="bulb-outline" title="No projects yet" body="Got an idea? Tap New project, list the skills you need, and SkillSync will suggest teammates who have them." />
        )}
      </View>
    </Screen>
  );
}

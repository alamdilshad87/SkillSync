import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar, Button, EmptyState, PageHeader, Screen } from '@/components/ui';
import { timeAgo } from '@/lib/format';
import { developerById } from '@/lib/seed';
import { useStore } from '@/lib/store';
import { colors, fonts, radius, shadow, space } from '@/lib/theme';

export default function Chats() {
  const { state, typing } = useStore();
  const threads = state.matches
    .map((id) => ({ dev: developerById(id), msgs: state.messages[id] ?? [] }))
    .filter((t) => !!t.dev)
    .sort((a, b) => (b.msgs.at(-1)?.at ?? '').localeCompare(a.msgs.at(-1)?.at ?? ''));

  return (
    <Screen>
      <PageHeader
        kicker="Inbox"
        title="Messages"
        subtitle={threads.length ? `${threads.length} conversation${threads.length === 1 ? '' : 's'} with your matches` : undefined}
      />
      {threads.length ? (
        <View style={styles.list}>
          {threads.map(({ dev, msgs }) => {
            const last = msgs.at(-1);
            const unread = state.unread[dev!.id] ?? 0;
            return (
              <Pressable
                key={dev!.id}
                onPress={() => router.push({ pathname: '/chat/[id]', params: { id: dev!.id } })}
                style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.pinkSoft }]}
                accessibilityRole="button"
                accessibilityLabel={`Chat with ${dev!.name}${unread ? `, ${unread} unread` : ''}`}>
                <Avatar name={dev!.name} color={dev!.avatarColor} uri={dev!.photo} size={54} ring={!!unread} />
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.top}>
                    <Text style={styles.name}>{dev!.name}</Text>
                    {last ? <Text style={styles.time}>{timeAgo(last.at)}</Text> : null}
                  </View>
                  <Text style={[styles.preview, unread ? styles.unreadText : null]} numberOfLines={1}>
                    {typing[dev!.id] ? 'typing…' : last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : 'Say hello 👋'}
                  </Text>
                </View>
                {unread ? (
                  <View style={styles.count}>
                    <Text style={styles.countText}>{unread}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <EmptyState
          icon="chatbubbles-outline"
          title="No conversations yet"
          body="When you match with someone, your chat with them shows up here."
          action={<Button small title="Find teammates" icon="compass" onPress={() => router.push('/explore')} />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontFamily: fonts.bold, fontSize: 15.5, color: colors.ink },
  time: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.faint },
  preview: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.muted },
  unreadText: { fontFamily: fonts.semibold, color: colors.ink },
  count: { minWidth: 22, height: 22, borderRadius: 11, backgroundColor: colors.pinkDeep, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  countText: { color: '#fff', fontFamily: fonts.bold, fontSize: 11 },
});

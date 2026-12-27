import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Header } from '@/components/header';
import { AppText, Avatar, EmptyState, Ionicons } from '@/components/ui';
import { timeAgo } from '@/lib/format';
import { developerById } from '@/lib/seed';
import { useStore } from '@/lib/store';
import { colors, fonts, MAX_WIDTH, radius, space } from '@/lib/theme';

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch, typing } = useStore();
  const [text, setText] = useState('');
  const list = useRef<FlatList>(null);
  const dev = developerById(id);
  const msgs = state.messages[id] ?? [];
  const matched = state.matches.includes(id);
  const unread = state.unread[id] ?? 0;

  useEffect(() => {
    if (unread) dispatch({ type: 'markRead', devId: id });
  }, [unread, id, dispatch]);

  if (!dev || !matched) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.column}>
          <Header />
          <EmptyState icon="chatbubbles-outline" title="Conversation unavailable" body="You can only message developers you've matched with." />
        </View>
      </SafeAreaView>
    );
  }

  const send = (value = text) => {
    if (!value.trim()) return;
    dispatch({ type: 'send', devId: dev.id, text: value });
    setText('');
  };
  const isTyping = !!typing[dev.id];
  const saidHello = msgs.some((m) => m.from === 'me');
  const first = dev.name.split(' ')[0];
  const suggestions = [
    `Hi ${first}! What are you building right now?`,
    'Want to team up for the next hackathon?',
    `I could help with ${dev.lookingFor[0] ?? 'your project'}. When are you free to chat?`,
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.column, { flex: 1 }]}>
          <Header
            title={dev.name}
            right={
              <Pressable onPress={() => router.push({ pathname: '/dev/[id]', params: { id: dev.id } })} accessibilityLabel={`View ${dev.name}'s profile`}>
                <Avatar name={dev.name} color={dev.avatarColor} uri={dev.photo} size={36} />
              </Pressable>
            }
          />
          <FlatList
            ref={list}
            data={msgs}
            keyExtractor={(m) => m.id}
            contentContainerStyle={{ gap: space.sm, paddingVertical: space.md }}
            onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
            ListFooterComponent={
              isTyping ? (
                <View style={[styles.bubble, styles.theirs, styles.typing]} accessibilityLabel={`${first} is typing`}>
                  <Text style={styles.typingText}>{first} is typing…</Text>
                </View>
              ) : undefined
            }
            ListHeaderComponent={
              <AppText variant="caption" style={{ textAlign: 'center', marginBottom: space.md }}>
                You matched with {dev.name} · {dev.role}
              </AppText>
            }
            renderItem={({ item }) => (
              <View style={[styles.bubble, item.from === 'me' ? styles.mine : styles.theirs]}>
                <Text style={[styles.msg, item.from === 'me' && { color: '#fff' }]}>{item.text}</Text>
                <Text style={[styles.time, item.from === 'me' && { color: 'rgba(255,255,255,0.75)' }]}>{timeAgo(item.at)}</Text>
              </View>
            )}
          />
          {!saidHello ? (
            <View style={styles.suggestions}>
              <AppText variant="caption">Not sure what to say? Tap one:</AppText>
              {suggestions.map((s) => (
                <Pressable key={s} onPress={() => send(s)} style={({ pressed }) => [styles.suggestion, pressed && { opacity: 0.7 }]} accessibilityRole="button">
                  <Text style={styles.suggestionText}>{s}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <View style={styles.composer}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Write a message…"
              placeholderTextColor={colors.faint}
              style={styles.input}
              onSubmitEditing={() => send()}
              returnKeyType="send"
              maxLength={2000}
              accessibilityLabel="Message"
            />
            <Pressable onPress={() => send()} disabled={!text.trim()} style={[styles.send, !text.trim() && { opacity: 0.4 }]} accessibilityRole="button" accessibilityLabel="Send">
              <Ionicons name="send" size={18} color="#fff" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  column: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: space.lg },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.lg, gap: 2 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.pinkDeep, borderBottomRightRadius: 6 },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.cardHigh, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 6 },
  msg: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, color: colors.ink },
  time: { fontFamily: fonts.medium, fontSize: 10, color: colors.faint, alignSelf: 'flex-end' },
  typing: { marginTop: space.sm },
  typingText: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted, fontStyle: 'italic' },
  suggestions: { gap: space.sm, paddingTop: space.sm },
  suggestion: { alignSelf: 'flex-start', backgroundColor: colors.pinkSoft, borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1, borderColor: colors.pinkBorder },
  suggestionText: { fontFamily: fonts.medium, fontSize: 14, color: colors.plum },
  composer: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.md },
  input: {
    flex: 1,
    minHeight: 48,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.lg,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.ink,
  },
  send: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.pinkDeep, alignItems: 'center', justifyContent: 'center' },
});

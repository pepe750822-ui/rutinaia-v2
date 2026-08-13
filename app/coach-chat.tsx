import React, { useCallback, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppTheme } from '../constants/Theme';
import { Layout } from '../constants/Layout';
import { Button } from '../components/ui/Button';
import { MessageBubble, type ChatMessage } from '../components/chat/MessageBubble';
import { Chip } from '../components/ui/Chip';
import { sendCoachMessage } from '../lib/ai/gemini';
import { useAuth } from '../hooks/useAuth';
import { uid } from '../utils/formatters';
import { logger } from '../utils/logger';

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hola, soy Ian 👋. Puedo ayudarte con tu rutina, técnica, nutrición y motivación. ¿En qué trabajamos hoy?',
  createdAt: new Date().toISOString(),
};

const QUICK_SUGGESTIONS = [
  { label: 'Modificar mi rutina', emoji: '💪' },
  { label: 'Mejorar técnica', emoji: '🎯' },
  { label: 'Dudas de nutrición', emoji: '🥗' },
  { label: 'Motivación', emoji: '🔥' },
];

export function CoachChatScreen() {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const context = {
    goal: user?.goal,
    level: user?.experienceLevel,
    daysPerWeek: user?.trainingDaysPerWeek,
  };

  const scrollToEnd = useCallback(() => {
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  }, []);

  const handleSend = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return;
      const userMessage: ChatMessage = {
        id: uid('msg'),
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      const withUser = [...messages, userMessage];
      setMessages(withUser);
      setInput('');
      setSending(true);
      try {
        const response = await sendCoachMessage(
          withUser.map((m) => ({ role: m.role, content: m.content })),
          context,
        );
        setMessages([
          ...withUser,
          {
            id: uid('msg'),
            role: 'assistant',
            content: response.reply,
            createdAt: new Date().toISOString(),
          },
        ]);
        scrollToEnd();
      } catch (error) {
        logger.error('CoachChat send failed', error);
        setMessages([
          ...withUser,
          {
            id: uid('msg'),
            role: 'assistant',
            content: 'Ups, no pude responder ahora. Intenta de nuevo en un momento.',
            createdAt: new Date().toISOString(),
          },
        ]);
      } finally {
        setSending(false);
      }
    },
    [messages, sending, context, scrollToEnd],
  );

  const resetConversation = useCallback(() => {
    setMessages([WELCOME]);
  }, []);

  const canSend = input.trim().length > 0 && !sending;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MessageBubble message={item} />}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={scrollToEnd}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={[styles.header, { borderColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]}>Coach Ian</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Tu entrenador inteligente. Basado en ciencia, no en modas.
            </Text>
          </View>
        }
        ListFooterComponent={
          messages.length <= 1 ? (
            <View style={styles.suggestions}>
              {QUICK_SUGGESTIONS.map((suggestion) => (
                <Chip
                  key={suggestion.label}
                  label={suggestion.label}
                  emoji={suggestion.emoji}
                  onPress={() => void handleSend(suggestion.label)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.resetWrap}>
              <Button title="Nueva conversación" variant="ghost" fullWidth={false} onPress={resetConversation} />
            </View>
          )
        }
      />

      <View style={[styles.inputBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Escribe tu mensaje…"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[styles.input, { color: colors.text, backgroundColor: colors.surfaceLight }]}
          onSubmitEditing={() => void handleSend(input)}
        />
        <Button
          title="Enviar"
          fullWidth={false}
          disabled={!canSend}
          loading={sending}
          onPress={() => void handleSend(input)}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Layout.spacing.lg,
    paddingTop: Layout.spacing.md,
    paddingBottom: Layout.spacing.md,
  },
  header: {
    paddingVertical: Layout.spacing.md,
    marginBottom: Layout.spacing.md,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: Layout.fonts.xl,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: Layout.fonts.sm,
    marginTop: 2,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: Layout.spacing.md,
  },
  resetWrap: {
    alignItems: 'center',
    paddingTop: Layout.spacing.md,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm,
    borderTopWidth: 1,
    gap: Layout.spacing.sm,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    borderRadius: Layout.radius.full,
    paddingHorizontal: Layout.spacing.md,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: Layout.fonts.md,
  },
});
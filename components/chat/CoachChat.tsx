import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Mic, Send } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { MessageBubble, type ChatMessage } from './MessageBubble';
import { Chip } from '../ui/Chip';
import { sendCoachMessage } from '../../lib/ai/gemini';
import { uid } from '../../utils/formatters';
import { logger } from '../../utils/logger';

const QUICK_SUGGESTIONS = [
  { label: 'Modificar mi rutina', emoji: '💪' },
  { label: 'Mejorar técnica', emoji: '🎯' },
  { label: 'Dudas de nutrición', emoji: '🥗' },
  { label: 'Motivación', emoji: '🔥' },
];

interface CoachChatProps {
  messages: ChatMessage[];
  onMessagesChange: (messages: ChatMessage[]) => void;
  context?: {
    goal?: string;
    level?: string;
    daysPerWeek?: number;
  };
}

export function CoachChat({ messages, onMessagesChange, context }: CoachChatProps) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const apiMessages = useMemo(
    () => messages.map((m) => ({ role: m.role, content: m.content })),
    [messages],
  );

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
      onMessagesChange(withUser);
      setInput('');
      setSending(true);
      try {
        const response = await sendCoachMessage(
          withUser.map((m) => ({ role: m.role, content: m.content })),
          context,
        );
        const assistantMessage: ChatMessage = {
          id: uid('msg'),
          role: 'assistant',
          content: response.reply,
          createdAt: new Date().toISOString(),
        };
        onMessagesChange([...withUser, assistantMessage]);
        scrollToEnd();
      } catch (error) {
        logger.error('CoachChat send failed', error);
        const errorMessage: ChatMessage = {
          id: uid('msg'),
          role: 'assistant',
          content: 'Ups, no pude responder ahora. Intenta de nuevo en un momento.',
          createdAt: new Date().toISOString(),
        };
        onMessagesChange([...withUser, errorMessage]);
      } finally {
        setSending(false);
      }
    },
    [messages, onMessagesChange, context, sending, scrollToEnd],
  );

  const handleSuggestion = useCallback(
    (label: string) => {
      void handleSend(label);
    },
    [handleSend],
  );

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
            <Text
              style={[styles.title, { color: colors.text }]}
              accessibilityRole="header"
            >
              Coach Ian
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Tu entrenador inteligente. Basado en ciencia, no en modas.
            </Text>
          </View>
        }
        ListFooterComponent={
          messages.length === 0 ? (
            <View style={styles.suggestions}>
              {QUICK_SUGGESTIONS.map((suggestion) => (
                <Chip
                  key={suggestion.label}
                  label={suggestion.label}
                  emoji={suggestion.emoji}
                  onPress={() => handleSuggestion(suggestion.label)}
                />
              ))}
            </View>
          ) : null
        }
      />

      <View
        style={[
          styles.inputBar,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            paddingBottom: insets.bottom + Layout.spacing.sm,
          },
        ]}
      >
        <Pressable
          style={[styles.micButton, { backgroundColor: colors.surfaceLight }]}
          accessibilityLabel="Dictar mensaje (próximamente)"
        >
          <Mic size={20} color={colors.textSecondary} />
        </Pressable>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Escribe tu mensaje…"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.surfaceLight },
          ]}
          onSubmitEditing={() => void handleSend(input)}
        />
        <Pressable
          onPress={() => void handleSend(input)}
          disabled={!input.trim() || sending}
          style={[
            styles.sendButton,
            {
              backgroundColor: input.trim() && !sending ? colors.primary : colors.border,
            },
          ]}
          accessibilityLabel="Enviar mensaje"
        >
          <Send size={20} color={input.trim() && !sending ? '#ffffff' : colors.textMuted} />
        </Pressable>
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
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Layout.spacing.md,
    paddingTop: Layout.spacing.sm,
    borderTopWidth: 1,
    gap: Layout.spacing.sm,
  },
  micButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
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
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
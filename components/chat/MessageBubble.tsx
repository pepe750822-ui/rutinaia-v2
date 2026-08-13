import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { formatDuration } from '../../utils/formatters';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const { colors, isDark } = useAppTheme();
  const isUser = message.role === 'user';

  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(message.createdAt).getTime()) / 60000),
  );
  const timeLabel = minutes < 1 ? 'ahora' : `hace ${formatDuration(minutes * 60)}`;

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      <View
        style={[
          styles.bubble,
          isUser
            ? { backgroundColor: colors.primary }
            : { backgroundColor: isDark ? colors.surface : colors.card, borderWidth: 1, borderColor: colors.border },
        ]}
      >
        <Text
          style={[styles.text, { color: isUser ? '#ffffff' : colors.text }]}
        >
          {message.content}
        </Text>
        <Text
          style={[
            styles.time,
            { color: isUser ? 'rgba(255,255,255,0.6)' : colors.textMuted },
          ]}
        >
          {timeLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: Layout.spacing.sm,
    flexDirection: 'row',
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAssistant: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: Layout.radius.lg,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.md,
  },
  text: {
    fontSize: Layout.fonts.md,
    lineHeight: 22,
  },
  time: {
    fontSize: Layout.fonts.xs,
    marginTop: Layout.spacing.xs,
    alignSelf: 'flex-end',
  },
});
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

interface ChipProps {
  label: string;
  onPress?: () => void;
  selected?: boolean;
  emoji?: string;
}

export function Chip({ label, onPress, selected = false, emoji }: ChipProps) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.container,
        {
          backgroundColor: selected ? colors.primary : colors.surfaceLight,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      {emoji != null && <Text style={styles.emoji}>{emoji}</Text>}
      <Text
        style={[
          styles.label,
          { color: selected ? '#ffffff' : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm,
    marginRight: Layout.spacing.sm,
    marginBottom: Layout.spacing.sm,
  },
  emoji: {
    marginRight: Layout.spacing.xs,
  },
  label: {
    fontSize: Layout.fonts.sm,
    fontWeight: '600',
  },
});
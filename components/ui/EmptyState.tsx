import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { Typography } from './Typography';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: React.ReactNode;
}

export function EmptyState({ title, message, icon }: EmptyStateProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      {icon != null && <View style={[styles.iconWrap, { backgroundColor: colors.surfaceLight }]}>{icon}</View>}
      <Typography variant="h2" style={styles.title}>
        {title}
      </Typography>
      {message != null && (
        <Typography secondary style={styles.message}>
          {message}
        </Typography>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Layout.spacing.xxl,
    paddingHorizontal: Layout.spacing.xl,
  },
  iconWrap: {
    padding: Layout.spacing.lg,
    borderRadius: Layout.radius.xl,
    marginBottom: Layout.spacing.md,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginTop: Layout.spacing.sm,
  },
});
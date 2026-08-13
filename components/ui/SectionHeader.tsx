import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { Typography } from './Typography';

interface SectionHeaderProps {
  title: string;
  right?: React.ReactNode;
  subtitle?: string;
}

export function SectionHeader({ title, right, subtitle }: SectionHeaderProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <View style={styles.textWrap}>
        <Typography variant="h2">{title}</Typography>
        {subtitle != null && (
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
        )}
      </View>
      {right != null ? right : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Layout.spacing.xl,
    marginBottom: Layout.spacing.md,
  },
  textWrap: {
    flex: 1,
  },
  subtitle: {
    fontSize: Layout.fonts.xs,
    marginTop: 2,
  },
});
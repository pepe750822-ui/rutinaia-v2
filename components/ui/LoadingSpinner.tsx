import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  overlay?: boolean;
  label?: string;
}

export function LoadingSpinner({
  size = 'large',
  color,
  overlay = false,
  label,
}: LoadingSpinnerProps) {
  const { colors } = useAppTheme();
  const spinnerColor = color ?? colors.primaryLight;

  return (
    <View
      style={[
        styles.center,
        overlay && { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10,10,15,0.6)', zIndex: 10 },
      ]}
    >
      <ActivityIndicator size={size} color={spinnerColor} />
      {label != null && (
        <Text
          style={[styles.label, { color: colors.textSecondary }]}
          accessibilityLabel={label}
        >
          {label}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  label: {
    marginTop: Layout.spacing.md,
    fontSize: Layout.fonts.sm,
    fontWeight: '600',
  },
});
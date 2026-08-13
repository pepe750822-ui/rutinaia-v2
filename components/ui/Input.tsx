import React, { forwardRef, useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, leftIcon, rightIcon, style, onFocus, onBlur, ...rest },
  ref,
) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);

  const containerStyle = useMemo(
    () => [
      styles.container,
      {
        backgroundColor: colors.surfaceLight,
        borderColor: error ? colors.error : focused ? colors.primaryLight : colors.border,
      },
    ],
    [colors, error, focused],
  );

  return (
    <View style={styles.wrapper}>
      {label != null && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      )}
      <View style={containerStyle}>
        {leftIcon != null && <View style={styles.icon}>{leftIcon}</View>}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primaryLight}
          style={[
            styles.input,
            { color: colors.text },
            leftIcon != null && styles.inputWithIcon,
            rightIcon != null && styles.inputWithIcon,
            style,
          ]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
        {rightIcon != null && <View style={styles.icon}>{rightIcon}</View>}
      </View>
      {error != null && (
        <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Layout.spacing.md,
  },
  label: {
    fontSize: Layout.fonts.sm,
    fontWeight: '600',
    marginBottom: Layout.spacing.xs,
    marginLeft: Layout.spacing.xs,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Layout.radius.md,
    paddingHorizontal: Layout.spacing.md,
    minHeight: 52,
  },
  input: {
    flex: 1,
    fontSize: Layout.fonts.md,
    paddingVertical: Layout.spacing.md,
  },
  inputWithIcon: {
    marginHorizontal: Layout.spacing.sm,
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    fontSize: Layout.fonts.xs,
    marginTop: Layout.spacing.xs,
    marginLeft: Layout.spacing.xs,
  },
});
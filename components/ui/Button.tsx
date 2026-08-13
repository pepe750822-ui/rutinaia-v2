import React, { useCallback, useRef } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

export type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'success';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  style,
  fullWidth = true,
}: ButtonProps) {
  const { colors } = useAppTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    if (!disabled && !loading) {
      scale.value = withSpring(0.96);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
  }, [disabled, loading, scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1);
  }, [scale]);

  const isPrimary = variant === 'primary' || variant === 'success';
  const gradientColors =
    variant === 'success' ? colors.gradient.success : colors.gradient.primary;

  const content = (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[
        styles.base,
        fullWidth && styles.fullWidth,
        variant === 'outline' && {
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: 'transparent',
        },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        disabled && { opacity: 0.5 },
        animatedStyle,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {isPrimary && (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isPrimary ? '#ffffff' : colors.text}
        />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.label,
              {
                color:
                  variant === 'primary' || variant === 'success'
                    ? '#ffffff'
                    : variant === 'outline'
                      ? colors.primaryLight
                      : colors.text,
              },
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </AnimatedPressable>
  );

  return content;
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: Layout.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Layout.spacing.sm,
    overflow: 'hidden',
    paddingHorizontal: Layout.spacing.lg,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontSize: Layout.fonts.md,
    fontWeight: '700',
  },
});
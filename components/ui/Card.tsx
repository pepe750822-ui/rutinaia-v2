import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
  index?: number;
}

export function Card({ children, onPress, style, elevated = false, index = 0 }: CardProps) {
  const { colors, isDark } = useAppTheme();

  const outer = (
    <Animated.View entering={FadeInDown.delay(index * 60).duration(300)} style={style}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        style={({ pressed }) => [
          styles.base,
          {
            backgroundColor: isDark ? colors.card : colors.surface,
            borderColor: colors.border,
            shadowColor: '#000000',
            shadowOpacity: elevated ? 0.35 : 0.12,
          },
          pressed && onPress && { opacity: 0.85, transform: [{ scale: 0.99 }] },
        ]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );

  if (isDark) {
    return (
      <Animated.View entering={FadeInDown.delay(index * 60).duration(300)} style={style}>
        <BlurView
          intensity={18}
          tint="dark"
          style={[
            styles.base,
            styles.blur,
            {
              borderColor: colors.border,
              shadowColor: '#000000',
              shadowOpacity: elevated ? 0.35 : 0.12,
            },
          ]}
        >
          <Pressable
            onPress={onPress}
            disabled={!onPress}
            style={({ pressed }) => [pressed && onPress && { opacity: 0.85 }]}
          >
            {children}
          </Pressable>
        </BlurView>
      </Animated.View>
    );
  }

  return outer;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    padding: Layout.spacing.lg,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 6,
  },
  blur: {
    overflow: 'hidden',
  },
});
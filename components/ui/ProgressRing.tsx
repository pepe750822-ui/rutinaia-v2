import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
  progress: number; // 0..1
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}

export function ProgressRing({
  progress,
  size = 140,
  strokeWidth = 12,
  color,
  trackColor,
  children,
}: ProgressRingProps) {
  const { colors } = useAppTheme();
  const progressValue = useSharedValue(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const stroke = color ?? colors.primaryLight;
  const track = trackColor ?? colors.border;

  useEffect(() => {
    progressValue.value = withTiming(Math.min(1, Math.max(0, progress)), {
      duration: 900,
    });
  }, [progress, progressValue]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progressValue.value),
  }));

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={track}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={stroke}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
        />
      </Svg>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

interface ProgressRingContentProps {
  value: string;
  label: string;
}

export function ProgressRingContent({ value, label }: ProgressRingContentProps) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.contentInner}>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
    transform: [{ rotate: '-90deg' }],
  },
  content: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentInner: {
    alignItems: 'center',
  },
  value: {
    fontSize: Layout.fonts.xxl,
    fontWeight: '800',
  },
  label: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
    marginTop: Layout.spacing.xs,
  },
});
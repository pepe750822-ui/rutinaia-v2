import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { User } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
  onPress?: () => void;
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/).slice(0, 2);
  return words.map((w) => w[0] ?? '').join('').toUpperCase();
}

export function Avatar({ uri, name, size = 44, onPress }: AvatarProps) {
  const { colors } = useAppTheme();

  const inner = uri ? (
    <Image
      source={{ uri }}
      style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
    />
  ) : (
    <View
      style={[
        styles.placeholder,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.primary,
        },
      ]}
    >
      {name ? (
        <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials(name)}</Text>
      ) : (
        <User size={size * 0.5} color="#ffffff" />
      )}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} accessibilityRole="imagebutton">
        {inner}
      </Pressable>
    );
  }
  return inner;
}

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#ffffff',
    fontWeight: '800',
  },
});
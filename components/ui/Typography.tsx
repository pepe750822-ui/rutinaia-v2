import React from 'react';
import { StyleSheet, Text, type TextStyle, type TextProps } from 'react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';

type TextVariant = 'title' | 'h1' | 'h2' | 'body' | 'bodyStrong' | 'caption';

interface TypographyProps extends TextProps {
  variant?: TextVariant;
  secondary?: boolean;
  muted?: boolean;
  style?: TextStyle;
  numberOfLines?: number;
}

export function Typography({
  variant = 'body',
  secondary = false,
  muted = false,
  style,
  ...rest
}: TypographyProps) {
  const { colors } = useAppTheme();

  const baseStyle: TextStyle = {
    color: muted
      ? colors.textMuted
      : secondary
        ? colors.textSecondary
        : colors.text,
    fontSize: Layout.fonts.md,
  };

  switch (variant) {
    case 'title':
      baseStyle.fontSize = Layout.fonts.hero;
      baseStyle.fontWeight = '800';
      break;
    case 'h1':
      baseStyle.fontSize = Layout.fonts.xxl;
      baseStyle.fontWeight = '800';
      break;
    case 'h2':
      baseStyle.fontSize = Layout.fonts.xl;
      baseStyle.fontWeight = '700';
      break;
    case 'bodyStrong':
      baseStyle.fontWeight = '700';
      break;
    case 'caption':
      baseStyle.fontSize = Layout.fonts.xs;
      break;
    case 'body':
    default:
      break;
  }

  return <Text style={[baseStyle, style]} {...rest} />;
}
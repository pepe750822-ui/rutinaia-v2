import React, { useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { Screen } from '../../components/ui/Screen';
import { Button } from '../../components/ui/Button';
import { Typography } from '../../components/ui/Typography';
import { useSettingsStore } from '../../stores/settingsStore';
import type { AuthStackParamList } from '../../types/navigation';

interface Slide {
  emoji: string;
  title: string;
  body: string;
}

const SLIDES: Slide[] = [
  {
    emoji: '🏋️',
    title: 'Entrena con Ciencia',
    body:
      'Programas basados en evidencia: sobrecarga progresiva, RIR y volumen semanal óptimo para maximizar tus resultados.',
  },
  {
    emoji: '📊',
    title: 'Seguimiento Inteligente',
    body:
      'Registra peso, series, RPE y medidas. Tus gráficos de progreso te muestran qué funciona y qué no, sin adivinar.',
  },
  {
    emoji: '🤖',
    title: 'Coach IA Personalizado',
    body:
      'Tu coach conoce tu historial, objetivo y preferencias. Pregúntale lo que quieras: rutina, técnica, nutrición o motivación.',
  },
];

export function OnboardingScreen() {
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const goNext = () => {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
      setIndex((i) => i + 1);
    } else {
      finish();
    }
  };

  const finish = () => {
    completeOnboarding();
    navigation.replace('Login');
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(Math.min(SLIDES.length - 1, Math.max(0, next)));
  };

  return (
    <Screen scroll={false} style={styles.screen}>
      <View style={styles.topBar}>
        <Text style={[styles.brand, { color: colors.text }]}>
          Rutina<Text style={{ color: colors.primaryLight }}>IA</Text>
        </Text>
        <Button
          title="Saltar"
          variant="ghost"
          fullWidth={false}
          style={styles.skipButton}
          onPress={finish}
        />
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.title}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_data, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.illustration, { backgroundColor: colors.surfaceLight }]}>
              <Text style={styles.illustrationEmoji}>{item.emoji}</Text>
            </View>
            <Typography variant="title" style={styles.slideTitle}>
              {item.title}
            </Typography>
            <Typography secondary style={styles.slideBody}>
              {item.body}
            </Typography>
          </View>
        )}
      />

      <View style={styles.dots}>
        {SLIDES.map((slide, i) => (
          <View
            key={slide.title}
            style={[
              styles.dot,
              { backgroundColor: i === index ? colors.primaryLight : colors.border },
              i === index && styles.dotActive,
            ]}
          />
        ))}
      </View>

      <View style={styles.footer}>
        <Button
          title={index === SLIDES.length - 1 ? 'Comenzar' : 'Siguiente'}
          icon={<Sparkles size={18} color="#ffffff" />}
          onPress={goNext}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.spacing.lg,
    paddingTop: Layout.spacing.md,
  },
  brand: {
    fontSize: Layout.fonts.xl,
    fontWeight: '800',
  },
  skipButton: {
    height: 40,
    paddingHorizontal: Layout.spacing.md,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Layout.spacing.xl,
  },
  illustration: {
    width: 220,
    height: 220,
    borderRadius: Layout.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Layout.spacing.xxl,
  },
  illustrationEmoji: {
    fontSize: 96,
  },
  slideTitle: {
    textAlign: 'center',
  },
  slideBody: {
    textAlign: 'center',
    marginTop: Layout.spacing.md,
    lineHeight: 24,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Layout.spacing.sm,
    paddingVertical: Layout.spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 22,
  },
  footer: {
    paddingHorizontal: Layout.spacing.lg,
    paddingBottom: Layout.spacing.xxl,
  },
});
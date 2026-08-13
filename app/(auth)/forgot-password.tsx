import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Mail, Send } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { Screen } from '../../components/ui/Screen';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Typography } from '../../components/ui/Typography';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail } from '../../utils/validators';
import type { AuthStackParamList } from '../../types/navigation';

export function ForgotPasswordScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { resetPassword, isLoading } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();

  const handleSend = async () => {
    const check = validateEmail(email);
    if (!check.valid) {
      setError(check.message);
      return;
    }
    setError(undefined);
    const ok = await resetPassword(email.trim());
    if (ok) {
      showToast('Revisa tu correo para restablecer tu contraseña.', 'success');
      navigation.goBack();
    } else {
      showToast('No se pudo enviar el correo.', 'error');
    }
  };

  return (
    <GradientBackground>
      <Screen scroll style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.emoji}>🔐</Text>
          <Typography variant="h1">Recuperar contraseña</Typography>
          <Typography secondary style={styles.subtitle}>
            Te enviaremos un enlace seguro para restablecerla.
          </Typography>
        </View>

        <Input
          label="Email"
          placeholder="tu@email.com"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          leftIcon={<Mail size={18} color={colors.textMuted} />}
          value={email}
          onChangeText={setEmail}
          error={error}
          disabled={isLoading}
        />

        <Button
          title="Enviar enlace"
          icon={<Send size={18} color="#ffffff" />}
          onPress={() => void handleSend()}
          loading={isLoading}
          style={styles.send}
        />
      </Screen>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    justifyContent: 'flex-start',
  },
  emoji: {
    fontSize: 40,
    marginBottom: Layout.spacing.sm,
  },
  header: {
    alignItems: 'center',
    marginTop: Layout.spacing.xxl,
    marginBottom: Layout.spacing.xl,
  },
  subtitle: {
    marginTop: Layout.spacing.sm,
    textAlign: 'center',
  },
  send: {
    marginTop: Layout.spacing.md,
  },
});
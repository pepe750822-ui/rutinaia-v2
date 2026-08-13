import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Lock, LogIn, Mail } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { Screen } from '../../components/ui/Screen';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Typography } from '../../components/ui/Typography';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail, validatePassword } from '../../utils/validators';
import type { AuthStackParamList } from '../../types/navigation';

export function LoginScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { login, loginWithGoogle, loginWithApple, isLoading, error, clearError } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const handleLogin = async () => {
    clearError();
    const emailCheck = validateEmail(email);
    const passwordCheck = validatePassword(password);
    setFieldErrors({
      email: emailCheck.valid ? undefined : emailCheck.message,
      password: passwordCheck.valid ? undefined : passwordCheck.message,
    });
    if (!emailCheck.valid || !passwordCheck.valid) return;
    const ok = await login(email.trim(), password);
    if (!ok) {
      showToast('Credenciales inválidas o cuenta no confirmada.', 'error');
    }
  };

  const handleGoogle = async () => {
    await loginWithGoogle();
  };

  const handleApple = async () => {
    await loginWithApple();
  };

  return (
    <GradientBackground>
      <Screen scroll style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.emoji}>🏋️</Text>
          <Typography variant="title">
            Rutina<Text style={{ color: colors.primaryLight }}>IA</Text>
          </Typography>
          <Typography secondary style={styles.tagline}>
            Entrena con ciencia, progresa con datos.
          </Typography>
        </View>

        {error != null && (
          <View style={[styles.errorBanner, { backgroundColor: colors.error }]}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.form}>
          <Input
            label="Email"
            placeholder="tu@email.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            leftIcon={<Mail size={18} color={colors.textMuted} />}
            value={email}
            onChangeText={setEmail}
            error={fieldErrors.email}
            disabled={isLoading}
          />
          <Input
            label="Contraseña"
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
            leftIcon={<Lock size={18} color={colors.textMuted} />}
            value={password}
            onChangeText={setPassword}
            error={fieldErrors.password}
            disabled={isLoading}
          />

          <Pressable onPress={() => navigation.navigate('ForgotPassword')} hitSlop={8}>
            <Text style={[styles.forgot, { color: colors.primaryLight }]}>
              ¿Olvidaste tu contraseña?
            </Text>
          </Pressable>

          <View style={styles.actions}>
            <Button
              title="Iniciar sesión"
              icon={<LogIn size={18} color="#ffffff" />}
              onPress={() => void handleLogin()}
              loading={isLoading}
            />

            <View style={styles.divider}>
              <View style={[styles.line, { backgroundColor: colors.border }]} />
              <Text style={[styles.dividerText, { color: colors.textMuted }]}>o</Text>
              <View style={[styles.line, { backgroundColor: colors.border }]} />
            </View>

            <Button
              title="Continuar con Google"
              variant="outline"
              icon={<Text style={styles.googleIcon}>G</Text>}
              onPress={() => void handleGoogle()}
            />
            {Platform.OS === 'ios' && (
              <Button
                title="Continuar con Apple"
                variant="outline"
                icon={<Text style={styles.appleIcon}></Text>}
                onPress={() => void handleApple()}
              />
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            ¿No tienes cuenta?{' '}
            <Text
              style={{ color: colors.primaryLight, fontWeight: '700' }}
              onPress={() => navigation.replace('Register')}
            >
              Regístrate
            </Text>
          </Text>
          <Pressable onPress={() => showToast('Términos y condiciones próximamente.', 'info')}>
            <Text style={[styles.terms, { color: colors.textMuted }]}>
              Al continuar aceptas nuestros Términos y Condiciones
            </Text>
          </Pressable>
        </View>
      </Screen>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    justifyContent: 'flex-start',
  },
  header: {
    alignItems: 'center',
    marginTop: Layout.spacing.xxl,
    marginBottom: Layout.spacing.xl,
  },
  emoji: {
    fontSize: 40,
    marginBottom: Layout.spacing.sm,
  },
  tagline: {
    marginTop: Layout.spacing.sm,
  },
  errorBanner: {
    borderRadius: Layout.radius.md,
    padding: Layout.spacing.md,
    marginBottom: Layout.spacing.md,
  },
  errorText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: Layout.fonts.sm,
  },
  form: {
    width: '100%',
  },
  forgot: {
    textAlign: 'right',
    fontSize: Layout.fonts.sm,
    fontWeight: '600',
    marginBottom: Layout.spacing.lg,
    marginTop: -Layout.spacing.xs,
  },
  actions: {
    gap: Layout.spacing.md,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm,
  },
  line: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: Layout.fonts.sm,
    fontWeight: '600',
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: '800',
    color: '#4285F4',
  },
  appleIcon: {
    fontSize: 22,
    color: '#ffffff',
  },
  footer: {
    marginTop: Layout.spacing.xl,
    alignItems: 'center',
    gap: Layout.spacing.md,
  },
  footerText: {
    fontSize: Layout.fonts.sm,
  },
  terms: {
    fontSize: Layout.fonts.xs,
    textAlign: 'center',
  },
});
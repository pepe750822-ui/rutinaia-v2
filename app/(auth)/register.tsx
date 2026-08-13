import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Lock, Mail, User as UserIcon, UserPlus } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { Screen } from '../../components/ui/Screen';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Typography } from '../../components/ui/Typography';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail, validatePassword, validateName } from '../../utils/validators';
import type { AuthStackParamList } from '../../types/navigation';

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function RegisterScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { register, loginWithGoogle, isLoading, error } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const handleRegister = async () => {
    const nameCheck = validateName(name);
    const emailCheck = validateEmail(email);
    const passwordCheck = validatePassword(password);
    setFieldErrors({
      name: nameCheck.valid ? undefined : nameCheck.message,
      email: emailCheck.valid ? undefined : emailCheck.message,
      password: passwordCheck.valid ? undefined : passwordCheck.message,
    });
    if (!nameCheck.valid || !emailCheck.valid || !passwordCheck.valid) return;
    const result = await register(email.trim(), password, name.trim());
    if (!result.success) {
      showToast(result.message ?? 'No se pudo crear la cuenta.', 'error');
    } else if (result.message) {
      showToast(result.message, 'success');
    }
  };

  return (
    <GradientBackground>
      <Screen scroll style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.emoji}>🚀</Text>
          <Typography variant="h1">Crea tu cuenta</Typography>
          <Typography secondary style={styles.subtitle}>
            Empieza hoy; el progreso se nota en semanas.
          </Typography>
        </View>

        {error != null && (
          <View style={[styles.errorBanner, { backgroundColor: colors.error }]}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Input
          label="Nombre"
          placeholder="Tu nombre"
          autoCapitalize="words"
          autoComplete="name"
          leftIcon={<UserIcon size={18} color={colors.textMuted} />}
          value={name}
          onChangeText={setName}
          error={fieldErrors.name}
          disabled={isLoading}
        />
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
          placeholder="Mínimo 6 caracteres"
          secureTextEntry
          autoCapitalize="none"
          leftIcon={<Lock size={18} color={colors.textMuted} />}
          value={password}
          onChangeText={setPassword}
          error={fieldErrors.password}
          disabled={isLoading}
        />

        <View style={styles.actions}>
          <Button
            title="Registrarme"
            icon={<UserPlus size={18} color="#ffffff" />}
            onPress={() => void handleRegister()}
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
            onPress={() => void loginWithGoogle()}
          />
          {Platform.OS === 'ios' && (
            <Text style={[styles.appleHint, { color: colors.textMuted }]}>
              También puedes continuar con Apple en el acceso.
            </Text>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            ¿Ya tienes cuenta?{' '}
            <Text
              style={{ color: colors.primaryLight, fontWeight: '700' }}
              onPress={() => navigation.replace('Login')}
            >
              Inicia sesión
            </Text>
          </Text>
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
    marginTop: Layout.spacing.xl,
    marginBottom: Layout.spacing.xl,
  },
  emoji: {
    fontSize: 40,
    marginBottom: Layout.spacing.sm,
  },
  subtitle: {
    marginTop: Layout.spacing.sm,
    textAlign: 'center',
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
  actions: {
    gap: Layout.spacing.md,
    marginTop: Layout.spacing.md,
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
  appleHint: {
    fontSize: Layout.fonts.xs,
    textAlign: 'center',
  },
  footer: {
    marginTop: Layout.spacing.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: Layout.fonts.sm,
  },
});
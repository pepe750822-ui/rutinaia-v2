import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Bell, LogOut, Moon, Ruler, User, Weight } from 'lucide-react-native';
import { useAppTheme } from '../constants/Theme';
import { Layout } from '../constants/Layout';
import { Typography } from '../components/ui/Typography';
import { Button } from '../components/ui/Button';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { useSettingsStore } from '../stores/settingsStore';
import { useAuth } from '../hooks/useAuth';
import { useWorkoutStore } from '../stores/workoutStore';
import { useToast } from '../components/ui/Toast';
import type { UnitSystem } from '../types/user';

export function SettingsScreen() {
  const { colors } = useAppTheme();
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const theme = useSettingsStore((s) => s.theme);
  const unitSystem = useSettingsStore((s) => s.unitSystem);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const workoutRemindersEnabled = useSettingsStore((s) => s.workoutRemindersEnabled);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setUnitSystem = useSettingsStore((s) => s.setUnitSystem);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  const setWorkoutRemindersEnabled = useSettingsStore((s) => s.setWorkoutRemindersEnabled);

  const handleLogout = async () => {
    await logout();
    useWorkoutStore.getState().discardSession();
    showToast('Sesión cerrada. ¡Hasta pronto!', 'info');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.section}>
        <SectionTitle icon={<User size={16} color={colors.primaryLight} />} label="Cuenta" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.profileRow}>
            <View style={[styles.avatar, { backgroundColor: colors.surfaceLight }]}>
              <Text style={styles.avatarText}>{user?.fullName?.[0]?.toUpperCase() ?? '?'}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Typography variant="bodyStrong">{user?.fullName ?? 'Atleta'}</Typography>
              <Typography muted style={styles.profileEmail}>
                {user?.email}
              </Typography>
            </View>
          </View>
          <Button title="Cerrar sesión" variant="outline" icon={<LogOut size={18} color="#ffffff" />} onPress={() => void handleLogout()} />
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle icon={<Moon size={16} color={colors.accent} />} label="Apariencia" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow label="Tema oscuro" description="Reduce el brillo en ambientes con poca luz">
            <Switch
              value={theme === 'dark'}
              onValueChange={(value) => setTheme(value ? 'dark' : 'light')}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="#ffffff"
            />
          </SettingRow>
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle icon={<Weight size={16} color={colors.success} />} label="Unidades" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow label="Sistema de pesas">
            <SegmentedControl<UnitSystem>
              options={[
                { value: 'kg', label: 'kg' },
                { value: 'lbs', label: 'lbs' },
              ]}
              value={unitSystem}
              onChange={setUnitSystem}
            />
          </SettingRow>
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle icon={<Bell size={16} color={colors.warning} />} label="Notificaciones" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow label="Notificaciones push" description="Resúmenes y logros de la app">
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="#ffffff"
            />
          </SettingRow>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow label="Recordatorios de entrenamiento" description="Un empujón para no saltarte el día">
            <Switch
              value={workoutRemindersEnabled}
              onValueChange={setWorkoutRemindersEnabled}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="#ffffff"
            />
          </SettingRow>
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle icon={<Ruler size={16} color={colors.textSecondary} />} label="Sobre la app" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow label="Versión">
            <Typography muted style={styles.version}>1.0.0</Typography>
          </SettingRow>
        </View>
      </View>
    </ScrollView>
  );
}

function SectionTitle({ icon, label }: { icon: React.ReactNode; label: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.sectionTitle}>
      {icon}
      <Typography variant="bodyStrong" style={{ color: colors.textSecondary }}>
        {label}
      </Typography>
    </View>
  );
}

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingText}>
        <Typography variant="bodyStrong">{label}</Typography>
        {description != null && (
          <Typography muted style={styles.settingDescription}>
            {description}
          </Typography>
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Layout.spacing.lg,
    paddingBottom: Layout.spacing.xxl,
  },
  section: {
    marginBottom: Layout.spacing.lg,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.sm,
    paddingHorizontal: Layout.spacing.xs,
  },
  card: {
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    padding: Layout.spacing.md,
    gap: Layout.spacing.md,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Layout.spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: Layout.fonts.xl,
    fontWeight: '800',
    color: '#6c63ff',
  },
  profileInfo: {
    flex: 1,
  },
  profileEmail: {
    fontSize: Layout.fonts.sm,
    marginTop: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Layout.spacing.md,
  },
  settingText: {
    flex: 1,
    paddingRight: Layout.spacing.md,
  },
  settingDescription: {
    fontSize: Layout.fonts.xs,
    marginTop: 2,
    lineHeight: 16,
  },
  divider: {
    height: 1,
  },
  version: {
    fontSize: Layout.fonts.sm,
  },
});
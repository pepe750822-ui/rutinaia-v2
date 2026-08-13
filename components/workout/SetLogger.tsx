import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import type { LoggedSet, PlannedSet } from '../../types/workout';

interface SetLoggerProps {
  plannedSets: PlannedSet[];
  loggedSets: LoggedSet[];
  unitSystem: 'kg' | 'lbs';
  weightLabel: string;
  onChange: (setIndex: number, patch: Partial<LoggedSet>) => void;
  onToggle: (setIndex: number) => void;
}

export function SetLogger({
  plannedSets,
  loggedSets,
  unitSystem,
  weightLabel,
  onChange,
  onToggle,
}: SetLoggerProps) {
  const { colors } = useAppTheme();

  return (
    <View>
      <View style={styles.header}>
        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>#</Text>
        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>
          Peso ({unitSystem})
        </Text>
        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>Reps</Text>
        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>RPE</Text>
        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>Hecho</Text>
      </View>

      {plannedSets.map((planned, index) => {
        const logged = loggedSets[index] ?? {
          reps: parseInt(planned.reps.split(':')[0] ?? '8', 10),
          completed: false,
        };
        const numeric = parseInt(planned.reps.split(':')[0] ?? '8', 10);
        const repValue = Number.isNaN(numeric) ? '—' : logged.reps.toString();
        const weightValue = logged.weightKg == null ? '' : String(logged.weightKg);
        const rpeValue = logged.rpe == null ? '' : String(logged.rpe);

        return (
          <View
            key={planned.id}
            style={[
              styles.row,
              { borderColor: colors.border },
              logged.completed && { backgroundColor: 'rgba(0,212,126,0.06)' },
            ]}
          >
            <Text style={[styles.setNumber, { color: colors.textSecondary }]}>
              {index + 1}
            </Text>
            <TextInput
              value={weightValue}
              onChangeText={(text) => {
                const value = text.replace(',', '.');
                const num = value === '' ? undefined : Number(value);
                onChange(index, {
                  weightKg:
                    unitSystem === 'lbs' && num != null ? num / 2.20462 : num,
                  reps: logged.reps,
                  rpe: logged.rpe,
                });
              }}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  backgroundColor: colors.surfaceLight,
                },
              ]}
            />
            <TextInput
              value={repValue}
              onChangeText={(text) => {
                const num = Number(text);
                onChange(index, {
                  reps: Number.isNaN(num) ? 0 : num,
                  weightKg: logged.weightKg,
                  rpe: logged.rpe,
                });
              }}
              keyboardType="numeric"
              placeholder="0"
              editable={!planned.reps.startsWith('0:')}
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  backgroundColor: colors.surfaceLight,
                },
              ]}
            />
            <TextInput
              value={rpeValue}
              onChangeText={(text) => {
                const num = Number(text);
                if (text !== '' && (num < 1 || num > 10)) return;
                onChange(index, {
                  rpe: text === '' ? undefined : num,
                  weightKg: logged.weightKg,
                  reps: logged.reps,
                });
              }}
              keyboardType="numeric"
              placeholder="8"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  backgroundColor: colors.surfaceLight,
                },
              ]}
            />
            <Pressable
              onPress={() => onToggle(index)}
              style={[
                styles.check,
                {
                  borderColor: colors.border,
                  backgroundColor: logged.completed ? colors.success : 'transparent',
                },
              ]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: logged.completed }}
            >
              {logged.completed && <Check size={16} color="#ffffff" />}
            </Pressable>
          </View>
        );
      })}

      <Text style={[styles.hint, { color: colors.textMuted }]}>
        RPE: 1 (muy fácil) – 10 (fallo). La escala objetivo suele ser 7–9.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Layout.spacing.sm,
  },
  headerCell: {
    flex: 1,
    textAlign: 'center',
    fontSize: Layout.fonts.xs,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: Layout.spacing.xs,
  },
  setNumber: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '700',
  },
  input: {
    flex: 1,
    height: 40,
    marginHorizontal: Layout.spacing.xs,
    borderRadius: Layout.radius.sm,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: Layout.fonts.sm,
    paddingVertical: 0,
  },
  check: {
    flex: 1,
    height: 28,
    width: 28,
    maxWidth: 34,
    marginHorizontal: Layout.spacing.xs,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    fontSize: Layout.fonts.xs,
    marginTop: Layout.spacing.sm,
  },
});
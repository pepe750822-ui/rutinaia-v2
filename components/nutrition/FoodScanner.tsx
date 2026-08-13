import React, { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, type CameraView as CameraViewType } from 'expo-camera';
import { Camera, RefreshCw, ScanLine } from 'lucide-react-native';
import { useAppTheme } from '../../constants/Theme';
import { Layout } from '../../constants/Layout';
import { scanFoodImage } from '../../lib/ai/gemini';
import type { ScanResult } from '../../types/nutrition';
import { logger } from '../../utils/logger';

type ScannerState =
  | { status: 'ready' }
  | { status: 'scanning' }
  | { status: 'result'; result: ScanResult };

interface FoodScannerProps {
  onAddEntry: (result: ScanResult) => void;
  onCorrectManually: (result: ScanResult) => void;
}

export function FoodScanner({ onAddEntry, onCorrectManually }: FoodScannerProps) {
  const { colors } = useAppTheme();
  const cameraRef = useRef<CameraViewType>(null);
  const [scanState, setScanState] = useState<ScannerState>({ status: 'ready' });

  const handleCapture = async () => {
    if (scanState.status !== 'ready' || !cameraRef.current) return;
    setScanState({ status: 'scanning' });
    try {
      const photo = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.7,
      });
      if (!photo?.base64) {
        throw new Error('No se pudo leer la imagen');
      }
      const result = await scanFoodImage({
        imageBase64: photo.base64,
        mimeType: photo.type === 'image/jpg' ? 'image/jpeg' : photo.type,
      });
      setScanState({ status: 'result', result });
    } catch (error) {
      logger.error('FoodScanner capture failed', error);
      setScanState({ status: 'ready' });
    }
  };

  if (scanState.status === 'scanning') {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primaryLight} />
        <Text style={[styles.scanningText, { color: colors.textSecondary }]}>
          Analizando tu comida con IA…
        </Text>
      </View>
    );
  }

  if (scanState.status === 'result') {
    const { result } = scanState;
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.resultCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.resultTitle, { color: colors.text }]}>
            {result.name}
          </Text>
          <Text style={[styles.resultConfidence, { color: colors.textMuted }]}>
            Confianza {Math.round(result.confidence * 100)}% · {result.estimatedQuantity}
          </Text>
          <View style={styles.macrosRow}>
            <MacroTile label="Calorías" value={`${Math.round(result.macros.calories)}`} color={colors.primaryLight} />
            <MacroTile label="Proteína" value={`${Math.round(result.macros.protein)}g`} color={colors.success} />
            <MacroTile label="Carbos" value={`${Math.round(result.macros.carbs)}g`} color={colors.accent} />
            <MacroTile label="Grasas" value={`${Math.round(result.macros.fat)}g`} color={colors.warning} />
          </View>
          <Text style={[styles.analysis, { color: colors.textSecondary }]}>
            {result.rawAnalysis}
          </Text>
        </View>

        <Pressable
          onPress={() => onAddEntry(result)}
          style={[styles.addButton, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.addButtonText}>Añadir al diario</Text>
        </Pressable>
        <Pressable
          onPress={() => onCorrectManually(result)}
          style={styles.correctButton}
        >
          <Text style={[styles.correctText, { color: colors.primaryLight }]}>
            Corregir manualmente
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        flash="auto"
        onRequestPermission={undefined}
      >
        <View style={styles.overlay}>
          <View style={[styles.frame, { borderColor: colors.primaryLight }]}>
            <ScanLine size={32} color={colors.primaryLight} />
          </View>
          <Text style={styles.overlayText}>
            Enfoca el plato y tócalo para escanear
          </Text>
        </View>
        <View style={styles.captureArea}>
          <Pressable
            onPress={() => void handleCapture()}
            style={styles.captureButton}
            accessibilityLabel="Tomar foto del alimento"
          >
            <Camera size={30} color="#ffffff" />
          </Pressable>
        </View>
      </CameraView>
      <Pressable style={styles.retryHint} onPress={() => void handleCapture()}>
        <RefreshCw size={0} />
      </Pressable>
    </View>
  );
}

function MacroTile({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.macroTile}>
      <Text style={[styles.macroValue, { color }]}>{value}</Text>
      <Text style={[styles.macroLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: Layout.spacing.lg,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanningText: {
    marginTop: Layout.spacing.md,
    fontSize: Layout.fonts.sm,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  frame: {
    width: 240,
    height: 240,
    borderRadius: Layout.radius.lg,
    borderWidth: 3,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayText: {
    color: '#ffffff',
    marginTop: Layout.spacing.lg,
    fontSize: Layout.fonts.sm,
    fontWeight: '600',
  },
  captureArea: {
    alignItems: 'center',
    paddingBottom: 42,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(108,99,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#ffffff',
  },
  retryHint: {
    position: 'absolute',
    right: 16,
    top: 16,
    opacity: 0,
  },
  resultCard: {
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    padding: Layout.spacing.lg,
  },
  resultTitle: {
    fontSize: Layout.fonts.xl,
    fontWeight: '800',
  },
  resultConfidence: {
    fontSize: Layout.fonts.sm,
    marginTop: Layout.spacing.xs,
  },
  macrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Layout.spacing.lg,
  },
  macroTile: {
    flex: 1,
    alignItems: 'center',
  },
  macroValue: {
    fontSize: Layout.fonts.lg,
    fontWeight: '800',
  },
  macroLabel: {
    fontSize: Layout.fonts.xs,
    fontWeight: '600',
    marginTop: 2,
  },
  analysis: {
    fontSize: Layout.fonts.sm,
    marginTop: Layout.spacing.lg,
    fontStyle: 'italic',
  },
  addButton: {
    marginTop: Layout.spacing.xl,
    height: 52,
    borderRadius: Layout.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: Layout.fonts.md,
    fontWeight: '700',
  },
  correctButton: {
    marginTop: Layout.spacing.md,
    alignItems: 'center',
    paddingVertical: Layout.spacing.sm,
  },
  correctText: {
    fontSize: Layout.fonts.sm,
    fontWeight: '700',
  },
});
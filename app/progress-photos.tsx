import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Plus, Trash2 } from 'lucide-react-native';
import { useAppTheme } from '../constants/Theme';
import { Layout } from '../constants/Layout';
import { Typography } from '../components/ui/Typography';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../hooks/useAuth';
import { deleteProgressPhoto, listProgressPhotoUrls, uploadProgressPhoto } from '../lib/api/progress';
import { todayISO } from '../utils/formatters';
import { logger } from '../utils/logger';

export function ProgressPhotosScreen() {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadPhotos = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const urls = await listProgressPhotoUrls(user.id);
      setPhotos(urls);
    } catch (error) {
      logger.error('loadProgressPhotos failed', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadPhotos();
  }, [loadPhotos]);

  const handleAddPhoto = async () => {
    if (!user || uploading) return;
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showToast('Necesitamos acceso a la cámara para tus fotos.', 'error');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;

    setUploading(true);
    try {
      const uri = result.assets[0].uri;
      const response = await fetch(uri);
      const blob = await response.blob();
      const path = `${user.id}/${todayISO()}-${Date.now()}.jpg`;
      const uploaded = await uploadProgressPhoto(user.id, path, blob);
      if (!uploaded) {
        showToast('No se pudo subir la foto. Intenta de nuevo.', 'error');
        return;
      }
      await loadPhotos();
      showToast('Foto de progreso guardada. 💪', 'success');
    } catch (error) {
      logger.error('uploadProgressPhoto failed', error);
      showToast('Ocurrió un error al subir la foto.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (url: string) => {
    if (!user) return;
    const fileName = url.split('/').pop();
    if (!fileName) return;
    const removed = await deleteProgressPhoto(user.id, `${user.id}/${fileName}`);
    if (removed) {
      setPhotos((prev) => prev.filter((p) => p !== url));
      showToast('Foto eliminada.', 'info');
    } else {
      showToast('No se pudo eliminar la foto.', 'error');
    }
  };

  const renderItem = ({ item }: { item: string }) => (
    <View style={styles.photoCard}>
      <Image source={{ uri: item }} style={styles.photo} resizeMode="cover" />
      <Pressable
        onPress={() => void handleDelete(item)}
        style={[styles.deleteButton, { backgroundColor: 'rgba(0,0,0,0.55)' }]}
        accessibilityLabel="Eliminar foto"
      >
        <Trash2 size={16} color="#ffffff" />
      </Pressable>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primaryLight} />
      </View>
    );
  }

  return (
    <FlatList
      data={photos}
      keyExtractor={(item, index) => `${item}-${index}`}
      numColumns={2}
      columnWrapperStyle={styles.columns}
      contentContainerStyle={[styles.content, photos.length === 0 && styles.contentEmpty]}
      style={{ backgroundColor: colors.background }}
      renderItem={renderItem}
      ListHeaderComponent={
        <View style={styles.header}>
          <Typography variant="h2">Mi evolución</Typography>
          <Typography secondary style={styles.subtitle}>
            Tómate una foto cada 2–4 semanas en la misma pose y luz para comparar.
          </Typography>
          <Button
            title={uploading ? 'Subiendo…' : 'Agregar foto'}
            icon={<Plus size={18} color="#ffffff" />}
            disabled={uploading}
            loading={uploading}
            onPress={() => void handleAddPhoto()}
          />
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.surfaceLight }]}>
            <Camera size={28} color={colors.primaryLight} />
          </View>
          <Typography style={styles.emptyTitle}>Aún no tienes fotos</Typography>
          <Typography muted style={styles.emptySubtitle}>
            Tu primera foto es la referencia más valiosa: ¡anímate!
          </Typography>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Layout.spacing.lg,
    paddingBottom: Layout.spacing.xxl,
  },
  contentEmpty: {
    flexGrow: 1,
  },
  columns: {
    gap: Layout.spacing.md,
  },
  header: {
    gap: Layout.spacing.sm,
    marginBottom: Layout.spacing.lg,
  },
  subtitle: {
    fontSize: Layout.fonts.sm,
    lineHeight: 20,
    marginBottom: Layout.spacing.sm,
  },
  photoCard: {
    flex: 1,
    aspectRatio: 3 / 4,
    borderRadius: Layout.radius.lg,
    overflow: 'hidden',
    marginBottom: Layout.spacing.md,
  },
  photo: {
    flex: 1,
    width: '100%',
  },
  deleteButton: {
    position: 'absolute',
    top: Layout.spacing.sm,
    right: Layout.spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    gap: Layout.spacing.sm,
    paddingHorizontal: Layout.spacing.xl,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Layout.spacing.sm,
  },
  emptyTitle: {
    fontWeight: '800',
    fontSize: Layout.fonts.lg,
  },
  emptySubtitle: {
    textAlign: 'center',
    fontSize: Layout.fonts.sm,
    lineHeight: 20,
  },
});
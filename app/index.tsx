// Home Screen - AI Clipart Generator
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { ImageUploadCard } from '@/components/feature/ImageUploadCard';
import { Button } from '@/components/ui/Button';
import { useImagePicker } from '@/hooks/useImagePicker';
import { useAlert } from '@/template';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { pickImage, loading, error } = useImagePicker();
  const { showAlert } = useAlert();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);

  const handlePickImage = async (source: 'camera' | 'gallery') => {
    const image = await pickImage(source);
    
    if (error) {
      showAlert('Error', error);
      return;
    }

    if (image) {
      setSelectedImage(image.uri);
      setImageData(image.base64);
    }
  };

  const handleGenerateCliparts = () => {
    if (!imageData) {
      showAlert('No Image', 'Please select an image first');
      return;
    }

    router.push({
      pathname: '/generate',
      params: { imageData, imageUri: selectedImage },
    });
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setImageData(null);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <MaterialIcons name="auto-fix-high" size={32} color={colors.primary} />
          </View>
          <Text style={styles.title}>AI Clipart Generator</Text>
          <Text style={styles.subtitle}>
            Transform your photos into 5 unique artistic styles
          </Text>
        </View>

        {/* Image Preview or Upload Options */}
        {selectedImage ? (
          <View style={styles.previewContainer}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle}>Selected Image</Text>
              <Pressable onPress={handleClearImage} style={styles.clearButton}>
                <MaterialIcons name="close" size={24} color={colors.textSecondary} />
              </Pressable>
            </View>
            <Image
              source={{ uri: selectedImage }}
              style={styles.previewImage}
              contentFit="cover"
              transition={200}
            />
            <Button
              title="Generate Cliparts"
              onPress={handleGenerateCliparts}
              style={styles.generateButton}
            />
          </View>
        ) : (
          <View style={styles.uploadOptions}>
            <ImageUploadCard
              icon="camera-alt"
              title="Take Photo"
              description="Capture with camera"
              onPress={() => handlePickImage('camera')}
              disabled={loading}
            />
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>
            <ImageUploadCard
              icon="photo-library"
              title="Choose from Gallery"
              description="Select existing photo"
              onPress={() => handlePickImage('gallery')}
              disabled={loading}
            />
          </View>
        )}

        {/* Features */}
        <View style={styles.features}>
          <Text style={styles.featuresTitle}>What You'll Get</Text>
          <View style={styles.featuresList}>
            {[
              { icon: '🎨', text: 'Cartoon style with bold outlines' },
              { icon: '✨', text: 'Anime-inspired illustrations' },
              { icon: '🎮', text: 'Retro pixel art graphics' },
              { icon: '✏️', text: 'Hand-drawn sketch artwork' },
              { icon: '🎭', text: 'Modern flat illustrations' },
            ].map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Text style={styles.featureIcon}>{feature.icon}</Text>
                <Text style={styles.featureText}>{feature.text}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  headerIcon: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.base,
  },
  uploadOptions: {
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  previewContainer: {
    marginBottom: spacing.xl,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  previewTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text,
  },
  clearButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: 400,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  generateButton: {
    width: '100%',
  },
  features: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  featuresTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  featuresList: {
    gap: spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  featureIcon: {
    fontSize: typography.fontSize['2xl'],
  },
  featureText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.textSecondary,
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.base,
  },
});

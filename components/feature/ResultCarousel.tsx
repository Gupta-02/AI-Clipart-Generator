// Result Carousel Component
import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable, ScrollView, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { useAlert } from '@/template';
import { GeneratedImage } from '@/services/clipartService';
import { colors, spacing, borderRadius, typography } from '@/constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ResultCarouselProps {
  results: GeneratedImage[];
  originalImage: string;
}

const STYLE_LABELS: Record<string, { name: string; emoji: string }> = {
  cartoon: { name: 'Cartoon', emoji: '🎨' },
  anime: { name: 'Anime', emoji: '✨' },
  pixel_art: { name: 'Pixel Art', emoji: '🎮' },
  sketch: { name: 'Sketch', emoji: '✏️' },
  flat: { name: 'Flat', emoji: '🎭' },
};

export function ResultCarousel({ results, originalImage }: ResultCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const { showAlert } = useAlert();

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentIndex(index);
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);

      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        showAlert('Permission Denied', 'Please grant media library access to download images');
        return;
      }

      const currentResult = results[currentIndex];
      const fileUri = FileSystem.documentDirectory + `clipart_${Date.now()}.png`;

      // Download image
      const downloadResult = await FileSystem.downloadAsync(
        currentResult.imageUrl,
        fileUri
      );

      // Save to media library
      await MediaLibrary.createAssetAsync(downloadResult.uri);

      showAlert('Success', 'Image saved to gallery!');
    } catch (error) {
      console.error('Download error:', error);
      showAlert('Error', 'Failed to download image');
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    try {
      setSharing(true);

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        showAlert('Error', 'Sharing is not available on this device');
        return;
      }

      const currentResult = results[currentIndex];
      const fileUri = FileSystem.cacheDirectory + `clipart_${Date.now()}.png`;

      // Download to cache
      const downloadResult = await FileSystem.downloadAsync(
        currentResult.imageUrl,
        fileUri
      );

      // Share
      await Sharing.shareAsync(downloadResult.uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share your clipart',
      });
    } catch (error) {
      console.error('Share error:', error);
      showAlert('Error', 'Failed to share image');
    } finally {
      setSharing(false);
    }
  };

  if (results.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <MaterialIcons name="error-outline" size={64} color={colors.textSecondary} />
        <Text style={styles.emptyText}>No results generated</Text>
      </View>
    );
  }

  const currentStyle = STYLE_LABELS[results[currentIndex]?.style] || { name: 'Unknown', emoji: '❓' };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.styleInfo}>
          <Text style={styles.emoji}>{currentStyle.emoji}</Text>
          <Text style={styles.styleName}>{currentStyle.name}</Text>
        </View>
        <View style={styles.counter}>
          <Text style={styles.counterText}>
            {currentIndex + 1} / {results.length}
          </Text>
        </View>
      </View>

      {/* Carousel */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {results.map((result, index) => (
          <View key={index} style={styles.slide}>
            <Image
              source={{ uri: result.imageUrl }}
              style={styles.image}
              contentFit="contain"
              transition={200}
            />
          </View>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      <View style={styles.pagination}>
        {results.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === currentIndex && styles.activeDot,
            ]}
          />
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Pressable
          onPress={handleDownload}
          disabled={downloading}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.actionButtonPressed,
          ]}
        >
          <MaterialIcons
            name="download"
            size={24}
            color={downloading ? colors.textSecondary : colors.primary}
          />
          <Text style={styles.actionText}>
            {downloading ? 'Downloading...' : 'Download'}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleShare}
          disabled={sharing}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.actionButtonPressed,
          ]}
        >
          <MaterialIcons
            name="share"
            size={24}
            color={sharing ? colors.textSecondary : colors.primary}
          />
          <Text style={styles.actionText}>
            {sharing ? 'Sharing...' : 'Share'}
          </Text>
        </Pressable>
      </View>

      {/* Original Comparison */}
      <View style={styles.comparison}>
        <Text style={styles.comparisonLabel}>Original</Text>
        <Image
          source={{ uri: originalImage }}
          style={styles.thumbnail}
          contentFit="cover"
          transition={200}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  styleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  emoji: {
    fontSize: typography.fontSize['2xl'],
  },
  styleName: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text,
  },
  counter: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
  },
  counterText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  image: {
    width: SCREEN_WIDTH - spacing.lg * 2,
    height: SCREEN_HEIGHT * 0.5,
    borderRadius: borderRadius.lg,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceLight,
  },
  activeDot: {
    backgroundColor: colors.primary,
    width: 24,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    minWidth: 140,
    justifyContent: 'center',
  },
  actionButtonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  actionText: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.text,
  },
  comparison: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  comparisonLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyText: {
    fontSize: typography.fontSize.lg,
    color: colors.textSecondary,
  },
});

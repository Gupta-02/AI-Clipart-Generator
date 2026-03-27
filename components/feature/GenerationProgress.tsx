// Generation Progress Component
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SkeletonLoader } from '@/components/ui/SkeletonLoader';
import { colors, spacing, typography } from '@/constants/theme';

interface GenerationProgressProps {
  progress: number;
}

export function GenerationProgress({ progress }: GenerationProgressProps) {
  const styles_list = [
    { name: 'Cartoon', emoji: '🎨' },
    { name: 'Anime', emoji: '✨' },
    { name: 'Pixel Art', emoji: '🎮' },
    { name: 'Sketch', emoji: '✏️' },
    { name: 'Flat', emoji: '🎭' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Generating Clipart Styles...</Text>
      <Text style={styles.subtitle}>
        Creating 5 unique artistic versions of your image
      </Text>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>

      <Text style={styles.progressText}>{Math.round(progress)}%</Text>

      <View style={styles.stylesGrid}>
        {styles_list.map((style, index) => (
          <View key={style.name} style={styles.styleCard}>
            <SkeletonLoader height={120} borderRadius={12} />
            <View style={styles.styleLabelContainer}>
              <Text style={styles.styleEmoji}>{style.emoji}</Text>
              <Text style={styles.styleLabel}>{style.name}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.surfaceLight,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  stylesGrid: {
    gap: spacing.md,
  },
  styleCard: {
    marginBottom: spacing.md,
  },
  styleLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  styleEmoji: {
    fontSize: typography.fontSize.lg,
  },
  styleLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.text,
  },
});

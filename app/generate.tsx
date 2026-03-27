// Generate Screen - Processing & Results
import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GenerationProgress } from '@/components/feature/GenerationProgress';
import { ResultCarousel } from '@/components/feature/ResultCarousel';
import { Button } from '@/components/ui/Button';
import { useClipartGeneration } from '@/hooks/useClipartGeneration';
import { useAlert } from '@/template';
import { colors, spacing } from '@/constants/theme';

export default function GenerateScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ imageData: string; imageUri: string }>();
  const { loading, progress, results, errors, generateCliparts, reset } = useClipartGeneration();
  const { showAlert } = useAlert();

  useEffect(() => {
    if (params.imageData) {
      generateCliparts(params.imageData);
    }
  }, [params.imageData]);

  useEffect(() => {
    if (!loading && errors.length > 0 && results.length === 0) {
      showAlert(
        'Generation Failed',
        `Failed to generate cliparts. ${errors[0].error}. Please try again.`,
        [
          { text: 'Go Back', style: 'cancel', onPress: () => router.back() },
          { text: 'Retry', onPress: () => generateCliparts(params.imageData) },
        ]
      );
    }
  }, [loading, errors, results]);

  const handleTryAnother = () => {
    reset();
    router.back();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {loading ? (
        <GenerationProgress progress={progress} />
      ) : (
        <>
          {results.length > 0 && (
            <>
              <ResultCarousel results={results} originalImage={params.imageUri} />
              <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
                <Button
                  title="Try Another Image"
                  onPress={handleTryAnother}
                  variant="outline"
                  style={styles.footerButton}
                />
              </View>
            </>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerButton: {
    width: '100%',
  },
});

// Clipart Generation Hook
// Manages AI generation state and batch processing

import { useState, useCallback } from 'react';
import { generateAllStyles, GeneratedImage, GenerationError } from '@/services/clipartService';

interface GenerationState {
  loading: boolean;
  progress: number;
  results: GeneratedImage[];
  errors: GenerationError[];
}

export function useClipartGeneration() {
  const [state, setState] = useState<GenerationState>({
    loading: false,
    progress: 0,
    results: [],
    errors: [],
  });

  const generateCliparts = useCallback(async (imageBase64: string) => {
    try {
      setState({
        loading: true,
        progress: 0,
        results: [],
        errors: [],
      });

      // Simulate progress updates during generation
      const progressInterval = setInterval(() => {
        setState(prev => ({
          ...prev,
          progress: Math.min(prev.progress + 10, 90),
        }));
      }, 500);

      const { results, errors } = await generateAllStyles(imageBase64);

      clearInterval(progressInterval);

      setState({
        loading: false,
        progress: 100,
        results,
        errors,
      });

      return { results, errors };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Generation failed';
      setState({
        loading: false,
        progress: 0,
        results: [],
        errors: [{ style: 'cartoon', error: errorMessage }],
      });
      
      return { results: [], errors: [{ style: 'cartoon' as const, error: errorMessage }] };
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      loading: false,
      progress: 0,
      results: [],
      errors: [],
    });
  }, []);

  return {
    ...state,
    generateCliparts,
    reset,
  };
}

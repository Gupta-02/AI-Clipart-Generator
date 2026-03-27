// Image Picker Hook
// Handles camera and gallery image selection

import { useState } from 'react';
import { pickFromCamera, pickFromGallery, PickedImage } from '@/services/imageService';

export function useImagePicker() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickImage = async (source: 'camera' | 'gallery'): Promise<PickedImage | null> => {
    try {
      setLoading(true);
      setError(null);

      const image = source === 'camera' 
        ? await pickFromCamera()
        : await pickFromGallery();

      return image;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to pick image';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  return {
    pickImage,
    loading,
    error,
    clearError,
  };
}

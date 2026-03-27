// Clipart Generation Service
// Pure data operations for AI clipart generation

import { getSupabaseClient } from '@/template';

export type ClipArtStyle = 'cartoon' | 'anime' | 'pixel_art' | 'sketch' | 'flat';

export interface GenerateClipArtParams {
  imageBase64: string;
  style: ClipArtStyle;
}

export interface GeneratedImage {
  imageUrl: string;
  fileName: string;
  style: ClipArtStyle;
}

export interface GenerationError {
  style: ClipArtStyle;
  error: string;
}

/**
 * Generate a single clipart style
 */
export async function generateClipArt(
  params: GenerateClipArtParams
): Promise<{ data: GeneratedImage | null; error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase.functions.invoke('generate-clipart', {
      body: {
        image: params.imageBase64,
        style: params.style,
      },
    });

    if (error) {
      console.error(`Generation error for ${params.style}:`, error);
      
      // Extract detailed error message
      let errorMessage = error.message || 'Generation failed';
      if (error.context) {
        try {
          const statusCode = error.context.status ?? 500;
          const textContent = await error.context.text();
          errorMessage = `[${statusCode}] ${textContent || errorMessage}`;
        } catch {
          // Fallback if context reading fails
        }
      }
      
      return { data: null, error: errorMessage };
    }

    return {
      data: {
        imageUrl: data.imageUrl,
        fileName: data.fileName,
        style: params.style,
      },
      error: null,
    };
  } catch (err) {
    console.error(`Unexpected error for ${params.style}:`, err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}

/**
 * Generate all clipart styles in parallel (batch generation)
 */
export async function generateAllStyles(
  imageBase64: string
): Promise<{
  results: GeneratedImage[];
  errors: GenerationError[];
}> {
  const styles: ClipArtStyle[] = ['cartoon', 'anime', 'pixel_art', 'sketch', 'flat'];
  
  const promises = styles.map(style =>
    generateClipArt({ imageBase64, style })
  );

  const responses = await Promise.all(promises);

  const results: GeneratedImage[] = [];
  const errors: GenerationError[] = [];

  responses.forEach((response, index) => {
    if (response.data) {
      results.push(response.data);
    }
    if (response.error) {
      errors.push({
        style: styles[index],
        error: response.error,
      });
    }
  });

  return { results, errors };
}

/**
 * Get user's clipart history
 */
export async function getUserClipArts(): Promise<{
  data: GeneratedImage[] | null;
  error: string | null;
}> {
  try {
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('clipart_images')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return { data: null, error: error.message };
    }

    const images: GeneratedImage[] = data.map(item => ({
      imageUrl: item.image_url,
      fileName: item.file_name,
      style: item.style as ClipArtStyle,
    }));

    return { data: images, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to fetch history',
    };
  }
}

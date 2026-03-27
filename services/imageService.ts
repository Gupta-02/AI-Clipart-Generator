
// Image Processing Service
// Handle image compression, validation, and conversion

import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

export interface PickedImage {
  uri: string;
  base64: string;
  width: number;
  height: number;
}

const MAX_IMAGE_SIZE = 2048; // Max dimension in pixels
const COMPRESSION_QUALITY = 0.8;

/**
 * Request camera permissions
 */
export async function requestCameraPermissions(): Promise<boolean> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  return status === 'granted';
}

/**
 * Request media library permissions
 */
export async function requestMediaLibraryPermissions(): Promise<boolean> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === 'granted';
}

/**
 * Pick image from camera
 */
export async function pickFromCamera(): Promise<PickedImage | null> {
  try {
    const hasPermission = await requestCameraPermissions();
    if (!hasPermission) {
      throw new Error('Camera permission denied. Please enable camera access in settings.');
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (result.canceled) {
      return null;
    }

    const asset = result.assets[0];
    return await processImage(asset.uri, asset.width, asset.height);
  } catch (error) {
    console.error('Camera error:', error);
    throw error;
  }
}

/**
 * Pick image from gallery
 */
export async function pickFromGallery(): Promise<PickedImage | null> {
  try {
    const hasPermission = await requestMediaLibraryPermissions();
    if (!hasPermission) {
      throw new Error('Media library permission denied. Please enable photo access in settings.');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (result.canceled) {
      return null;
    }

    const asset = result.assets[0];
    return await processImage(asset.uri, asset.width, asset.height);
  } catch (error) {
    console.error('Gallery error:', error);
    throw error;
  }
}

/**
 * Process and compress image
 */
async function processImage(uri: string, imageWidth?: number, imageHeight?: number): Promise<PickedImage> {
  try {
    console.log('Processing image:', uri);
    
    // Get image dimensions if not provided
    let width = imageWidth || 0;
    let height = imageHeight || 0;
    
    if (!width || !height) {
      try {
        const info = await FileSystem.getInfoAsync(uri);
        // Assuming getInfoAsync can provide dimensions, or we'd need another method
        // For simplicity, let's assume we update width/height here if info contains them
        // As a fallback, we might not have actual dimensions here without further processing
        // Let's ensure 'width' and 'height' are initialized to something sensible if not from asset
        // (Current implementation relies on asset.width/height or a fallback of 0, which might not be ideal)
        console.log('Image file info:', info);
        // If FileSystem.getInfoAsync can provide dimensions, update width and height
        // Example: if (info.size) { /* derive dimensions if possible */ }
      } catch (e) {
        console.log('Could not get file info:', e);
      }
    }

    // Check if resize is needed
    // This logic assumes width and height are correctly populated. If they are 0, needsResize will be false.
    // This might be an issue if the image originally had 0 dimensions reported and needs actual dimensions.
    const needsResize = width > MAX_IMAGE_SIZE || height > MAX_IMAGE_SIZE;
    
    let processedUri = uri;
    let finalWidth = width;
    let finalHeight = height;

    // Resize image if too large
    if (needsResize && width > 0 && height > 0) {
      console.log('Resizing image from', width, 'x', height);
      
      const ratio = Math.min(
        MAX_IMAGE_SIZE / width,
        MAX_IMAGE_SIZE / height
      );

      finalWidth = Math.round(width * ratio);
      finalHeight = Math.round(height * ratio);

      const resized = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: finalWidth, height: finalHeight } }],
        { 
          compress: COMPRESSION_QUALITY, 
          format: ImageManipulator.SaveFormat.JPEG,
          base64: false
        }
      );

      processedUri = resized.uri;
      console.log('Resized to:', finalWidth, 'x', finalHeight);
    } else if (!needsResize && (width > 0 && height > 0)) {
      // Just compress without resizing if it doesn't need resizing but has valid dimensions
      console.log('Compressing image without resize');
      const compressed = await ImageManipulator.manipulateAsync(
        uri,
        [], // No operations means just applying format/compression
        { 
          compress: COMPRESSION_QUALITY, 
          format: ImageManipulator.SaveFormat.JPEG,
          base64: false
        }
      );
      processedUri = compressed.uri;
    } else if (width === 0 || height === 0) {
      // Handle cases where initial width/height are 0 (e.g., could not be determined)
      // Attempt to compress without resizing, assuming original dimensions if not known.
      console.log('Compressing image, dimensions unknown or zero. Original URI used for compression.');
      const compressed = await ImageManipulator.manipulateAsync(
        uri,
        [],
        { 
          compress: COMPRESSION_QUALITY, 
          format: ImageManipulator.SaveFormat.JPEG,
          base64: false
        }
      );
      processedUri = compressed.uri;
      // Dimensions might still be 0 here if they weren't determined.
      // This is a potential edge case depending on how image dimensions are obtained initially.
    }


    // Convert to base64 (platform-specific)
    console.log('Converting to base64...');
    let base64: string;

    if (Platform.OS === 'web') {
      // Web platform: use fetch + blob
      base64 = await convertUriToBase64Web(processedUri);
    } else {
      // Native platforms: use FileSystem
      const base64Data = await FileSystem.readAsStringAsync(processedUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      base64 = `data:image/jpeg;base64,${base64Data}`;
    }

    console.log('Successfully processed image. Base64 length:', base64.length);

    return {
      uri: processedUri,
      base64,
      width: finalWidth || width,
      height: finalHeight || height,
    };
  } catch (error) { // This `catch` block was missing from the original `processImage` function.
    console.error('Error processing image:', error);
    throw error;
  }
}

/**
 * Convert URI to base64 for web platform
 */
async function convertUriToBase64Web(uri: string): Promise<string> {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) { // This `catch` block was missing a closing brace from the original `convertUriToBase64Web` function.
    console.error('Web base64 conversion error:', error);
    throw new Error('Failed to convert image on web platform');
  }
}

/**
 * Validate image format
 */
export function isValidImageFormat(uri: string): boolean {
  const validExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const lowerUri = uri.toLowerCase();
  return validExtensions.some(ext => lowerUri.endsWith(ext));
}

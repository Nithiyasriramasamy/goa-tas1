/**
 * Client-side utility for converting HEIC/HEIF images to JPEG using heic2any.
 * Works entirely in browser memory.
 */
export async function convertHeicToJpeg(file: File): Promise<Blob | File> {
  const nameLower = file.name.toLowerCase();
  const isHeic = 
    nameLower.endsWith('.heic') || 
    nameLower.endsWith('.heif') || 
    file.type === 'image/heic' || 
    file.type === 'image/heif';

  if (!isHeic) {
    return file;
  }

  try {
    // Dynamic import to avoid loading heic2any on initial page render
    const heic2anyModule = await import('heic2any');
    // Handle both ES module default and direct function imports
    const convert = (heic2anyModule.default || heic2anyModule) as any;
    
    const result = await convert({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.85
    });

    if (Array.isArray(result)) {
      return result[0];
    }
    return result;
  } catch (error) {
    console.error('HEIC conversion error: ', error);
    // Return original file as fallback if conversion fails
    return file;
  }
}

/**
 * Resizes an image (file or blob) client-side to fit inside max dimensions.
 * Returns a data URL.
 */
export async function resizeImage(fileOrBlob: Blob | File, maxWidth = 1600, maxHeight = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(img.src);
          return;
        }

        // Draw image
        ctx.drawImage(img, 0, 0, width, height);
        
        // Export to data URL with moderate JPEG quality
        try {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          resolve(dataUrl);
        } catch (err) {
          resolve(img.src); // Fallback to raw load
        }
      };
      img.onerror = (err) => reject(new Error('Failed to load image in img element: ' + err));
      img.src = e.target?.result as string;
    };
    reader.onerror = (err) => reject(new Error('Failed to read file as DataURL: ' + err));
    reader.readAsDataURL(fileOrBlob);
  });
}

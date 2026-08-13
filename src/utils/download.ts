/**
 * Utility to download the canvas content as a PNG file.
 */
export function downloadCanvasAsPng(canvas: HTMLCanvasElement, fileName: string): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob from canvas'));
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        // Clean name for filename (kebab-case, remove special characters)
        const cleanName = fileName
          .trim()
          .replace(/[^a-zA-Z0-9\s-_]/g, '')
          .replace(/\s+/g, '-');
        
        link.download = `HH-Goa-2026-${cleanName || 'Builder'}.png`;
        link.href = url;
        
        document.body.appendChild(link);
        link.click();
        
        // Cleanup
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        resolve();
      }, 'image/png');
    } catch (error) {
      reject(error);
    }
  });
}

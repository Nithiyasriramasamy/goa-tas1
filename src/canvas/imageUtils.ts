/**
 * Helper to draw an image on canvas mimicking the "object-fit: cover" behavior.
 * This guarantees the photo will crop and fill the destination area without stretching.
 */
export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgW = img.width;
  const imgH = img.height;

  const targetRatio = w / h;
  const imageRatio = imgW / imgH;

  let sx = 0;
  let sy = 0;
  let sWidth = imgW;
  let sHeight = imgH;

  if (imageRatio > targetRatio) {
    // Image is wider than destination box -> crop sides
    sWidth = imgH * targetRatio;
    sx = (imgW - sWidth) / 2;
  } else if (imageRatio < targetRatio) {
    // Image is taller than destination box -> crop top/bottom
    sHeight = imgW / targetRatio;
    sy = (imgH - sHeight) / 2.5; // Slightly offset crop upwards (2.5 instead of 2) since faces are usually in the top half of the photo
  }

  // Ensure bounds are valid
  sx = Math.max(0, Math.min(sx, imgW - sWidth));
  sy = Math.max(0, Math.min(sy, imgH - sHeight));

  ctx.drawImage(img, sx, sy, sWidth, sHeight, x, y, w, h);
}

/**
 * Loads an image from a URL or data URL and returns a Promise.
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image: ' + src));
  });
}

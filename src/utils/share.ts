import { downloadCanvasAsPng } from './download';

interface ShareOptions {
  canvas: HTMLCanvasElement;
  name: string;
  isTeam?: boolean;
}

export async function shareBuilderCard({ canvas, name, isTeam = false }: ShareOptions): Promise<{ shared: boolean; method: 'native' | 'fallback' | 'error' }> {
  const caption = isTeam
    ? `We just built our HH Goa 2026 Team Frame! 🌴🚀 Ready to build, ship, and repeat in Goa!\n\n#FrameInGoa`
    : `I just built my HH Goa 2026 Builder ID! 🚀 Ready to build, ship, and repeat in Goa!\n\n#FrameInGoa`;

  // 1. Try Native Web Share if available
  if (navigator.share && navigator.canShare) {
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob) {
        const file = new File([blob], `HH-Goa-2026-${name.replace(/\s+/g, '-') || 'Builder'}.png`, {
          type: 'image/png',
        });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            text: caption,
          });
          return { shared: true, method: 'native' };
        }
      }
    } catch (error) {
      console.warn('Web Share failed, falling back to Twitter intent:', error);
      // If user cancels sharing, they return here, which is fine
    }
  }

  // 2. Fallback: Download image and open Twitter/X intent
  try {
    // Download first
    await downloadCanvasAsPng(canvas, name || 'Builder');

    // Open X Intent
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}`;
    window.open(xUrl, '_blank', 'noopener,noreferrer');
    
    return { shared: true, method: 'fallback' };
  } catch (error) {
    console.error('Sharing fallback failed:', error);
    return { shared: false, method: 'error' };
  }
}

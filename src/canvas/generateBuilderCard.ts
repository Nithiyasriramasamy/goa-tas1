import { drawCoverImage, loadImage } from './imageUtils';
import type { BuilderClass } from '../data/builderClasses';

export interface CardData {
  name: string;
  role: string;
  builderClass: BuilderClass;
  buildingField?: string;
  photoUrl?: string; // Data URL or object URL
}

export interface TeamCardData {
  projectName: string;
  members: CardData[];
}

/**
 * Draws a stylized vector palm tree on the canvas.
 */
function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
  flip: boolean = false
) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) {
    ctx.scale(-1, 1);
  }

  // Trunk
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(20 * scale, -100 * scale, -10 * scale, -240 * scale);
  ctx.quadraticCurveTo(5 * scale, -100 * scale, 15 * scale, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Crown center at (-10 * scale, -240 * scale)
  const cx = -10 * scale;
  const cy = -240 * scale;

  // Draw 6 leaves extending from the crown
  const leafAngles = [-70, -40, -10, 20, 50, 80];
  leafAngles.forEach((angle) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angle * Math.PI) / 180);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    // Draw leaf curve
    ctx.quadraticCurveTo(80 * scale, -40 * scale, 160 * scale, 10 * scale);
    ctx.quadraticCurveTo(80 * scale, 0 * scale, 0, 0);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    // Draw little leaflets
    ctx.beginPath();
    for (let i = 20; i < 150; i += 15) {
      ctx.moveTo(i * scale, -5 * scale);
      ctx.lineTo((i - 10) * scale, (15 + i * 0.15) * scale);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * scale;
    ctx.stroke();

    ctx.restore();
  });

  ctx.restore();
}

/**
 * Draws Goan sunset waves in a specific bounding box.
 */
function drawWavesAndSun(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  sunColor: string,
  waveColor: string
) {
  ctx.save();
  // Clip to bounding box
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();

  // Draw Sun
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height / 2 + 30, Math.min(width, height) * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = sunColor;
  ctx.fill();

  // Draw Wave Lines
  ctx.strokeStyle = waveColor;
  ctx.lineWidth = 4;
  for (let waveOffset = 0; waveOffset < 4; waveOffset++) {
    ctx.beginPath();
    const waveY = y + height - 40 + waveOffset * 15;
    ctx.moveTo(x, waveY);
    for (let curX = x; curX <= x + width; curX += 10) {
      const relativeX = curX - x;
      const waveHeight = Math.sin(relativeX * 0.04 + waveOffset * 1.5) * 8;
      ctx.lineTo(curX, waveY + waveHeight);
    }
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws a postage stamp scalloped border.
 */
function drawPostageStampBorder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  scallopRadius: number,
  scallopSpacing: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  
  // We draw a path with semi-circles cut out along the edges
  ctx.beginPath();
  
  // Top edge (left to right)
  ctx.moveTo(x, y);
  let curX = x;
  while (curX < x + w - scallopSpacing) {
    curX += scallopSpacing;
    ctx.lineTo(curX - scallopRadius, y);
    ctx.arc(curX, y, scallopRadius, Math.PI, 0, true);
  }
  ctx.lineTo(x + w, y);

  // Right edge (top to bottom)
  let curY = y;
  while (curY < y + h - scallopSpacing) {
    curY += scallopSpacing;
    ctx.lineTo(x + w, curY - scallopRadius);
    ctx.arc(x + w, curY, scallopRadius, -Math.PI / 2, Math.PI / 2, true);
  }
  ctx.lineTo(x + w, y + h);

  // Bottom edge (right to left)
  curX = x + w;
  while (curX > x + scallopSpacing) {
    curX -= scallopSpacing;
    ctx.lineTo(curX + scallopRadius, y + h);
    ctx.arc(curX, y + h, scallopRadius, 0, Math.PI, true);
  }
  ctx.lineTo(x, y + h);

  // Left edge (bottom to top)
  curY = y + h;
  while (curY > y + scallopSpacing) {
    curY -= scallopSpacing;
    ctx.lineTo(x, curY + scallopRadius);
    ctx.arc(x, curY, scallopRadius, Math.PI / 2, -Math.PI / 2, true);
  }
  ctx.lineTo(x, y);
  
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the technical grid pattern in the background.
 */
function drawTechnicalGrid(ctx: CanvasRenderingContext2D, width: number, height: number, spacing: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.08;

  // Vertical lines
  for (let x = 0; x < width; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Horizontal lines
  for (let y = 0; y < height; y += spacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Main function to render a Solo Builder ID Card on canvas.
 */
export async function generateSoloCard(
  canvas: HTMLCanvasElement,
  data: CardData,
  variant: number = 0
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Make sure Google Fonts are fully loaded before rendering
  await document.fonts.ready;

  const w = 1080;
  const h = 1350;
  canvas.width = w;
  canvas.height = h;

  if (variant === 1) {
    // --- VARIANT 1: TROPICAL POSTCARD / POSTAGE STAMP ---
    // Background: Warm Paper / Postcard Cream
    ctx.fillStyle = '#F4EFE6';
    ctx.fillRect(0, 0, w, h);

    // Grid: Deep Green lines (very subtle)
    drawTechnicalGrid(ctx, w, h, 60, '#062C20');

    // Palm trees in Goan green (low opacity)
    drawPalmTree(ctx, 40, h - 80, 1.4, 'rgba(13, 82, 60, 0.08)', false);
    drawPalmTree(ctx, w - 40, h - 80, 1.4, 'rgba(13, 82, 60, 0.08)', true);

    // Inset border (Goan green)
    ctx.strokeStyle = '#062C20';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, w - 80, h - 80);

    ctx.strokeStyle = '#FF7F3E'; // Orange secondary border
    ctx.lineWidth = 1;
    ctx.strokeRect(46, 46, w - 92, h - 92);

    // Tech Marks / Crosshairs (Orange)
    const drawCrosshair = (cx: number, cy: number) => {
      ctx.strokeStyle = '#FF7F3E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy); ctx.lineTo(cx + 15, cy);
      ctx.moveTo(cx, cy - 15); ctx.lineTo(cx, cy + 15);
      ctx.stroke();
    };
    drawCrosshair(65, 65);
    drawCrosshair(w - 65, 65);
    drawCrosshair(65, h - 65);
    drawCrosshair(w - 65, h - 65);

    // Micro details
    ctx.fillStyle = '#062C20';
    ctx.font = '14px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('LOC: 15.4989° N, 73.8278° E (GOA)', 70, 95);
    ctx.textAlign = 'right';
    ctx.fillText('POST // HH-GOA // ED-2026.V2', w - 70, 95);

    // Header Branding
    ctx.textAlign = 'center';
    ctx.fillStyle = '#062C20'; // Goan green
    ctx.font = 'bold 58px "Outfit", "Space Grotesk", sans-serif';
    ctx.fillText('HH GOA 2026', w / 2, 160);

    ctx.fillStyle = '#062C20';
    ctx.font = '500 20px "Space Grotesk", sans-serif';
    ctx.fillText('OFFICIAL BUILDER POSTCARD', w / 2, 205);

    // Header wave divider
    ctx.strokeStyle = '#FF7F3E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 120, 225);
    ctx.lineTo(w / 2 + 120, 225);
    ctx.stroke();

    // Photo Box: Polaroid style
    const polaroidW = 560;
    const polaroidH = 660;
    const pX = (w - polaroidW) / 2;
    const pY = 250;

    // Polaroid background shadow
    ctx.fillStyle = 'rgba(6, 44, 32, 0.12)';
    ctx.fillRect(pX + 12, pY + 12, polaroidW, polaroidH);

    // Polaroid white card
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(pX, pY, polaroidW, polaroidH);
    ctx.strokeStyle = '#062C20';
    ctx.lineWidth = 3;
    ctx.strokeRect(pX, pY, polaroidW, polaroidH);

    // Photo image slot
    const imgX = pX + 24;
    const imgY = pY + 24;
    const imgW = polaroidW - 48;
    const imgH = polaroidH - 140; // 520px height square-ish

    if (data.photoUrl) {
      try {
        const img = await loadImage(data.photoUrl);
        ctx.save();
        ctx.beginPath();
        ctx.rect(imgX, imgY, imgW, imgH);
        ctx.clip();
        drawCoverImage(ctx, img, imgX, imgY, imgW, imgH);
        ctx.restore();
      } catch (e) {
        console.error(e);
        drawWavesAndSun(ctx, imgX, imgY, imgW, imgH, '#FFDE4D', '#FF3366');
      }
    } else {
      drawWavesAndSun(ctx, imgX, imgY, imgW, imgH, '#FFDE4D', '#FF3366');
      ctx.fillStyle = '#062C20';
      ctx.font = 'bold 24px "Space Grotesk", sans-serif';
      ctx.fillText('POSTCARD PLACEHOLDER', w / 2, imgY + imgH / 2);
    }

    // Polaroid handwritten text
    ctx.fillStyle = '#062C20';
    ctx.font = 'bold 20px "Space Mono", monospace';
    ctx.fillText('HH GOA // 2026 // DELEGATE', w / 2, pY + polaroidH - 50);

    // Frame postage stamp border
    drawPostageStampBorder(ctx, pX - 6, pY - 6, polaroidW + 12, polaroidH + 12, 6, 26, '#FF7F3E');

    // Personalization
    ctx.fillStyle = '#062C20';
    ctx.font = 'bold 64px "Outfit", "Space Grotesk", sans-serif';
    ctx.fillText((data.name || 'YOUR NAME').toUpperCase(), w / 2, 955);

    ctx.fillStyle = '#FF7F3E'; // Orange
    ctx.font = '600 32px "Space Grotesk", sans-serif';
    ctx.fillText((data.role || 'BUILDER').toUpperCase(), w / 2, 1010);

    // Class Badge (Scalloped Stamp style)
    const className = `CLASS: ${data.builderClass.name}`;
    ctx.font = 'bold 18px "Space Mono", monospace';
    const textW = ctx.measureText(className).width;
    const badgeW = textW + 36;
    const badgeH = 44;
    const bX = (w - badgeW) / 2;
    const bY = 1045;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bX, bY, badgeW, badgeH);
    drawPostageStampBorder(ctx, bX, bY, badgeW, badgeH, 4, 12, '#FF3366');
    
    ctx.fillStyle = '#FF3366';
    ctx.fillText(className, w / 2, bY + 28);

    if (data.buildingField) {
      ctx.fillStyle = '#062C20';
      ctx.font = '500 24px "Space Grotesk", sans-serif';
      ctx.fillText(`BUILDING: ${data.buildingField.toUpperCase()}`, w / 2, 1135);
    }

    // Vintage Circular Stamp
    ctx.save();
    ctx.translate(w - 180, 940);
    ctx.rotate((-12 * Math.PI) / 180);
    ctx.strokeStyle = '#FF3366'; // Pink
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 75, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = '#FF3366';
    ctx.font = 'bold 12px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★ OFFICIAL ★', 0, -15);
    ctx.font = 'bold 16px "Space Grotesk", sans-serif';
    ctx.fillText('DELEGATE', 0, 8);
    ctx.font = 'bold 10px "Space Mono", monospace';
    ctx.fillText('HH-GOA 2026', 0, 28);
    ctx.restore();

    // Footer
    ctx.fillStyle = '#062C20';
    ctx.font = 'bold 24px "Space Grotesk", sans-serif';
    ctx.fillText('BUILD  •  SHIP  •  REPEAT', w / 2, 1205);

    ctx.fillStyle = '#FF7F3E';
    ctx.font = '600 28px "Outfit", sans-serif';
    ctx.fillText('GOA · INDIA', w / 2, 1255);

    ctx.fillStyle = '#FF3366';
    ctx.font = 'bold 36px "Space Grotesk", sans-serif';
    ctx.fillText('#FRAMEINGOA', w / 2, 1305);

  } else if (variant === 2) {
    // --- VARIANT 2: CYBER NEON HACKER ---
    // Background: Dark Cyber Black-Green
    ctx.fillStyle = '#020F0A';
    ctx.fillRect(0, 0, w, h);

    // Grid: Neon Green lines
    drawTechnicalGrid(ctx, w, h, 40, '#10B981');

    // Swaying palm trees: Neon pink (low opacity)
    drawPalmTree(ctx, 40, h - 80, 1.4, 'rgba(255, 51, 102, 0.08)', false);
    drawPalmTree(ctx, w - 40, h - 80, 1.4, 'rgba(255, 51, 102, 0.08)', true);

    // Inset borders: Neon pink & Neon yellow
    ctx.strokeStyle = '#FF3366'; // Pink
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, w - 80, h - 80);

    ctx.strokeStyle = '#FFDE4D'; // Yellow
    ctx.lineWidth = 1;
    ctx.strokeRect(46, 46, w - 92, h - 92);

    // Corner brackets around the inset card
    ctx.strokeStyle = '#10B981'; // Neon green
    ctx.lineWidth = 3;
    const len = 30;
    // Top Left
    ctx.beginPath(); ctx.moveTo(55 + len, 55); ctx.lineTo(55, 55); ctx.lineTo(55, 55 + len); ctx.stroke();
    // Top Right
    ctx.beginPath(); ctx.moveTo(w - 55 - len, 55); ctx.lineTo(w - 55, 55); ctx.lineTo(w - 55, 55 + len); ctx.stroke();
    // Bottom Left
    ctx.beginPath(); ctx.moveTo(55, h - 55 - len); ctx.lineTo(55, h - 55); ctx.lineTo(55 + len, h - 55); ctx.stroke();
    // Bottom Right
    ctx.beginPath(); ctx.moveTo(w - 55 - len, h - 55); ctx.lineTo(w - 55, h - 55); ctx.lineTo(w - 55, h - 55 - len); ctx.stroke();

    // Micro details
    ctx.fillStyle = '#10B981';
    ctx.font = '14px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('LOC // 15.4989N 73.8278E // GOA', 70, 95);
    ctx.textAlign = 'right';
    ctx.fillText('INIT // DEPLOY_SYS_HACK // V3.0', w - 70, 95);

    // Header Branding
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFDE4D';
    ctx.font = 'bold 58px "Outfit", "Space Grotesk", sans-serif';
    ctx.fillText('HH GOA 2026', w / 2, 160);

    ctx.fillStyle = '#FBF9F4';
    ctx.font = '500 20px "Space Grotesk", sans-serif';
    ctx.fillText('TERMINAL BUILDER INTERFACE', w / 2, 205);

    // Photo Box: Cyber Brackets instead of solid border
    const imgW = 560;
    const imgH = 600;
    const imgX = (w - imgW) / 2;
    const imgY = 260;

    // Cyan shadow box
    ctx.strokeStyle = '#00F0FF';
    ctx.lineWidth = 1;
    ctx.strokeRect(imgX - 8, imgY - 8, imgW + 16, imgH + 16);

    if (data.photoUrl) {
      try {
        const img = await loadImage(data.photoUrl);
        ctx.save();
        ctx.beginPath();
        ctx.rect(imgX, imgY, imgW, imgH);
        ctx.clip();
        drawCoverImage(ctx, img, imgX, imgY, imgW, imgH);
        ctx.restore();
      } catch (e) {
        console.error(e);
        drawWavesAndSun(ctx, imgX, imgY, imgW, imgH, '#10B981', '#FF3366');
      }
    } else {
      drawWavesAndSun(ctx, imgX, imgY, imgW, imgH, '#10B981', '#FF3366');
      ctx.fillStyle = '#10B981';
      ctx.font = 'bold 24px "Space Mono", monospace';
      ctx.fillText('> PHOTO NOT DETECTED', w / 2, imgY + imgH / 2);
    }

    // Draw yellow corner brackets around photo
    ctx.strokeStyle = '#FFDE4D';
    ctx.lineWidth = 4;
    const bLen = 25;
    // TL
    ctx.beginPath(); ctx.moveTo(imgX + bLen, imgY); ctx.lineTo(imgX, imgY); ctx.lineTo(imgX, imgY + bLen); ctx.stroke();
    // TR
    ctx.beginPath(); ctx.moveTo(imgX + imgW - bLen, imgY); ctx.lineTo(imgX + imgW, imgY); ctx.lineTo(imgX + imgW, imgY + bLen); ctx.stroke();
    // BL
    ctx.beginPath(); ctx.moveTo(imgX, imgY + imgH - bLen); ctx.lineTo(imgX, imgY + imgH); ctx.lineTo(imgX + bLen, imgY + imgH); ctx.stroke();
    // BR
    ctx.beginPath(); ctx.moveTo(imgX + imgW - bLen, imgY + imgH); ctx.lineTo(imgX + imgW, imgY + imgH); ctx.lineTo(imgX + imgW, imgY + imgH - bLen); ctx.stroke();

    // Personalization (Asymmetrical Left Alignment)
    const textStartX = 140;

    // Name
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FBF9F4';
    ctx.font = 'bold 64px "Outfit", "Space Grotesk", sans-serif';
    ctx.fillText((data.name || 'YOUR NAME').toUpperCase(), textStartX, 930);

    // Role
    ctx.fillStyle = '#FF3366';
    ctx.font = '600 32px "Space Grotesk", sans-serif';
    ctx.fillText((data.role || 'HACKER / CODER').toUpperCase(), textStartX, 985);

    // Class Badge (Terminal styling)
    const className = `> CLASS: ${data.builderClass.name}`;
    ctx.font = 'bold 20px "Space Mono", monospace';
    const textW = ctx.measureText(className).width;
    const badgeW = textW + 60;
    const badgeH = 48;
    const bY = 1025;

    // Window frame
    ctx.fillStyle = '#062C20';
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(textStartX, bY, badgeW, badgeH, 4);
    ctx.fill();
    ctx.stroke();

    // Three colored macOS dots
    const dotDraw = (dx: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(textStartX + dx, bY + 12, 4, 0, Math.PI * 2);
      ctx.fill();
    };
    dotDraw(14, '#FF5F56'); // Red
    dotDraw(26, '#FFBD2E'); // Yellow
    dotDraw(38, '#27C93F'); // Green

    // Badge text
    ctx.fillStyle = '#10B981';
    ctx.fillText(className, textStartX + 52, bY + 32); // shifted right to avoid dots

    // Optional building
    if (data.buildingField) {
      ctx.fillStyle = '#FBF9F4';
      ctx.font = '500 24px "Space Grotesk", sans-serif';
      ctx.fillText(`> BUILDING: ${data.buildingField.toUpperCase()}`, textStartX, 1120);
    }

    // Barcode on the right
    const barX = w - 340;
    const barY = 905;
    const barW = 200;
    const barH = 50;

    // Draw barcode lines
    ctx.fillStyle = '#FFDE4D';
    let curX = barX;
    while (curX < barX + barW) {
      const bW = Math.random() > 0.4 ? 2 + Math.random() * 5 : 1;
      const gap = 1 + Math.random() * 3;
      ctx.fillRect(curX, barY, bW, barH);
      curX += bW + gap;
    }
    // Barcode label
    ctx.fillStyle = '#FFDE4D';
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillText('STATUS // VERIFIED_BUILDER_ID', barX, barY + barH + 15);

    // Footer (Centered)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#10B981';
    ctx.font = 'bold 22px "Space Mono", monospace';
    ctx.fillText('SYS.INIT // BUILD • SHIP • REPEAT', w / 2, 1205);

    ctx.fillStyle = '#FFDE4D';
    ctx.font = '600 28px "Outfit", sans-serif';
    ctx.fillText('GOA · INDIA', w / 2, 1255);

    ctx.fillStyle = '#FF3366';
    ctx.font = 'bold 36px "Space Grotesk", sans-serif';
    ctx.fillText('#FRAMEINGOA', w / 2, 1305);

  } else {
    // --- VARIANT 0: CLASSIC (Original) ---
    // Background
    ctx.fillStyle = '#062C20';
    ctx.fillRect(0, 0, w, h);

    // Technical Grid
    drawTechnicalGrid(ctx, w, h, 60, '#FBF9F4');

    // Palm Tree Silhouettes
    drawPalmTree(ctx, 40, h - 80, 1.4, '#0D523C', false);
    drawPalmTree(ctx, w - 40, h - 80, 1.4, '#0D523C', true);

    // Inset Border
    ctx.strokeStyle = '#FBF9F4';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, w - 80, h - 80);

    ctx.strokeStyle = '#FFDE4D';
    ctx.lineWidth = 1;
    ctx.strokeRect(46, 46, w - 92, h - 92);

    // Corner Tech Marks
    const drawCrosshair = (cx: number, cy: number) => {
      ctx.strokeStyle = '#FF3366';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy); ctx.lineTo(cx + 15, cy);
      ctx.moveTo(cx, cy - 15); ctx.lineTo(cx, cy + 15);
      ctx.stroke();
    };
    drawCrosshair(65, 65);
    drawCrosshair(w - 65, 65);
    drawCrosshair(65, h - 65);
    drawCrosshair(w - 65, h - 65);

    // Metadata
    ctx.fillStyle = '#FBF9F4';
    ctx.font = '14px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('LOC: 15.4989° N, 73.8278° E (GOA)', 70, 95);
    ctx.textAlign = 'right';
    ctx.fillText('SYS // HH-GOA // ED-2026.01', w - 70, 95);

    // Header Branding
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFDE4D';
    ctx.font = 'bold 58px "Outfit", "Space Grotesk", sans-serif';
    ctx.fillText('HH GOA 2026', w / 2, 160);

    ctx.fillStyle = '#FBF9F4';
    ctx.font = '500 20px "Space Grotesk", sans-serif';
    ctx.fillText('BUILDER IDENTITY CARD', w / 2, 205);

    ctx.strokeStyle = '#FF7F3E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 120, 225);
    ctx.lineTo(w / 2 + 120, 225);
    ctx.stroke();

    // Photo Box
    const frameWidth = 560;
    const frameHeight = 600;
    const frameX = (w - frameWidth) / 2;
    const frameY = 260;

    ctx.fillStyle = '#FF3366';
    ctx.fillRect(frameX + 12, frameY + 12, frameWidth, frameHeight);

    ctx.fillStyle = '#FBF9F4';
    ctx.fillRect(frameX, frameY, frameWidth, frameHeight);
    ctx.strokeStyle = '#FBF9F4';
    ctx.lineWidth = 10;
    ctx.strokeRect(frameX, frameY, frameWidth, frameHeight);

    if (data.photoUrl) {
      try {
        const img = await loadImage(data.photoUrl);
        ctx.save();
        ctx.beginPath();
        ctx.rect(frameX, frameY, frameWidth, frameHeight);
        ctx.clip();
        drawCoverImage(ctx, img, frameX, frameY, frameWidth, frameHeight);
        ctx.restore();
      } catch (e) {
        console.error(e);
        drawWavesAndSun(ctx, frameX, frameY, frameWidth, frameHeight, '#FFDE4D', '#FF3366');
      }
    } else {
      drawWavesAndSun(ctx, frameX, frameY, frameWidth, frameHeight, '#FFDE4D', '#FF3366');
      ctx.fillStyle = '#062C20';
      ctx.font = 'bold 28px "Space Grotesk", sans-serif';
      ctx.fillText('NO PHOTO UPLOADED', w / 2, frameY + frameHeight / 2 - 10);
      ctx.font = '16px "Space Mono", monospace';
      ctx.fillText('BROWSER-SIDE RENDER ONLY', w / 2, frameY + frameHeight / 2 + 25);
    }

    drawPostageStampBorder(ctx, frameX - 6, frameY - 6, frameWidth + 12, frameHeight + 12, 6, 26, '#FFDE4D');

    // Personalization
    ctx.fillStyle = '#FBF9F4';
    ctx.font = 'bold 64px "Outfit", "Space Grotesk", sans-serif';
    ctx.fillText((data.name || 'YOUR NAME').toUpperCase(), w / 2, 930);

    ctx.fillStyle = '#FF3366';
    ctx.font = '600 32px "Space Grotesk", sans-serif';
    ctx.fillText((data.role || 'BUILDER / DEVELOPER').toUpperCase(), w / 2, 985);

    // Class Badge
    const className = `CLASS: ${data.builderClass.name}`;
    ctx.font = 'bold 20px "Space Mono", monospace';
    const textWidth = ctx.measureText(className).width;
    const badgeW = textWidth + 40;
    const badgeH = 48;
    const badgeX = (w - badgeW) / 2;
    const badgeY = 1025;

    ctx.fillStyle = '#0A3C2C';
    ctx.strokeStyle = '#FFDE4D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFDE4D';
    ctx.textAlign = 'center';
    ctx.fillText(className, w / 2, badgeY + 30);

    if (data.buildingField) {
      ctx.fillStyle = '#FBF9F4';
      ctx.font = '500 24px "Space Grotesk", sans-serif';
      ctx.fillText(`BUILDING: ${data.buildingField.toUpperCase()}`, w / 2, 1115);
    }

    // Sticker
    ctx.save();
    ctx.translate(w - 180, 940);
    ctx.rotate((12 * Math.PI) / 180);
    ctx.fillStyle = '#FF7F3E';
    ctx.beginPath();
    ctx.arc(0, 0, 75, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#FBF9F4';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = '#FBF9F4';
    ctx.font = 'bold 13px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VERIFIED', 0, -10);
    ctx.font = 'bold 15px "Space Grotesk", sans-serif';
    ctx.fillText('BUILDER', 0, 12);
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillText('GOA 2026', 0, 32);
    ctx.restore();

    // Footer
    ctx.fillStyle = '#FBF9F4';
    ctx.font = 'bold 24px "Space Grotesk", sans-serif';
    ctx.fillText('BUILD  •  SHIP  •  REPEAT', w / 2, 1205);

    ctx.fillStyle = '#FFDE4D';
    ctx.font = '600 28px "Outfit", sans-serif';
    ctx.fillText('GOA · INDIA', w / 2, 1255);

    ctx.fillStyle = '#FF3366';
    ctx.font = 'bold 36px "Space Grotesk", sans-serif';
    ctx.fillText('#FRAMEINGOA', w / 2, 1305);
  }
}

/**
 * Main function to render a Team Card (1-3 members) on canvas.
 */
export async function generateTeamCard(
  canvas: HTMLCanvasElement,
  data: TeamCardData
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  await document.fonts.ready;

  const w = 1080;
  const h = 1350;
  canvas.width = w;
  canvas.height = h;

  // 1. Clear background
  ctx.fillStyle = '#062C20';
  ctx.fillRect(0, 0, w, h);

  // 2. Draw Technical Grid
  drawTechnicalGrid(ctx, w, h, 60, '#FBF9F4');

  // 3. Draw Palm Tree Silhouettes
  drawPalmTree(ctx, 40, h - 80, 1.4, '#0D523C', false);
  drawPalmTree(ctx, w - 40, h - 80, 1.4, '#0D523C', true);

  // 4. Draw Inset Border
  ctx.strokeStyle = '#FBF9F4';
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, w - 80, h - 80);

  ctx.strokeStyle = '#FFDE4D';
  ctx.lineWidth = 1;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  // 5. Draw Corner Tech Marks
  const drawCrosshair = (cx: number, cy: number) => {
    ctx.strokeStyle = '#FF3366';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy); ctx.lineTo(cx + 15, cy);
    ctx.moveTo(cx, cy - 15); ctx.lineTo(cx, cy + 15);
    ctx.stroke();
  };
  drawCrosshair(65, 65);
  drawCrosshair(w - 65, 65);
  drawCrosshair(65, h - 65);
  drawCrosshair(w - 65, h - 65);

  // 6. Metadata
  ctx.fillStyle = '#FBF9F4';
  ctx.font = '14px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LOC: 15.4989° N, 73.8278° E (GOA)', 70, 95);
  ctx.textAlign = 'right';
  ctx.fillText('TEAM // HH-GOA // ED-2026.01', w - 70, 95);

  // 8. Header Branding
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFDE4D';
  ctx.font = 'bold 54px "Outfit", "Space Grotesk", sans-serif';
  ctx.fillText('HH GOA 2026', w / 2, 150);

  ctx.fillStyle = '#FBF9F4';
  ctx.font = '500 18px "Space Grotesk", sans-serif';
  const projText = data.projectName 
    ? `BUILDING TOGETHER: ${data.projectName.toUpperCase()}`
    : 'BUILDING TOGETHER';
  ctx.fillText(projText, w / 2, 195);

  // Decorative header line
  ctx.strokeStyle = '#FF3366';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 150, 215);
  ctx.lineTo(w / 2 + 150, 215);
  ctx.stroke();

  // 9. Draw Teammates Columns
  const members = data.members.slice(0, 3);
  const n = members.length;

  if (n === 0) {
    // Empty state preview
    ctx.fillStyle = '#FBF9F4';
    ctx.font = '30px "Space Grotesk", sans-serif';
    ctx.fillText('NO TEAM MEMBERS ADDED YET', w / 2, h / 2);
  } else {
    // Layout variables based on member count
    let colWidth = 280;
    let colHeight = 380;
    let colGap = 40;
    let colY = 260;
    let leftMargin = (w - (n * colWidth + (n - 1) * colGap)) / 2;

    if (n === 1) {
      colWidth = 440;
      colHeight = 540;
      colGap = 0;
      colY = 280;
      leftMargin = (w - colWidth) / 2;
    } else if (n === 2) {
      colWidth = 380;
      colHeight = 480;
      colGap = 60;
      colY = 280;
      leftMargin = (w - (2 * colWidth + colGap)) / 2;
    }

    for (let i = 0; i < n; i++) {
      const member = members[i];
      const colX = leftMargin + i * (colWidth + colGap);

      // A. Shadow frame offset
      ctx.fillStyle = '#FF3366';
      ctx.fillRect(colX + 10, colY + 10, colWidth, colHeight);

      // B. Main Frame Background
      ctx.fillStyle = '#FBF9F4';
      ctx.fillRect(colX, colY, colWidth, colHeight);

      // C. Image Draw
      if (member.photoUrl) {
        try {
          const img = await loadImage(member.photoUrl);
          ctx.save();
          ctx.beginPath();
          ctx.rect(colX, colY, colWidth, colHeight);
          ctx.clip();
          drawCoverImage(ctx, img, colX, colY, colWidth, colHeight);
          ctx.restore();
        } catch (e) {
          console.error(e);
          drawWavesAndSun(ctx, colX, colY, colWidth, colHeight, '#FFDE4D', '#FF3366');
        }
      } else {
        drawWavesAndSun(ctx, colX, colY, colWidth, colHeight, '#FFDE4D', '#FF3366');
        ctx.fillStyle = '#062C20';
        ctx.font = 'bold 18px "Space Grotesk", sans-serif';
        ctx.fillText('NO PHOTO', colX + colWidth / 2, colY + colHeight / 2 - 5);
      }

      // Postage stamp outline
      drawPostageStampBorder(ctx, colX - 4, colY - 4, colWidth + 8, colHeight + 8, 4, 18, '#FFDE4D');

      // D. Member Information (Under the Photo)
      const detailsY = colY + colHeight + 50;

      // Name
      ctx.fillStyle = '#FBF9F4';
      ctx.font = n === 3 ? 'bold 28px "Outfit", sans-serif' : 'bold 36px "Outfit", sans-serif';
      const mName = (member.name || `TEAMMATE ${i + 1}`).toUpperCase();
      ctx.fillText(mName, colX + colWidth / 2, detailsY);

      // Role
      ctx.fillStyle = '#FF3366';
      ctx.font = n === 3 ? '600 18px "Space Grotesk", sans-serif' : '600 22px "Space Grotesk", sans-serif';
      const mRole = (member.role || 'BUILDER').toUpperCase();
      ctx.fillText(mRole, colX + colWidth / 2, detailsY + 30);

      // Builder Class Badge
      const mClass = member.builderClass.name;
      ctx.fillStyle = '#FFDE4D';
      ctx.font = n === 3 ? 'bold 13px "Space Mono", monospace' : 'bold 15px "Space Mono", monospace';
      ctx.fillText(`CLASS: ${mClass}`, colX + colWidth / 2, detailsY + 62);
    }
  }

  // 10. Footer Section
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FBF9F4';
  ctx.font = 'bold 24px "Space Grotesk", sans-serif';
  ctx.fillText('BUILD TOGETHER  •  SHIP TOGETHER', w / 2, 1190);

  ctx.fillStyle = '#FFDE4D';
  ctx.font = '600 28px "Outfit", sans-serif';
  ctx.fillText('GOA · INDIA', w / 2, 1240);

  ctx.fillStyle = '#FF3366';
  ctx.font = 'bold 36px "Space Grotesk", sans-serif';
  ctx.fillText('#FRAMEINGOA', w / 2, 1290);
}

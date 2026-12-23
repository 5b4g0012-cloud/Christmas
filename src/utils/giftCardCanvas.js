function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawGiftVector(ctx, icon, cx, cy, accent, secondary) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (icon) {
    case 'branch': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(-64, 96);
      ctx.lineTo(-64, -92);
      ctx.stroke();

      ctx.strokeStyle = secondary;
      ctx.beginPath();
      ctx.moveTo(-64, 48);
      ctx.bezierCurveTo(38, 48, 64, 6, 64, -64);
      ctx.stroke();

      for (const [nx, ny, col] of [
        [-64, 96, accent],
        [-64, -92, accent],
        [64, -64, secondary],
      ]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(nx, ny, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 11;
        ctx.strokeStyle = col;
        ctx.stroke();
      }
      break;
    }
    case 'bug': {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.ellipse(0, 14, 72, 86, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#143D29';
      ctx.beginPath();
      ctx.arc(0, -68, 42, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, -62);
      ctx.lineTo(0, 92);
      ctx.stroke();
      for (const sx of [-1, 1]) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(sx * 64, -22);
        ctx.lineTo(sx * 104, -46);
        ctx.moveTo(sx * 70, 16);
        ctx.lineTo(sx * 112, 16);
        ctx.moveTo(sx * 62, 54);
        ctx.lineTo(sx * 102, 82);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx * 28, 22, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      // Small sparkle representing vanishing bug
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.moveTo(96, -110);
      ctx.lineTo(106, -84);
      ctx.lineTo(132, -74);
      ctx.lineTo(106, -64);
      ctx.lineTo(96, -38);
      ctx.lineTo(86, -64);
      ctx.lineTo(60, -74);
      ctx.lineTo(86, -84);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'bell': {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, -86);
      ctx.bezierCurveTo(-76, -86, -92, -4, -92, 46);
      ctx.lineTo(-112, 74);
      ctx.lineTo(112, 74);
      ctx.lineTo(92, 46);
      ctx.bezierCurveTo(92, -4, 76, -86, 0, -86);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#B4760A';
      ctx.beginPath();
      ctx.arc(0, 90, 22, 0, Math.PI * 2);
      ctx.fill();
      // Green deploy check light
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.arc(0, 8, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-14, 8);
      ctx.lineTo(-3, 20);
      ctx.lineTo(16, -4);
      ctx.stroke();
      break;
    }
    case 'candy': {
      ctx.save();
      ctx.rotate(-0.35);
      roundRectPath(ctx, -68, -42, 136, 84, 42);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.moveTo(-66, 0);
      ctx.lineTo(-118, -44);
      ctx.lineTo(-118, 44);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(66, 0);
      ctx.lineTo(118, -44);
      ctx.lineTo(118, 44);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-26, -34);
      ctx.lineTo(-8, 34);
      ctx.moveTo(16, -34);
      ctx.lineTo(34, 34);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'sock': {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-48, -96);
      ctx.lineTo(54, -96);
      ctx.lineTo(54, 18);
      ctx.quadraticCurveTo(56, 102, -26, 102);
      ctx.lineTo(-86, 102);
      ctx.quadraticCurveTo(-124, 100, -120, 56);
      ctx.quadraticCurveTo(-116, 16, -68, 20);
      ctx.lineTo(-48, 20);
      ctx.closePath();
      ctx.fill();
      roundRectPath(ctx, -62, -112, 130, 42, 18);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#d1e4d8';
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.arc(4, 12, 18, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'cocoa': {
      // Steam curls
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 10;
      for (const sx of [-38, 0, 38]) {
        ctx.beginPath();
        ctx.moveTo(sx, -56);
        ctx.quadraticCurveTo(sx - 16, -86, sx, -116);
        ctx.stroke();
      }
      // Handle
      ctx.strokeStyle = accent;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(82, 24, 34, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      // Mug body
      roundRectPath(ctx, -84, -36, 168, 136, 28);
      ctx.fillStyle = accent;
      ctx.fill();
      // Marshmallows
      ctx.fillStyle = '#ffffff';
      for (const [mx, my] of [
        [-32, -24],
        [6, -28],
        [36, -20],
      ]) {
        roundRectPath(ctx, mx - 16, my - 10, 32, 20, 8);
        ctx.fill();
      }
      break;
    }
    case 'star':
    default: {
      ctx.fillStyle = accent;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 112 : 48;
        const angle = (i * Math.PI) / 5 - Math.PI / 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function wrapLines(ctx, text, maxWidth) {
  const chars = Array.from(text);
  const lines = [];
  let current = '';
  for (const ch of chars) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = ch;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a downloadable 1080 × 1350 collectible PNG gift card in GDG 4-color Christmas style.
 */
export function generateGiftCardPng(gift) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { canvas, dataUrl: '' };

  // Clean daylight ice-blue gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(0.55, '#F0F7FF');
  bg.addColorStop(1, '#E3F0FC');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle top 4-color decorative garland
  const gdgColors = ['#4285F4', '#EA4335', '#FBBC04', '#34A853'];
  ctx.strokeStyle = 'rgba(20, 48, 86, 0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.quadraticCurveTo(270, 134, 540, 74);
  ctx.quadraticCurveTo(810, 134, 1080, 56);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12;
    const x = t * W;
    const y = i < 6
      ? (1 - t * 2) ** 2 * 56 + 2 * (1 - t * 2) * (t * 2) * 134 + (t * 2) ** 2 * 74
      : (1 - (t - 0.5) * 2) ** 2 * 74 + 2 * (1 - (t - 0.5) * 2) * ((t - 0.5) * 2) * 134 + ((t - 0.5) * 2) ** 2 * 56;
    const col = gdgColors[i % 4];
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer card frame
  roundRectPath(ctx, 78, 138, W - 156, H - 236, 48);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(20, 48, 86, 0.1)';
  ctx.stroke();

  // Top 4-color accent bar clipped inside rounded card top
  ctx.save();
  roundRectPath(ctx, 78, 138, W - 156, H - 236, 48);
  ctx.clip();
  const barW = (W - 156) / 4;
  gdgColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(78 + i * barW, 138, barW + 1, 14);
  });
  ctx.restore();

  // Header metadata
  ctx.fillStyle = '#0F2544';
  ctx.font = '700 32px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Gesture Tree｜聖誕驚喜盲盒', 132, 232);

  ctx.textAlign = 'right';
  ctx.fillStyle = gift.accent;
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.fillText(`#${gift.number} / 07`, W - 132, 232);

  // Code bracket accent + soft medallion illustration stage
  ctx.fillStyle = 'rgba(20, 48, 86, 0.08)';
  ctx.font = '700 96px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('{', 228, 560);
  ctx.fillText('}', W - 228, 560);

  ctx.fillStyle = gift.accentSoft;
  ctx.beginPath();
  ctx.arc(W / 2, 520, 212, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = gift.accent;
  ctx.globalAlpha = 0.25;
  ctx.stroke();
  ctx.globalAlpha = 1;

  drawGiftVector(ctx, gift.icon, W / 2, 520, gift.accent, gift.secondary);

  // Gift tag line
  ctx.textAlign = 'center';
  ctx.fillStyle = gift.accent;
  ctx.font = '700 30px "Noto Sans TC", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(gift.tag, W / 2, 810);

  // Gift title
  ctx.fillStyle = '#0F2544';
  ctx.font = '800 62px "Noto Sans TC", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(gift.title, W / 2, 902);

  // Blessing text wrapped cleanly
  ctx.fillStyle = '#2B4B72';
  ctx.font = '500 40px "Noto Sans TC", "Plus Jakarta Sans", sans-serif';
  const lines = wrapLines(ctx, gift.blessing, W - 280);
  lines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, 992 + idx * 60);
  });

  // Bottom divider & signature
  ctx.strokeStyle = 'rgba(20, 48, 86, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 1142);
  ctx.lineTo(W - 180, 1142);
  ctx.stroke();

  ctx.fillStyle = '#4B6B91';
  ctx.font = '600 28px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
  ctx.fillText('Merry Christmas · 打造你的互動聖誕樹', W / 2, 1196);

  return {
    canvas,
    dataUrl: canvas.toDataURL('image/png'),
  };
}

import { splitGraphemes } from '../utils/wishText.js';

const CARD_THEMES = {
  classic: {
    bgTop: '#FFFFFF',
    bgMid: '#F0F7FF',
    bgBottom: '#DCEBFB',
    ink: '#0F2544',
    inkSub: '#3B5577',
    inkMuted: '#5D7798',
    border: 'rgba(15, 37, 68, 0.12)',
    cardFill: 'rgba(255, 255, 255, 0.86)',
    bulbs: ['#4285F4', '#EA4335', '#FBBC04', '#34A853'],
    wire: 'rgba(15, 37, 68, 0.18)',
    snow: 'rgba(147, 197, 253, 0.55)',
    label: '經典聖誕',
    blessing: '聖誕快樂 · Merry Christmas',
  },
  champagne: {
    bgTop: '#FFFDF7',
    bgMid: '#F9F0DC',
    bgBottom: '#EBDBBA',
    ink: '#2D2418',
    inkSub: '#5A4A35',
    inkMuted: '#7B6547',
    border: 'rgba(92, 68, 36, 0.16)',
    cardFill: 'rgba(255, 252, 244, 0.88)',
    bulbs: ['#D9A74A', '#C88A7D', '#F0C96D', '#6E9478'],
    wire: 'rgba(92, 68, 36, 0.22)',
    snow: 'rgba(217, 167, 74, 0.38)',
    label: '香檳星光',
    blessing: '星光閃耀 · Season’s Greetings',
  },
  aurora: {
    bgTop: '#133152',
    bgMid: '#0D213A',
    bgBottom: '#071324',
    ink: '#F0F7FF',
    inkSub: '#BDD6F2',
    inkMuted: '#8CB0D6',
    border: 'rgba(147, 197, 253, 0.22)',
    cardFill: 'rgba(14, 34, 60, 0.82)',
    bulbs: ['#38BDF8', '#34D399', '#818CF8', '#E879F9'],
    wire: 'rgba(186, 230, 253, 0.26)',
    snow: 'rgba(186, 230, 253, 0.45)',
    label: '極光雪夜',
    blessing: '極光祝願 · Warm Winter Wishes',
  },
  pink: {
    bgTop: '#FFFAFC',
    bgMid: '#FDEBF2',
    bgBottom: '#F9D4E3',
    ink: '#4C1D34',
    inkSub: '#753955',
    inkMuted: '#935874',
    border: 'rgba(131, 47, 86, 0.14)',
    cardFill: 'rgba(255, 250, 252, 0.88)',
    bulbs: ['#F472B6', '#EA4335', '#FBBC04', '#34A853'],
    wire: 'rgba(131, 47, 86, 0.2)',
    snow: 'rgba(234, 67, 53, 0.35)',
    label: '粉紅愛心',
    blessing: '粉紅聖誕快樂 · Sweet Apple Snow',
  },
};

function drawRoundRect(ctx, x, y, w, h, r) {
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

function drawSnowflake(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();

    const bx = cx + Math.cos(a) * r * 0.58;
    const by = cy + Math.sin(a) * r * 0.58;
    const arm = r * 0.24;
    for (const side of [-1, 1]) {
      const ba = a + side * 0.72;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(ba) * arm, by + Math.sin(ba) * arm);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawGarland(ctx, width, theme) {
  ctx.save();
  ctx.strokeStyle = theme.wire;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 36);
  ctx.quadraticCurveTo(width * 0.25, 92, width * 0.5, 42);
  ctx.quadraticCurveTo(width * 0.75, 92, width, 36);
  ctx.stroke();

  const count = 13;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = t * width;
    const localT = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    const startY = t < 0.5 ? 36 : 42;
    const endY = t < 0.5 ? 42 : 36;
    const y =
      (1 - localT) * (1 - localT) * startY +
      2 * (1 - localT) * localT * 92 +
      localT * localT * endY;
    const color = theme.bulbs[i % theme.bulbs.length];

    const halo = ctx.createRadialGradient(x, y, 0, x, y, 22);
    halo.addColorStop(0, color);
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.96;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBrandMark(ctx, x, y) {
  ctx.save();
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = '#4285F4';
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 6);
  ctx.lineTo(x + 4, y + 20);
  ctx.lineTo(x + 20, y + 34);
  ctx.stroke();

  ctx.strokeStyle = '#EA4335';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 20);
  ctx.lineTo(x + 20, y + 34);
  ctx.stroke();

  ctx.strokeStyle = '#34A853';
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 6);
  ctx.lineTo(x + 52, y + 20);
  ctx.lineTo(x + 36, y + 34);
  ctx.stroke();

  ctx.strokeStyle = '#FBBC04';
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 6);
  ctx.lineTo(x + 52, y + 20);
  ctx.stroke();
  ctx.restore();
}

/**
 * Wraps Traditional Chinese / English / emoji safely by grapheme clusters.
 */
function wrapTextGraphemes(ctx, text, maxWidth, maxLines = 3) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];

  for (const para of paragraphs) {
    const chars = splitGraphemes(para);
    let current = '';
    for (const ch of chars) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
        if (lines.length >= maxLines) return lines;
      } else {
        current = test;
      }
    }
    if (current) {
      lines.push(current);
      if (lines.length >= maxLines) return lines;
    }
  }
  return lines;
}

/**
 * Generates a portrait 1200 × 1500 PNG Christmas card containing only the
 * current 3D tree snapshot (no UI toolbars/panels), theme styling, wish, and blessing.
 *
 * @param {object} params
 * @param {HTMLCanvasElement} params.treeCanvas - Off-UI 3D scene snapshot canvas
 * @param {'classic' | 'champagne' | 'aurora'} params.themeId
 * @param {string} params.wish
 * @param {number} params.ornamentCount
 * @returns {Promise<{ blob: Blob, dataUrl: string }>}
 */
export async function generateChristmasCardPng({
  treeCanvas,
  themeId = 'classic',
  wish = '',
  ornamentCount = 0,
}) {
  const W = 1200;
  const H = 1500;
  const theme = CARD_THEMES[themeId] || CARD_THEMES.classic;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('無法建立卡片繪圖畫布');
  }

  // Background gradient
  const grad = ctx.createRadialGradient(W * 0.5, H * 0.42, 80, W * 0.5, H * 0.46, H * 0.72);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(0.55, theme.bgMid);
  grad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative border frame
  drawRoundRect(ctx, 42, 42, W - 84, H - 84, 34);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Four-color garland at top
  drawGarland(ctx, W, theme);

  // Delicate background corner snowflakes
  drawSnowflake(ctx, 138, 250, 26, theme.snow);
  drawSnowflake(ctx, W - 148, 290, 22, theme.snow);
  drawSnowflake(ctx, 120, 880, 18, theme.snow);
  drawSnowflake(ctx, W - 130, 920, 24, theme.snow);

  // Title header block
  drawBrandMark(ctx, W / 2 - 188, 122);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.ink;
  ctx.font = '800 50px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
  ctx.fillText('Gesture Tree', W / 2 - 118, 142);

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.inkSub;
  ctx.font = '600 26px "Noto Sans TC", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`掌心聖誕  ·  ${theme.label}`, W / 2, 198);

  // 3D Tree Snapshot (centered, crisp aspect ratio)
  const slotX = 96;
  const slotY = 232;
  const slotW = W - 192;
  const slotH = 858;
  const srcRatio = treeCanvas.width / Math.max(treeCanvas.height, 1);
  const dstRatio = slotW / slotH;
  let drawW = slotW;
  let drawH = slotH;
  if (srcRatio > dstRatio) {
    drawH = slotW / srcRatio;
  } else {
    drawW = slotH * srcRatio;
  }
  const drawX = slotX + (slotW - drawW) / 2;
  const drawY = slotY + (slotH - drawH) / 2;
  ctx.drawImage(treeCanvas, drawX, drawY, drawW, drawH);

  // Bottom blessing & safe wish card
  const boxX = 110;
  const boxY = 1118;
  const boxW = W - 220;
  const boxH = 264;
  drawRoundRect(ctx, boxX, boxY, boxW, boxH, 28);
  ctx.fillStyle = theme.cardFill;
  ctx.fill();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Blessing headline
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.ink;
  ctx.font = '700 34px "Noto Sans TC", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(theme.blessing, W / 2, boxY + 62);

  // Subtle horizontal rule
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, boxY + 96);
  ctx.lineTo(W / 2 + 140, boxY + 96);
  ctx.stroke();

  // Safe user wish text (never interpreted as HTML)
  const displayWish = wish.trim() || '願這個冬日充滿溫暖、靈感與快樂 ✨';
  ctx.fillStyle = theme.inkSub;
  ctx.font = '500 30px "Noto Sans TC", "Plus Jakarta Sans", sans-serif';
  const lines = wrapTextGraphemes(ctx, displayWish, boxW - 110, 3);
  const lineHeight = 46;
  const startTextY =
    lines.length === 1
      ? boxY + 178
      : lines.length === 2
      ? boxY + 154
      : boxY + 134;

  lines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, startTextY + idx * lineHeight);
  });

  // Quiet footer note
  ctx.fillStyle = theme.inkMuted;
  ctx.font = '500 22px "Noto Sans TC", "Plus Jakarta Sans", sans-serif';
  const metaText =
    ornamentCount > 0
      ? `親手掛上 ${ornamentCount} 個聖誕裝飾  ·  2026`
      : '打造你的互動聖誕樹  ·  2026';
  ctx.fillText(metaText, W / 2, 1422);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('PNG 匯出失敗'));
    }, 'image/png');
  });

  return { blob, dataUrl };
}

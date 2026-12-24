// src/utils/shlokaCardGenerator.js

function wrapLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function generateShlokaCardBlob(shloka) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // 1. Warm Manuscript Parchment Gradient Background
  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, '#FCFBF7');
  bgGrad.addColorStop(0.55, '#F6EFE0');
  bgGrad.addColorStop(1, '#EFE2C6');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle top maroon accent strip
  ctx.fillStyle = '#7F1D1D';
  ctx.fillRect(0, 0, size, 14);

  // 2. Double Ornamental Borders
  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, size - 84, size - 84);

  ctx.strokeStyle = 'rgba(180, 83, 9, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 58, size - 116, size - 116);

  // Corner gold diamonds
  const corners = [
    [58, 58],
    [size - 58, 58],
    [58, size - 58],
    [size - 58, size - 58],
  ];
  ctx.fillStyle = '#B45309';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 10, cy);
    ctx.lineTo(cx, cy + 10);
    ctx.lineTo(cx - 10, cy);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Top Header: Logo + Theme Pill
  const logoImg = await loadImage('/logo.png');
  let cursorY = 128;
  if (logoImg) {
    const logoSize = 86;
    ctx.drawImage(logoImg, (size - logoSize) / 2, 86, logoSize, logoSize);
    cursorY = 205;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#B45309';
  ctx.font = '600 24px "Noto Sans Devanagari", sans-serif';
  ctx.fillText(`✦  आज का श्लोक • ${shloka.theme || 'सनातन ज्ञान'}  ✦`, size / 2, cursorY);

  // Divider line
  cursorY += 34;
  ctx.strokeStyle = 'rgba(127, 29, 29, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(260, cursorY);
  ctx.lineTo(size - 260, cursorY);
  ctx.stroke();

  // 4. Sanskrit Shloka
  cursorY += 74;
  ctx.fillStyle = '#7F1D1D';
  ctx.font = '700 40px "Tiro Devanagari Hindi", "Noto Serif Devanagari", serif';
  const shlokaLines = wrapLines(ctx, shloka.sanskrit, size - 200);
  const shlokaLineHeight = 62;
  for (const line of shlokaLines) {
    ctx.fillText(line, size / 2, cursorY);
    cursorY += shlokaLineHeight;
  }

  // Soft gold divider
  cursorY += 14;
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(390, cursorY);
  ctx.lineTo(size - 390, cursorY);
  ctx.stroke();

  // 5. Simple Hindi Meaning
  cursorY += 56;
  ctx.fillStyle = '#292524';
  ctx.font = '500 28px "Noto Sans Devanagari", sans-serif';
  const meaningLines = wrapLines(ctx, shloka.meaning, size - 210);
  const meaningLineHeight = 46;
  for (const line of meaningLines.slice(0, 6)) {
    ctx.fillText(line, size / 2, cursorY);
    cursorY += meaningLineHeight;
  }

  // 6. Source Attribution
  ctx.fillStyle = '#9A3412';
  ctx.font = '600 23px "Noto Sans Devanagari", sans-serif';
  ctx.fillText(`— ${shloka.source}`, size / 2, Math.min(cursorY + 26, size - 150));

  // 7. Brand Footer
  ctx.strokeStyle = 'rgba(127, 29, 29, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(120, size - 115);
  ctx.lineTo(size - 120, size - 115);
  ctx.stroke();

  ctx.fillStyle = '#7F1D1D';
  ctx.font = '700 24px "Tiro Devanagari Hindi", serif';
  ctx.fillText('सनातन ज्ञान कोष — संरचित डिजिटल विश्वकोश', size / 2, size - 74);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}

export async function downloadShlokaCard(shloka) {
  const blob = await generateShlokaCardBlob(shloka);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sanatan-gyan-kosh-shloka-${shloka.articleId}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
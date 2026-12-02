// Every crop drawn in code at its five stages (Sown, Sprout, Leafy, Budding, Ripe), plus a
// wilted look (drooping, faded) and a dead husk. Each stage is a different drawing, not a scaled
// copy, so a crop reads as itself and its stage even when the frame is shrunk to 60 %.
import { disc, leaf, OUTLINE, roundLeaf, shine, stem } from './shapes.js';

const G = { light: '#9ad35c', mid: '#5fa83c', dark: '#3c7a2a', blue: '#6aa894', blueDark: '#3e7668', stalk: '#6e9a3a' };

/** The mound every sown seed starts as, with a marker stick in the crop's colour. */
function drawSown(ctx, cx, by, color) {
  ctx.beginPath();
  ctx.ellipse(cx, by - 2, 20, 8, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#5a3a22';
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  for (const [dx, dy] of [[-8, -5], [0, -7], [8, -5]]) disc(ctx, cx + dx, by + dy, 2.2, '#e8d9a8', null);
  // marker stick with a painted tag
  ctx.fillStyle = '#c9a26a';
  ctx.fillRect(cx + 13, by - 30, 3, 26);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(cx + 13, by - 30, 3, 26);
  ctx.beginPath();
  ctx.moveTo(cx + 9, by - 40);
  ctx.lineTo(cx + 21, by - 40);
  ctx.lineTo(cx + 21, by - 29);
  ctx.lineTo(cx + 9, by - 29);
  ctx.closePath();
  ctx.fillStyle = '#efe4c4';
  ctx.fill();
  ctx.stroke();
  disc(ctx, cx + 15, by - 34.5, 3.6, color, OUTLINE, 1);
}

/** Sprouts: the first pair of seed leaves, shaped per crop. */
function drawSprout(ctx, cx, by, kind) {
  if (kind === 'blade') {
    stem(ctx, cx - 2, by, cx - 8, by - 22, 3, G.blue, -3);
    stem(ctx, cx + 2, by, cx + 7, by - 26, 3, G.blue, 3);
    return;
  }
  const big = kind === 'big';
  const h = big ? 18 : 14;
  stem(ctx, cx, by, cx, by - h, big ? 3.5 : 2.5, G.stalk);
  const len = big ? 16 : 12;
  const w = big ? 8 : 6;
  const col = kind === 'blue' ? G.blue : G.light;
  leaf(ctx, cx, by - h, len, w, -Math.PI + 0.35, col);
  leaf(ctx, cx, by - h, len, w, -0.35, col);
  if (kind === 'tendril') {
    ctx.beginPath();
    ctx.arc(cx + 4, by - h - 6, 4, Math.PI, Math.PI * 2.6);
    ctx.strokeStyle = G.light;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

const SPROUT_KIND = { radish: 'small', pea: 'tendril', tomato: 'small', sunflower: 'big', pumpkin: 'big', leek: 'blade', kale: 'blue' };

function drawRadish(ctx, cx, by, stage) {
  const n = stage === 2 ? 4 : 6;
  const len = stage === 2 ? 18 : stage === 3 ? 22 : 24;
  if (stage >= 3) {
    const r = stage === 3 ? 7 : 12;
    // the root's red shoulder above the soil
    ctx.beginPath();
    ctx.ellipse(cx, by - r * 0.5, r, r * 1.05, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d8466a';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    shine(ctx, cx - r * 0.4, by - r * 0.9, r * 0.25);
    if (stage === 4) {
      ctx.beginPath();
      ctx.moveTo(cx - 3, by + r * 0.45);
      ctx.lineTo(cx, by + r * 0.45 + 7);
      ctx.lineTo(cx + 3, by + r * 0.45);
      ctx.fillStyle = '#f4ead8';
      ctx.fill();
    }
  }
  const top = stage >= 3 ? by - (stage === 4 ? 16 : 10) : by - 2;
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42;
    leaf(ctx, cx, top, len, 7, a, i % 2 ? G.mid : G.light);
  }
}

function drawPea(ctx, cx, by, stage) {
  const h = stage === 2 ? 40 : 56;
  // a hazel cane to climb
  ctx.fillStyle = '#9a7a4e';
  ctx.fillRect(cx - 2, by - h - 4, 4, h + 4);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(cx - 2, by - h - 4, 4, h + 4);
  stem(ctx, cx + 4, by, cx + 2, by - h + 4, 2.5, G.stalk, 8);
  const pairs = stage === 2 ? 3 : 4;
  for (let i = 0; i < pairs; i += 1) {
    const y = by - 10 - i * ((h - 10) / pairs);
    leaf(ctx, cx + 3, y, 13, 6, -Math.PI + 0.5, G.light);
    leaf(ctx, cx + 3, y - 3, 13, 6, -0.5, G.mid);
  }
  if (stage === 3) for (const [dx, dy] of [[-9, -30], [10, -44], [-8, -50]]) {
    disc(ctx, cx + dx, by + dy, 4.5, '#f6f2ff');
    disc(ctx, cx + dx, by + dy, 1.6, '#c9a0e0', null);
  }
  if (stage === 4) for (const [dx, dy, a] of [[-12, -22, 0.3], [12, -30, -0.3], [-11, -42, 0.2], [11, -48, -0.2]]) {
    ctx.save();
    ctx.translate(cx + dx, by + dy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#86d046';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    for (const py of [-5, 0, 5]) disc(ctx, 0.5, py, 2, '#b5ec6a', null);
    ctx.restore();
  }
}

function drawTomato(ctx, cx, by, stage) {
  const h = stage === 2 ? 34 : 52;
  // a stake and twine
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(cx + 8, by - h - 6, 4, h + 6);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(cx + 8, by - h - 6, 4, h + 6);
  stem(ctx, cx, by, cx + 2, by - h, 3.5, G.stalk, -6);
  const tiers = stage === 2 ? 3 : 4;
  for (let i = 0; i < tiers; i += 1) {
    const y = by - 8 - i * (h / tiers);
    leaf(ctx, cx, y, 17, 6, -Math.PI + 0.45 - i * 0.05, i % 2 ? G.mid : G.dark);
    leaf(ctx, cx + 2, y - 5, 17, 6, -0.45 + i * 0.05, i % 2 ? G.dark : G.mid);
  }
  leaf(ctx, cx + 2, by - h, 12, 5, -Math.PI / 2, G.light);
  if (stage === 3) {
    for (const [dx, dy] of [[-10, -36], [12, -26]]) {
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        disc(ctx, cx + dx + Math.cos(a) * 3.5, by + dy + Math.sin(a) * 3.5, 2.6, '#f7d23e', null);
      }
      disc(ctx, cx + dx, by + dy, 1.8, '#c58a12', null);
    }
    disc(ctx, cx - 6, by - 18, 5, '#8fc24a');
    disc(ctx, cx + 4, by - 15, 4.5, '#9ccc52');
  }
  if (stage === 4) {
    for (const [dx, dy, r] of [[-9, -18, 8], [5, -14, 7.5], [-3, -32, 7.5], [12, -36, 6.5], [-12, -42, 6]]) {
      disc(ctx, cx + dx, by + dy, r, '#e24a2f');
      shine(ctx, cx + dx - r * 0.35, by + dy - r * 0.35, r * 0.25);
      ctx.beginPath();
      ctx.moveTo(cx + dx - 3, by + dy - r + 1);
      ctx.lineTo(cx + dx, by + dy - r - 2);
      ctx.lineTo(cx + dx + 3, by + dy - r + 1);
      ctx.strokeStyle = '#2f6a22';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

function drawSunflower(ctx, cx, by, stage) {
  const h = stage === 2 ? 34 : stage === 3 ? 54 : 66;
  stem(ctx, cx, by, cx, by - h, 4.5, G.stalk, 3);
  const leaves = stage === 2 ? 2 : 3;
  for (let i = 0; i < leaves; i += 1) {
    const y = by - 10 - i * 14;
    leaf(ctx, cx, y, 19 - i * 2, 9, -Math.PI + 0.25, G.mid);
    leaf(ctx, cx, y - 6, 19 - i * 2, 9, -0.25, G.dark);
  }
  if (stage === 2) leaf(ctx, cx, by - h, 12, 6, -Math.PI / 2, G.light);
  if (stage === 3) {
    disc(ctx, cx, by - h, 9, '#6aa63a');
    for (let p = 0; p < 6; p += 1) {
      const a = -Math.PI / 2 + (p - 2.5) * 0.35;
      leaf(ctx, cx, by - h, 11, 3, a, '#8cc24c');
    }
    ctx.beginPath();
    ctx.arc(cx, by - h - 2, 4, Math.PI, 0);
    ctx.fillStyle = '#f2c230';
    ctx.fill();
  }
  if (stage === 4) {
    const fy = by - h;
    for (let p = 0; p < 14; p += 1) {
      const a = (p / 14) * Math.PI * 2;
      leaf(ctx, cx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 13, 5, a, p % 2 ? '#f2c230' : '#ffd84a', '#7a5410');
    }
    disc(ctx, cx, fy, 10, '#5a3418');
    for (let s = 0; s < 8; s += 1) {
      const a = (s / 8) * Math.PI * 2;
      disc(ctx, cx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 1.4, '#8a5a2a', null);
    }
  }
}

function drawPumpkin(ctx, cx, by, stage) {
  // a sprawling vine with broad leaves, low to the ground
  ctx.beginPath();
  ctx.moveTo(cx - 28, by - 4);
  ctx.bezierCurveTo(cx - 14, by - 16, cx + 10, by + 2, cx + 28, by - 10);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.strokeStyle = G.stalk;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const leaves = stage === 2 ? [[-14, -16, 11], [12, -18, 12]] : [[-20, -16, 12], [16, -22, 13], [-2, -30, 12]];
  for (const [dx, dy, r] of leaves) roundLeaf(ctx, cx + dx, by + dy, r, stage === 2 ? G.mid : G.dark);
  if (stage === 2) roundLeaf(ctx, cx, by - 28, 8, G.light);
  if (stage === 3) {
    // a trumpet flower and a small green fruit
    ctx.beginPath();
    ctx.moveTo(cx + 8, by - 6);
    ctx.lineTo(cx + 22, by - 14);
    ctx.lineTo(cx + 22, by + 0);
    ctx.closePath();
    ctx.fillStyle = '#f4b62c';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx - 10, by - 4, 8, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7fae3e';
    ctx.fill();
    ctx.stroke();
  }
  if (stage === 4) {
    const py = by - 10;
    ctx.beginPath();
    ctx.ellipse(cx, py, 22, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e8862a';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    ctx.strokeStyle = '#b55e16';
    ctx.lineWidth = 1.6;
    for (const k of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(cx + k * 18, py, 6, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    shine(ctx, cx - 10, py - 7, 3.5);
    ctx.fillStyle = '#4e6a26';
    ctx.fillRect(cx - 2, py - 21, 5, 8);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 2, py - 21, 5, 8);
  }
}

function drawLeek(ctx, cx, by, stage) {
  const h = stage === 2 ? 34 : stage === 3 ? 46 : 54;
  const shank = stage === 2 ? 4 : stage === 3 ? 6 : 8.5;
  const sh = stage === 4 ? 24 : 16;
  ctx.fillStyle = '#f2efe0';
  ctx.fillRect(cx - shank / 2, by - sh, shank, sh);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.3;
  ctx.strokeRect(cx - shank / 2, by - sh, shank, sh);
  ctx.fillStyle = '#cfe6b8';
  ctx.fillRect(cx - shank / 2 + 1, by - sh, shank - 2, 5);
  const blades = stage === 2 ? 3 : 5;
  for (let i = 0; i < blades; i += 1) {
    const s = i - (blades - 1) / 2;
    stem(ctx, cx + s * 1.5, by - sh, cx + s * 11, by - h + Math.abs(s) * 6, 4, i % 2 ? G.blue : G.blueDark, s * 5);
  }
}

function drawKale(ctx, cx, by, stage) {
  const n = stage === 2 ? 4 : stage === 3 ? 6 : 8;
  const len = stage === 2 ? 18 : stage === 3 ? 22 : 26;
  stem(ctx, cx, by, cx, by - (stage === 4 ? 14 : 8), 4, '#7c9a8a');
  const top = by - (stage === 4 ? 14 : 8);
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * (2.6 / n);
    leaf(ctx, cx, top, len, 10, a, i % 2 ? G.blue : G.blueDark, '#1a2e2a');
    // frilled tips
    const tx = cx + Math.cos(a) * len;
    const ty = top + Math.sin(a) * len;
    disc(ctx, tx, ty, 3.2, i % 2 ? '#7fbaa6' : '#4f8a7a', '#1a2e2a', 1);
  }
  if (stage === 4) for (const [dx, dy] of [[-6, -26], [6, -28], [0, -34]]) disc(ctx, cx + dx, by + dy, 4, '#5a9a86', '#1a2e2a', 1);
}

const DRAW = { radish: drawRadish, pea: drawPea, tomato: drawTomato, sunflower: drawSunflower, pumpkin: drawPumpkin, leek: drawLeek, kale: drawKale };

/**
 * Draw crop `id` at `stage` (0..4) standing on the soil line `by`, centred on `cx`.
 * look: 'ok' | 'wilted' | 'dead'.
 */
export function drawPlant(ctx, id, stage, cx, by, color, look = 'ok') {
  ctx.save();
  if (look === 'dead') {
    ctx.filter = 'grayscale(1) sepia(1) brightness(0.55) contrast(1.2)';
    ctx.translate(cx, by);
    ctx.scale(1, 0.55);
    ctx.rotate(0.25);
    ctx.translate(-cx, -by);
  } else if (look === 'wilted') {
    ctx.filter = 'saturate(0.35) sepia(0.45) brightness(0.95)';
    ctx.translate(cx, by);
    ctx.transform(1, 0, -0.22, 0.86, 0, 0);
    ctx.translate(-cx, -by);
  }
  if (stage <= 0) drawSown(ctx, cx, by, color);
  else if (stage === 1) drawSprout(ctx, cx, by, SPROUT_KIND[id]);
  else DRAW[id](ctx, cx, by, stage);
  ctx.restore();
}

/** The harvested produce as an icon of radius ~r: crates, packets and calendar marks. */
export function drawProduce(ctx, id, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  const k = r / 14;
  ctx.scale(k, k);
  if (id === 'radish') {
    for (const a of [-0.5, 0, 0.5]) leaf(ctx, 0, -8, 12, 5, -Math.PI / 2 + a, G.mid);
    ctx.beginPath();
    ctx.ellipse(0, 2, 9, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d8466a';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    shine(ctx, -3, -2, 2.5);
  } else if (id === 'pea') {
    ctx.rotate(-0.6);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#86d046';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    for (const py of [-7, 0, 7]) disc(ctx, 0.5, py, 2.8, '#b5ec6a', null);
  } else if (id === 'tomato') {
    disc(ctx, 0, 2, 12, '#e24a2f');
    shine(ctx, -4, -2, 3);
    for (const a of [-1, 0, 1]) leaf(ctx, 0, -9, 7, 3, -Math.PI / 2 + a * 0.9, '#2f6a22');
  } else if (id === 'sunflower') {
    for (let p = 0; p < 12; p += 1) {
      const a = (p / 12) * Math.PI * 2;
      leaf(ctx, Math.cos(a) * 6, Math.sin(a) * 6, 9, 4, a, '#ffd84a', '#7a5410');
    }
    disc(ctx, 0, 0, 7, '#5a3418');
  } else if (id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(0, 3, 14, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e8862a';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    ctx.strokeStyle = '#b55e16';
    for (const kx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.ellipse(kx, 3, 4, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#4e6a26';
    ctx.fillRect(-2, -10, 4, 6);
  } else if (id === 'leek') {
    ctx.rotate(0.5);
    ctx.fillStyle = '#f2efe0';
    ctx.fillRect(-4, -2, 8, 16);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.3;
    ctx.strokeRect(-4, -2, 8, 16);
    for (const s of [-1, 0, 1]) stem(ctx, s * 2, -2, s * 6, -15, 3.5, s ? G.blue : G.blueDark);
  } else if (id === 'kale') {
    for (let i = 0; i < 5; i += 1) leaf(ctx, 0, 10, 20, 8, -Math.PI / 2 + (i - 2) * 0.42, i % 2 ? G.blue : G.blueDark, '#1a2e2a');
  }
  ctx.restore();
}

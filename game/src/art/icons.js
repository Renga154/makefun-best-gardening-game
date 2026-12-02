// Interface art drawn in code: weather marks, the five hand tools, the verdigris watering can,
// seed packets, harvest crates, coins and water drops.
import { box, disc, leaf, OUTLINE, roundRect, shine } from './shapes.js';
import { drawProduce } from './plants.js';

export function drawDrop(ctx, x, y, r, full) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.5);
  ctx.quadraticCurveTo(x + r * 1.1, y - r * 0.1, x, y + r);
  ctx.quadraticCurveTo(x - r * 1.1, y - r * 0.1, x, y - r * 1.5);
  ctx.fillStyle = full ? '#6cc3e8' : 'rgba(30,40,36,0.55)';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = full ? '#0f3242' : 'rgba(200,220,210,0.45)';
  ctx.stroke();
}

function cloud(ctx, x, y, s, fill) {
  ctx.beginPath();
  ctx.arc(x - 6 * s, y + 2 * s, 6 * s, 0, Math.PI * 2);
  ctx.arc(x + 1 * s, y - 3 * s, 8 * s, 0, Math.PI * 2);
  ctx.arc(x + 8 * s, y + 2 * s, 6 * s, 0, Math.PI * 2);
  ctx.rect(x - 6 * s, y + 2 * s, 14 * s, 6 * s);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Weather mark for `kind` centred at x,y, about 2*s*10 px across. */
export function drawWeather(ctx, kind, x, y, s = 1) {
  ctx.save();
  if (kind === 'sun' || kind === 'heat') {
    const col = kind === 'heat' ? '#ff7a3a' : '#ffd24a';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2 * s;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 9 * s, y + Math.sin(a) * 9 * s);
      ctx.lineTo(x + Math.cos(a) * 13 * s, y + Math.sin(a) * 13 * s);
      ctx.stroke();
    }
    disc(ctx, x, y, 7 * s, col, OUTLINE, 1.2);
    if (kind === 'heat') {
      ctx.strokeStyle = '#ffb08a';
      ctx.lineWidth = 1.6 * s;
      for (const dx of [-4, 0, 4]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * s, y + 4 * s);
        ctx.quadraticCurveTo(x + (dx + 2) * s, y + 1 * s, x + dx * s, y - 3 * s);
        ctx.stroke();
      }
    }
  } else if (kind === 'cloud') {
    cloud(ctx, x - 1 * s, y, s, '#c9d3d0');
  } else if (kind === 'rain') {
    cloud(ctx, x, y - 4 * s, s, '#9fb0b6');
    ctx.strokeStyle = '#6cc3e8';
    ctx.lineWidth = 2 * s;
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y + 6 * s);
      ctx.lineTo(x + (dx - 2) * s, y + 12 * s);
      ctx.stroke();
    }
  } else if (kind === 'frost') {
    ctx.strokeStyle = '#dff4ff';
    ctx.lineWidth = 2 * s;
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * 11 * s, y - Math.sin(a) * 11 * s);
      ctx.lineTo(x + Math.cos(a) * 11 * s, y + Math.sin(a) * 11 * s);
      ctx.stroke();
    }
    disc(ctx, x, y, 3 * s, '#ffffff', null);
  }
  ctx.restore();
}

/**
 * The watering can: verdigris copper with a brass rose. Drawn with its spout pointing left;
 * tilt in radians (positive tips the spout down). When pouring, a stream falls from the rose.
 */
export function drawCan(ctx, x, y, s = 1, tilt = 0, pouring = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-tilt);
  ctx.scale(s, s);
  // handle
  ctx.beginPath();
  ctx.arc(6, -20, 15, Math.PI * 1.05, Math.PI * 1.95);
  ctx.lineWidth = 7;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#3f8a7c';
  ctx.stroke();
  // spout
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.lineTo(-44, -18);
  ctx.lineTo(-40, -23);
  ctx.lineTo(-10, -4);
  ctx.closePath();
  ctx.fillStyle = '#4f9e8f';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  // rose
  ctx.save();
  ctx.translate(-45, -22);
  ctx.rotate(-0.7);
  ctx.beginPath();
  ctx.ellipse(0, 0, 4, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d9a640';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  // body
  roundRect(ctx, -18, -14, 40, 34, 7);
  ctx.fillStyle = '#4f9e8f';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.fillStyle = '#d9a640';
  ctx.fillRect(-18, -10, 40, 5);
  ctx.strokeRect(-18, -10, 40, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(-13, -2, 5, 18);
  ctx.restore();
  if (pouring > 0) {
    // the stream falls straight down from where the rose ends up
    const a = -tilt;
    const rx = -45 * s;
    const ry = -22 * s;
    const px = x + rx * Math.cos(a) - ry * Math.sin(a);
    const py = y + rx * Math.sin(a) + ry * Math.cos(a);
    ctx.save();
    ctx.strokeStyle = 'rgba(140,210,240,0.85)';
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i += 1) {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + i * 2, py + 4);
      ctx.quadraticCurveTo(px + i * 4 - 3, py + 24, px + i * 6 - 6, py + 44 * pouring);
      ctx.stroke();
    }
    for (let i = 0; i < 7; i += 1) disc(ctx, px - 8 + ((i * 37) % 22), py + 46 * pouring + ((i * 13) % 9) - 2, 2.4, '#bfe8fa', null);
    ctx.restore();
  }
}

export function drawSeedBag(ctx, x, y, s = 1, color = '#e2c27a') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.quadraticCurveTo(-16, 14, 0, 15);
  ctx.quadraticCurveTo(16, 14, 12, -8);
  ctx.closePath();
  ctx.fillStyle = '#c9a66b';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(-6, -14);
  ctx.lineTo(6, -14);
  ctx.lineTo(12, -8);
  ctx.fillStyle = '#b08a4e';
  ctx.fill();
  ctx.stroke();
  disc(ctx, 0, 3, 5, color, OUTLINE, 1.2);
  ctx.restore();
}

export function drawSickle(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.arc(2, -2, 13, Math.PI * 1.1, Math.PI * 2.15);
  ctx.arc(5, -4, 9, Math.PI * 2.1, Math.PI * 1.15, true);
  ctx.closePath();
  ctx.fillStyle = '#d6dde0';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.save();
  ctx.translate(-10, 4);
  ctx.rotate(0.9);
  ctx.fillStyle = '#9a6a3a';
  ctx.fillRect(-3, 0, 6, 14);
  ctx.strokeRect(-3, 0, 6, 14);
  ctx.restore();
  ctx.restore();
}

export function drawCompost(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-13, -4);
  ctx.lineTo(13, -4);
  ctx.lineTo(10, 14);
  ctx.lineTo(-10, 14);
  ctx.closePath();
  ctx.fillStyle = '#8a8f8a';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -5, 13, 6, 0, Math.PI, 0);
  ctx.fillStyle = '#3e2714';
  ctx.fill();
  ctx.stroke();
  leaf(ctx, 0, -9, 11, 4, -1.2, '#7cc455');
  leaf(ctx, 0, -9, 9, 4, -2.4, '#5fa83c');
  ctx.restore();
}

export function drawTrowel(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(0.6);
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(9, -8, 6, 3);
  ctx.lineTo(-6, 3);
  ctx.quadraticCurveTo(-9, -8, 0, -16);
  ctx.fillStyle = '#c4cdd0';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.fillStyle = '#9a6a3a';
  ctx.fillRect(-3, 3, 6, 14);
  ctx.strokeRect(-3, 3, 6, 14);
  ctx.restore();
}

export function drawToolIcon(ctx, tool, x, y, s = 1, seedColor) {
  if (tool === 'can') drawCan(ctx, x + 6 * s, y + 2 * s, 0.5 * s, 0, 0);
  else if (tool === 'seed') drawSeedBag(ctx, x, y, s, seedColor);
  else if (tool === 'sickle') drawSickle(ctx, x, y, s);
  else if (tool === 'compost') drawCompost(ctx, x, y, s);
  else if (tool === 'trowel') drawTrowel(ctx, x, y, s);
}

/** A paper seed packet for crop `id`, w x h at x,y (top-left). */
export function drawPacket(ctx, id, color, x, y, w, h) {
  box(ctx, x, y, w, h, 4, '#efe4c4', OUTLINE, 1.6);
  ctx.fillStyle = color;
  ctx.fillRect(x + 3, y + 3, w - 6, 9);
  ctx.beginPath();
  for (let i = 0; i < w - 6; i += 6) {
    ctx.moveTo(x + 3 + i, y + 3);
    ctx.lineTo(x + 6 + i, y);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  drawProduce(ctx, id, x + w / 2, y + h / 2 + 4, Math.min(w, h) * 0.28);
}

/** A slatted harvest crate with produce heaped in it when count > 0. */
export function drawCrate(ctx, id, count, x, y, w, h) {
  const top = y + h * 0.45;
  if (count > 0) {
    const heap = Math.min(count, 5);
    const r = Math.min(w, h) * 0.2;
    for (let i = 0; i < heap; i += 1) {
      const px = x + w * (0.25 + ((i * 0.37) % 0.55));
      const py = top - r * 0.2 - (i >= 3 ? r * 0.9 : 0);
      drawProduce(ctx, id, px, py, r);
    }
  }
  ctx.fillStyle = '#9b6b3e';
  ctx.fillRect(x, top, w, h - (top - y));
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, top, w, h - (top - y));
  ctx.strokeStyle = '#6e4626';
  ctx.lineWidth = 1.2;
  for (let i = 1; i < 3; i += 1) {
    const yy = top + ((h - (top - y)) * i) / 3;
    ctx.beginPath();
    ctx.moveTo(x + 2, yy);
    ctx.lineTo(x + w - 2, yy);
    ctx.stroke();
  }
}

export function drawCoin(ctx, x, y, r) {
  disc(ctx, x, y, r, '#f2c94c', '#6a4a10', 1.6);
  disc(ctx, x, y, r * 0.62, '#e0b23a', null);
  leaf(ctx, x - r * 0.3, y + r * 0.3, r * 0.8, r * 0.3, -0.9, '#fff0b0', '#8a6a1a');
  shine(ctx, x - r * 0.4, y - r * 0.4, r * 0.18);
}

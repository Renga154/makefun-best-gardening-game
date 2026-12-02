// Small drawing primitives every art file shares: leaves, stems, discs, rounded boxes and text
// with a dark halo, so shapes and labels stay readable when the frame is shrunk.

export const OUTLINE = '#1c2618';

export function leaf(ctx, x, y, len, w, ang, fill, edge = OUTLINE) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -w, len, 0);
  ctx.quadraticCurveTo(len * 0.45, w, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = edge;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len * 0.8, 0);
  ctx.strokeStyle = 'rgba(255,255,240,0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/** A broad rounded leaf (pumpkin, sunflower): a lobed disc on a short stalk. */
export function roundLeaf(ctx, x, y, r, fill, edge = OUTLINE) {
  // five rounded lobes: curve out to each lobe tip and back into the notch between lobes
  const lobes = 5;
  const at = (a, rr) => [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8];
  ctx.beginPath();
  for (let i = 0; i < lobes; i += 1) {
    const a0 = (i / lobes) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / lobes) * Math.PI * 2 - Math.PI / 2;
    const [nx, ny] = at(a0, r * 0.62);
    const [tx, ty] = at((a0 + a1) / 2, r * 1.32);
    const [ex, ey] = at(a1, r * 0.62);
    if (i === 0) ctx.moveTo(nx, ny);
    ctx.quadraticCurveTo(...at(a0 + 0.1, r * 1.2), tx, ty);
    ctx.quadraticCurveTo(...at(a1 - 0.1, r * 1.2), ex, ey);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = edge;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - r * 0.6, y - r * 0.3);
  ctx.moveTo(x, y);
  ctx.lineTo(x + r * 0.6, y - r * 0.3);
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + r * 0.6);
  ctx.strokeStyle = 'rgba(255,255,230,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function stem(ctx, x0, y0, x1, y1, w, color, bend = 0) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
  ctx.lineCap = 'round';
  ctx.lineWidth = w + 2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function disc(ctx, x, y, r, fill, edge = OUTLINE, lw = 1.4) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }
}

export function shine(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function box(ctx, x, y, w, h, r, fill, edge, lw = 2) {
  roundRect(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (edge) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }
}

export const FONT = '"Trebuchet MS", "DejaVu Sans", "Liberation Sans", Arial, sans-serif';
export const SERIF = 'Georgia, "DejaVu Serif", "Liberation Serif", serif';

/** Text with a dark halo. size in px; align left|center|right. */
export function label(ctx, text, x, y, size, color, { align = 'left', weight = 'bold', font = FONT, halo = 'rgba(12,18,14,0.85)', base = 'middle' } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (halo) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, size / 5);
    ctx.strokeStyle = halo;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function textWidth(ctx, text, size, weight = 'bold', font = FONT) {
  ctx.font = `${weight} ${size}px ${font}`;
  return ctx.measureText(text).width;
}

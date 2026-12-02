// The tool belt along the bottom: the five hand tools with their keys, the can's water, the
// gardener's stamina, the cistern's reserve, and the End Day button.
import { CAN_MAX, CISTERN_MAX, CROPS, SPRING_TRICKLE, STAMINA_MAX, TOOLS } from '../config.js';
import { drawToolIcon } from '../art/icons.js';
import { box, label } from '../art/shapes.js';
import { END_DAY, TOOLBAR, toolSlot } from '../layout.js';

function gauge(ctx, x, y, w, text, value, max, color) {
  label(ctx, text, x, y, 16, '#f3ecd8');
  label(ctx, `${value}/${max}`, x + w, y, 16, color, { align: 'right' });
  box(ctx, x, y + 11, w, 12, 5, '#121816', '#3d4d47', 1.5);
  const fill = Math.round(((w - 4) * value) / max);
  if (fill > 0) box(ctx, x + 2, y + 13, fill, 8, 3, color, null);
}

export function drawToolbar(ctx, state) {
  box(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 10, '#1e2624', '#3d4d47', 2);
  TOOLS.forEach((tool, i) => {
    const r = toolSlot(i);
    const on = state.tool === tool.id;
    box(ctx, r.x, r.y, r.w, r.h, 8, on ? '#3d4a34' : '#26302c', on ? '#f2c94c' : '#3d4d47', on ? 3 : 1.5);
    drawToolIcon(ctx, tool.id, r.x + r.w / 2, r.y + 25, 1, CROPS[state.seedPick].color);
    label(ctx, tool.key, r.x + 8, r.y + 10, 13, '#f2c94c', { halo: null });
    label(ctx, tool.id === 'seed' ? CROPS[state.seedPick].name : tool.label, r.x + r.w / 2, r.y + r.h - 8, 12, '#f3ecd8', { align: 'center' });
  });
  const gx = toolSlot(TOOLS.length).x + 6;
  gauge(ctx, gx, TOOLBAR.y + 16, 150, 'Can', state.can, CAN_MAX, '#6cc3e8');
  gauge(ctx, gx + 168, TOOLBAR.y + 16, 150, 'Stamina', state.stamina, STAMINA_MAX, '#9ad35c');
  label(ctx, `Cistern ${state.cistern}/${CISTERN_MAX} · spring +${SPRING_TRICKLE}/night · R refills can`, gx, TOOLBAR.y + 56, 13, '#b9b29c', { weight: 'normal', halo: null });
  const tired = state.stamina === 0;
  box(ctx, END_DAY.x, END_DAY.y, END_DAY.w, END_DAY.h, 10, tired ? '#c4802a' : '#6a4a2a', '#f2c94c', 2.5);
  label(ctx, 'End Day', END_DAY.x + END_DAY.w / 2, END_DAY.y + 22, 19, '#fff4d8', { align: 'center' });
  label(ctx, 'Enter', END_DAY.x + END_DAY.w / 2, END_DAY.y + 43, 12, '#f2d9a0', { align: 'center', weight: 'normal', halo: null });
}

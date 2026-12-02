// Boot and the loop. A day is played by clicking bed columns with a tool; End Day runs the night,
// shows dusk and the tally over the panel, then fades in the next dawn.
//
// ?seed=N fixes the weather. ?shot=cover|growth|dusk|autumn stages that scene instead, paints
// it and sets window.__shotReady for a screenshot.
import { BED_COLS, BEDS, CROP_IDS, CROPS, VIEW } from './config.js';
import { dateLabel } from './calendar.js';
import { createWorld, buyCompost, buySelected, cycleSeed, endDay, refill, selectTool, sell, useTool } from './world.js';
import { createInput } from './input.js';
import { columnAt, hitTest } from './layout.js';
import { drawFrame } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const k = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * k)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * k)}px`;
}

function runShot(name) {
  const seed = Number.isInteger(seedParam) ? seedParam : undefined;
  const { state, ui } = stageShot(name, seed);
  let painted = 0;
  function paint() {
    drawFrame(ctx, state, ui);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 100000);
  const state = createWorld(seed);
  const ui = { mouse: null, hover: null, pour: 0, phase: 'day', phaseT: 0, tally: null, help: true, view: null };
  let last = performance.now();

  const announce = (text) => {
    status.textContent = text;
  };

  function use(bed, col) {
    const ev = useTool(state, bed, col);
    if (ev?.kind === 'pour') ui.pour = 1;
    announce(state.message || (ev ? `${ev.kind} bed ${bed + 1} column ${col + 1}` : ''));
  }

  function startNight() {
    if (ui.phase !== 'day') return;
    ui.view = structuredClone(state);
    ui.view.pops = [];
    ui.tally = endDay(state);
    ui.phase = 'dusk';
    ui.phaseT = 0;
    announce(`Night falls. ${ui.tally.grew} plants grew, ${ui.tally.ripened} ripened.`);
  }

  function wake() {
    ui.phase = 'dawn';
    ui.phaseT = 0;
    ui.view = null;
    announce(`Dawn: ${dateLabel(state.day)}, ${state.weather}.`);
  }

  function moveCursor(dx, dy) {
    const c = ui.hover ?? state.cursor;
    let bed = c.bed;
    let col = c.col + dx;
    if (col < 0 && bed % 2 === 1) { bed -= 1; col = BED_COLS - 1; }
    else if (col >= BED_COLS && bed % 2 === 0) { bed += 1; col = 0; }
    col = Math.max(0, Math.min(BED_COLS - 1, col));
    if (dy !== 0) bed = Math.max(0, Math.min(BEDS.length - 1, bed + dy * 2));
    ui.hover = { bed, col };
    ui.mouse = { x: BEDS[bed].x + col * 72 + 36, y: BEDS[bed].y + 18 };
  }

  function command(c) {
    if (ui.phase === 'dusk') {
      if (c.cmd === 'click' || c.cmd === 'endDay' || c.cmd === 'use') wake();
      return;
    }
    if (ui.help && (c.cmd === 'click' || c.cmd === 'help' || c.cmd === 'use')) {
      ui.help = false;
      return;
    }
    if (c.cmd === 'help') ui.help = true;
    else if (c.cmd === 'tool') selectTool(state, c.tool);
    else if (c.cmd === 'seedPrev') cycleSeed(state, -1);
    else if (c.cmd === 'seedNext') cycleSeed(state, 1);
    else if (c.cmd === 'refill') refill(state);
    else if (c.cmd === 'buy') buySelected(state);
    else if (c.cmd === 'buyCompost') buyCompost(state);
    else if (c.cmd === 'endDay') startNight();
    else if (c.cmd === 'move') moveCursor(c.dx, c.dy);
    else if (c.cmd === 'use' && ui.hover) use(ui.hover.bed, ui.hover.col);
    else if (c.cmd === 'click') {
      const hit = hitTest(c.x, c.y);
      if (!hit) return;
      if (hit.kind === 'column') use(hit.bed, hit.col);
      else if (hit.kind === 'tool') selectTool(state, hit.tool);
      else if (hit.kind === 'endDay') startNight();
      else if (hit.kind === 'packet') {
        if (state.seedPick === hit.id && state.tool === 'seed') buySelected(state, hit.id);
        state.seedPick = hit.id;
        selectTool(state, 'seed');
      } else if (hit.kind === 'crate') sell(state, hit.id, c.shift);
      else if (hit.kind === 'compostSack') buyCompost(state);
      else if (hit.kind === 'cistern') refill(state);
    }
    if (state.message) announce(state.message);
  }

  function point(p) {
    if (!p) {
      ui.mouse = null;
      ui.hover = null;
      return;
    }
    ui.mouse = p;
    ui.hover = columnAt(p.x, p.y);
  }

  createInput(canvas, command, point);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    ui.phaseT += dt;
    ui.pour = Math.max(0, ui.pour - dt * 1.6);
    for (const p of state.pops) p.t += dt;
    state.pops = state.pops.filter((p) => p.t < 1.6);
    if (ui.phase === 'dawn' && ui.phaseT > 0.8) ui.phase = 'day';
    drawFrame(ctx, ui.phase === 'dusk' ? ui.view : state, ui);
  }

  announce(`Mossbank Terraces. ${dateLabel(state.day)}. Seeds: ${CROP_IDS.filter((id) => state.seeds[id] > 0).map((id) => CROPS[id].name).join(', ')}.`);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', fitCanvas);
fitCanvas();
if (shot) runShot(shot);
else runGame();

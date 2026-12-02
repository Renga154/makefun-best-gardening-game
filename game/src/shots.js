// The staged screenshot scenes behind ?shot=NAME. Each plays the real rules forward from a fresh
// garden with the autopilot (every action goes through world.js like a click), stops on a fixed
// day and moment, and says where the gardener's hand is. Same seed, same frame.
import { TILE } from './config.js';
import { columnTiles, stageOf } from './garden.js';
import { clearDead, feedSoil, playDay, sellSurplus, sowPlan, waterThirsty } from './autopilot.js';
import { createWorld, endDay, selectTool, sell, useTool } from './world.js';
import { tileRect } from './layout.js';

export const SHOT_SEED = 7;

function playTo(state, day) {
  while (state.day < day) {
    playDay(state);
    endDay(state);
  }
}

function hand(bed, col, dy = 18) {
  const r = tileRect(bed, col, 0);
  return { x: r.x + TILE / 2, y: r.y + dy };
}

function harvestColumn(state, bed, col) {
  selectTool(state, 'sickle');
  return useTool(state, bed, col);
}

/** Pour on the thirstiest columns of one bed, left to right, until `count` pours. */
function waterBed(state, bed, cols) {
  selectTool(state, 'can');
  for (const col of cols) useTool(state, bed, col);
}

function ripeColumns(state) {
  const out = [];
  for (let bed = 0; bed < 4; bed += 1) for (let col = 0; col < 5; col += 1) if (columnTiles(state, bed, col).some((t) => stageOf(t) === 4 && !t.dead)) out.push({ bed, col });
  return out;
}

const SCENES = {
  /** Summer 9, mid-morning: one sunflower row cut and resown, half of the tomato bed watered, can pouring. */
  cover(state) {
    playTo(state, 20);
    harvestColumn(state, 0, 0);
    sell(state, 'sunflower');
    sell(state, 'sunflower');
    sellSurplus(state);
    clearDead(state);
    feedSoil(state);
    sowPlan(state);
    harvestColumn(state, 1, 0);
    waterBed(state, 1, [0, 1]);
    waterBed(state, 3, [3, 4]);
    selectTool(state, 'can');
    for (const p of state.pops) p.t = 0.35;
    return { hover: { bed: 1, col: 2 }, mouse: hand(1, 2, 58), pour: 0.8 };
  },
  /** Summer 12: three nights on, the tomato rows have ripened and one is being cut. */
  growth(state) {
    playTo(state, 23);
    sellSurplus(state);
    harvestColumn(state, 1, 2);
    sowPlan(state);
    feedSoil(state);
    waterThirsty(state, 9);
    selectTool(state, 'sickle');
    for (const p of state.pops) p.t = 0.3;
    return { hover: { bed: 1, col: 3 }, mouse: hand(1, 3, 30), pour: 0 };
  },
  /** The same day ends: dusk over the beds and the night's tally over the panel. */
  dusk(state) {
    playTo(state, 23);
    playDay(state);
    const before = structuredClone(state);
    before.pops = [];
    const tally = endDay(state);
    return { view: before, phase: 'dusk', phaseT: 1, tally, hover: null, mouse: null, pour: 0 };
  },
  /** Autumn 11: pumpkins, leeks, tomatoes and kale ripe together; a tomato row is cut, the next is in reach. */
  autumn(state) {
    playTo(state, 34);
    const tomatoes = ripeColumns(state).filter((c) => columnTiles(state, c.bed, c.col)[0].crop === 'tomato');
    const cut = tomatoes[tomatoes.length - 1];
    if (cut) harvestColumn(state, cut.bed, cut.col);
    sellSurplus(state);
    waterThirsty(state, 6);
    selectTool(state, 'sickle');
    for (const p of state.pops) p.t = 0.3;
    const at = tomatoes[0] ?? { bed: 1, col: 2 };
    return { hover: at, mouse: hand(at.bed, at.col, 34), pour: 0 };
  },
};

/** Stage scene `name` and return { state, ui } for the renderer. */
export function stageShot(name, seed = SHOT_SEED) {
  const state = createWorld(seed);
  const scene = (SCENES[name] ?? SCENES.cover)(state);
  const ui = { phase: 'day', phaseT: 0, tally: null, help: false, ...scene };
  return { state: scene.view ?? state, ui };
}

export const SHOT_NAMES = Object.keys(SCENES);

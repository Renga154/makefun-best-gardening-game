// Keyboard and mouse. Pointer positions are mapped from the page to the 1280 x 720 canvas;
// every key or click becomes a named command handed to the game loop.
import { VIEW } from './config.js';

const KEYS = {
  Digit1: { cmd: 'tool', tool: 'can' },
  Digit2: { cmd: 'tool', tool: 'seed' },
  Digit3: { cmd: 'tool', tool: 'sickle' },
  Digit4: { cmd: 'tool', tool: 'compost' },
  Digit5: { cmd: 'tool', tool: 'trowel' },
  KeyQ: { cmd: 'seedPrev' },
  KeyE: { cmd: 'seedNext' },
  KeyR: { cmd: 'refill' },
  KeyB: { cmd: 'buy' },
  KeyC: { cmd: 'buyCompost' },
  KeyH: { cmd: 'help' },
  Enter: { cmd: 'endDay' },
  Space: { cmd: 'use' },
  ArrowLeft: { cmd: 'move', dx: -1, dy: 0 },
  ArrowRight: { cmd: 'move', dx: 1, dy: 0 },
  ArrowUp: { cmd: 'move', dx: 0, dy: -1 },
  ArrowDown: { cmd: 'move', dx: 0, dy: 1 },
  KeyA: { cmd: 'move', dx: -1, dy: 0 },
  KeyD: { cmd: 'move', dx: 1, dy: 0 },
  KeyW: { cmd: 'move', dx: 0, dy: -1 },
  KeyS: { cmd: 'move', dx: 0, dy: 1 },
};

export function canvasPoint(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return { x: ((event.clientX - r.left) * VIEW.width) / r.width, y: ((event.clientY - r.top) * VIEW.height) / r.height };
}

/** onCommand(command) gets { cmd, ... }; onPoint(point|null) gets every pointer move. */
export function createInput(canvas, onCommand, onPoint) {
  window.addEventListener('keydown', (event) => {
    const k = KEYS[event.code];
    if (!k || event.repeat) return;
    event.preventDefault();
    onCommand({ ...k, shift: event.shiftKey });
  });
  canvas.addEventListener('pointermove', (event) => onPoint(canvasPoint(canvas, event)));
  canvas.addEventListener('pointerleave', () => onPoint(null));
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(canvas, event);
    onPoint(p);
    onCommand({ cmd: 'click', x: p.x, y: p.y, shift: event.shiftKey });
  });
}

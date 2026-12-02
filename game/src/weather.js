// Seeded, deterministic weather: each day's sky is a pure function of the garden seed and the day,
// so the 3-day forecast is always what will really happen.
import { WEATHER_ODDS } from './config.js';
import { seasonIndex } from './calendar.js';

function hash(seed, day) {
  let h = (seed ^ Math.imul(day + 1, 0x9e3779b1)) | 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function weatherFor(seed, day) {
  const odds = WEATHER_ODDS[seasonIndex(day)];
  let roll = hash(seed, day);
  for (const kind of Object.keys(odds)) {
    roll -= odds[kind];
    if (roll < 0) return kind;
  }
  return 'cloud';
}

export function forecast(seed, day, count = 3) {
  const days = [];
  for (let i = 1; i <= count; i += 1) days.push(weatherFor(seed, day + i));
  return days;
}

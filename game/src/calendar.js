// The almanac calendar: a day number from 0 becomes year, season and day of season.
import { DAYS_PER_SEASON, SEASONS } from './config.js';

export function seasonIndex(day) {
  return Math.floor(day / DAYS_PER_SEASON) % SEASONS.length;
}

export function dayOfSeason(day) {
  return (day % DAYS_PER_SEASON) + 1;
}

export function yearOf(day) {
  return Math.floor(day / (DAYS_PER_SEASON * SEASONS.length)) + 1;
}

export function daysLeftInSeason(day) {
  return DAYS_PER_SEASON - dayOfSeason(day);
}

/** "Summer 6 · Mid-Summer · Year 1" */
export function dateLabel(day) {
  const d = dayOfSeason(day);
  const s = SEASONS[seasonIndex(day)];
  const phase = d <= 4 ? `Early ${s}` : d <= 8 ? `Mid-${s}` : `Late ${s}`;
  return `${s} ${d} · ${phase} · Year ${yearOf(day)}`;
}

/** The first day number of the season `day` sits in. */
export function seasonStart(day) {
  return day - (day % DAYS_PER_SEASON);
}

export function inSeason(crop, day) {
  return crop.seasons.includes(seasonIndex(day));
}

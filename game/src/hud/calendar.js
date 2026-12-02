// The almanac strip across the top: today's date and sky, the whole season as 12 day cells (past
// days keep the weather they had, today is ringed, the next three show the forecast, later days
// show what ripens then) and the four season tabs.
import { DAYS_PER_SEASON, SEASONS } from '../config.js';
import { dayOfSeason, daysLeftInSeason, seasonIndex, seasonStart, yearOf } from '../calendar.js';
import { forecast } from '../weather.js';
import { ripeningByDay } from '../ripening.js';
import { drawWeather } from '../art/icons.js';
import { drawProduce } from '../art/plants.js';
import { box, label, SERIF } from '../art/shapes.js';
import { TOP_H } from '../layout.js';

export const SEASON_COLORS = ['#9ad35c', '#f2c230', '#e8862a', '#9fd4ee'];
const CELL = 46;
const CAL_X = 336;

export function drawCalendar(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, TOP_H);
  g.addColorStop(0, '#1b2420');
  g.addColorStop(1, '#24302b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, TOP_H);
  ctx.fillStyle = '#3d4d47';
  ctx.fillRect(0, TOP_H - 2, 1280, 2);

  const s = seasonIndex(state.day);
  label(ctx, `${SEASONS[s]} ${dayOfSeason(state.day)}`, 14, 24, 28, SEASON_COLORS[s], { font: SERIF });
  const d = dayOfSeason(state.day);
  const phase = d <= 4 ? 'Early' : d <= 8 ? 'Mid' : 'Late';
  label(ctx, `${phase} ${SEASONS[s].toLowerCase()} · Year ${yearOf(state.day)}`, 15, 50, 15, '#b9b29c', { weight: 'normal' });
  drawWeather(ctx, state.weather, 262, 26, 1.15);
  label(ctx, state.weather === 'heat' ? 'Heat' : state.weather[0].toUpperCase() + state.weather.slice(1), 262, 52, 14, '#f3ecd8', { align: 'center' });

  // the season, day by day
  const start = seasonStart(state.day);
  const ahead = forecast(state.seed, state.day);
  const ripen = ripeningByDay(state);
  for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
    const day = start + i;
    const x = CAL_X + i * CELL;
    const today = day === state.day;
    const past = day < state.day;
    const fc = day > state.day && day <= state.day + 3;
    box(ctx, x + 2, 5, CELL - 4, TOP_H - 12, 6, past ? '#1a211e' : fc ? '#28393a' : '#222c28', today ? '#f2c94c' : '#3d4d47', today ? 3 : 1.5);
    label(ctx, String(i + 1), x + 9, 15, 12, past ? '#7f8a80' : '#f3ecd8', { halo: null });
    if (past) {
      const w = state.history[day];
      if (w) {
        ctx.globalAlpha = 0.55;
        drawWeather(ctx, w, x + CELL / 2, 36, 0.8);
        ctx.globalAlpha = 1;
      }
    } else if (today) {
      drawWeather(ctx, state.weather, x + CELL / 2, 35, 0.95);
    } else if (fc) {
      drawWeather(ctx, ahead[day - state.day - 1], x + CELL / 2, 35, 0.85);
    }
    const crops = ripen.get(day);
    if (crops && !past) {
      const ids = [...crops].slice(0, 2);
      ids.forEach((id, k) => drawProduce(ctx, id, x + CELL - 12 - k * 13, fc || today ? 50 : 36, fc || today ? 6 : 9));
    }
  }

  // season tabs and the days left
  const tx = 904;
  for (let i = 0; i < SEASONS.length; i += 1) {
    const on = i === s;
    box(ctx, tx + i * 88, 6, 84, 26, 6, on ? SEASON_COLORS[i] : '#222c28', on ? '#f3ecd8' : '#3d4d47', on ? 2 : 1.5);
    label(ctx, SEASONS[i], tx + i * 88 + 42, 19, 15, on ? '#1b2420' : '#b9b29c', { align: 'center', halo: null });
  }
  const left = daysLeftInSeason(state.day);
  label(ctx, `${left} day${left === 1 ? '' : 's'} left in ${SEASONS[s]} · next: ${SEASONS[(s + 1) % 4]}`, tx + 2, 47, 15, '#f3ecd8', { weight: 'normal' });
}

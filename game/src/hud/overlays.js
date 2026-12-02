// What lies over the garden at the edges of the day: the dusk tint and the night's tally card
// (it sits over the panel, never over the beds), the dawn fade, and the how-to-play card.
import { SEASONS } from '../config.js';
import { dayOfSeason, seasonIndex } from '../calendar.js';
import { drawWeather } from '../art/icons.js';
import { box, label, SERIF } from '../art/shapes.js';
import { PANEL } from '../layout.js';
import { SEASON_COLORS } from './calendar.js';

const NAMES = { sun: 'Sun', cloud: 'Cloud', rain: 'Rain', heat: 'Heat', frost: 'Frost' };

export function drawDuskTint(ctx, amount) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, `rgba(60,36,100,${0.34 * amount})`);
  g.addColorStop(1, `rgba(230,120,60,${0.18 * amount})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 64, 912, 656);
}

export function drawDawnFade(ctx, amount) {
  ctx.fillStyle = `rgba(255,236,190,${0.5 * amount})`;
  ctx.fillRect(0, 0, 1280, 720);
}

function row(ctx, y, name, value, color = '#f3ecd8') {
  label(ctx, name, PANEL.x + 26, y, 17, '#d8d0b8', { weight: 'normal', halo: null });
  label(ctx, value, PANEL.x + PANEL.w - 26, y, 19, color, { align: 'right', halo: null });
}

/** The tally of the night just run; `day` is the day that ended. */
export function drawTallyCard(ctx, tally) {
  box(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10, 'rgba(24,20,36,0.96)', '#b58cd8', 2.5);
  const s = seasonIndex(tally.day);
  label(ctx, 'Nightfall', PANEL.x + PANEL.w / 2, PANEL.y + 34, 30, '#e8d8ff', { align: 'center', font: SERIF });
  label(ctx, `end of ${SEASONS[s]} ${dayOfSeason(tally.day)}`, PANEL.x + PANEL.w / 2, PANEL.y + 64, 17, SEASON_COLORS[s], { align: 'center' });
  let y = PANEL.y + 104;
  row(ctx, y, 'Harvested today', `${tally.harvested}`, '#f2c94c');
  row(ctx, (y += 32), 'Sold at market', `${tally.sold} for +${tally.earned}c`, '#f2c94c');
  row(ctx, (y += 32), 'Plants that grew', `${tally.grew}`, '#9ee08a');
  row(ctx, (y += 32), 'Ripened overnight', `${tally.ripened}`, '#9ee08a');
  row(ctx, (y += 32), 'Wilting (dry 2 nights)', `${tally.wilted}`, tally.wilted ? '#e8a080' : '#f3ecd8');
  row(ctx, (y += 32), 'Died of thirst', `${tally.died}`, tally.died ? '#e86a5a' : '#f3ecd8');
  if (tally.frost) row(ctx, (y += 32), 'Killed by frost', `${tally.frost}`, '#9fd4ee');
  y += 46;
  label(ctx, 'Tomorrow', PANEL.x + 26, y, 18, '#e8d8ff', { halo: null });
  drawWeather(ctx, tally.tomorrow, PANEL.x + 150, y, 1.2);
  label(ctx, NAMES[tally.tomorrow], PANEL.x + 178, y, 18, '#f3ecd8', { halo: null });
  y += 44;
  label(ctx, 'Then', PANEL.x + 26, y, 16, '#b9b29c', { weight: 'normal', halo: null });
  tally.outlook.forEach((w, i) => {
    drawWeather(ctx, w, PANEL.x + 120 + i * 70, y, 1);
    label(ctx, NAMES[w], PANEL.x + 120 + i * 70, y + 24, 12, '#d8d0b8', { align: 'center', weight: 'normal', halo: null });
  });
  y += 54;
  box(ctx, PANEL.x + 24, y, PANEL.w - 48, 1, 0, '#5a4a70', null);
  row(ctx, (y += 26), 'Coins in the purse', `${tally.coins}c`, '#f2c94c');
  row(ctx, (y += 30), 'Cistern at dawn', `${tally.cistern}/80`, '#6cc3e8');
  if (tally.newSeason >= 0) {
    const n = tally.newSeason;
    box(ctx, PANEL.x + 18, y + 22, PANEL.w - 36, 64, 8, 'rgba(0,0,0,0.25)', SEASON_COLORS[n], 2);
    label(ctx, `${SEASONS[n]} begins tomorrow`, PANEL.x + PANEL.w / 2, y + 42, 18, SEASON_COLORS[n], { align: 'center', halo: null });
    label(ctx, `${SEASONS[s]}-only crops now grow at half speed`, PANEL.x + PANEL.w / 2, y + 66, 13, '#d8d0b8', { align: 'center', weight: 'normal', halo: null });
  }
  label(ctx, 'Enter or click: wake at dawn', PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h - 24, 15, '#f2c94c', { align: 'center' });
}

const HELP = [
  'Click a bed column to use your tool on it.',
  '1 Can: +2 water to the 3 tiles. R refills it',
  '   from the cistern (rain and the spring fill it).',
  '2 Seeds: sow the picked packet (Q/E; B buys 5).',
  '   Click a packet to pick it, again to buy 5.',
  '3 Sickle: cut ripe crops into the crates.',
  '4 Compost: +2 soil. 5 Trowel: clear a column.',
  'Each night a crop drinks; dry two nights it',
  'wilts, three and it dies. Rich soil (4+) gives',
  'an extra crop; spent soil halves growth.',
  'Out of season a crop grows at half speed.',
  'Click a crate to sell (Shift: sell all).',
  'Prices dip as you sell and recover overnight.',
  'Enter ends the day. H shows this card.',
];

export function drawHelpCard(ctx) {
  box(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10, 'rgba(22,30,27,0.97)', '#86a65a', 2.5);
  label(ctx, 'Mossbank Terraces', PANEL.x + PANEL.w / 2, PANEL.y + 34, 26, '#9ad35c', { align: 'center', font: SERIF });
  label(ctx, 'a hillside allotment almanac', PANEL.x + PANEL.w / 2, PANEL.y + 62, 15, '#b9b29c', { align: 'center', weight: 'normal' });
  HELP.forEach((line, i) => label(ctx, line, PANEL.x + 16, PANEL.y + 98 + i * 28, 14, '#f3ecd8', { weight: 'normal', halo: null }));
  label(ctx, 'Press H or click to start gardening', PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h - 24, 15, '#f2c94c', { align: 'center' });
}

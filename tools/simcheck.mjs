// Dev check: play the autopilot forward and print the garden at each dawn (not part of the game).
// node tools/simcheck.mjs SEED UNTIL_DAY [FROM_DAY]
import { createWorld, endDay } from '../game/src/world.js';
import { playDay } from '../game/src/autopilot.js';
import { stageOf } from '../game/src/garden.js';
import { dateLabel } from '../game/src/calendar.js';

const seed = Number(process.argv[2] ?? 7);
const until = Number(process.argv[3] ?? 42);
const from = Number(process.argv[4] ?? 0);
const s = createWorld(seed);
const ch = { radish: 'r', pea: 'p', tomato: 't', sunflower: 's', pumpkin: 'P', leek: 'l', kale: 'k' };

function print() {
  console.log(`${s.day} ${dateLabel(s.day)} ${s.weather} coins ${s.coins} cis ${s.cistern} comp ${s.compost}`);
  console.log(' seeds', JSON.stringify(s.seeds), 'harv', JSON.stringify(s.harvest));
  for (let b = 0; b < 4; b++) {
    for (let r = 0; r < 3; r++) {
      let line = `  b${b + 1} `;
      for (let c = 0; c < 5; c++) {
        const t = s.tiles.find((x) => x.bed === b && x.col === c && x.row === r);
        line += (t.crop ? (t.dead ? 'XX' : ch[t.crop] + stageOf(t)) : '..') + (t.dry ? '!' : ' ') + t.moisture + ' ';
      }
      console.log(line);
    }
  }
}

while (s.day <= until) {
  if (s.day >= from) print();
  playDay(s);
  endDay(s);
}

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Renga154/makefun-best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Renga154/makefun-best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Mossbank Terraces

A hillside allotment almanac. Four raised beds on two mossy terraces, watered from a rain-fed
cistern, through four seasons of twelve days. Sow seven crops: radish, pea, tomato, sunflower,
pumpkin, leek and kale. Each one ripens on its own schedule, and some regrow while others give a
single harvest. Water and soil fertility carry over from night to night. Sell at a market whose
prices dip as you sell. Every plant, tool and panel is drawn in code on a canvas, with no image
files.

![cover](screenshots/1-cover.jpg)

## Run it

No build step, no dependencies: `node serve.ts`, then open http://localhost:8080 in desktop Chrome.

`?seed=N` fixes the weather; `?shot=cover|growth|dusk|autumn` shows the staged screenshot scenes
(real simulation played forward by the autopilot). `MAKEFUN_OUTPUT_DIR=out node main.ts` builds the dossier.

## How to play

- Each tool works on a whole bed column (3 tiles) and costs 1 of your 24 stamina for the day.
- Overnight a crop drinks its thirst from the soil. After two dry nights it wilts, and after a
  third it dies. Heat dries the soil, cloud cuts how much plants drink, and rain soaks every bed.
- Soil at 4/5 or more gives an extra crop. Spent soil halves growth, so compost it.
- A crop sown out of season grows at half speed. Out-of-season produce sells for 30 % more.
- The calendar strip shows past weather, a 3-day forecast and the days your rows will ripen.

## Controls

| Input | Action |
|---|---|
| Click a bed column | Use the current tool on it |
| 1–5 | Can, Seeds, Sickle, Compost, Trowel |
| Q / E, click a packet | Pick a seed (click it again or press B to buy 5) |
| R, click the cistern | Refill the can |
| C | Buy a sack of compost |
| Click a crate (Shift: all) | Sell produce |
| Arrows / WASD, Space | Move the column cursor, use the tool |
| Enter | End the day (and wake at dawn) |
| H | How-to-play card |

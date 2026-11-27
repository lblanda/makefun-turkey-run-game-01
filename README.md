# Gobble Run — A Turkey's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/lblanda/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/lblanda/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Run is a turkey escape game: Thanksgiving is coming, and one turkey has decided not to be dinner. Run from the farmyard, through the barn, and across the kitchen to the forest gate 1200 metres away — with the farmer sprinting right behind you the whole way.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network: the game is static files under `game/`.

## Play

- **Space / ↑ / W / click** — jump the fences, hay bales and ovens
- **↓ / S** — duck under the hanging carving knife
- **P** — pause · **M** — mute · **R** — run again from an end screen

Grab corn for points. Every stumble costs a heart and lets the farmer lunge closer — three stumbles, or letting him close the gap entirely, and you are caught. Reach the forest gate at 1200m to escape, with a 500-point escape bonus. The run gets faster and the obstacles denser as you move from the Farmyard to the Barn to the Kitchen, and your best score is kept in local storage.

## Screenshots

Four real renders of the game's own code, staged by `shots.js` through `?shot=`:

1. **1-title.jpg** — the title screen: the turkey waits at the fence while the farmer peeks in.
2. **2-chase.jpg** — mid-run in the farmyard: the HUD (score, distance, hearts), the farmer closing in after two stumbles, corn on the ground.
3. **3-kitchen.jpg** — the kitchen stage at 860m: tiled walls, the yard window, ovens and a hanging cleaver.
4. **4-caught.jpg** — the end screen after a careless run: caught, with the score and a restart.

## How it is built

Plain HTML, CSS and canvas JavaScript under `game/src/`, one file per job: the numbers and stages (`config.js`), the seeded random generator (`rng.js`), the turkey, the farmer, the obstacles and the rules (`world.js`), all the drawing — turkey, farmer, farm, kitchen, HUD and screens (`render.js`), synthesized WebAudio sound (`audio.js`), keyboard and mouse input (`input.js`), the staged screenshot scenes (`shots.js`), and the loop that wires it together (`main.js`). `main.ts` hands the game in to make.fun.

The screenshots in `screenshots/` are real renders of the game's own code, staged by `shots.js` through `?shot=title|chase|kitchen|end` — the same seed always gives the same frame.

---

Built for the [make.fun turkey escape game bounty](https://make.fun/bounty/turkey-run-game-01). Referral code: `3zwarjv0`.

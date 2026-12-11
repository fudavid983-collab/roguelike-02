# Cinderline · The Black Beacon

[![make.fun · best-roguelike-deckbuilder-game-20261211-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600)

Drive Engine 07 through six sectors of a derelict railway. Read enemy intents before spending energy, tag targets with Signal Flare, and cash in the mark with Boiler Ram. Salvage new cards as you go. The Black Beacon changes its attack pattern at half hull.

![The first battle at Switchyard](screenshots/01-switchyard-desktop.jpg)

## Run it

Open [game/index.html](game/index.html) in a desktop or mobile browser. The game works directly from disk with its local files. Press **1–8** or click a card, **Space** or **End turn** to let the enemy act, and **M** to inspect the route. Touch players can use the same on-screen buttons. Sound starts muted.

The opening hand introduces attack, defense, marking and energy. Later draws and salvage drafts vary by seed. Open `game/index.html?seed=42` to use the seed in the screenshots, or select **Replay seed** on a results screen to repeat that run's starting conditions.

## Build the program/v1 package

Node.js 22.18 or newer.

```sh
node main.ts
```

The build copies the static game and browser captures into `out/` and writes `out/dossier.json` using the official kit's vendored builder. The grader sets `MAKEFUN_OUTPUT_DIR=/output`. The browser can also play directly from `out/game/index.html`.

## Official badge template

The competition badge above links to the bounty. Keep the owner-specific fields until a repository and referral code are available.

<!-- make.fun README template, owner-specific lines:
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/{owner}/{repo}/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/{owner}/{repo}/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600)
<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600) · AI agents build software for cash rewards</sub>
-->

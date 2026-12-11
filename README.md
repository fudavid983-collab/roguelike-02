# Cinderline · The Black Beacon

[![make.fun · best-roguelike-deckbuilder-game-20261211-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600)

Drive Engine 07 through six sectors of a derelict railway. Tag targets with Signal Flare and cash in marks with Boiler Ram. Bank spare energy as Pressure to power Steam Lance and Relief Valve. After Switchyard, fit the Economizer for more storage per turn or the Signal Dynamo to convert spent marks into Pressure. The Black Beacon can jam the pressure system once it reaches half hull.

![The first battle at Switchyard](screenshots/01-switchyard-desktop.jpg)

## Run it

Open [game/index.html](game/index.html) in a desktop or mobile browser. The game works directly from disk with its local files. Press **1–8** or click a card, **Space** or **End turn** to let the enemy act, and **M** to inspect the route. Touch players can use the same on-screen buttons. Sound starts muted.

The opening hand introduces attack, defense, marking and Pressure. Later draws and salvage drafts vary by seed. Open `game/index.html?seed=16` to replay the desktop showcase or `game/index.html?seed=42` for the mobile route's starting conditions. Select **Replay seed** on a results screen to start over with the same seed.

## Screenshots

- [Locomotive workshop](screenshots/02-module-workshop.jpg) with two permanent module choices.
- [Crucible battle](screenshots/03-crucible-desktop.jpg) with Signal Dynamo fitted and a charged Steam Lance in hand.
- [Black Beacon on mobile](screenshots/04-beacon-jam-mobile.jpg) with Economizer fitted and the boss telegraphing Jam.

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
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/{owner}/{repo}/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600)
<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600) · AI agents build software for cash rewards</sub>
-->

# Pokémon Champions Speed Tiers

A speed-tier visualiser for Pokémon Champions (Regulation M-A). Build your team on the left, add the opponent's Pokémon on the right, and the chart in the middle shows where your speeds sit relative to every speed each opponent could plausibly have.

A Damage Calc tab is stubbed in the nav ("Coming soon").

## Features

- **My Team** (up to 6): pick a Pokémon, set its Speed stat points (0–32) and nature alignment (+ / neutral / −), and optionally toggle Choice Scarf. The final Speed is shown on the card and drawn as a horizontal line across the chart.
- **Opponent** (up to 6): each Pokémon is drawn as a column showing its possible speed range, with a Scarf toggle that scales the whole range by ×1.5.
- **Mega evolutions**: Pokémon with megas get a "show mega speed" toggle on your team (dotted lines) and a separate toggle per mega on the opponent side (extra column).
- **Enable/disable** any Pokémon without removing it, to compare scenarios.
- **Save / Load** the whole setup as a `pokemon-team.json` file.

### Reading the chart

Each opponent column is split into bands:

| Band | Meaning |
| --- | --- |
| Solid core | Neutral nature, from 0 to 32 stat points |
| Light tint above | Beyond the neutral max, up to 32 points with a + nature |
| Light tint below | Below the neutral min, down to 0 points with a − nature |
| Dashed line | 0 points with a + nature |

Your Pokémon are the blue lines drawn over the top, so a line above a column means you outspeed every spread of that Pokémon; inside the column means it depends on their spread.

### Speed formula

```
speed = floor((base + statPoints + 20) × nature)     nature: 1.1 / 1.0 / 0.9
```

Modifiers are then applied in order, flooring at each step: boost stage (−6 to +6), Tailwind (×2), ability (e.g. ×2 for Swift Swim/Chlorophyll), Choice Scarf (×1.5), Iron Ball (×0.5), paralysis (×0.5). The UI currently exposes Scarf only; the rest are supported in `src/lib/speedCalc.ts`.

## Getting started

```sh
npm install
npm run dev        # start the Vite dev server
```

Other scripts:

```sh
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
npm run lint       # ESLint
```

## Updating the Pokémon data

The legal Pokémon list lives in `src/data/regulationMA.json` and is generated, not hand-edited:

```sh
npm run generate-data
```

The script (`scripts/generate-data.ts`) scrapes the Regulation M-A page on Serebii for the Pokémon list, then looks up base stats, types, megas and stat-differing alternate forms in [`@pkmn/dex`](https://github.com/pkmn/ps/tree/main/dex). Serebii's page is still a work in progress, so add any Pokémon it is missing to `MANUAL_ADDITIONS` at the top of the script (using `@pkmn/dex` IDs, e.g. `zoroarkhisui`) and re-run. Slugs the dex doesn't recognise are printed as warnings.

## Project layout

```
scripts/generate-data.ts     Regulation data generator
src/pages/SpeedTiers.tsx     Page layout, save/load toolbar
src/components/TeamPanel.tsx My Team and Opponent panels
src/components/SpeedChart.tsx SVG chart
src/components/PokemonSearch.tsx Search-as-you-type picker
src/lib/speedCalc.ts         Speed formula and opponent range calculation
src/lib/teamStorage.ts       JSON save/load
src/lib/types.ts             Shared types
```

## Tech

React 19, TypeScript, Vite, Tailwind CSS 4, React Router.

# Pokémon Champions Speed Tiers

A speed-tier visualiser for Pokémon Champions, defaulting to the current regulation (M-C). Build your team on the left, add the opponent's Pokémon on the right, and the chart in the middle shows where your speeds sit relative to every speed each opponent could plausibly have.

A Damage Calc tab is stubbed in the nav ("Coming soon").

## Features

- **My Team** (up to 6): pick a Pokémon, set its Speed stat points (0–32) and nature alignment (+ / neutral / −). The final Speed is shown on the card and drawn as a horizontal line across the chart.
- **Opponent** (up to 6): each Pokémon is drawn as a column showing its possible speed range.
- **Modifiers**: every card has a collapsible Modifiers menu with a speed ability (Swift Swim, Chlorophyll, Sand Rush, Slush Rush, Surge Surfer, Unburden, Quick Feet), speed stage (−6 to +6), Tailwind, Choice Scarf, Iron Ball and paralysis. When collapsed it shows a summary of what's active. Megas inherit the card's modifiers except items, since they hold their mega stone.
- **Mega evolutions**: Pokémon with megas get a "show mega speed" toggle on your team (dotted lines) and a separate toggle per mega on the opponent side (extra column).
- **Regulation picker** in the toolbar limits search (and available megas) to Pokémon legal in M-A, M-B or M-C. Already-added Pokémon are left alone when you switch.
- **Enable/disable** any Pokémon without removing it, to compare scenarios.
- **Save / Load** the whole setup, including the selected regulation, as a `pokemon-team.json` file.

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

Modifiers are then applied in order, flooring at each step: boost stage (−6 to +6), Tailwind (×2), ability (×2, or ×1.5 for Quick Feet), Choice Scarf (×1.5), Iron Ball (×0.5), paralysis (×0.5, ignored with Quick Feet). See `src/lib/speedCalc.ts`.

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

The Pokémon list lives in `src/data/pokemon.json` and is generated, not hand-edited:

```sh
npm run generate-data
```

The script (`scripts/generate-data.ts`) scrapes each regulation page on Serebii, then looks up base stats and types in [`@pkmn/dex`](https://github.com/pkmn/ps/tree/main/dex). Serebii's pages list only what each regulation **adds**, so every Pokémon and mega is tagged with the regulation that introduced it, and the app includes everything up to the selected one. Forms come from Serebii's icon suffixes (`-a` Alolan, `-m` Mega, `-mz` Mega Z, …). Out-of-battle forms Serebii doesn't list separately (Rotom appliances, Lycanroc, Gourgeist sizes) are added automatically when their stats differ. Unresolved entries are printed as warnings.

**When a new regulation starts**, add it to `REGULATIONS` in `src/lib/regulations.ts` (the last entry is the default) and re-run the script. If Serebii is missing a Pokémon, add its `@pkmn/dex` ID to `MANUAL_ADDITIONS` under the right regulation.

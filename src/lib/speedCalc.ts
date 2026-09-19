import type { Alignment, SpeedModifiers, SpeedRange } from './types';

export const ALIGNMENT_MOD: Record<Alignment, number> = {
  plus: 1.1,
  neutral: 1.0,
  minus: 0.9,
};

// Boost stage multipliers: [numerator, denominator]
// -6=2/8, -5=2/7, -4=2/6, -3=2/5, -2=2/4, -1=2/3, 0=1, +1=3/2 ... +6=8/2
const BOOST_MOD: [number, number][] = [
  [2, 8], [2, 7], [2, 6], [2, 5], [2, 4], [2, 3],
  [1, 1],
  [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2],
];

function applyBoostStage(speed: number, stage: number): number {
  const [num, den] = BOOST_MOD[stage + 6];
  return Math.floor((speed * num) / den);
}

export function baseSpeed(base: number, statPoints: number, alignment: Alignment): number {
  return Math.floor((base + statPoints + 20) * ALIGNMENT_MOD[alignment]);
}

export function applyModifiers(speed: number, mods: SpeedModifiers): number {
  let s = applyBoostStage(speed, mods.boostStage);
  if (mods.tailwind) s = Math.floor(s * 2);
  if (mods.abilityMod !== 1) s = Math.floor(s * mods.abilityMod);
  if (mods.choiceScarf) s = Math.floor(s * 1.5);
  if (mods.ironBall) s = Math.floor(s * 0.5);
  if (mods.paralysis) s = Math.floor(s * 0.5);
  return s;
}

export function calcMySpeed(
  base: number,
  statPoints: number,
  alignment: Alignment,
  mods: SpeedModifiers,
): number {
  return applyModifiers(baseSpeed(base, statPoints, alignment), mods);
}

export function calcSpeedRange(base: number, choiceScarf = false): SpeedRange {
  const scarf = (n: number) => choiceScarf ? Math.floor(n * 1.5) : n;
  return {
    minMinus:   scarf(Math.floor((base + 20) * 0.9)),
    minNeutral: scarf(base + 20),
    minPlus:    scarf(Math.floor((base + 20) * 1.1)),
    maxNeutral: scarf(base + 52),
    maxPlus:    scarf(Math.floor((base + 52) * 1.1)),
  };
}

export const DEFAULT_MODIFIERS: SpeedModifiers = {
  boostStage: 0,
  tailwind: false,
  abilityMod: 1,
  choiceScarf: false,
  ironBall: false,
  paralysis: false,
};

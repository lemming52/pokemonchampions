import type { Alignment, OpponentPokemon, SpeedAbility, SpeedModifiers, SpeedRange } from './types';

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

export const SPEED_ABILITIES: Record<SpeedAbility, { label: string; condition?: string; mod: number }> = {
  none:        { label: 'No speed ability', mod: 1 },
  swiftswim:   { label: 'Swift Swim',   condition: 'rain',     mod: 2 },
  chlorophyll: { label: 'Chlorophyll',  condition: 'sun',      mod: 2 },
  sandrush:    { label: 'Sand Rush',    condition: 'sand',     mod: 2 },
  slushrush:   { label: 'Slush Rush',   condition: 'snow',     mod: 2 },
  surgesurfer: { label: 'Surge Surfer', condition: 'E-Terrain', mod: 2 },
  unburden:    { label: 'Unburden',     condition: 'item used', mod: 2 },
  quickfeet:   { label: 'Quick Feet',   condition: 'statused', mod: 1.5 },
};

export function applyModifiers(speed: number, mods: SpeedModifiers): number {
  // `ability` is missing in teams saved before abilities were selectable
  const ability = mods.ability ?? 'none';
  let s = applyBoostStage(speed, mods.boostStage);
  if (mods.tailwind) s = Math.floor(s * 2);
  if (ability !== 'none') s = Math.floor(s * SPEED_ABILITIES[ability].mod);
  if (mods.choiceScarf) s = Math.floor(s * 1.5);
  if (mods.ironBall) s = Math.floor(s * 0.5);
  if (mods.paralysis && ability !== 'quickfeet') s = Math.floor(s * 0.5);
  return s;
}

/** Megas hold their mega stone, so item modifiers don't apply. */
export function megaModifiers(mods: SpeedModifiers): SpeedModifiers {
  return { ...mods, choiceScarf: false, ironBall: false };
}

export function calcMySpeed(
  base: number,
  statPoints: number,
  alignment: Alignment,
  mods: SpeedModifiers,
): number {
  return applyModifiers(baseSpeed(base, statPoints, alignment), mods);
}

export function calcSpeedRange(base: number, mods: SpeedModifiers = DEFAULT_MODIFIERS): SpeedRange {
  const apply = (n: number) => applyModifiers(n, mods);
  return {
    minMinus:   apply(baseSpeed(base, 0, 'minus')),
    minNeutral: apply(baseSpeed(base, 0, 'neutral')),
    minPlus:    apply(baseSpeed(base, 0, 'plus')),
    maxNeutral: apply(baseSpeed(base, 32, 'neutral')),
    maxPlus:    apply(baseSpeed(base, 32, 'plus')),
  };
}

/** Recompute an opponent's ranges (and its megas') from its modifiers. */
export function withOpponentRanges(p: OpponentPokemon): OpponentPokemon {
  return {
    ...p,
    effectiveRange: calcSpeedRange(p.baseStats.speed, p.modifiers),
    megaForms: p.megaForms.map(m => ({
      ...m,
      effectiveRange: calcSpeedRange(m.baseStats.speed, megaModifiers(p.modifiers)),
    })),
  };
}

/** Summary of non-default modifiers, e.g. "Scarf · +1 · Swift Swim". */
export function describeModifiers(mods: SpeedModifiers): string {
  const parts: string[] = [];
  const ability = mods.ability ?? 'none';
  if (mods.boostStage !== 0) parts.push(mods.boostStage > 0 ? `+${mods.boostStage}` : `${mods.boostStage}`);
  if (ability !== 'none') parts.push(SPEED_ABILITIES[ability].label);
  if (mods.tailwind) parts.push('Tailwind');
  if (mods.choiceScarf) parts.push('Scarf');
  if (mods.ironBall) parts.push('Iron Ball');
  if (mods.paralysis) parts.push('Para');
  return parts.join(' · ');
}

export const DEFAULT_MODIFIERS: SpeedModifiers = {
  boostStage: 0,
  tailwind: false,
  ability: 'none',
  choiceScarf: false,
  ironBall: false,
  paralysis: false,
};

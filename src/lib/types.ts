import type { Regulation } from './regulations';

export type Alignment = 'plus' | 'neutral' | 'minus';

export interface BaseStats {
  hp: number;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
}

export interface MegaFormData {
  name: string;
  slug: string;
  baseStats: BaseStats;
  regulation: Regulation; // first regulation it's usable in
}

export interface PokemonData {
  name: string;
  slug: string;
  types: string[];
  baseStats: BaseStats;
  regulation: Regulation; // first regulation it's usable in
  megaForms?: MegaFormData[];
}

export type SpeedAbility =
  'none' | 'swiftswim' | 'chlorophyll' | 'sandrush' | 'slushrush' | 'surgesurfer' | 'unburden' | 'quickfeet';

export interface SpeedModifiers {
  boostStage: number;   // -6 to +6
  tailwind: boolean;    // ×2
  ability: SpeedAbility; // see SPEED_ABILITIES
  choiceScarf: boolean; // ×1.5
  ironBall: boolean;    // ×0.5
  paralysis: boolean;   // ×0.5
}

export interface SpeedRange {
  minMinus: number;    // 0 SP, −nature  (absolute floor)
  minNeutral: number;  // 0 SP, neutral  (lower solid boundary)
  minPlus: number;     // 0 SP, +nature  (marker line inside solid)
  maxNeutral: number;  // 32 SP, neutral (upper solid boundary)
  maxPlus: number;     // 32 SP, +nature (absolute ceiling)
}

export interface SpeedConstraint {
  type: 'faster_than' | 'slower_than';
  targetId: string;
}

// ── My Team ───────────────────────────────────────────────────────────────────

export interface MyPokemon {
  id: string;
  name: string;
  slug: string;
  baseStats: BaseStats;
  statPoints: number;
  alignment: Alignment;
  modifiers: SpeedModifiers;
  speed: number;       // computed
  enabled: boolean;
  megaForms: MegaFormData[];
  megaEnabled: boolean; // show dotted mega speed lines
}

// ── Opponent ──────────────────────────────────────────────────────────────────

export interface OpponentMegaForm {
  slug: string;
  name: string;
  baseStats: BaseStats;
  effectiveRange: SpeedRange; // uses the parent's modifiers, minus items
  enabled: boolean;
}

export interface OpponentPokemon {
  id: string;
  name: string;
  slug: string;
  baseStats: BaseStats;
  constraints: SpeedConstraint[];
  effectiveRange: SpeedRange;
  enabled: boolean;
  modifiers: SpeedModifiers;
  megaForms: OpponentMegaForm[];
}

export interface Team {
  regulation?: Regulation; // absent in files saved before regulations were selectable
  myTeam: MyPokemon[];
  opponentTeam: OpponentPokemon[];
}

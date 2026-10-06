import type { OpponentPokemon, Team } from './types';
import { DEFAULT_MODIFIERS, withOpponentRanges } from './speedCalc';

// Files saved before opponent modifiers existed only have a `choiceScarf` flag.
type LegacyOpponent = Omit<OpponentPokemon, 'modifiers'> & { modifiers?: OpponentPokemon['modifiers']; choiceScarf?: boolean };

function migrateOpponent(p: LegacyOpponent): OpponentPokemon {
  const { choiceScarf, ...rest } = p;
  const modifiers = p.modifiers ?? { ...DEFAULT_MODIFIERS, choiceScarf: choiceScarf ?? false };
  return withOpponentRanges({ ...rest, modifiers });
}

export function saveTeam(team: Team): void {
  const blob = new Blob([JSON.stringify(team, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pokemon-team.json';
  a.click();
  URL.revokeObjectURL(url);
}

export function loadTeam(): Promise<Team | null> {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) { resolve(null); return; }
      try {
        const text = await file.text();
        const team = JSON.parse(text) as Team;
        if (team.opponentTeam) team.opponentTeam = team.opponentTeam.map(migrateOpponent);
        resolve(team);
      } catch {
        resolve(null);
      }
    };
    input.click();
  });
}

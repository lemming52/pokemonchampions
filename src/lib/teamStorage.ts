import type { Team } from './types';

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
        resolve(JSON.parse(text) as Team);
      } catch {
        resolve(null);
      }
    };
    input.click();
  });
}

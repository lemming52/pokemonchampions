import { useMemo, useState } from 'react';
import { MyTeamPanel, OpponentPanel } from '../components/TeamPanel';
import { SpeedChart } from '../components/SpeedChart';
import type { MyPokemon, OpponentPokemon } from '../lib/types';
import { saveTeam, loadTeam } from '../lib/teamStorage';
import { REGULATIONS, CURRENT_REGULATION, type Regulation } from '../lib/regulations';
import { pokemonForRegulation } from '../lib/pokedex';

export default function SpeedTiers() {
  const [myTeam, setMyTeam] = useState<MyPokemon[]>([]);
  const [opponentTeam, setOpponentTeam] = useState<OpponentPokemon[]>([]);
  const [regulation, setRegulation] = useState<Regulation>(CURRENT_REGULATION);
  const pokemon = useMemo(() => pokemonForRegulation(regulation), [regulation]);

  async function handleLoad() {
    const team = await loadTeam();
    if (team?.myTeam) setMyTeam(team.myTeam);
    if (team?.opponentTeam) setOpponentTeam(team.opponentTeam);
    if (team?.regulation && REGULATIONS.includes(team.regulation)) setRegulation(team.regulation);
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 49px)' }}>
      {/* Toolbar */}
      <div
        className="flex justify-end gap-2 px-4 py-2 shrink-0"
        style={{ background: 'white', borderBottom: '1px solid #e2e8f0' }}
      >
        <label className="flex items-center gap-1.5 mr-auto text-xs" style={{ color: '#64748b' }}>
          Regulation
          <select
            value={regulation}
            onChange={e => setRegulation(e.target.value as Regulation)}
            className="rounded px-2 py-1 text-xs outline-none"
            style={{ border: '1px solid #e2e8f0', color: '#0f172a', background: 'white' }}
          >
            {REGULATIONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <button
          onClick={handleLoad}
          className="text-xs px-3 py-1 rounded transition-colors hover:bg-slate-100"
          style={{ border: '1px solid #e2e8f0', color: '#64748b' }}
        >
          Load
        </button>
        <button
          onClick={() => saveTeam({ regulation, myTeam, opponentTeam })}
          className="text-xs px-3 py-1 rounded transition-colors hover:bg-slate-100"
          style={{ border: '1px solid #e2e8f0', color: '#64748b' }}
        >
          Save
        </button>
      </div>

      {/* Three-column layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* My Team */}
        <div
          className="shrink-0 overflow-y-auto p-4"
          style={{ width: 220, borderRight: '1px solid #e2e8f0', background: 'white' }}
        >
          <MyTeamPanel pokemon={pokemon} team={myTeam} onChange={setMyTeam} />
        </div>

        {/* Chart */}
        <div className="flex-1 overflow-y-auto p-4" style={{ background: '#f8fafc' }}>
          <SpeedChart myTeam={myTeam} opponentTeam={opponentTeam} />
        </div>

        {/* Opponent */}
        <div
          className="shrink-0 overflow-y-auto p-4"
          style={{ width: 220, borderLeft: '1px solid #e2e8f0', background: 'white' }}
        >
          <OpponentPanel pokemon={pokemon} team={opponentTeam} onChange={setOpponentTeam} />
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { MyTeamPanel, OpponentPanel } from '../components/TeamPanel';
import { SpeedChart } from '../components/SpeedChart';
import type { MyPokemon, OpponentPokemon } from '../lib/types';
import { saveTeam, loadTeam } from '../lib/teamStorage';

export default function SpeedTiers() {
  const [myTeam, setMyTeam] = useState<MyPokemon[]>([]);
  const [opponentTeam, setOpponentTeam] = useState<OpponentPokemon[]>([]);

  async function handleLoad() {
    const team = await loadTeam();
    if (team?.myTeam) setMyTeam(team.myTeam);
    if (team?.opponentTeam) setOpponentTeam(team.opponentTeam);
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 49px)' }}>
      {/* Toolbar */}
      <div
        className="flex justify-end gap-2 px-4 py-2 shrink-0"
        style={{ background: 'white', borderBottom: '1px solid #e2e8f0' }}
      >
        <button
          onClick={handleLoad}
          className="text-xs px-3 py-1 rounded transition-colors hover:bg-slate-100"
          style={{ border: '1px solid #e2e8f0', color: '#64748b' }}
        >
          Load
        </button>
        <button
          onClick={() => saveTeam({ myTeam, opponentTeam })}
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
          <MyTeamPanel team={myTeam} onChange={setMyTeam} />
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
          <OpponentPanel team={opponentTeam} onChange={setOpponentTeam} />
        </div>
      </div>
    </div>
  );
}

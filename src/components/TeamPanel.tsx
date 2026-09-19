import { PokemonSearch } from './PokemonSearch';
import type {
  MyPokemon, OpponentPokemon, Alignment, PokemonData, OpponentMegaForm,
} from '../lib/types';
import { calcMySpeed, calcSpeedRange, DEFAULT_MODIFIERS } from '../lib/speedCalc';
import { OPP_COLORS, MINE_COLOR } from '../lib/colors';

// ── Shared ────────────────────────────────────────────────────────────────────

function Checkbox({
  checked, onChange, label, color,
}: { checked: boolean; onChange: (v: boolean) => void; label?: string; color: string }) {
  return (
    <label className="flex items-center gap-1 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        style={{ accentColor: color }}
        className="cursor-pointer"
      />
      {label && <span className="text-xs" style={{ color }}>{label}</span>}
    </label>
  );
}

// ── My Team ──────────────────────────────────────────────────────────────────

interface MyTeamPanelProps {
  team: MyPokemon[];
  onChange: (team: MyPokemon[]) => void;
}

export function MyTeamPanel({ team, onChange }: MyTeamPanelProps) {
  function add(data: PokemonData) {
    if (team.length >= 6) return;
    const statPoints = 0;
    const alignment: Alignment = 'neutral';
    const mods = { ...DEFAULT_MODIFIERS };
    onChange([...team, {
      id: crypto.randomUUID(),
      name: data.name,
      slug: data.slug,
      baseStats: data.baseStats,
      statPoints,
      alignment,
      modifiers: mods,
      speed: calcMySpeed(data.baseStats.speed, statPoints, alignment, mods),
      enabled: true,
      megaForms: data.megaForms ?? [],
      megaEnabled: (data.megaForms?.length ?? 0) > 0,
    }]);
  }

  function patch(id: string, changes: Partial<MyPokemon>) {
    onChange(team.map(p => {
      if (p.id !== id) return p;
      const u = { ...p, ...changes };
      return { ...u, speed: calcMySpeed(u.baseStats.speed, u.statPoints, u.alignment, u.modifiers) };
    }));
  }

  function patchMod(id: string, modChanges: Partial<MyPokemon['modifiers']>) {
    onChange(team.map(p => {
      if (p.id !== id) return p;
      const u = { ...p, modifiers: { ...p.modifiers, ...modChanges } };
      return { ...u, speed: calcMySpeed(u.baseStats.speed, u.statPoints, u.alignment, u.modifiers) };
    }));
  }

  function remove(id: string) {
    onChange(team.filter(p => p.id !== id));
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">My Team</h2>

      {team.map(p => (
        <div
          key={p.id}
          className="rounded-lg p-3"
          style={{
            background: p.enabled ? '#eff6ff' : '#f8fafc',
            border: '1px solid #bfdbfe',
            borderLeft: `3px solid ${p.enabled ? MINE_COLOR : '#cbd5e1'}`,
            opacity: p.enabled ? 1 : 0.6,
          }}
        >
          {/* Header row */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Checkbox
                checked={p.enabled}
                onChange={v => patch(p.id, { enabled: v })}
                color={MINE_COLOR}
              />
              <span
                className="text-sm font-semibold leading-tight truncate"
                style={{ color: p.enabled ? MINE_COLOR : '#94a3b8' }}
              >{p.name}</span>
            </div>
            <div className="flex items-center gap-2 ml-2 shrink-0">
              <span className="text-base font-bold tabular-nums" style={{ color: '#1d4ed8' }}>
                {p.speed}
              </span>
              <button
                onClick={() => remove(p.id)}
                className="text-xs leading-none text-slate-400 hover:text-slate-600"
                aria-label="Remove"
              >✕</button>
            </div>
          </div>

          {/* Controls */}
          <select
            value={p.alignment}
            onChange={e => patch(p.id, { alignment: e.target.value as Alignment })}
            className="w-full rounded px-2 py-1 text-xs mb-2 outline-none"
            style={{ background: 'white', border: '1px solid #bfdbfe', color: '#1e40af' }}
          >
            <option value="plus">+ Speed alignment</option>
            <option value="neutral">Neutral alignment</option>
            <option value="minus">− Speed alignment</option>
          </select>

          <div className="flex items-center gap-2">
            <span className="text-xs shrink-0 text-slate-400">Pts</span>
            <input
              type="range" min={0} max={32} value={p.statPoints}
              onChange={e => patch(p.id, { statPoints: Number(e.target.value) })}
              className="flex-1"
              style={{ accentColor: MINE_COLOR }}
            />
            <span className="text-xs tabular-nums w-5 text-right text-slate-500">{p.statPoints}</span>
          </div>

          {/* Item modifiers */}
          <div className="flex items-center gap-3 mt-2">
            <label
              className="flex items-center gap-1.5 cursor-pointer select-none"
              title="Choice Scarf: ×1.5 speed"
            >
              <input
                type="checkbox"
                checked={p.modifiers.choiceScarf}
                onChange={e => patchMod(p.id, { choiceScarf: e.target.checked })}
                style={{ accentColor: '#f59e0b' }}
                className="cursor-pointer"
              />
              <span className="text-xs font-medium" style={{ color: '#b45309' }}>Scarf</span>
            </label>
          </div>

          {/* Mega section */}
          {p.megaForms.length > 0 && (
            <div className="mt-2 pt-2" style={{ borderTop: '1px dashed #bfdbfe' }}>
              <Checkbox
                checked={p.megaEnabled}
                onChange={v => patch(p.id, { megaEnabled: v })}
                label={`Show mega speed${p.megaForms.length > 1 ? 's' : ''}`}
                color="#6366f1"
              />
            </div>
          )}
        </div>
      ))}

      {team.length < 6 && (
        <PokemonSearch onSelect={add} placeholder="Add to my team…" />
      )}
    </div>
  );
}

// ── Opponent ──────────────────────────────────────────────────────────────────

interface OpponentPanelProps {
  team: OpponentPokemon[];
  onChange: (team: OpponentPokemon[]) => void;
}

export function OpponentPanel({ team, onChange }: OpponentPanelProps) {
  function add(data: PokemonData) {
    if (team.length >= 6) return;
    const megaForms: OpponentMegaForm[] = (data.megaForms ?? []).map(m => ({
      slug: m.slug,
      name: m.name,
      baseStats: m.baseStats,
      effectiveRange: calcSpeedRange(m.baseStats.speed),
      enabled: false,
      choiceScarf: false,
    }));
    onChange([...team, {
      id: crypto.randomUUID(),
      name: data.name,
      slug: data.slug,
      baseStats: data.baseStats,
      constraints: [],
      effectiveRange: calcSpeedRange(data.baseStats.speed),
      enabled: true,
      choiceScarf: false,
      megaForms,
    }]);
  }

  function patchOpponent(id: string, changes: Partial<OpponentPokemon>) {
    onChange(team.map(p => {
      if (p.id !== id) return p;
      const u = { ...p, ...changes };
      // recompute range if scarf changed
      if ('choiceScarf' in changes) {
        u.effectiveRange = calcSpeedRange(u.baseStats.speed, u.choiceScarf);
      }
      return u;
    }));
  }

  function patchMega(id: string, megaSlug: string, megaChanges: Partial<OpponentMegaForm>) {
    onChange(team.map(p => {
      if (p.id !== id) return p;
      return {
        ...p,
        megaForms: p.megaForms.map(m => {
          if (m.slug !== megaSlug) return m;
          const u = { ...m, ...megaChanges };
          if ('choiceScarf' in megaChanges) {
            u.effectiveRange = calcSpeedRange(u.baseStats.speed, u.choiceScarf);
          }
          return u;
        }),
      };
    }));
  }

  function remove(id: string) {
    onChange(team.filter(p => p.id !== id));
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-right text-slate-400">Opponent</h2>

      {team.map((p, i) => {
        const { main, tint } = OPP_COLORS[i % OPP_COLORS.length];
        const { minMinus, maxPlus, minNeutral, maxNeutral } = p.effectiveRange;
        return (
          <div
            key={p.id}
            className="rounded-lg overflow-hidden"
            style={{
              border: `1px solid ${tint}`,
              borderRight: `3px solid ${main}`,
              opacity: (p.enabled || p.megaForms.some(m => m.enabled)) ? 1 : 0.55,
            }}
          >
            {/* Base form row */}
            <div
              className="p-3"
              style={{ background: p.enabled ? tint + '30' : '#f8fafc' }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => remove(p.id)}
                    className="text-xs leading-none text-slate-400 hover:text-slate-600"
                    aria-label="Remove"
                  >✕</button>
                  <Checkbox
                    checked={p.enabled}
                    onChange={v => patchOpponent(p.id, { enabled: v })}
                    color={main}
                  />
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <label
                      className="flex items-center gap-1 cursor-pointer select-none"
                      title="Choice Scarf: ×1.5 speed"
                    >
                      <input
                        type="checkbox"
                        checked={p.choiceScarf}
                        onChange={e => patchOpponent(p.id, { choiceScarf: e.target.checked })}
                        style={{ accentColor: '#f59e0b' }}
                        className="cursor-pointer"
                      />
                      <span className="text-xs font-medium" style={{ color: '#b45309' }}>Scarf</span>
                    </label>
                    <div className="text-sm font-semibold" style={{ color: main }}>{p.name}</div>
                  </div>
                  <div
                    className="text-xs tabular-nums mt-0.5 leading-relaxed"
                    style={{ color: main, opacity: 0.75 }}
                  >
                    <span title="Min −nature">{minMinus}</span>
                    <span className="mx-0.5 opacity-40">·</span>
                    <span title="Neutral range">{minNeutral}–{maxNeutral}</span>
                    <span className="mx-0.5 opacity-40">·</span>
                    <span title="Max +nature">{maxPlus}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mega sub-sections */}
            {p.megaForms.map(m => {
              const mr = m.effectiveRange;
              return (
                <div
                  key={m.slug}
                  className="px-3 py-2 flex items-start justify-between"
                  style={{
                    background: m.enabled ? tint + '20' : '#f8fafc',
                    borderTop: `1px dashed ${tint}`,
                  }}
                >
                  <Checkbox
                    checked={m.enabled}
                    onChange={v => patchMega(p.id, m.slug, { enabled: v })}
                    color={main}
                  />
                  <div className="text-right">
                    <div className="text-xs font-semibold" style={{ color: main }}>{m.name}</div>
                    <div
                      className="text-xs tabular-nums mt-0.5"
                      style={{ color: main, opacity: 0.65 }}
                    >
                      {mr.minMinus}
                      <span className="mx-0.5 opacity-40">·</span>
                      {mr.minNeutral}–{mr.maxNeutral}
                      <span className="mx-0.5 opacity-40">·</span>
                      {mr.maxPlus}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}

      {team.length < 6 && (
        <PokemonSearch onSelect={add} placeholder="Add opponent…" />
      )}
    </div>
  );
}

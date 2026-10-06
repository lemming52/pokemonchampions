import type { SpeedAbility, SpeedModifiers } from '../lib/types';
import { SPEED_ABILITIES, describeModifiers } from '../lib/speedCalc';

interface Props {
  modifiers: SpeedModifiers;
  onChange: (changes: Partial<SpeedModifiers>) => void;
  color: string;
}

function Toggle({
  checked, onChange, label, title,
}: { checked: boolean; onChange: (v: boolean) => void; label: string; title: string }) {
  return (
    <label className="flex items-center gap-1 cursor-pointer select-none" title={title}>
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        style={{ accentColor: '#f59e0b' }}
        className="cursor-pointer"
      />
      <span className="text-xs" style={{ color: '#475569' }}>{label}</span>
    </label>
  );
}

/** Collapsible speed-modifier controls shown on each Pokemon card. */
export function ModifiersMenu({ modifiers, onChange, color }: Props) {
  const summary = describeModifiers(modifiers);
  const stage = modifiers.boostStage;
  const stepBtn = 'w-5 h-5 rounded text-xs leading-none disabled:opacity-30 hover:bg-slate-100';

  return (
    <details className="group mt-2 pt-2 text-left" style={{ borderTop: `1px dashed ${color}40` }}>
      <summary className="flex items-center gap-1.5 cursor-pointer select-none list-none text-xs [&::-webkit-details-marker]:hidden">
        <svg
          viewBox="0 0 10 10" width="10" height="10" aria-hidden
          className="shrink-0 transition-transform group-open:rotate-90"
          fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        ><path d="M3.5 1.5 7 5l-3.5 3.5" /></svg>
        <span className="font-medium" style={{ color }}>Modifiers</span>
        {summary && (
          <span className="truncate font-medium" style={{ color: '#b45309' }} title={summary}>{summary}</span>
        )}
      </summary>

      <div className="flex flex-col gap-2 mt-2">
        <select
          value={modifiers.ability ?? 'none'}
          onChange={e => onChange({ ability: e.target.value as SpeedAbility })}
          className="w-full rounded px-2 py-1 text-xs outline-none"
          style={{ background: 'white', border: '1px solid #e2e8f0', color: '#334155' }}
        >
          {(Object.keys(SPEED_ABILITIES) as SpeedAbility[]).map(id => {
            const a = SPEED_ABILITIES[id];
            return (
              <option key={id} value={id}>
                {a.condition ? `${a.label} (${a.condition}) ×${a.mod}` : a.label}
              </option>
            );
          })}
        </select>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 mr-auto">Speed stage</span>
          <button
            className={stepBtn}
            style={{ border: '1px solid #e2e8f0', color: '#475569' }}
            disabled={stage <= -6}
            onClick={() => onChange({ boostStage: stage - 1 })}
            aria-label="Lower speed stage"
          >−</button>
          <span className="text-xs tabular-nums w-5 text-center font-medium" style={{ color: '#334155' }}>
            {stage > 0 ? `+${stage}` : stage}
          </span>
          <button
            className={stepBtn}
            style={{ border: '1px solid #e2e8f0', color: '#475569' }}
            disabled={stage >= 6}
            onClick={() => onChange({ boostStage: stage + 1 })}
            aria-label="Raise speed stage"
          >+</button>
        </div>

        <div className="grid grid-cols-2 gap-x-2 gap-y-1">
          <Toggle label="Tailwind" title="Tailwind: ×2 speed"
            checked={modifiers.tailwind} onChange={v => onChange({ tailwind: v })} />
          <Toggle label="Scarf" title="Choice Scarf: ×1.5 speed (not on megas)"
            checked={modifiers.choiceScarf} onChange={v => onChange({ choiceScarf: v })} />
          <Toggle label="Iron Ball" title="Iron Ball: ×0.5 speed (not on megas)"
            checked={modifiers.ironBall} onChange={v => onChange({ ironBall: v })} />
          <Toggle label="Paralysis" title="Paralysis: ×0.5 speed (ignored by Quick Feet)"
            checked={modifiers.paralysis} onChange={v => onChange({ paralysis: v })} />
        </div>
      </div>
    </details>
  );
}

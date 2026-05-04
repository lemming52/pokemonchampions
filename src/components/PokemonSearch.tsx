import { useState, useRef, useEffect } from 'react';
import pokemonData from '../data/regulationMA.json';
import type { PokemonData } from '../lib/types';

const POKEMON = pokemonData as PokemonData[];

interface Props {
  onSelect: (pokemon: PokemonData) => void;
  placeholder?: string;
}

export function PokemonSearch({ onSelect, placeholder = 'Search Pokemon…' }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = query.length >= 1
    ? POKEMON.filter(p => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8)
    : [];

  useEffect(() => { setHighlighted(0); }, [query]);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  function select(p: PokemonData) {
    onSelect(p);
    setQuery('');
    setOpen(false);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlighted(h => Math.min(h + 1, results.length - 1)); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setHighlighted(h => Math.max(h - 1, 0)); }
    if (e.key === 'Enter')     { e.preventDefault(); select(results[highlighted]); }
    if (e.key === 'Escape')    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        type="text"
        value={query}
        onChange={e => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKey}
        placeholder={placeholder}
        className="w-full rounded-lg px-3 py-2 text-sm outline-none"
        style={{
          background: 'white',
          border: '1px solid #e2e8f0',
          color: '#0f172a',
        }}
      />
      {open && results.length > 0 && (
        <ul
          className="absolute z-50 top-full mt-1 w-full rounded-lg shadow-lg overflow-hidden"
          style={{
            background: 'white',
            border: '1px solid #e2e8f0',
            maxHeight: 256,
            overflowY: 'auto',
          }}
        >
          {results.map((p, i) => (
            <li
              key={p.slug}
              className="px-3 py-2 cursor-pointer flex justify-between text-sm"
              style={{
                background: i === highlighted ? '#f1f5f9' : 'transparent',
                color: i === highlighted ? '#0f172a' : '#475569',
              }}
              onMouseDown={() => select(p)}
              onMouseEnter={() => setHighlighted(i)}
            >
              <span>{p.name}</span>
              <span style={{ color: '#94a3b8', fontSize: 11 }}>{p.baseStats.speed} spd</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

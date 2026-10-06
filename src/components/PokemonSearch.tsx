import { useState, useRef, useEffect } from 'react';
import type { PokemonData } from '../lib/types';

interface Props {
  pokemon: PokemonData[];
  onSelect: (pokemon: PokemonData) => void;
  placeholder?: string;
}

export function PokemonSearch({ pokemon, onSelect, placeholder = 'Search Pokemon…' }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Empty query shows the whole pool so it can be browsed by scrolling
  const results = query.length >= 1
    ? pokemon.filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
    : pokemon;

  // Keep the keyboard-highlighted row visible while arrowing through the list
  useEffect(() => {
    listRef.current?.children[highlighted]?.scrollIntoView({ block: 'nearest' });
  }, [highlighted, open]);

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
    setHighlighted(0);
    setOpen(false);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (!open && e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); return; }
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
        onChange={e => { setQuery(e.target.value); setHighlighted(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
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
          ref={listRef}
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

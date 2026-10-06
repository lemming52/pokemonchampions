/**
 * Builds src/data/pokemon.json from Serebii's regulation pages.
 * Run with: npm run generate-data
 *
 * Each Serebii regulation page lists only what that regulation adds (Pokemon,
 * regional/alternate forms and Mega Evolutions), so every entry is tagged with
 * the regulation that introduced it and the app filters cumulatively.
 *
 * Add @pkmn/dex IDs to MANUAL_ADDITIONS for any Pokemon confirmed in a
 * regulation that Serebii hasn't documented yet.
 */
import { Dex } from '@pkmn/dex';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { REGULATIONS, type Regulation } from '../src/lib/regulations';

const MANUAL_ADDITIONS: Partial<Record<Regulation, string[]>> = {
  'M-A': ['watchog'],
};

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── fetch a regulation's additions from Serebii ───────────────────────────────

interface SerebiiRow { slug: string; dexNum: string; suffix: string; }

async function fetchRegulationRows(regulation: Regulation): Promise<SerebiiRow[]> {
  const url = `https://www.serebii.net/pokemonchampions/rankedbattle/regulation${regulation.toLowerCase()}.shtml`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  const html = new TextDecoder('latin1').decode(await res.arrayBuffer());

  // Each row links the species page and shows a form-specific icon, e.g.
  // /pokedex-champions/garchomp/"><img src="/pokedex-champions/icon/445-mz.png
  const rowRe = /\/pokedex-champions\/([a-z0-9.'-]+)\/"><img src="\/pokedex-champions\/icon\/(\d+)(?:-([a-z0-9]+))?\.png/g;
  return [...html.matchAll(rowRe)].map(m => ({ slug: m[1], dexNum: m[2], suffix: m[3] ?? '' }));
}

// ── Serebii row → @pkmn/dex species ──────────────────────────────────────────

type Species = ReturnType<typeof Dex.species.get>;

// Icon suffixes whose meaning depends on the species
const SUFFIX_OVERRIDES: Record<string, string> = {
  '128-p': 'taurospaldeacombat',
  '128-b': 'taurospaldeablaze',
  '128-a': 'taurospaldeaaqua',
  '670-e': 'floetteeternal',
};

const FORM_SUFFIXES: Record<string, string> = {
  a: 'alola', g: 'galar', h: 'hisui', l: 'lowkey', f: 'f',
};

const MEGA_SUFFIXES: Record<string, RegExp> = {
  m: /-Mega$/, // also matches Meowstic-M-Mega / Meowstic-F-Mega
  mx: /-Mega-X$/,
  my: /-Mega-Y$/,
  mz: /-Mega-Z$/,
};

/** Resolve a row to one or more dex species (a mega row can cover several, e.g. Meowstic M/F). */
function resolveRow(row: SerebiiRow): { species: Species[]; isMega: boolean } {
  const base = Dex.species.get(row.slug.replace(/[^a-z0-9]/g, ''));
  if (!base.exists) return { species: [], isMega: false };

  const override = SUFFIX_OVERRIDES[`${row.dexNum}-${row.suffix}`];
  if (override) return { species: [Dex.species.get(override)], isMega: false };

  if (row.suffix === '') return { species: [base], isMega: false };

  const megaRe = MEGA_SUFFIXES[row.suffix];
  if (megaRe) {
    const megas = (base.otherFormes ?? []).filter(f => megaRe.test(f)).map(f => Dex.species.get(f));
    return { species: megas, isMega: true };
  }

  const form = Dex.species.get(base.id + (FORM_SUFFIXES[row.suffix] ?? row.suffix));
  return { species: form.exists ? [form] : [], isMega: false };
}

// ── output shape ──────────────────────────────────────────────────────────────

interface BaseStats {
  hp: number; attack: number; defense: number;
  spAttack: number; spDefense: number; speed: number;
}

function extractStats(s: Species): BaseStats {
  return {
    hp: s.baseStats.hp,
    attack: s.baseStats.atk,
    defense: s.baseStats.def,
    spAttack: s.baseStats.spa,
    spDefense: s.baseStats.spd,
    speed: s.baseStats.spe,
  };
}

interface MegaFormData { name: string; slug: string; baseStats: BaseStats; regulation: Regulation; }
interface PokemonEntry {
  name: string; slug: string; types: string[];
  baseStats: BaseStats; regulation: Regulation; megaForms?: MegaFormData[];
}

// ── main ──────────────────────────────────────────────────────────────────────

const entries = new Map<string, PokemonEntry>();
const pendingMegas: { mega: Species; regulation: Regulation }[] = [];
const unresolved: string[] = [];

for (const regulation of REGULATIONS) {
  const rows = await fetchRegulationRows(regulation);
  const manual = (MANUAL_ADDITIONS[regulation] ?? []).map(id => ({ slug: id, dexNum: '', suffix: '' }));
  console.log(`${regulation}: ${rows.length} rows from Serebii, ${manual.length} manual`);

  for (const row of [...rows, ...manual]) {
    const { species, isMega } = resolveRow(row);
    if (species.length === 0) {
      unresolved.push(`${regulation} ${row.slug} (icon ${row.dexNum}${row.suffix && '-' + row.suffix})`);
      continue;
    }
    for (const s of species) {
      if (isMega) { pendingMegas.push({ mega: s, regulation }); continue; }
      if (entries.has(s.id)) continue; // already introduced by an earlier regulation
      entries.set(s.id, {
        name: s.name,
        slug: s.id,
        types: [...s.types],
        baseStats: extractStats(s),
        regulation,
      });
    }
  }
}

// Serebii lists only the base species for out-of-battle forms (Rotom-Wash,
// Lycanroc-Midnight, Gourgeist sizes…). Add those whose stats or types differ.
// Regional forms are skipped because Serebii lists the legal ones explicitly.
const REGIONAL = /^(Alola|Galar|Hisui|Paldea)/;
for (const entry of [...entries.values()]) {
  const species = Dex.species.get(entry.slug);
  for (const formeName of species.otherFormes ?? []) {
    const form = Dex.species.get(formeName);
    if (!form.exists || entries.has(form.id)) continue;
    if (/Mega/.test(form.forme) || REGIONAL.test(form.forme) || /Totem/.test(form.forme)) continue;
    if (form.battleOnly || form.isNonstandard === 'LGPE') continue;
    const sameStats = JSON.stringify(form.baseStats) === JSON.stringify(species.baseStats);
    const sameTypes = [...form.types].sort().join() === [...species.types].sort().join();
    if (sameStats && sameTypes) continue;
    entries.set(form.id, {
      name: form.name,
      slug: form.id,
      types: [...form.types],
      baseStats: extractStats(form),
      regulation: entry.regulation,
    });
  }
}

// Attach megas to the form they evolve from (e.g. Floette-Mega ← Floette-Eternal)
for (const { mega, regulation } of pendingMegas) {
  const parent = entries.get(Dex.species.get(mega.changesFrom ?? '').id)
    ?? entries.get(Dex.species.get(mega.baseSpecies).id);
  if (!parent) { unresolved.push(`${regulation} ${mega.name} (no base Pokemon in the pool)`); continue; }
  parent.megaForms ??= [];
  if (parent.megaForms.some(m => m.slug === mega.id)) continue;
  parent.megaForms.push({ name: mega.name, slug: mega.id, baseStats: extractStats(mega), regulation });
}

const output = [...entries.values()].sort((a, b) => a.name.localeCompare(b.name));

if (unresolved.length > 0) {
  console.warn(`\nCould not resolve ${unresolved.length} entries:`);
  unresolved.forEach(m => console.warn(' ', m));
}

const outPath = join(__dirname, '../src/data/pokemon.json');
writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n');
for (const regulation of REGULATIONS) {
  const mons = output.filter(e => e.regulation === regulation).length;
  const megas = output.flatMap(e => e.megaForms ?? []).filter(m => m.regulation === regulation).length;
  console.log(`${regulation} adds ${mons} Pokemon, ${megas} megas`);
}
console.log(`\nGenerated ${output.length} Pokemon → ${outPath}`);

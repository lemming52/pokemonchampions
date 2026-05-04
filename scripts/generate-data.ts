/**
 * Fetches the Regulation M-A list from Serebii and builds regulationMA.json.
 * Run with: npm run generate-data
 */
import { Dex } from '@pkmn/dex';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── fetch regulation list from Serebii ────────────────────────────────────────

async function fetchRegulationSlugs(): Promise<string[]> {
  const res = await fetch('https://www.serebii.net/pokemonchampions/rankedbattle/regulationm-a.shtml', {
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  const buf = await res.arrayBuffer();
  const html = new TextDecoder('latin1').decode(buf);

  // Extract /pokedex-champions/<slug>/ links
  const matches = [...html.matchAll(/\/pokedex-champions\/([a-z0-9\-]+)\//g)].map(m => m[1]);

  // Deduplicate, filter non-Pokemon slugs
  const seen = new Set<string>();
  const slugs: string[] = [];
  for (const s of matches) {
    if (s === 'icon' || s === 'grass' || s === 'fire' || s === 'water' ||
        s === 'normal' || s === 'electric' || s === 'ice' || s === 'fighting' ||
        s === 'poison' || s === 'ground' || s === 'flying' || s === 'psychic' ||
        s === 'bug' || s === 'rock' || s === 'ghost' || s === 'dragon' ||
        s === 'dark' || s === 'steel' || s === 'fairy') continue;
    if (!seen.has(s)) { seen.add(s); slugs.push(s); }
  }
  return slugs;
}

// ── slug → @pkmn/dex ID conversion ───────────────────────────────────────────

// Serebii uses kebab-case; @pkmn/dex uses lowercase alphanumeric only
function serebiiToDexId(serebiiSlug: string): string {
  return serebiiSlug.replace(/-/g, '').toLowerCase();
}

// ── stat extraction ───────────────────────────────────────────────────────────

interface BaseStats {
  hp: number; attack: number; defense: number;
  spAttack: number; spDefense: number; speed: number;
}

function extractStats(s: typeof Dex.species.get extends (n: string) => infer R ? R : never): BaseStats {
  return {
    hp: s.baseStats.hp,
    attack: s.baseStats.atk,
    defense: s.baseStats.def,
    spAttack: s.baseStats.spa,
    spDefense: s.baseStats.spd,
    speed: s.baseStats.spe,
  };
}

interface MegaFormData { name: string; slug: string; baseStats: BaseStats; }
interface PokemonEntry {
  name: string; slug: string; types: string[];
  baseStats: BaseStats; megaForms?: MegaFormData[];
}

// ── main ──────────────────────────────────────────────────────────────────────

const serebiiSlugs = await fetchRegulationSlugs();
console.log(`Fetched ${serebiiSlugs.length} slugs from Serebii`);

const entries: PokemonEntry[] = [];
const missing: string[] = [];

for (const serebiiSlug of serebiiSlugs) {
  const dexId = serebiiToDexId(serebiiSlug);
  const species = Dex.species.get(dexId);

  if (!species.exists) {
    missing.push(`${serebiiSlug} → ${dexId}`);
    continue;
  }

  // Find mega forms via otherFormes
  const megaForms: MegaFormData[] = (species.otherFormes ?? [])
    .filter(f => /mega/i.test(f))
    .map(formeName => {
      const mega = Dex.species.get(formeName);
      if (!mega.exists) return null;
      return { name: mega.name, slug: mega.id, baseStats: extractStats(mega) };
    })
    .filter((f): f is MegaFormData => f !== null);

  entries.push({
    name: species.name,
    slug: species.id,
    types: species.types,
    baseStats: extractStats(species),
    ...(megaForms.length > 0 ? { megaForms } : {}),
  });
}

entries.sort((a, b) => a.name.localeCompare(b.name));

if (missing.length > 0) {
  console.warn(`\nCould not find ${missing.length} slugs in Dex:`);
  missing.forEach(m => console.warn(' ', m));
}

const outPath = join(__dirname, '../src/data/regulationMA.json');
writeFileSync(outPath, JSON.stringify(entries, null, 2));
console.log(`\nGenerated ${entries.length} Pokemon (${entries.filter(e => e.megaForms?.length).length} with megas) → ${outPath}`);

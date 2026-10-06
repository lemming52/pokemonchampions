import pokemonData from '../data/pokemon.json';
import type { PokemonData } from './types';
import { isLegalIn, type Regulation } from './regulations';

const ALL_POKEMON = pokemonData as PokemonData[];

/** Pokemon (and their megas) usable in the given regulation. */
export function pokemonForRegulation(regulation: Regulation): PokemonData[] {
  return ALL_POKEMON
    .filter(p => isLegalIn(p.regulation, regulation))
    .map(p => {
      const megaForms = p.megaForms?.filter(m => isLegalIn(m.regulation, regulation));
      return { ...p, megaForms: megaForms?.length ? megaForms : undefined };
    });
}

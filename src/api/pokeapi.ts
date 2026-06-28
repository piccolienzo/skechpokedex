export interface PokemonListItem {
  name: string;
  url: string;
}

export interface PokemonType {
  slot: number;
  type: {
    name: string;
    url: string;
  };
}

export interface PokemonStat {
  base_stat: number;
  effort: number;
  stat: {
    name: string;
    url: string;
  };
}

export interface PokemonAbility {
  ability: {
    name: string;
    url: string;
  };
  is_hidden: boolean;
  slot: number;
}

export interface PokemonDetails {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: PokemonType[];
  stats: PokemonStat[];
  abilities: PokemonAbility[];
  sprites: {
    front_default: string;
    other: {
      'official-artwork': {
        front_default: string;
      };
    };
  };
}

export interface PokemonSummary {
  id: number;
  name: string;
  types: string[];
  imageUrl: string;
  artworkUrl: string;
}

const BASE_URL = 'https://pokeapi.co/api/v2';

// Helper to extract ID from Pokemon url
export function getPokemonIdFromUrl(url: string): number {
  const parts = url.split('/').filter(Boolean);
  return parseInt(parts[parts.length - 1], 10);
}

// Fetch list of pokemon and fetch details in parallel for a page
export async function fetchPokemonPage(limit: number = 20, offset: number = 0): Promise<PokemonSummary[]> {
  try {
    const response = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);
    if (!response.ok) throw new Error('Network response was not ok');
    
    const data = await response.json();
    const results: PokemonListItem[] = data.results;

    // Fetch individual details in parallel for this page
    const detailPromises = results.map(async (item) => {
      try {
        const detailsResponse = await fetch(item.url);
        if (!detailsResponse.ok) return null;
        const details: PokemonDetails = await detailsResponse.json();
        
        return {
          id: details.id,
          name: details.name,
          types: details.types.map((t) => t.type.name),
          imageUrl: details.sprites.front_default || '',
          artworkUrl: details.sprites.other['official-artwork'].front_default || details.sprites.front_default || '',
        };
      } catch (err) {
        console.error(`Error fetching details for ${item.name}:`, err);
        // Fallback if detail fetch fails
        const id = getPokemonIdFromUrl(item.url);
        return {
          id,
          name: item.name,
          types: [],
          imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
          artworkUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
        };
      }
    });

    const pokemonSummaries = await Promise.all(detailPromises);
    return pokemonSummaries.filter((p): p is PokemonSummary => p !== null);
  } catch (error) {
    console.error('Error fetching Pokemon page:', error);
    throw error;
  }
}

// Fetch details for a specific pokemon (by name or ID)
export async function fetchPokemonDetails(idOrName: string | number): Promise<PokemonDetails> {
  const response = await fetch(`${BASE_URL}/pokemon/${idOrName}`);
  if (!response.ok) throw new Error(`Could not fetch details for Pokemon: ${idOrName}`);
  return response.json();
}

// Fetch species description (flavor text) in English
export async function fetchPokemonDescription(idOrName: string | number): Promise<string> {
  try {
    const response = await fetch(`${BASE_URL}/pokemon-species/${idOrName}`);
    if (!response.ok) return 'No description available in the pokedex.';
    
    const data = await response.json();
    
    // Find the first English flavor text
    const englishEntry = data.flavor_text_entries.find(
      (entry: any) => entry.language.name === 'en'
    );

    if (englishEntry) {
      // Clean up string: replace form-feed (\f) and clean up spacing
      return englishEntry.flavor_text
        .replace(/\f/g, ' ')
        .replace(/\n/g, ' ')
        .replace(/\r/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }
    
    return 'No English description found.';
  } catch (error) {
    console.error('Error fetching description:', error);
    return 'Failed to load pokedex description.';
  }
}

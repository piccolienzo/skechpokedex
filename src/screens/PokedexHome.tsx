import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { PaperBackground } from '../components/PaperBackground';
import { SketchCard, TYPE_COLORS } from '../components/SketchCard';
import { SketchTextInput } from '../components/SketchTextInput';
import { SketchButton } from '../components/SketchButton';
import { Doodle } from '../components/Doodle';
import { PokemonSummary, fetchPokemonPage, fetchPokemonDetails } from '../api/pokeapi';

interface PokedexHomeProps {
  favorites: number[];
  onSelectPokemon: (id: number) => void;
  selectedType: string | null;
  onSelectType: (type: string | null) => void;
}

// Total number of Pokemon in Gen 1
const GEN_1_COUNT = 151;
const PAGE_SIZE = 20;

export function PokedexHome({
  favorites,
  onSelectPokemon,
  selectedType,
  onSelectType,
}: PokedexHomeProps) {
  const [pokemonList, setPokemonList] = useState<PokemonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [searchResults, setSearchResults] = useState<PokemonSummary[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [allGen1Names, setAllGen1Names] = useState<{ name: string; id: number }[]>([]);

  // Load initial page and all Gen 1 names for local search filtering
  useEffect(() => {
    async function initPokedex() {
      try {
        setLoading(true);
        // 1. Fetch first page
        const page = await fetchPokemonPage(PAGE_SIZE, 0);
        setPokemonList(page);
        setOffset(PAGE_SIZE);

        // 2. Fetch list of all Gen 1 names/URLs for local search
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${GEN_1_COUNT}`);
        if (response.ok) {
          const data = await response.json();
          const namesAndIds = data.results.map((item: any, index: number) => ({
            name: item.name,
            id: index + 1, // IDs are 1-indexed
          }));
          setAllGen1Names(namesAndIds);
        }
      } catch (error) {
        console.error('Error initializing pokedex:', error);
      } finally {
        setLoading(false);
      }
    }
    initPokedex();
  }, []);

  // Handle loading more Pokemon
  const handleLoadMore = async () => {
    if (loadingMore || offset >= GEN_1_COUNT || searchQuery !== '' || showFavoritesOnly) return;
    
    try {
      setLoadingMore(true);
      const nextLimit = Math.min(PAGE_SIZE, GEN_1_COUNT - offset);
      if (nextLimit <= 0) return;

      const nextPage = await fetchPokemonPage(nextLimit, offset);
      setPokemonList((prev) => [...prev, ...nextPage]);
      setOffset((prev) => prev + nextLimit);
    } catch (error) {
      console.error('Error loading more pokemon:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  // Perform search filtering
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setSearching(true);
      const query = searchQuery.toLowerCase().trim();

      // Find matching items from all Gen 1 list
      const matches = allGen1Names.filter(
        (p) => p.name.includes(query) || String(p.id) === query
      );

      // Take top 6 matches to avoid overloading the API
      const topMatches = matches.slice(0, 8);

      try {
        const detailPromises = topMatches.map(async (match) => {
          try {
            const details = await fetchPokemonDetails(match.id);
            return {
              id: details.id,
              name: details.name,
              types: details.types.map((t) => t.type.name),
              imageUrl: details.sprites.front_default || '',
              artworkUrl: details.sprites.other['official-artwork'].front_default || details.sprites.front_default || '',
            };
          } catch (err) {
            console.error(`Error fetching details for search match ${match.name}:`, err);
            return null;
          }
        });

        const results = await Promise.all(detailPromises);
        setSearchResults(results.filter((p): p is PokemonSummary => p !== null));
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setSearching(false);
      }
    }, 450); // debounce API calls by 450ms

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, allGen1Names]);

  // Let's load missing favorites in the background if they are favorited but not in pokemonList
  const [favoriteSummaries, setFavoriteSummaries] = useState<PokemonSummary[]>([]);
  useEffect(() => {
    if (!showFavoritesOnly) return;
    
    const missingFavorites = favorites.filter(
      (favId) => !pokemonList.some((p) => p.id === favId) && !favoriteSummaries.some((p) => p.id === favId)
    );

    if (missingFavorites.length === 0) return;

    async function loadMissingFavorites() {
      try {
        const promises = missingFavorites.map(async (favId) => {
          const details = await fetchPokemonDetails(favId);
          return {
            id: details.id,
            name: details.name,
            types: details.types.map((t) => t.type.name),
            imageUrl: details.sprites.front_default || '',
            artworkUrl: details.sprites.other['official-artwork'].front_default || details.sprites.front_default || '',
          };
        });
        const loaded = await Promise.all(promises);
        setFavoriteSummaries((prev) => [...prev, ...loaded]);
      } catch (err) {
        console.error('Error loading missing favorites:', err);
      }
    }
    loadMissingFavorites();
  }, [showFavoritesOnly, favorites, pokemonList]);

  // Compile final filtered list source
  const finalDataSource = useMemo(() => {
    let list: PokemonSummary[] = [];

    if (searchQuery.trim()) {
      list = searchResults || [];
      if (showFavoritesOnly) {
        list = list.filter((p) => favorites.includes(p.id));
      }
    } else if (showFavoritesOnly) {
      const combined = [...pokemonList, ...favoriteSummaries];
      const unique = combined.reduce((acc, curr) => {
        if (!acc.some((item) => item.id === curr.id)) {
          acc.push(curr);
        }
        return acc;
      }, [] as PokemonSummary[]);
      list = unique.filter((p) => favorites.includes(p.id)).sort((a, b) => a.id - b.id);
    } else {
      list = pokemonList;
    }

    // Apply type filter if selected
    if (selectedType) {
      list = list.filter((p) => p.types.includes(selectedType));
    }

    return list;
  }, [searchQuery, searchResults, showFavoritesOnly, pokemonList, favoriteSummaries, favorites, selectedType]);

  // Render Footer for loading more or listing status
  const renderFooter = () => {
    if (searchQuery.trim() || showFavoritesOnly) return null;
    if (loadingMore) {
      return (
        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color="#2b2b2b" />
          <Text style={styles.loadingText}>loading more doodles...</Text>
        </View>
      );
    }
    if (offset >= GEN_1_COUNT) {
      return (
        <View style={styles.footerLoader}>
          <Text style={styles.noMoreText}>- end of notebook -</Text>
        </View>
      );
    }
    return (
      <View style={styles.footerButtonContainer}>
        <SketchButton
          title="LOAD MORE ENTRIES..."
          onPress={handleLoadMore}
          backgroundColor="#ffffcc" // Highlight yellow sketch look
        />
      </View>
    );
  };

  const renderEmpty = () => {
    if (loading || searching) return null;
    
    if (showFavoritesOnly && favorites.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No favorited Pokemon yet!</Text>
          <Text style={styles.emptySubText}>Star your favorites to see them here.</Text>
        </View>
      );
    }
    
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No drawings found...</Text>
        <Text style={styles.emptySubText}>Try searching for another name or number!</Text>
      </View>
    );
  };

  const POKEMON_TYPES = [
    'normal', 'fire', 'water', 'grass', 'electric', 'ice',
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'steel', 'fairy', 'dark'
  ];

  return (
    <PaperBackground>
      <View style={styles.headerContainer}>
        {/* Margin doodles to make it look like a notebook doodle sheet */}
        <Doodle name="pokeball" size={38} color="#2b2b2b" style={styles.doodleLeft} />
        <Doodle name="pencil" size={36} color="#2b2b2b" style={styles.doodleRight} />

        <Text style={styles.titleText}>MY SKETCHBOOK POKEDEX</Text>
        <Text style={styles.subtitleText}>Gen 1 Edition • PokeAPI</Text>
      </View>

      {/* Control panel: Search input & Favorites toggle */}
      <View style={styles.searchPanel}>
        <SketchTextInput
          placeholder="Search name or ID..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        
        <View style={styles.toggleRow}>
          <SketchButton
            title={showFavoritesOnly ? "★ SHOW ALL DRAWINGS" : "☆ SHOW STARRED ONLY"}
            onPress={() => setShowFavoritesOnly(!showFavoritesOnly)}
            backgroundColor={showFavoritesOnly ? "#ffccd5" : "#e6f2ff"}
            textStyle={styles.toggleButtonText}
          />
        </View>
      </View>

      {/* Binder Tabs Scrollable Types Menu */}
      <View style={styles.typesMenuWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.typesMenuContainer}
          style={styles.typesMenuScroll}
        >
          {selectedType && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => onSelectType(null)}
              style={[styles.typeTab, styles.clearTab]}
            >
              <Text style={styles.typeTabText}>✖ Clear</Text>
            </TouchableOpacity>
          )}

          {POKEMON_TYPES.map((type) => {
            const isSelected = selectedType === type;
            const typeColor = TYPE_COLORS[type] || TYPE_COLORS.normal;

            return (
              <TouchableOpacity
                key={type}
                activeOpacity={0.8}
                onPress={() => onSelectType(isSelected ? null : type)}
                style={[
                  styles.typeTab,
                  isSelected ? { backgroundColor: typeColor } : styles.typeTabUnselected,
                  isSelected && styles.typeTabSelected,
                ]}
              >
                <Text style={[styles.typeTabText, isSelected && styles.typeTabSelectedText]}>
                  {type}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Filter Info Header */}
      {selectedType && (
        <View style={styles.filterInfoRow}>
          <Doodle name="swirl" size={16} color="#ff6b6b" style={styles.infoSwirl} />
          <Text style={styles.filterInfoText}>
            Showing {finalDataSource.length} {selectedType} pokemon drawings
          </Text>
        </View>
      )}

      {/* Loading main indicator */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2b2b2b" />
          <Text style={styles.loadingText}>opening sketchbook...</Text>
        </View>
      ) : searching ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2b2b2b" />
          <Text style={styles.loadingText}>searching drawings...</Text>
        </View>
      ) : (
        <FlatList
          data={finalDataSource}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <SketchCard
              pokemon={item}
              onPress={() => onSelectPokemon(item.id)}
              onTypePress={onSelectType}
            />
          )}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
        />
      )}
    </PaperBackground>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingTop: 16,
    paddingBottom: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    position: 'relative',
    width: '100%',
  },
  doodleLeft: {
    position: 'absolute',
    left: 10,
    top: 10,
    opacity: 0.3,
  },
  doodleRight: {
    position: 'absolute',
    right: 15,
    top: 10,
    opacity: 0.35,
    transform: [{ rotate: '40deg' }],
  },
  titleText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 28,
    color: '#1a1a1a',
    textAlign: 'center',
    letterSpacing: 1,
    textDecorationLine: 'underline',
  },
  subtitleText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 16,
    color: '#666',
    marginTop: 2,
  },
  searchPanel: {
    paddingHorizontal: 16,
    marginBottom: 4,
    zIndex: 5,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 2,
    marginBottom: 4,
  },
  toggleButtonText: {
    fontSize: 15,
  },
  typesMenuWrapper: {
    height: 38,
    marginVertical: 4,
  },
  typesMenuScroll: {
    paddingHorizontal: 16,
  },
  typesMenuContainer: {
    gap: 8,
    paddingBottom: 6,
    paddingRight: 32,
    alignItems: 'center',
  },
  typeTab: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1.2,
    borderColor: '#4a4a4a',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    height: 26,
    // Small offset shadow for wobbly card feel
    shadowColor: '#000',
    shadowOffset: { width: 0.5, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 0.5,
    elevation: 1,
  },
  typeTabUnselected: {
    borderColor: '#666',
  },
  typeTabSelected: {
    borderWidth: 1.8,
    borderColor: '#2b2b2b',
    transform: [{ translateY: -1.5 }],
  },
  typeTabText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 14,
    color: '#333333',
    textTransform: 'lowercase',
  },
  typeTabSelectedText: {
    fontWeight: 'bold',
    color: '#111',
  },
  clearTab: {
    backgroundColor: '#ffccd5',
    borderColor: '#e63946',
  },
  filterInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginVertical: 2,
  },
  infoSwirl: {
    marginRight: 6,
    opacity: 0.6,
  },
  filterInfoText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 15,
    color: '#e63946',
    fontStyle: 'italic',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 60,
  },
  loadingText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 20,
    color: '#555',
    marginTop: 12,
  },
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 32,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  noMoreText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 16,
    color: '#888',
    fontStyle: 'italic',
  },
  footerButtonContainer: {
    paddingVertical: 16,
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 22,
    color: '#444',
  },
  emptySubText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 16,
    color: '#777',
    marginTop: 4,
    textAlign: 'center',
  },
});

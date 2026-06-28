import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts, PatrickHand_400Regular } from '@expo-google-fonts/patrick-hand';
import { PokedexHome } from './src/screens/PokedexHome';
import { PokemonDetailSheet } from './src/components/PokemonDetailSheet';

const FAVORITES_KEY = 'pokedex_favorites';

export default function App() {
  const [fontsLoaded] = useFonts({
    PatrickHand_400Regular,
  });

  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  // Load favorites on mount
  useEffect(() => {
    async function loadFavorites() {
      try {
        const storedFavorites = await AsyncStorage.getItem(FAVORITES_KEY);
        if (storedFavorites) {
          setFavorites(JSON.parse(storedFavorites));
        }
      } catch (err) {
        console.error('Failed to load favorites:', err);
      }
    }
    loadFavorites();
  }, []);

  // Toggle favorite status
  const handleToggleFavorite = async (id: number) => {
    try {
      let newFavorites: number[];
      if (favorites.includes(id)) {
        newFavorites = favorites.filter((favId) => favId !== id);
      } else {
        newFavorites = [...favorites, id];
      }
      setFavorites(newFavorites);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (err) {
      console.error('Failed to save favorite:', err);
    }
  };

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2b2b2b" />
        <Text style={styles.loadingText}>Sharpening pencils...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PokedexHome
        favorites={favorites}
        onSelectPokemon={(id) => setSelectedPokemonId(id)}
        selectedType={selectedType}
        onSelectType={setSelectedType}
      />
      
      <PokemonDetailSheet
        pokemonId={selectedPokemonId}
        onClose={() => setSelectedPokemonId(null)}
        isFavorite={selectedPokemonId !== null ? favorites.includes(selectedPokemonId) : false}
        onToggleFavorite={handleToggleFavorite}
        onTypePress={setSelectedType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f3eb',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f6f3eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 20,
    color: '#555',
    marginTop: 12,
    // Fallback until font loads
    fontFamily: 'System',
  },
});

import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { HandDrawnBorder } from './HandDrawnBorder';
import { PokemonSummary } from '../api/pokeapi';

interface SketchCardProps {
  pokemon: PokemonSummary;
  onPress: () => void;
  onTypePress?: (type: string) => void;
  style?: StyleProp<ViewStyle>;
}

// Helper to capitalize first letter
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Helper to format ID to #001 style
export function formatPokemonId(id: number): string {
  return `#${String(id).padStart(3, '0')}`;
}

// Sketch-style color mappings for Pokemon types (soft pastel/crayon tones)
export const TYPE_COLORS: Record<string, string> = {
  normal: '#e5e5d8',
  fire: '#ffc5b3',
  water: '#b3d9ff',
  grass: '#c6ffc6',
  electric: '#ffffb3',
  ice: '#d9ffff',
  fighting: '#ffb3b3',
  poison: '#f2ccff',
  ground: '#f5e1d3',
  flying: '#d3e8ff',
  psychic: '#ffcce0',
  bug: '#e6ffb3',
  rock: '#e5d9c3',
  ghost: '#dcd6ff',
  dragon: '#c3c3ff',
  steel: '#e1e1e1',
  fairy: '#ffd9ec',
  dark: '#c3c3c3',
  shadow: '#a8a8a8',
  unknown: '#e0e0e0',
};

export function SketchCard({ pokemon, onPress, onTypePress, style }: SketchCardProps) {
  const primaryType = pokemon.types[0] || 'normal';
  const cardBgColor = '#ffffff'; // White sketch paper

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.touchable, style]}
    >
      {/* Tape decoration at the top center of the card */}
      <View style={styles.tape} />

      <HandDrawnBorder
        backgroundColor={cardBgColor}
        overshoot={4}
        strokeWidth={1.8}
        doubleLine={true}
        containerStyle={styles.borderContainer}
      >
        <View style={styles.cardContent}>
          {/* Header: ID and Star Placeholder or detail layout */}
          <View style={styles.header}>
            <Text style={styles.idText}>{formatPokemonId(pokemon.id)}</Text>
          </View>

          {/* Polaroid-style image container */}
          <View style={styles.polaroidFrame}>
            <Image
              source={{ uri: pokemon.artworkUrl }}
              style={styles.image}
              resizeMode="contain"
            />
            {/* Scribble line under image inside polaroid */}
            <View style={styles.polaroidLine} />
          </View>

          {/* Details: Name and Types */}
          <Text style={styles.nameText} numberOfLines={1}>
            {capitalize(pokemon.name)}
          </Text>

          <View style={styles.typesContainer}>
            {pokemon.types.map((type) => {
              const typeColor = TYPE_COLORS[type] || TYPE_COLORS.normal;
              return (
                <TouchableOpacity
                  key={type}
                  activeOpacity={onTypePress ? 0.7 : 1}
                  onPress={(e) => {
                    if (onTypePress) {
                      e.stopPropagation();
                      onTypePress(type);
                    }
                  }}
                  style={[styles.typeBadge, { backgroundColor: typeColor }]}
                >
                  {/* Subtle sketchy border inside badge */}
                  <Text style={styles.typeText}>{type}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </HandDrawnBorder>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    width: '46%', // Fits two columns with margins
    marginHorizontal: '2%',
    marginVertical: 12,
    position: 'relative',
  },
  borderContainer: {
    width: '100%',
  },
  tape: {
    position: 'absolute',
    top: -8,
    left: '30%',
    width: '40%',
    height: 14,
    backgroundColor: 'rgba(235, 235, 170, 0.55)', // Washi/masking tape color
    transform: [{ rotate: '-3deg' }],
    zIndex: 10,
    borderWidth: 0.5,
    borderColor: 'rgba(200, 200, 140, 0.4)',
    borderStyle: 'dashed',
  },
  cardContent: {
    alignItems: 'center',
    paddingTop: 4,
  },
  header: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  idText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 16,
    color: '#8b8b8b',
  },
  polaroidFrame: {
    backgroundColor: '#fafafa',
    borderWidth: 1,
    borderColor: '#dcdcdc',
    padding: 6,
    width: '100%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    // Soft drop shadow to make it feel layered like paper
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  image: {
    width: '90%',
    height: '90%',
  },
  polaroidLine: {
    position: 'absolute',
    bottom: 2,
    width: '80%',
    height: 1,
    backgroundColor: '#e8e8e8',
  },
  nameText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 20,
    color: '#2b2b2b',
    textAlign: 'center',
    marginBottom: 4,
  },
  typesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 1,
    borderRadius: 8,
    borderWidth: 1.2,
    borderColor: '#4a4a4a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 12,
    color: '#333333',
    textTransform: 'lowercase',
  },
});

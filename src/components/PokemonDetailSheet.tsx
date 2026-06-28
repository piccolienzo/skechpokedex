import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  Modal,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { HandDrawnBorder } from './HandDrawnBorder';
import { SketchButton } from './SketchButton';
import { SketchProgressBar } from './SketchProgressBar';
import { PaperBackground } from './PaperBackground';
import {
  PokemonDetails,
  fetchPokemonDetails,
  fetchPokemonDescription,
} from '../api/pokeapi';
import { capitalize, formatPokemonId, TYPE_COLORS } from './SketchCard';
import Svg, { Path } from 'react-native-svg';

interface PokemonDetailSheetProps {
  pokemonId: number | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onTypePress?: (type: string) => void;
}

export function PokemonDetailSheet({
  pokemonId,
  onClose,
  isFavorite,
  onToggleFavorite,
  onTypePress,
}: PokemonDetailSheetProps) {
  const [details, setDetails] = useState<PokemonDetails | null>(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch details and description when pokemonId changes
  useEffect(() => {
    if (!pokemonId) {
      setDetails(null);
      setDescription('');
      return;
    }

    const currentId = pokemonId;

    async function loadDetails() {
      try {
        setLoading(true);
        const [pokemonDetails, pokemonDesc] = await Promise.all([
          fetchPokemonDetails(currentId),
          fetchPokemonDescription(currentId),
        ]);
        setDetails(pokemonDetails);
        setDescription(pokemonDesc);
      } catch (err) {
        console.error('Error loading Pokemon details:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDetails();
  }, [pokemonId]);

  if (!pokemonId) return null;

  const primaryType = details?.types[0]?.type.name || 'normal';
  const detailColor = TYPE_COLORS[primaryType] || TYPE_COLORS.normal;

  // Render sketchy heart/star favorites icon
  const renderFavoriteStar = () => {
    return (
      <TouchableOpacity
        onPress={() => onToggleFavorite(pokemonId)}
        style={styles.starButton}
        activeOpacity={0.7}
      >
        <Svg width="36" height="36" viewBox="0 0 24 24">
          <Path
            d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27z"
            stroke="#2b2b2b"
            strokeWidth="2"
            fill={isFavorite ? '#ffea00' : 'none'} // Yellow crayon-like fill if favorited
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={!!pokemonId}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <PaperBackground>
        <View style={styles.sheetContainer}>
          {/* Main Hand Drawn Page Border */}
          <HandDrawnBorder
            backgroundColor="#fafafa"
            borderColor="#2b2b2b"
            strokeWidth={2}
            overshoot={6}
            doubleLine={true}
            containerStyle={styles.borderContainer}
            style={styles.sheetInner}
          >
            {/* Washi Tape top decoration */}
            <View style={styles.tapeLeft} />
            <View style={styles.tapeRight} />

            {/* Header: Close button & Favorite Star */}
            <View style={styles.sheetHeader}>
              {renderFavoriteStar()}
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✖</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#2b2b2b" />
                <Text style={styles.loadingText}>studying entry...</Text>
              </View>
            ) : details ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
              >
                {/* ID and Name */}
                <View style={styles.titleRow}>
                  <Text style={styles.idText}>{formatPokemonId(details.id)}</Text>
                  <Text style={styles.nameText}>{capitalize(details.name)}</Text>
                </View>

                {/* Polaroid Artwork Display */}
                <View style={styles.artworkPolaroid}>
                  <Image
                    source={{
                      uri:
                        details.sprites.other['official-artwork'].front_default ||
                        details.sprites.front_default,
                    }}
                    style={styles.artworkImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.polaroidLabel}>
                    fig. {details.id} • {details.name}
                  </Text>
                  <View style={styles.polaroidShadowLine} />
                </View>

                {/* Types */}
                <View style={styles.typesRow}>
                  {details.types.map((typeObj) => {
                    const type = typeObj.type.name;
                    const typeColor = TYPE_COLORS[type] || TYPE_COLORS.normal;
                    return (
                      <TouchableOpacity
                        key={type}
                        activeOpacity={onTypePress ? 0.7 : 1}
                        onPress={() => {
                          if (onTypePress) {
                            onTypePress(type);
                            onClose();
                          }
                        }}
                        style={[styles.typeBadge, { backgroundColor: typeColor }]}
                      >
                        <Text style={styles.typeText}>{type}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Height, Weight, Abilities (Notebook clipping index cards) */}
                <View style={styles.statsIndexRow}>
                  <View style={styles.indexBox}>
                    <Text style={styles.indexLabel}>HEIGHT</Text>
                    <Text style={styles.indexValue}>{details.height / 10} m</Text>
                  </View>
                  <View style={styles.indexBox}>
                    <Text style={styles.indexLabel}>WEIGHT</Text>
                    <Text style={styles.indexValue}>{details.weight / 10} kg</Text>
                  </View>
                  <View style={styles.indexBox}>
                    <Text style={styles.indexLabel}>ABILITY</Text>
                    <Text style={styles.indexValue} numberOfLines={1}>
                      {capitalize(details.abilities[0]?.ability.name || 'none')}
                    </Text>
                  </View>
                </View>

                {/* Description Bubble */}
                <View style={styles.descContainer}>
                  <Text style={styles.descTitle}>RESEARCH NOTES:</Text>
                  <Text style={styles.descText}>{description}</Text>
                </View>

                {/* Stats Section */}
                <View style={styles.statsSection}>
                  <Text style={styles.sectionTitle}>BASE STATISTICS</Text>
                  {details.stats.map((statObj) => {
                    // Normalize standard stats names
                    let label = statObj.stat.name;
                    if (label === 'special-attack') label = 'sp. atk';
                    if (label === 'special-defense') label = 'sp. def';

                    return (
                      <SketchProgressBar
                        key={statObj.stat.name}
                        label={label}
                        value={statObj.base_stat}
                        color={detailColor}
                      />
                    );
                  })}
                </View>

                {/* Bottom Back Button */}
                <View style={styles.bottomButtonContainer}>
                  <SketchButton
                    title="CLOSE POKEDEX ENTRY"
                    onPress={onClose}
                    backgroundColor="#f3f3f3"
                  />
                </View>
              </ScrollView>
            ) : (
              <View style={styles.centerContainer}>
                <Text style={styles.loadingText}>Failed to load drawing...</Text>
              </View>
            )}
          </HandDrawnBorder>
        </View>
      </PaperBackground>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheetContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  borderContainer: {
    flex: 1,
  },
  sheetInner: {
    flex: 1,
    padding: 16,
    paddingTop: 24,
  },
  tapeLeft: {
    position: 'absolute',
    top: -12,
    left: 20,
    width: 60,
    height: 18,
    backgroundColor: 'rgba(235, 235, 170, 0.45)',
    transform: [{ rotate: '-12deg' }],
    zIndex: 10,
    borderWidth: 0.5,
    borderColor: 'rgba(200, 200, 140, 0.3)',
  },
  tapeRight: {
    position: 'absolute',
    top: -12,
    right: 20,
    width: 60,
    height: 18,
    backgroundColor: 'rgba(235, 235, 170, 0.45)',
    transform: [{ rotate: '15deg' }],
    zIndex: 10,
    borderWidth: 0.5,
    borderColor: 'rgba(200, 200, 140, 0.3)',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 6,
    zIndex: 15,
  },
  starButton: {
    padding: 4,
  },
  closeButton: {
    padding: 4,
    borderWidth: 1.5,
    borderColor: '#444',
    borderRadius: 18,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  closeButtonText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 14,
    color: '#444',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 20,
    color: '#555',
    marginTop: 12,
  },
  scrollContent: {
    paddingBottom: 24,
    paddingHorizontal: 4,
  },
  titleRow: {
    alignItems: 'center',
    marginBottom: 12,
  },
  idText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 18,
    color: '#8b8b8b',
  },
  nameText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 34,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: -4,
  },
  artworkPolaroid: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#333',
    padding: 12,
    paddingBottom: 28,
    width: '80%',
    aspectRatio: 0.85,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    transform: [{ rotate: '-1.5deg' }],
    // Layered drop shadow
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 3,
  },
  artworkImage: {
    width: '100%',
    height: '85%',
  },
  polaroidLabel: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 15,
    color: '#555',
    marginTop: 8,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  polaroidShadowLine: {
    position: 'absolute',
    bottom: 24,
    width: '90%',
    height: 1,
    backgroundColor: '#eaeaea',
  },
  typesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  typeBadge: {
    paddingHorizontal: 16,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#2b2b2b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 16,
    color: '#333333',
  },
  statsIndexRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
  },
  indexBox: {
    flex: 1,
    borderWidth: 1.2,
    borderColor: '#777',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 4,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  indexLabel: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 12,
    color: '#888',
  },
  indexValue: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    marginTop: 1,
  },
  descContainer: {
    borderWidth: 1.5,
    borderColor: '#777',
    backgroundColor: '#fffaec', // post-it note yellow-ish tint
    padding: 12,
    borderRadius: 4,
    marginBottom: 20,
    transform: [{ rotate: '0.5deg' }],
  },
  descTitle: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 15,
    color: '#8b5a2b',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  descText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 17,
    color: '#2b2b2b',
    lineHeight: 20,
  },
  statsSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 20,
    color: '#1a1a1a',
    marginBottom: 8,
    textDecorationLine: 'underline',
  },
  bottomButtonContainer: {
    marginTop: 16,
    alignItems: 'center',
    width: '100%',
  },
});

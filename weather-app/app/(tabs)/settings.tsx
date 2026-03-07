// SETTINGS SCREEN 
// GOAL/PURPOSE:
// Allow temperature units toggle, city search, saved locations.


import * as Location from 'expo-location';
import { useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useWeatherStore } from '@/store/weather-store';
import type { SavedLocation } from '@/types/weather';

export default function SettingsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SavedLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const units = useWeatherStore((s) => s.units);
  const setUnits = useWeatherStore((s) => s.setUnits);
  const savedLocations = useWeatherStore((s) => s.savedLocations);
  const activeLocation = useWeatherStore((s) => s.activeLocation);
  const addSavedLocation = useWeatherStore((s) => s.addSavedLocation);
  const removeSavedLocation = useWeatherStore((s) => s.removeSavedLocation);
  const setActiveLocation = useWeatherStore((s) => s.setActiveLocation);

  // SEARCHING FOR CITIES
  // Expo-locations geocoding is used to change a city name into coords
  //
  // FUTURE NOTE:
  // Android geocoding requires device to have Google Play Services.
  // iOS works right away.
  async function handleSearch() {
    if (!searchQuery.trim()) return;
    setIsSearching(true);

    try {
      const results = await Location.geocodeAsync(searchQuery.trim());

      if (results.length === 0) {
        Alert.alert('No results', `Could not find "${searchQuery}". Try a different city name.`);
        setSearchResults([]);
        return;
      }
      // GEOCODE TO SAVEDLOCATION CONVERSION
      // geocodeAsync doesnt return names, so search query is used.
      // If this doesn't work out for some reason, I could change over to a 
      // geocoding API or something more dedicated.
      const locations: SavedLocation[] = results.slice(0, 5).map((result, i) => ({
        id: `search-${Date.now()}-${i}`,
        name: searchQuery.trim(),
        coordinates: {
          latitude: result.latitude,
          longitude: result.longitude,
        },
      }));

      setSearchResults(locations);
    } catch (error) {
      Alert.alert('Error', 'Search failed for that location.');
    } finally {
      setIsSearching(false);
    }
  }

  function handleSelectSearchResult(location: SavedLocation) {
    setActiveLocation(location);
    setSearchQuery('');
    setSearchResults([]);
  }

  function handleSaveLocation(location: SavedLocation) {
    addSavedLocation(location);
  }

  function handleRemoveLocation(id: string) {
    Alert.alert('Remove Location', 'Remove saved location?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeSavedLocation(id) },
    ]);
  }

  function handleSetActive(location: SavedLocation) {
    setActiveLocation(location);
  }

  // RENDERINGS
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.heading}>Settings</ThemedText>

      {/* TEMP UNITS CONVERSION TOGGLER */}
      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionLabel}>Units</ThemedText>
        <View style={styles.toggleRow}>
          <Pressable
            style={[styles.toggleButton, units === 'imperial' && styles.toggleButtonActive]}
            onPress={() => setUnits('imperial')}
          >
            <Text style={[styles.toggleText, units === 'imperial' && styles.toggleTextActive]}>
              °F  Imperial
            </Text>
          </Pressable>
          <Pressable
            style={[styles.toggleButton, units === 'metric' && styles.toggleButtonActive]}
            onPress={() => setUnits('metric')}
          >
            <Text style={[styles.toggleText, units === 'metric' && styles.toggleTextActive]}>
              °C  Metric
            </Text>
          </Pressable>
        </View>
      </View>

      {/* LOCATION SEARCH */}
      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionLabel}>Search Location</ThemedText>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Enter city name"
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <Pressable
            style={styles.searchButton}
            onPress={handleSearch}
            disabled={isSearching}
          >
            <Text style={styles.searchButtonText}>
              {isSearching ? '...' : 'Search'}
            </Text>
          </Pressable>
        </View>

        {/* Search results */}
        {searchResults.map((result) => (
          <View key={result.id} style={styles.resultItem}>
            <Text style={styles.resultName}>{result.name}</Text>
            <Text style={styles.resultCoords}>
              {result.coordinates.latitude.toFixed(3)}, {result.coordinates.longitude.toFixed(3)}
            </Text>
            <View style={styles.resultActions}>
              <Pressable
                style={styles.resultButton}
                onPress={() => handleSelectSearchResult(result)}
              >
                <Text style={styles.resultButtonText}>Set Active</Text>
              </Pressable>
              <Pressable
                style={[styles.resultButton, styles.resultButtonSecondary]}
                onPress={() => handleSaveLocation(result)}
              >
                <Text style={styles.resultButtonText}>Save</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      {/* Saved locations */}
      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionLabel}>Saved Locations</ThemedText>

        {savedLocations.length === 0 ? (
          <ThemedText style={styles.emptyText}>No saved locations yet.</ThemedText>
        ) : (
          <FlatList
            data={savedLocations}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => {
              const isActive = activeLocation?.id === item.id;
              return (
                <View style={[styles.savedItem, isActive && styles.savedItemActive]}>
                  <View style={styles.savedItemInfo}>
                    <Text style={styles.savedItemName}>{item.name}</Text>
                    {isActive && (
                      <Text style={styles.savedItemBadge}>Active</Text>
                    )}
                  </View>
                  <View style={styles.resultActions}>
                    {!isActive && (
                      <Pressable
                        style={styles.resultButton}
                        onPress={() => handleSetActive(item)}
                      >
                        <Text style={styles.resultButtonText}>Set Active</Text>
                      </Pressable>
                    )}
                    <Pressable
                      style={[styles.resultButton, styles.removeButton]}
                      onPress={() => handleRemoveLocation(item.id)}
                    >
                      <Text style={styles.resultButtonText}>Remove</Text>
                    </Pressable>
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>

    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  heading: {
    marginBottom: 24,
  },
  section: {
    marginBottom: 28,
    gap: 12,
  },
  sectionLabel: {
    marginBottom: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  toggleText: {
    fontSize: 14,
    color: '#666',
  },
  toggleTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111',
    backgroundColor: '#fff',
  },
  searchButton: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  resultItem: {
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 10,
    gap: 6,
  },
  resultName: {
    fontSize: 15,
    fontWeight: '600',
  },
  resultCoords: {
    fontSize: 12,
    opacity: 0.5,
    fontFamily: 'monospace',
  },
  resultActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  resultButton: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resultButtonSecondary: {
    backgroundColor: '#555',
  },
  resultButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyText: {
    opacity: 0.5,
    fontStyle: 'italic',
  },
  savedItem: {
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 10,
    gap: 6,
    marginBottom: 8,
  },
  savedItemActive: {
    backgroundColor: 'rgba(10, 126, 164, 0.1)',
    borderWidth: 1,
    borderColor: '#0a7ea4',
  },
  savedItemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  savedItemName: {
    fontSize: 15,
    fontWeight: '600',
  },
  savedItemBadge: {
    fontSize: 11,
    color: '#0a7ea4',
    fontWeight: '600',
    backgroundColor: 'rgba(10,126,164,0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  removeButton: {
    backgroundColor: '#c0392b',
  },
});

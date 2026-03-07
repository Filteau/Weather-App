// HOME SCREEN
//
// GOAL/PURPOSE: 
// show current weather and a toggle the hourly / daily forecast list.
//
// The process
//   expo-location --> coordinates --> Zustand store (activeLocation)
//   --> React Query hooks --> Update UI

import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useCurrentWeather, useDailyForecast, useHourlyForecast } from '@/hooks/use-weather';
import { getWeatherDescription } from '@/services/open-meteo';
import { useWeatherStore } from '@/store/weather-store';
import type { Coordinates, DailyForecastItem, HourlyForecastItem } from '@/types/weather';

// Forecast timerange toggles
type ForecastMode = 'hourly' | 'daily';

export default function HomeScreen() {
  const [forecastMode, setForecastMode] = useState<ForecastMode>('hourly');

  // Pulls active locs and units out of the Zustand store
  const activeLocation = useWeatherStore((s) => s.activeLocation);
  const setActiveLocation = useWeatherStore((s) => s.setActiveLocation);
  const units = useWeatherStore((s) => s.units);

  const coordinates: Coordinates | null = activeLocation?.coordinates ?? null;

  // Location permission + GPS (On initial load):
  // Ask location permission and get the device's GPS coords
  // Save as active location.
  // ALSO, Users can change this by searching for city in Settings.
  useEffect(() => {
    async function resolveLocation() {
      // Skip GPS request if the user has set a location (in settings tab)
      if (activeLocation) return;

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // TODO: IF DENIED GPS REQUEST - Show a message prompt to set a location manually
        console.warn('[Location] Permission denied. User must search for a city in Settings.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // (Coords to Name) Reverse-geocoder to get city name
      const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
      const name = [place.city, place.region].filter(Boolean).join(', ') || 'Current Location';

      setActiveLocation({
        id: 'gps',            // Fixed 'id' so GPS location is always replaced, not duplicated
        name,
        coordinates: { latitude, longitude },
      });
    }

    resolveLocation();
  }, []);

  // REACT QUERY DATA HOOKS
  const {
    data: currentWeather,
    isLoading: currentLoading,
    isError: currentError,
  } = useCurrentWeather(coordinates);

  const { data: hourlyForecast } = useHourlyForecast(coordinates);
  const { data: dailyForecast } = useDailyForecast(coordinates);

  // Rendering Helpers for hourly and daily forecasts at given coords

  // Render items from HourlyForecastItem to use:
  // local time, forecastTime, forecastTemp, temperature,
  // precipitation probability, weathercode

  function renderHourlyItem({ item }: { item: HourlyForecastItem }) {
    // Format the ISO time string to just show the hour like so ---> "3 PM"
    const hour = new Date(item.time).toLocaleTimeString([], { hour: 'numeric', hour12: true });
    return (
      <View style={styles.forecastItem}>
        <Text style={styles.forecastTime}>{hour}</Text>
        <Text style={styles.forecastTemp}>
          {Math.round(item.temperature)}°{units === 'imperial' ? 'F' : 'C'}
        </Text>
        <Text style={styles.forecastDesc}>{getWeatherDescription(item.weathercode)}</Text>
        <Text style={styles.forecastDetail}>{item.precipitationProbability}% precip</Text>
      </View>
    );
  }

  // Render items from DailyForecastItem to use:
  // day name, forecastTime, forecastTemp, tempMax, tempMin,
  // weathercode and precipitation probability
  function renderDailyItem({ item }: { item: DailyForecastItem }) {
    // Formatting date string to short day name thing like "Mon" or "Wed"
    const day = new Date(item.date).toLocaleDateString([], { weekday: 'short' });
    return (
      <View style={styles.forecastItem}>
        <Text style={styles.forecastTime}>{day}</Text>
        <Text style={styles.forecastTemp}>
          {Math.round(item.tempMax)}° / {Math.round(item.tempMin)}°
        </Text>
        <Text style={styles.forecastDesc}>{getWeatherDescription(item.weathercode)}</Text>
        <Text style={styles.forecastDetail}>{item.precipitationProbability}% precip</Text>
      </View>
    );
  }

  // IF LOADING, THIS IS THE STATE
  if (currentLoading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
        <ThemedText>Loading weather details</ThemedText>
      </ThemedView>
    );
  }

  // IF ERROR, THIS IS THE STATE
  if (currentError) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="title">Something went wrong</ThemedText>
        <ThemedText>Could not load weather data. Check your connection.</ThemedText>
      </ThemedView>
    );
  }

  //  IF NO LOCATION, THIS IS THE STATE
  if (!activeLocation) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="title">No Location Set</ThemedText>
        <ThemedText>Allow location access or search for a city in Settings.</ThemedText>
      </ThemedView>
    );
  }

  // ---- Main rendererer -----------------------------------------
  return (
    <ThemedView style={styles.container}>

      {/* Location name */}
      <ThemedText type="title" style={styles.locationName}>
        {activeLocation.name}
      </ThemedText>

      {/* Current conditions */}
      {currentWeather && (
        <View style={styles.currentWeather}>
          <ThemedText style={styles.currentTemp}>
            {Math.round(currentWeather.temperature)}°{units === 'imperial' ? 'F' : 'C'}
          </ThemedText>
          <ThemedText style={styles.currentDesc}>
            {getWeatherDescription(currentWeather.weathercode)}
          </ThemedText>
          <ThemedText style={styles.currentWind}>
            Wind: {Math.round(currentWeather.windspeed)} {units === 'imperial' ? 'mph' : 'km/h'}
          </ThemedText>
        </View>
      )}

      {/* Hourly / Daily toggle */}
      <View style={styles.toggleRow}>
        <Pressable
          style={[styles.toggleButton, forecastMode === 'hourly' && styles.toggleButtonActive]}
          onPress={() => setForecastMode('hourly')}
        >
          <Text style={[styles.toggleText, forecastMode === 'hourly' && styles.toggleTextActive]}>
            Hourly
          </Text>
        </Pressable>
        <Pressable
          style={[styles.toggleButton, forecastMode === 'daily' && styles.toggleButtonActive]}
          onPress={() => setForecastMode('daily')}
        >
          <Text style={[styles.toggleText, forecastMode === 'daily' && styles.toggleTextActive]}>
            Daily
          </Text>
        </Pressable>
      </View>

      {/* Forecast list */}
      {forecastMode === 'hourly' ? (
        <FlatList
          data={hourlyForecast ?? []}
          keyExtractor={(item) => item.time}
          renderItem={renderHourlyItem}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.forecastList}
        />
      ) : (
        <FlatList
          data={dailyForecast ?? []}
          keyExtractor={(item) => item.date}
          renderItem={renderDailyItem}
          contentContainerStyle={styles.forecastList}
        />
      )}

    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { // edits for text at top of screen
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  centered: { // edits for text at top of screen
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  locationName: { // edits for text at top of screen
    textAlign: 'center',
    marginBottom: 8,
  },
  currentWeather: { // edits for text at top of screen
    alignItems: 'center',
    marginBottom: 24,
  },
  currentTemp: { // edits for text at top of screen
    fontSize: 72,
    fontWeight: 'bold',
    lineHeight: 80,
  },
  currentDesc: { // edits for text at top of screen
    fontSize: 20,
    marginTop: 4,
  },
  currentWind: { // edits for text at top of screen
    fontSize: 14,
    marginTop: 4,
    opacity: 0.7,
  },
  toggleRow: { // "hourly" and "daily" buttons row
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  toggleButton: { // buttons size/look
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  toggleButtonActive: { // button look when activated
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  toggleText: { // text in button
    fontSize: 14,
    color: '#666',
  },
  toggleTextActive: { // text in button
    color: '#fff',
    fontWeight: '600',
  },
  forecastList: { 
    paddingBottom: 435,
    gap: 6,
  },
  forecastItem: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    minWidth: 90,
    alignItems: 'center',
    gap: 4,
    marginRight: 8,
  },
  forecastTime: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.7,
  },
  forecastTemp: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  forecastDesc: {
    fontSize: 11,
    textAlign: 'center',
    opacity: 0.8,
  },
  forecastDetail: {
    fontSize: 11,
    opacity: 0.6,
  },
});

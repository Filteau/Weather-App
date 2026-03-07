// Boilerplate for AirNow API.
// Requires API key
//
// If have key, add it to a .env file:
// EXPO_PUBLIC_AIRNOW_API_KEY=your_key_here
// NOTE: Expo exposes env vars prefixed with EXPO_PUBLIC_ to the app.
// Access it via: process.env.EXPO_PUBLIC_AIRNOW_API_KEY

import axios from 'axios';

import type { AirQualityData } from '@/types/weather';

const BASE_URL = 'https://www.airnowapi.org/aq/observation/latLong/current/';


// fetchAirQuality
// Returns current AQI for a given coordinate.
// Returns an array, one entry per pollutant: PM2.5, Ozone, etc
//
//   const data = await fetchAirQuality(40.7128, -74.0060);
//   const pm25 = data.find(obs => obs.ParameterName === 'PM2.5');

export async function fetchAirQuality(
  latitude: number,
  longitude: number
): Promise<AirQualityData> {
  const apiKey = process.env.EXPO_PUBLIC_AIRNOW_API_KEY;

  // TODO: Add your API key to .env before uncommenting this call.
  // Remove this guard once the key is in place.
  if (!apiKey) {
    console.warn('[AirNow] No API key found. Set EXPO_PUBLIC_AIRNOW_API_KEY in your .env file.');
    return [];
  }

  const response = await axios.get<AirQualityData>(BASE_URL, {
    params: {
      format: 'application/json',
      latitude,
      longitude,
      // Search radius is in miles — increase radius if no data is returned
      distance: 25,
      API_KEY: apiKey,
    },
  });

  return response.data;
}


// getAqiCategory
// Convert AQI value into a color and label.
//
// AQI ranges per EPA standard:
//   0–50    Good           (green)
//   51–100  Moderate       (yellow)
//   101–150 Unhealthy for Sensitive Groups (orange)
//   151–200 Unhealthy      (red)
//   201–300 Very Unhealthy (purple)
//   301+    Hazardous      (maroon)

export function getAqiCategory(aqi: number): { label: string; color: string } {
  if (aqi <= 50)  return { label: 'Good',              color: '#00e400' };
  if (aqi <= 100) return { label: 'Moderate',          color: '#ffff00' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive Groups', color: '#ff7e00' };
  if (aqi <= 200) return { label: 'Unhealthy',         color: '#ff0000' };
  if (aqi <= 300) return { label: 'Very Unhealthy',    color: '#8f3f97' };
  return          { label: 'Hazardous',                color: '#7e0023' };
}

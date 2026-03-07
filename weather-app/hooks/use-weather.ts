// REACT QUERY HOOKS 
// GOALS/PURPOSE: 
// wraps the service layer with hooks.
// Components call these hooks — never call services directly.
//
// React Query handles:
//   - Caching (stale-while-revalidate)
//   - Background refetching
//   - Loading / error states
//   - Deduplication of identical requests
//
// reference: https://tanstack.com/query/latest


import { useQuery } from '@tanstack/react-query';

import {
  fetchWeather,
  parseHourlyForecast,
  parseDailyForecast,
} from '@/services/open-meteo';
import { fetchRadarFrames } from '@/services/rainviewer';
import { fetchAirQuality } from '@/services/airnow';
import { useWeatherStore } from '@/store/weather-store';
import type { Coordinates } from '@/types/weather';

// useCurrentWeather
// Return current weather conditions at given coordinates.
//
//   const { data, isLoading, isError } = useCurrentWeather(coords);
//   data?.temperature  is the current temp
//   data?.weathercode  is the  WMO code pass on to getWeatherDescription()

export function useCurrentWeather(coordinates: Coordinates | null) {
  const units = useWeatherStore((s) => s.units);

  return useQuery({
    // Query key should include coords and units so React Query
    // auto refetches when either changes.
    queryKey: ['current-weather', coordinates, units],
    queryFn: async () => {
      if (!coordinates) return null;
      const data = await fetchWeather(coordinates.latitude, coordinates.longitude, units);
      return data.current_weather;
    },
    // Don't run query until this has coords
    enabled: !!coordinates,
    // Data is considered good for 5 minutes before a background refetch
    staleTime: 5 * 60 * 1000,
  });
}


// Return array of next 24 hourly forecast items.
//
//   const { data } = useHourlyForecast(coords);
//   data?.map(item => item.temperature)

export function useHourlyForecast(coordinates: Coordinates | null) {
  const units = useWeatherStore((s) => s.units);

  return useQuery({
    queryKey: ['hourly-forecast', coordinates, units],
    queryFn: async () => {
      if (!coordinates) return null;
      const data = await fetchWeather(coordinates.latitude, coordinates.longitude, units);
      return parseHourlyForecast(data.hourly);
    },
    enabled: !!coordinates,
    staleTime: 5 * 60 * 1000,
  });
}


// useDailyForecast
// Return array of 7 daily forecast items.
//
//   const { data } = useDailyForecast(coords);
//   data?.map(item => item.tempMax)

export function useDailyForecast(coordinates: Coordinates | null) {
  const units = useWeatherStore((s) => s.units);

  return useQuery({
    queryKey: ['daily-forecast', coordinates, units],
    queryFn: async () => {
      if (!coordinates) return null;
      const data = await fetchWeather(coordinates.latitude, coordinates.longitude, units);
      return parseDailyForecast(data.daily);
    },
    enabled: !!coordinates,
    staleTime: 5 * 60 * 1000,
  });
}


// useRadar
// Returns RainViewer radar frame manifest.
// TODO: Still need to wire this up to your map component on the Map screen.
//
//   const { data } = useRadar();
//   const latestFrame = data?.radar.past.at(-1);
//   const tileUrl = buildTileUrl(data.host, latestFrame.path);

export function useRadar() {
  return useQuery({
    queryKey: ['radar'],
    queryFn: fetchRadarFrames,
    // Radar data refreshes frequently — keep stale time short
    staleTime: 2 * 60 * 1000,
  });
}


// useAirQuality
// Returns AQIs for the location being used.
// TODO: returns an empty array until AirNow API key is set.
//
//   const { data } = useAirQuality(coords);
//   const pm25 = data?.find(o => o.ParameterName === 'PM2.5');

export function useAirQuality(coordinates: Coordinates | null) {
  return useQuery({
    queryKey: ['air-quality', coordinates],
    queryFn: async () => {
      if (!coordinates) return null;
      return fetchAirQuality(coordinates.latitude, coordinates.longitude);
    },
    enabled: !!coordinates,
    staleTime: 15 * 60 * 1000, // AQI updates less frequently
  });
}

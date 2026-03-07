// Boilerplate for Open-Meteo API
// Open-Meteo does not require an API key.


import axios from 'axios';

import type {
  OpenMeteoResponse,
  HourlyForecastItem,
  DailyForecastItem,
  WeatherUnits,
} from '@/types/weather';

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';


// fetchWeather
// Fetches current conditions + hourly + daily from Open-Meteo.
//
//   const data = await fetchWeather(40.7128, -74.0060, 'imperial');

export async function fetchWeather(
  latitude: number,
  longitude: number,
  units: WeatherUnits = 'imperial'
): Promise<OpenMeteoResponse> {
  // Open-Meteo uses "fahrenheit"/"celsius" for temp units
  // and "mph"/"kmh" for wind
  const temperatureUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
  const windSpeedUnit = units === 'imperial' ? 'mph' : 'kmh';

  const response = await axios.get<OpenMeteoResponse>(BASE_URL, {
    params: {
      latitude,
      longitude,
      // Current conditions section ----------------------
      current_weather: true,
      // Hourly fields... can add more items here later
      hourly: [
        'temperature_2m',
        'weathercode',
        'precipitation_probability',
        'windspeed_10m',
      ].join(','),
      // Daily fields... can add more items here later
      daily: [
        'temperature_2m_max',
        'temperature_2m_min',
        'weathercode',
        'precipitation_probability_max',
        'sunrise',
        'sunset',
      ].join(','),
      temperature_unit: temperatureUnit,
      wind_speed_unit: windSpeedUnit,
      // Open-Meteo infers the timezone from coordinates
      timezone: 'auto',
      // Num days of daily forecast, max is 16
      forecast_days: 7,
    },
  });

  return response.data;
}


// parseHourlyForecast
// Transform raw arrays from Open-Meteo into
// an array of objects, easier to use in the UI.
//
// default returns the next 24 hours only.

export function parseHourlyForecast(
  raw: OpenMeteoResponse['hourly'],
  limit = 24        // can decrease/increase limit size
): HourlyForecastItem[] {
  return raw.time.slice(0, limit).map((time, i) => ({
    time,
    temperature: raw.temperature_2m[i],
    weathercode: raw.weathercode[i],
    precipitationProbability: raw.precipitation_probability[i],
    windspeed: raw.windspeed_10m[i],
  }));
}


// parseDailyForecast
// Transforms raw arrays from Open-Meteo into
// an array of objects. 
// 
// It's easier to render as a forecast list.

export function parseDailyForecast(
  raw: OpenMeteoResponse['daily']
): DailyForecastItem[] {
  return raw.time.map((date, i) => ({
    date,
    tempMax: raw.temperature_2m_max[i],
    tempMin: raw.temperature_2m_min[i],
    weathercode: raw.weathercode[i],
    precipitationProbability: raw.precipitation_probability_max[i],
    sunrise: raw.sunrise[i],
    sunset: raw.sunset[i],
  }));
}


// getWeatherDescription
// Converts WMO weather code into description string.
// WMO code table: https://open-meteo.com/en/docs#weathervariables
//
//   getWeatherDescription(61) translates to "Slight Rain"

export function getWeatherDescription(code: number): string {
  const descriptions: Record<number, string> = {
    0: 'Clear Sky',
    1: 'Mainly Clear',
    2: 'Partly Cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Icy Fog',
    51: 'Light Drizzle',
    53: 'Moderate Drizzle',
    55: 'Dense Drizzle',
    61: 'Slight Rain',
    63: 'Moderate Rain',
    65: 'Heavy Rain',
    71: 'Slight Snow',
    73: 'Moderate Snow',
    75: 'Heavy Snow',
    77: 'Snow Grains',
    80: 'Slight Showers',
    81: 'Moderate Showers',
    82: 'Violent Showers',
    85: 'Slight Snow Showers',
    86: 'Heavy Snow Showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm w/ Hail',
    99: 'Thunderstorm w/ Heavy Hail',
  };

  return descriptions[code] ?? 'Unknown';
}

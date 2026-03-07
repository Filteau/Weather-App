
// for all TypeScript interfaces used in the app.
// Import from here in services, hooks, store, and components.



// Shared / Location

/** latitude/longitude coordinate pair */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** location the user has saved or searched */
export interface SavedLocation {
  id: string;           // Unique ID (use Date.now().toString() or uuid)
  name: string;         // Display name e.g. "New York, NY"
  coordinates: Coordinates;
}

/** Temperature/measurement units — Open-Meteo API params */
export type WeatherUnits = 'imperial' | 'metric';


// Open-Meteo — Current Weather
// reference: https://open-meteo.com/en/docs

/** Current conditions returned by Open-Meteo `current_weather` block */
export interface CurrentWeather {
  temperature: number;      // °F or °C, depending on units
  windspeed: number;        // mph or km/h, depending on units
  winddirection: number;    // degrees
  weathercode: number;      // WMO weather code
  is_day: number;           // 1 = daytime, 0 = nighttime
  time: string;             // ISO 8601 timestamp
}


// Open-Meteo — Hourly Forecast
// Each field is an array where index N corresponds to hour N.

/** Raw hourly arrays from Open-Meteo */
export interface HourlyForecastRaw {
  time: string[];                         // ISO timestamps, one per hour
  temperature_2m: number[];               // temp at 2m above ground
  weathercode: number[];                  // WMO code per hour
  precipitation_probability: number[];    // % chance of precipitation
  windspeed_10m: number[];               // wind speed at 10m
}

/** single processed hourly forecast item, from HourlyForecastRaw */
export interface HourlyForecastItem {
  time: string;
  temperature: number;
  weathercode: number;
  precipitationProbability: number;
  windspeed: number;
}


// Open-Meteo — Daily Forecast
// Each field is an array where index N corresponds to day N.

/** Raw daily arrays from Open-Meteo */
export interface DailyForecastRaw {
  time: string[];                             // Date strings e.g. "2026-03-06"
  temperature_2m_max: number[];               // High temp
  temperature_2m_min: number[];               // Low temp
  weathercode: number[];                      // WMO code for the day
  precipitation_probability_max: number[];    // Max daily precip probability
  sunrise: string[];                          // ISO timestamp
  sunset: string[];                           // ISO timestamp
}

/** single processed daily forecast item, from DailyForecastRaw) */
export interface DailyForecastItem {
  date: string;
  tempMax: number;
  tempMin: number;
  weathercode: number;
  precipitationProbability: number;
  sunrise: string;
  sunset: string;
}


// Open-Meteo Full API Response
// This is what the Axios call returns raw from the API.


export interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current_weather: CurrentWeather;
  hourly: HourlyForecastRaw;
  daily: DailyForecastRaw;
}


// AirNow
// Docs: https://docs.airnowapi.org/
// Requires API key

/** single AirNow observation for one pollutant */
export interface AirQualityObservation {
  DateObserved: string;
  HourObserved: number;
  LocalTimeZone: string;
  ReportingArea: string;
  StateCode: string;
  Latitude: number;
  Longitude: number;
  ParameterName: string;  // e.g. "PM2.5", "OZONE"
  AQI: number;            // AQI value
  Category: {
    Number: number;
    Name: string;          // "Good", "Moderate", "Unhealthy"
  };
}

/** full AirNow response is an array of observations, one per pollutant */
export type AirQualityData = AirQualityObservation[];


// RainViewer
// reference: https://www.rainviewer.com/api.html
// No API key required.

/** single radar frame returned from weather-maps endpoint */
export interface RadarFrame {
  time: number;   // Unix timestamp of frame
  path: string;   // Path fragment, append to tile URL base
}

/** full RainViewer API response */
export interface RainViewerResponse {
  version: string;
  generated: number;        // Unix timestamp when the response was generated
  host: string;             // Tile server base host "https://tilecache.rainviewer.com"
  radar: {
    past: RadarFrame[];     // last ~2 hours radar frames
    nowcast: RadarFrame[];  // upcoming ~30 min radar frames
  };
  satellite: {
    infrared: RadarFrame[]; // Infrared satellite frames
  };
}

// Boilerplate for RainViewer radar API.
// RainViewer doesn't require API key.
// reference: https://www.rainviewer.com/api.html


import axios from 'axios';

import type { RainViewerResponse } from '@/types/weather';

// The RainViewer API returns a manifest of available radar frames.
// Each frame has a `path` that needs appended to a tile server URL.
const RAINVIEWER_API_URL = 'https://api.rainviewer.com/public/weather-maps.json';


// fetchRadarFrames
// Returns full RainViewer manifest, includes past radar
// frames and short-term nowcast frames.
//
//   const data = await fetchRadarFrames();
//   const latestFrame = data.radar.past[data.radar.past.length - 1];
//
// To build a map tile URL from a frame:
//   `${data.host}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`
//   Where {z}/{x}/{y} are standard map tile coordinates.
// 
// Look at the RainViewer docs for color schemes and smoothings.

export async function fetchRadarFrames(): Promise<RainViewerResponse> {
  // TODO: Call this and pass the response to your map component.
  // The map component (react-native-maps or whatever else) will use
  // tile URL to render the radar overlay.
  const response = await axios.get<RainViewerResponse>(RAINVIEWER_API_URL);
  return response.data;
}


// buildTileUrl
// Helper for constructing radar tile URL for a given frame.
//
// Params:
//   host      — from RainViewerResponse.host
//   path      — from RadarFrame.path
//   colorScheme — 0-8, controls the radar color palette
//                 (2 = original, 4 = universal blue, 7 = rainfall)
//   smooth    — 1 = smoothed tiles, 0 = sharp
//   snow      — 1 = show snow, 0 = hide snow
//
// Usage inside MapView UrlTile component:
//   urlTemplate={buildTileUrl(host, frame.path)}

export function buildTileUrl(
  host: string,
  path: string,
  colorScheme = 2,
  smooth = 1,
  snow = 1
): string {
  // The {z}/{x}/{y} vars get filled in by map tile renderer
  return `${host}${path}/256/{z}/{x}/{y}/${colorScheme}/${smooth}_${snow}.png`;
}

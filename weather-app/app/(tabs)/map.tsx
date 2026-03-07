// RADAR MAP SCREEN
// GOAL/PURPOSE: displays "live" radar tiles from RainViewer
// overlaid on the base map.
//
// This will be the more difficult goal to achieve.
// 
// This is some boilerplate stuff, to get it functional I still need to:
//   1. Install react-native-maps [DONE]
//   2. For iOS, add the Google Maps API key to app.json under
//      expo.ios.config.googleMapsApiKey (or use Apple Maps,
//      which works out of the box on iOS with no key).
//      [JUST USE APPLE MAPS FOR iOS, ITS SIMPLER]
//   3. Import MapView and UrlTile, then render the radar tile
//      URL from useRadar() + buildTileUrl() as a UrlTile overlay.
//
// REFERENCES:
//   react-native-maps: https://docs.expo.dev/versions/latest/sdk/map-view/
//   RainViewer tiles:  https://www.rainviewer.com/api/weather-maps.html





import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useRadar } from '@/hooks/use-weather';
import { buildTileUrl } from '@/services/rainviewer';
import { useWeatherStore } from '@/store/weather-store';
import MapView, { UrlTile } from 'react-native-maps';

export default function MapScreen() {
  const activeLocation = useWeatherStore((s) => s.activeLocation);
  const { data: radarData, isLoading, isError } = useRadar();

  if (isLoading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
        <ThemedText>Loading radar...</ThemedText>
      </ThemedView>
    );
  }

  if (isError) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="title">Radar unavailable</ThemedText>
        <ThemedText>Could not load radar data.</ThemedText>
      </ThemedView>
    );
  }

  // Gets recent radar frame from old array
  const latestFrame = radarData?.radar.past.at(-1);
  const tileUrl = latestFrame
    ? buildTileUrl(radarData!.host, latestFrame.path)
    : null;

  return (
    <ThemedView style={styles.container}>

      { // MAP VIEW PIECE HERE
        <MapView
          style={StyleSheet.absoluteFillObject}
          initialRegion={{
            latitude: activeLocation?.coordinates.latitude ?? 37.78,
            longitude: activeLocation?.coordinates.longitude ?? -122.43,
            latitudeDelta: 5,
            longitudeDelta: 5,
          }}
        >
          {tileUrl && (
            <UrlTile
              urlTemplate={tileUrl}
              opacity={0.6}
              zIndex={1}
            />
          )}
        </MapView>

        /*
        Add frame animations around here by
        - cycling through radarData.radar.past frames
        - Use and define setInterval
        - then, update the active frame idx in local state.
        */

      }
          /* I removed the below View to prevent a big ol' box getting in the way of the MAP/RADAR */
      {/* <View style={styles.placeholder}>
        <ThemedText type="title">Map / Radar</ThemedText>
        <ThemedText style={styles.hint}>
          [ map.tsx ] Install react-native-maps to render the map.
        </ThemedText>
        {tileUrl && (
          <View style={styles.debugBox}>
            <Text style={styles.debugLabel}>Radar tile URL (ready to use):</Text>
            <Text style={styles.debugUrl} numberOfLines={3}>{tileUrl}</Text>
            <Text style={styles.debugLabel}>
              Available frames: {radarData?.radar.past.length ?? 0} past,{' '}
              {radarData?.radar.nowcast.length ?? 0} nowcast
            </Text>
          </View>
        )}
      </View> */}

    </ThemedView>
  );
}

// Colors and Styles go here
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  hint: {
    textAlign: 'center',
    opacity: 0.6,
  },
  debugBox: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
    gap: 6,
    width: '100%',
  },
  debugLabel: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.7,
  },
  debugUrl: {
    fontSize: 11,
    fontFamily: 'monospace',
    opacity: 0.6,
  },
});

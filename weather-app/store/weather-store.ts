// Global state managed by Zustand.
// The persist middleware saves state to AsyncStorage so details
// survive app restarts, such as saved locations and units preference
//
// references
//   Zustand:      https://zustand.docs.pmnd.rs/
//   AsyncStorage: https://react-native-async-storage.github.io/async-storage/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import type { SavedLocation, WeatherUnits } from '@/types/weather';


// State shape
// Add new global state fields here.

interface WeatherState {
  // The location currently on home screen.
  // null = user hasn't granted location permission.
  activeLocation: SavedLocation | null;

  // Locations arr the user saved.
  savedLocations: SavedLocation[];

  // Fahr/Cel,  API unit params.
  units: WeatherUnits;

  // ---- Actions ------------------------------------------------

  /** Set location, called after GPS resolve or city search */
  setActiveLocation: (location: SavedLocation) => void;

  /** Save location to user-saved list */
  addSavedLocation: (location: SavedLocation) => void;

  /** Remove saved location by ID */
  removeSavedLocation: (id: string) => void;

  /** Toggler switch for imperial and metric */
  setUnits: (units: WeatherUnits) => void;
}


// Store
// `persist` reads/writes to AsyncStorage.
// fields listed in `partialize` are persistant.
// actions are created on load, not persistent.

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set) => ({
      // Initial state
      activeLocation: null,
      savedLocations: [],
      units: 'imperial',

      // Actions
      setActiveLocation: (location) =>
        set({ activeLocation: location }),

      addSavedLocation: (location) =>
        set((state) => {
          // Prevent duplicate locations by ID
          const alreadySaved = state.savedLocations.some((l) => l.id === location.id);
          if (alreadySaved) return state;
          return { savedLocations: [...state.savedLocations, location] };
        }),

      removeSavedLocation: (id) =>
        set((state) => ({
          savedLocations: state.savedLocations.filter((l) => l.id !== id),
        })),

      setUnits: (units) => set({ units }),
    }),
    {
      name: 'weather-app-storage', // AsyncStorage key
      storage: createJSONStorage(() => AsyncStorage),
      
      // persist these fields
      partialize: (state) => ({
        activeLocation: state.activeLocation,
        savedLocations: state.savedLocations,
        units: state.units,
      }),
    }
  )
);

import { FEATURED_CITIES } from '../../../services/weatherApi';
import type { CityLocation, TempUnit, WindUnit } from '../../../types/weather';
import type { WeatherStoreAction } from './actions';

export const V2_STORAGE_KEY = 'meteoclar_v2_store';

export interface WeatherStoreState {
  favorites: CityLocation[];
  primaryCity: CityLocation;
  recentCities: CityLocation[];
  tempUnit: TempUnit;
  windUnit: WindUnit;
}

// State-ul inițial al magazinului meteo
export const initialState: WeatherStoreState = {
  favorites: [FEATURED_CITIES[0], FEATURED_CITIES[1], FEATURED_CITIES[2]],
  primaryCity: FEATURED_CITIES[0], // București
  recentCities: [],
  tempUnit: 'C',
  windUnit: 'kmh',
};

export function loadInitialWeatherState(): WeatherStoreState {
  try {
    const raw = window.localStorage.getItem(V2_STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as Partial<WeatherStoreState>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : initialState.favorites,
      primaryCity: parsed.primaryCity?.slug ? parsed.primaryCity : initialState.primaryCity,
      recentCities: Array.isArray(parsed.recentCities) ? parsed.recentCities : [],
      tempUnit: parsed.tempUnit === 'F' ? 'F' : 'C',
      windUnit: parsed.windUnit === 'ms' ? 'ms' : 'kmh',
    };
  } catch {
    return initialState;
  }
}

// Reducerul primește ca parametri state-ul curent și acțiunea trimisă prin dispatch
export function weatherReducer(
  state: WeatherStoreState,
  action: WeatherStoreAction
): WeatherStoreState {
  switch (action.type) {
    case 'ADD_FAVORITE': {
      const exists = state.favorites.some((city) => city.slug === action.payload.slug);
      if (exists) return state;
      return {
        ...state,
        favorites: [action.payload, ...state.favorites],
      };
    }
    case 'REMOVE_FAVORITE': {
      return {
        ...state,
        favorites: state.favorites.filter((city) => city.slug !== action.payload),
      };
    }
    case 'SET_PRIMARY_CITY': {
      return {
        ...state,
        primaryCity: action.payload,
      };
    }
    case 'SET_TEMP_UNIT': {
      return {
        ...state,
        tempUnit: action.payload,
      };
    }
    case 'SET_WIND_UNIT': {
      return {
        ...state,
        windUnit: action.payload,
      };
    }
    case 'ADD_RECENT_CITY': {
      const filtered = state.recentCities.filter((c) => c.slug !== action.payload.slug);
      return {
        ...state,
        recentCities: [action.payload, ...filtered].slice(0, 6),
      };
    }
    default:
      return state;
  }
}

import type { CityLocation, TempUnit, WindUnit } from '../../../types/weather';

export type WeatherStoreAction =
  | { type: 'ADD_FAVORITE'; payload: CityLocation }
  | { type: 'REMOVE_FAVORITE'; payload: string }
  | { type: 'SET_PRIMARY_CITY'; payload: CityLocation }
  | { type: 'SET_TEMP_UNIT'; payload: TempUnit }
  | { type: 'SET_WIND_UNIT'; payload: WindUnit }
  | { type: 'ADD_RECENT_CITY'; payload: CityLocation };

// Acțiunea care adaugă un oraș în lista de favorite
export function addFavoriteCity(city: CityLocation): WeatherStoreAction {
  return {
    type: 'ADD_FAVORITE',
    payload: city,
  };
}

// Acțiunea care șterge un oraș din lista de favorite
export function removeFavoriteCity(citySlug: string): WeatherStoreAction {
  return {
    type: 'REMOVE_FAVORITE',
    payload: citySlug,
  };
}

// Acțiunea care stabilește orașul principal afișat pe prima pagină
export function setPrimaryCity(city: CityLocation): WeatherStoreAction {
  return {
    type: 'SET_PRIMARY_CITY',
    payload: city,
  };
}

// Acțiunea care schimbă unitatea de temperatură (°C / °F)
export function setTempUnit(unit: TempUnit): WeatherStoreAction {
  return {
    type: 'SET_TEMP_UNIT',
    payload: unit,
  };
}

// Acțiunea care schimbă unitatea vitezei vântului (km/h sau m/s)
export function setWindUnit(unit: WindUnit): WeatherStoreAction {
  return {
    type: 'SET_WIND_UNIT',
    payload: unit,
  };
}

// Acțiunea care adaugă un oraș în istoricul de căutări recente
export function addRecentCity(city: CityLocation): WeatherStoreAction {
  return {
    type: 'ADD_RECENT_CITY',
    payload: city,
  };
}

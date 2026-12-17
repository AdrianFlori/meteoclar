import { createContext } from 'react';
import type { Dispatch } from 'react';
import { initialState } from './reducer';
import type { WeatherStoreState } from './reducer';
import type { WeatherStoreAction } from './actions';

export interface WeatherStoreContextValue {
  weatherState: WeatherStoreState;
  weatherDispatch: Dispatch<WeatherStoreAction>;
}

// Creăm contextul asociat datelor meteo
export const WeatherStoreContext = createContext<WeatherStoreContextValue>({
  weatherState: initialState,
  weatherDispatch: () => {},
});

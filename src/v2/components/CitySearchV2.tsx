import React, { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, MapPin, Search, X } from 'lucide-react';
import {
  EXTRA_KNOWN_CITIES,
  FEATURED_CITIES,
  searchCitiesApi,
} from '../../services/weatherApi';
import { WeatherStoreContext } from '../store/Weather/context';
import { addRecentCity } from '../store/Weather/actions';
import type { CityLocation } from '../../types/weather';

interface CitySearchV2Props {
  variant?: 'hero' | 'surface';
  autoFocus?: boolean;
  onSelectComplete?: (city: CityLocation) => void;
  placeholder?: string;
}

export function buildV2CityRoute(city: CityLocation): string {
  const params = new URLSearchParams({
    lat: city.latitude.toFixed(4),
    lon: city.longitude.toFixed(4),
    nume: city.name,
    tara: city.country,
  });
  if (city.region) params.set('regiune', city.region);
  if (city.countryCode) params.set('cod', city.countryCode);
  return `/oras/${encodeURI(city.slug)}?${params.toString()}`;
}

export function CitySearchV2({
  variant = 'hero',
  autoFocus = false,
  onSelectComplete,
  placeholder = 'Caută orice oraș (ex. Sibiu, Brașov, Viena, Paris)...',
}: CitySearchV2Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const navigate = useNavigate();
  const { weatherState, weatherDispatch } = useContext(WeatherStoreContext);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const found = await searchCitiesApi(trimmed, controller.signal);
        setResults(found);
        setHighlightedIndex(found.length > 0 ? 0 : -1);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError('Căutarea nu este disponibilă momentan.');
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSelectCity = (city: CityLocation) => {
    weatherDispatch(addRecentCity(city));
    setQuery('');
    setOpen(false);
    if (onSelectComplete) {
      onSelectComplete(city);
    }
    navigate(buildV2CityRoute(city));
  };

  const suggestedCities =
    weatherState.recentCities.length > 0
      ? weatherState.recentCities
      : [...FEATURED_CITIES.slice(0, 3), ...EXTRA_KNOWN_CITIES.slice(0, 3)];

  const activeList = query.trim().length >= 2 ? results : suggestedCities;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) {
      if (e.key === 'ArrowDown') setOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % Math.max(activeList.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev <= 0 ? Math.max(activeList.length - 1, 0) : prev - 1
      );
    } else if (e.key === 'Enter' && highlightedIndex >= 0 && activeList[highlightedIndex]) {
      e.preventDefault();
      handleSelectCity(activeList[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const isHero = variant === 'hero';

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex items-center gap-2 rounded-xl border transition-colors ${
          isHero
            ? 'border-white/25 bg-slate-950/60 text-white backdrop-blur-md focus-within:border-sky-400 focus-within:bg-slate-950/80'
            : 'border-slate-300 bg-white text-slate-900 focus-within:border-sky-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100'
        }`}
      >
        <Search
          className={`ml-3.5 h-4 w-4 shrink-0 ${
            isHero ? 'text-slate-300' : 'text-slate-400'
          }`}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Caută un oraș pentru prognoza meteo"
          aria-expanded={open}
          role="combobox"
          aria-autocomplete="list"
          className={`w-full bg-transparent py-3 pr-2 text-sm outline-none ${
            isHero
              ? 'text-white placeholder:text-slate-300'
              : 'text-slate-900 placeholder:text-slate-400 dark:text-slate-100'
          }`}
        />
        {loading && (
          <Loader2
            className="mr-3 h-4 w-4 shrink-0 animate-spin text-sky-400"
            aria-label="Se caută..."
          />
        )}
        {!loading && query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
              inputRef.current?.focus();
            }}
            aria-label="Șterge căutarea"
            className={`mr-2 inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              isHero
                ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 px-3.5 py-2 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {query.trim().length >= 2
              ? 'Rezultate geocodare live'
              : weatherState.recentCities.length > 0
                ? 'Căutări recente'
                : 'Destinații populare'}
          </div>

          {error && (
            <div className="px-4 py-3 text-sm text-rose-600 dark:text-rose-400">{error}</div>
          )}

          {!error && query.trim().length >= 2 && !loading && results.length === 0 && (
            <div className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
              Nu am găsit niciun oraș pentru „{query}”. Încearcă alt nume.
            </div>
          )}

          {activeList.length > 0 && (
            <ul role="listbox" className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
              {activeList.map((city, idx) => {
                const isActive = idx === highlightedIndex;
                return (
                  <li key={`${city.slug}-${city.latitude.toFixed(2)}-${city.longitude.toFixed(2)}`}>
                    <button
                      type="button"
                      onClick={() => handleSelectCity(city)}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-sky-50 text-slate-900 dark:bg-sky-950/60 dark:text-white'
                          : 'text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-3">
                        <MapPin className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">{city.name}</div>
                          <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {[city.region, city.country].filter(Boolean).join(' · ')}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-xs font-mono tabular-nums text-slate-400">
                        <span className="hidden sm:inline">
                          {city.latitude.toFixed(2)}°N, {city.longitude.toFixed(2)}°E
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

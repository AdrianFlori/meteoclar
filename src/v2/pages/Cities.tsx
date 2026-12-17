import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Star } from 'lucide-react';
import { WeatherStoreContext } from '../store/Weather/context';
import { addFavoriteCity, removeFavoriteCity } from '../store/Weather/actions';
import {
  EXTRA_KNOWN_CITIES,
  FEATURED_CITIES,
  fetchCityWeatherApi,
  formatTemp,
  formatWind,
  getWeatherCodeInfo,
} from '../../services/weatherApi';
import { WeatherIcon } from '../../components/WeatherVisuals';
import { ToolbarV2 } from '../components/ToolbarV2';
import { buildV2CityRoute } from '../components/CitySearchV2';
import type { CityLocation, CityWeatherBundle } from '../../types/weather';

const ALL_CITIES: CityLocation[] = [...FEATURED_CITIES, ...EXTRA_KNOWN_CITIES];

type RegionFilter = 'all' | 'ro' | 'eu';
type SortMode = 'default' | 'warmest' | 'coldest' | 'name';

export function Cities() {
  const { weatherState, weatherDispatch } = useContext(WeatherStoreContext);
  const { favorites, tempUnit, windUnit } = weatherState;

  const [bundles, setBundles] = useState<Record<string, CityWeatherBundle>>({});
  const [loading, setLoading] = useState(true);
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [searchTerm, setSearchTerm] = useState('');

  const loadAllCities = useCallback(async () => {
    setLoading(true);
    try {
      const results = await Promise.all(
        ALL_CITIES.map((city) => fetchCityWeatherApi(city, false).catch(() => null))
      );
      const next: Record<string, CityWeatherBundle> = {};
      results.forEach((b) => {
        if (b) next[b.city.slug] = b;
      });
      setBundles(next);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllCities();
  }, [loadAllCities]);

  function handleToggleFavorite(city: CityLocation) {
    const exists = favorites.some((c) => c.slug === city.slug);
    if (exists) {
      weatherDispatch(removeFavoriteCity(city.slug));
    } else {
      weatherDispatch(addFavoriteCity(city));
    }
  }

  const visibleCities = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const filtered = ALL_CITIES.filter((city) => {
      if (regionFilter === 'ro' && city.countryCode !== 'RO') return false;
      if (regionFilter === 'eu' && city.countryCode === 'RO') return false;
      if (query) {
        const hay = `${city.name} ${city.region ?? ''} ${city.country}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sortMode === 'name') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'ro'));
    }
    if (sortMode === 'warmest') {
      return [...filtered].sort((a, b) => {
        const ta = bundles[a.slug]?.current.temperature ?? -999;
        const tb = bundles[b.slug]?.current.temperature ?? -999;
        return tb - ta;
      });
    }
    if (sortMode === 'coldest') {
      return [...filtered].sort((a, b) => {
        const ta = bundles[a.slug]?.current.temperature ?? 999;
        const tb = bundles[b.slug]?.current.temperature ?? 999;
        return ta - tb;
      });
    }
    return filtered;
  }, [regionFilter, sortMode, searchTerm, bundles]);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Toate orașele monitorizate
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Catalogul complet de localități din România și Europa cu temperaturi actuale din API și
          acces direct la prognoza dinamică <code className="font-mono text-xs">/oras/:id</code>.
        </p>
      </header>

      <ToolbarV2 onRefresh={() => void loadAllCities()} isRefreshing={loading} />

      {/* Interactive Filter & Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filtrează după regiune"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900"
        >
          {(
            [
              { id: 'all', label: 'Toate (12)' },
              { id: 'ro', label: 'România (9)' },
              { id: 'eu', label: 'Europa (3)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRegionFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                regionFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filtrează lista..."
              aria-label="Filtrează lista de orașe"
              className="w-48 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-sky-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sortează orașele"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-sky-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="default">Ordine implicită</option>
            <option value="warmest">Cel mai cald</option>
            <option value="coldest">Cel mai rece</option>
            <option value="name">Alfabetic (A–Z)</option>
          </select>
        </div>
      </div>

      {visibleCities.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Niciun oraș nu corespunde filtrului curent.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCities.map((city) => {
            const bundle = bundles[city.slug];
            const info = bundle ? getWeatherCodeInfo(bundle.current.weatherCode) : null;
            const day0 = bundle?.daily[0];
            const isFav = favorites.some((c) => c.slug === city.slug);

            return (
              <article
                key={city.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-sky-400/80 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600/70"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <Link to={buildV2CityRoute(city)} className="min-w-0 flex-1">
                      <h2 className="truncate font-display text-lg font-semibold text-slate-900 hover:text-sky-700 dark:text-white dark:hover:text-sky-400">
                        {city.name}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {[city.region, city.country].filter(Boolean).join(' · ')}
                      </p>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(city)}
                      aria-label={
                        isFav
                          ? `Elimină ${city.name} din favorite`
                          : `Adaugă ${city.name} la favorite`
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800"
                    >
                      <Star className={`h-4 w-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  </div>

                  {!bundle ? (
                    <div className="mt-5 space-y-2" aria-busy="true">
                      <div className="h-9 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      <div className="h-4 w-36 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    </div>
                  ) : info ? (
                    <Link to={buildV2CityRoute(city)} className="mt-5 block">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-display text-4xl font-semibold tabular-nums text-slate-900 dark:text-white">
                          {formatTemp(bundle.current.temperature, tempUnit, false)}
                        </span>
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <WeatherIcon
                            code={bundle.current.weatherCode}
                            isDay={bundle.current.isDay}
                            className="h-5 w-5"
                          />
                          <span>{info.shortLabel}</span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-mono tabular-nums text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <span>
                          {day0
                            ? `${formatTemp(day0.temperatureMin, tempUnit, false)} / ${formatTemp(day0.temperatureMax, tempUnit, false)}`
                            : '—'}
                        </span>
                        <span>
                          Umid. {bundle.current.humidity}% · {formatWind(bundle.current.windSpeed, windUnit)}
                        </span>
                      </div>
                    </Link>
                  ) : null}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(city)}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    {isFav ? 'Elimină din favorite' : 'Adaugă la favorite'}
                  </button>
                  <Link
                    to={buildV2CityRoute(city)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300"
                  >
                    <span>Prognoză</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Home as HomeIcon, Plus, Trash2 } from 'lucide-react';
import { WeatherStoreContext } from '../store/Weather/context';
import {
  addFavoriteCity,
  removeFavoriteCity,
  setPrimaryCity,
} from '../store/Weather/actions';
import {
  FEATURED_CITIES,
  fetchCityWeatherApi,
  formatTemp,
  formatWind,
  getWeatherCodeInfo,
} from '../../services/weatherApi';
import { WeatherIcon } from '../../components/WeatherVisuals';
import { ToolbarV2 } from '../components/ToolbarV2';
import { buildV2CityRoute } from '../components/CitySearchV2';
import type { CityWeatherBundle } from '../../types/weather';

export function Favorites() {
  const { weatherState, weatherDispatch } = useContext(WeatherStoreContext);
  const { favorites, primaryCity, tempUnit, windUnit } = weatherState;

  const [bundles, setBundles] = useState<Record<string, CityWeatherBundle>>({});
  const [loading, setLoading] = useState(false);

  const loadFavorites = useCallback(async () => {
    if (favorites.length === 0) {
      setBundles({});
      return;
    }
    setLoading(true);
    try {
      const results = await Promise.all(
        favorites.map((city) => fetchCityWeatherApi(city, false).catch(() => null))
      );
      const next: Record<string, CityWeatherBundle> = {};
      results.forEach((b) => {
        if (b) next[b.city.slug] = b;
      });
      setBundles(next);
    } finally {
      setLoading(false);
    }
  }, [favorites]);

  useEffect(() => {
    void loadFavorites();
  }, [loadFavorites]);

  const quickAddCities = FEATURED_CITIES.filter(
    (c) => !favorites.some((fav) => fav.slug === c.slug)
  );

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Orașe favorite ({favorites.length})
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Lista este gestionată prin <code className="font-mono text-xs">WeatherStoreContext</code> și{' '}
          <code className="font-mono text-xs">weatherReducer</code> (acțiuni{' '}
          <code className="font-mono text-xs">ADD_FAVORITE</code> /{' '}
          <code className="font-mono text-xs">REMOVE_FAVORITE</code>).
        </p>
      </header>

      <ToolbarV2 onRefresh={() => void loadFavorites()} isRefreshing={loading} />

      {favorites.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Nu ai niciun oraș salvat în favorite
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Adaugă orașe din pagina principală, din catalogul complet sau alege rapid mai jos.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {FEATURED_CITIES.slice(0, 4).map((city) => (
              <button
                key={city.slug}
                type="button"
                onClick={() => weatherDispatch(addFavoriteCity(city))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-sky-500 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Plus className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>{city.name}</span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((city) => {
            const bundle = bundles[city.slug];
            const info = bundle ? getWeatherCodeInfo(bundle.current.weatherCode) : null;
            const day0 = bundle?.daily[0];
            const isPrimary = primaryCity.slug === city.slug;

            return (
              <article
                key={city.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <Link to={buildV2CityRoute(city)} className="min-w-0 flex-1">
                      <h2 className="truncate font-display text-lg font-semibold text-slate-900 hover:text-sky-700 dark:text-white dark:hover:text-sky-400">
                        {city.name}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {[city.region, city.country].filter(Boolean).join(' · ')}
                        {isPrimary ? ' · Oraș principal' : ''}
                      </p>
                    </Link>

                    <button
                      type="button"
                      onClick={() => weatherDispatch(removeFavoriteCity(city.slug))}
                      aria-label={`Șterge ${city.name} din favorite`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {!bundle ? (
                    <div className="mt-5 space-y-2" aria-busy="true">
                      <div className="h-9 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      <div className="h-4 w-32 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    </div>
                  ) : info ? (
                    <div className="mt-5 space-y-3">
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

                      <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        <span>
                          {day0
                            ? `${formatTemp(day0.temperatureMin, tempUnit, false)} / ${formatTemp(day0.temperatureMax, tempUnit, false)}`
                            : '—'}
                        </span>
                        <span>
                          Umid. {bundle.current.humidity}% · {formatWind(bundle.current.windSpeed, windUnit)}
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={isPrimary}
                    onClick={() => weatherDispatch(setPrimaryCity(city))}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 disabled:text-sky-700 dark:text-slate-400 dark:hover:text-white dark:disabled:text-sky-400"
                  >
                    <HomeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isPrimary ? 'Principal' : 'Setează principal'}</span>
                  </button>

                  <Link
                    to={buildV2CityRoute(city)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300"
                  >
                    <span>Detalii</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {quickAddCities.length > 0 && favorites.length > 0 && (
        <section className="space-y-3 border-t border-slate-200 pt-6 dark:border-slate-800">
          <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Adaugă rapid alte orașe
          </h2>
          <div className="flex flex-wrap gap-2">
            {quickAddCities.map((city) => (
              <button
                key={city.slug}
                type="button"
                onClick={() => weatherDispatch(addFavoriteCity(city))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-500 hover:text-sky-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{city.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

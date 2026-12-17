import { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { WeatherStoreContext } from '../store/Weather/context';
import { addFavoriteCity, removeFavoriteCity } from '../store/Weather/actions';
import {
  FEATURED_CITIES,
  fetchCityWeatherApi,
  formatClockTime,
  formatTemp,
  formatWind,
  formatWindDirection,
  getWeatherCodeInfo,
} from '../../services/weatherApi';
import { AtmosphericBackdrop, WeatherIcon } from '../../components/WeatherVisuals';
import { CitySearchV2, buildV2CityRoute } from '../components/CitySearchV2';
import { ToolbarV2 } from '../components/ToolbarV2';
import { HourlyChartV2 } from '../components/HourlyChartV2';
import type { CityLocation, CityWeatherBundle } from '../../types/weather';

const HOME_FEATURED_FOUR = FEATURED_CITIES.slice(0, 4);

export function Home() {
  // Utilizăm valoarea oferită de context (similar modelului StackBlitz)
  const { weatherState, weatherDispatch } = useContext(WeatherStoreContext);
  const { primaryCity, favorites, tempUnit, windUnit } = weatherState;

  const [primaryBundle, setPrimaryBundle] = useState<CityWeatherBundle | null>(null);
  const [featuredBundles, setFeaturedBundles] = useState<Record<string, CityWeatherBundle>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [primaryData, ...fourResults] = await Promise.all([
        fetchCityWeatherApi(primaryCity, true),
        ...HOME_FEATURED_FOUR.map((city) =>
          fetchCityWeatherApi(city, false).catch(() => null)
        ),
      ]);

      setPrimaryBundle(primaryData);
      const nextMap: Record<string, CityWeatherBundle> = {};
      fourResults.forEach((bundle) => {
        if (bundle) {
          nextMap[bundle.city.slug] = bundle;
        }
      });
      setFeaturedBundles(nextMap);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Nu s-au putut încărca datele meteo curente.'
      );
    } finally {
      setLoading(false);
    }
  }, [primaryCity]);

  useEffect(() => {
    void loadHomeData();
  }, [loadHomeData]);

  function handleToggleFavorite(city: CityLocation) {
    const exists = favorites.some((c) => c.slug === city.slug);
    if (exists) {
      weatherDispatch(removeFavoriteCity(city.slug));
    } else {
      weatherDispatch(addFavoriteCity(city));
    }
  }

  const primaryCode = primaryBundle?.current.weatherCode ?? 0;
  const primaryInfo = getWeatherCodeInfo(primaryCode);
  const todayForecast = primaryBundle?.daily[0];
  const isPrimaryFav = favorites.some((c) => c.slug === primaryCity.slug);

  return (
    <div className="space-y-10">
      {/* Hero atmospheric spotlight */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-900 text-white dark:border-slate-800">
        <AtmosphericBackdrop weatherCode={primaryCode} cityName={primaryCity.name} />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-200">
                <span>Oraș principal</span>
                <span aria-hidden="true">·</span>
                <span>{[primaryCity.region, primaryCity.country].filter(Boolean).join(', ')}</span>
                {primaryBundle && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Ora locală {formatClockTime(primaryBundle.current.time)}
                    </span>
                  </>
                )}
              </div>

              {loading && !primaryBundle ? (
                <div className="space-y-3 py-4" aria-busy="true">
                  <div className="h-10 w-52 animate-pulse rounded-lg bg-white/15" />
                  <div className="h-16 w-40 animate-pulse rounded-lg bg-white/15" />
                </div>
              ) : error && !primaryBundle ? (
                <div className="space-y-3 py-2">
                  <h1 className="font-display text-3xl font-semibold text-white">
                    {primaryCity.name}
                  </h1>
                  <p className="text-sm text-rose-200">{error}</p>
                  <button
                    type="button"
                    onClick={() => void loadHomeData()}
                    className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100"
                  >
                    Reîncearcă
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <h1 className="font-display text-3xl font-semibold tracking-tight text-white text-balance sm:text-4xl">
                      {primaryCity.name}
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-200">
                      {primaryInfo.label} — {primaryInfo.description}
                    </p>
                  </div>

                  {primaryBundle && (
                    <div className="flex flex-wrap items-end gap-6">
                      <div className="flex items-center gap-4">
                        <span className="font-display text-6xl font-semibold tracking-tight tabular-nums sm:text-7xl">
                          {formatTemp(primaryBundle.current.temperature, tempUnit, false)}
                        </span>
                        <div className="space-y-1 text-sm text-slate-200">
                          <div className="flex items-center gap-2 font-medium text-white">
                            <WeatherIcon
                              code={primaryBundle.current.weatherCode}
                              isDay={primaryBundle.current.isDay}
                              className="h-5 w-5"
                            />
                            <span>{primaryInfo.shortLabel}</span>
                          </div>
                          <div className="font-mono text-xs tabular-nums text-slate-300">
                            Resimțită {formatTemp(primaryBundle.current.apparentTemperature, tempUnit)}
                          </div>
                          {todayForecast && (
                            <div className="font-mono text-xs tabular-nums text-slate-300">
                              Min {formatTemp(todayForecast.temperatureMin, tempUnit, false)} / Max{' '}
                              {formatTemp(todayForecast.temperatureMax, tempUnit, false)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={buildV2CityRoute(primaryCity)}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0"
                >
                  <span>Deschide prognoza detaliată</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(primaryCity)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
                >
                  <Star
                    className={`h-3.5 w-3.5 ${isPrimaryFav ? 'fill-amber-400 text-amber-400' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isPrimaryFav ? 'Salvat la favorite' : 'Adaugă la favorite'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-200">
                  Caută orice localitate (navigare dinamică /oras/:id)
                </label>
                <CitySearchV2 variant="hero" />
              </div>

              {primaryBundle && (
                <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/15 pt-4 sm:grid-cols-4 lg:grid-cols-2">
                  <div>
                    <div className="text-xs text-slate-300">Umiditate</div>
                    <div className="mt-0.5 font-mono text-base font-medium tabular-nums text-white">
                      {primaryBundle.current.humidity}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-300">Vânt</div>
                    <div className="mt-0.5 font-mono text-base font-medium tabular-nums text-white">
                      {formatWind(primaryBundle.current.windSpeed, windUnit)}{' '}
                      <span className="text-xs text-slate-300">
                        {formatWindDirection(primaryBundle.current.windDirection)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-300">Presiune</div>
                    <div className="mt-0.5 font-mono text-base font-medium tabular-nums text-white">
                      {Math.round(primaryBundle.current.pressureMsl)} hPa
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-300">Favorite salvate</div>
                    <div className="mt-0.5 font-mono text-base font-medium tabular-nums text-white">
                      {favorites.length} {favorites.length === 1 ? 'oraș' : 'orașe'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <ToolbarV2
        lastUpdated={primaryBundle?.fetchedAt}
        onRefresh={() => void loadHomeData()}
        isRefreshing={loading}
      />

      {/* 4 Featured Cities + Link to /orase (mirrors StackBlitz Home -> 4 items + "Vezi toate") */}
      <section aria-labelledby="v2-featured-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="v2-featured-heading"
              className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              Orașe recomandate
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Selectează un oraș pentru ruta dinamică <code className="font-mono text-xs">/oras/:id</code> sau salvează-l în favorite.
            </p>
          </div>
          <Link
            to="/orase"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300 whitespace-nowrap shrink-0"
          >
            <span>Vezi toate orașele</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_FEATURED_FOUR.map((city) => {
            const bundle = featuredBundles[city.slug];
            const info = bundle ? getWeatherCodeInfo(bundle.current.weatherCode) : null;
            const day0 = bundle?.daily[0];
            const isFav = favorites.some((c) => c.slug === city.slug);

            return (
              <article
                key={city.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-sky-400/80 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600/70"
              >
                <div>
                  <Link to={buildV2CityRoute(city)} className="block">
                    <h3 className="truncate font-display text-lg font-semibold text-slate-900 hover:text-sky-700 dark:text-white dark:hover:text-sky-400">
                      {city.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {[city.region, city.country].filter(Boolean).join(' · ')}
                    </p>

                    {!bundle ? (
                      <div className="mt-5 space-y-2" aria-busy="true">
                        <div className="h-8 w-20 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                        <div className="h-4 w-28 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      </div>
                    ) : info ? (
                      <div className="mt-5 space-y-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatTemp(bundle.current.temperature, tempUnit, false)}
                          </span>
                          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                            <WeatherIcon
                              code={bundle.current.weatherCode}
                              isDay={bundle.current.isDay}
                              className="h-4 w-4"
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
                          <span>{formatWind(bundle.current.windSpeed, windUnit)}</span>
                        </div>
                      </div>
                    ) : null}
                  </Link>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(city)}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      isFav
                        ? 'border border-amber-300/80 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300'
                        : 'border border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-500 hover:bg-sky-50 hover:text-sky-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-500'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${isFav ? 'fill-amber-500 text-amber-500' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isFav ? 'Salvat la favorite' : 'Adaugă la favorite'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 24-hour curve for primary city */}
      {primaryBundle && primaryBundle.hourly.length > 0 && (
        <section
          aria-labelledby="v2-hourly-heading"
          className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2
                id="v2-hourly-heading"
                className="font-display text-xl font-semibold text-slate-900 dark:text-white"
              >
                Evoluția temperaturii pe 24 de ore — {primaryCity.name}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Date orare preluate live din API-ul Open-Meteo.
              </p>
            </div>
            <Link
              to={buildV2CityRoute(primaryCity)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300 whitespace-nowrap shrink-0"
            >
              <span>Prognoza pe 7 zile</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <HourlyChartV2 hourly={primaryBundle.hourly} />
        </section>
      )}
    </div>
  );
}

import { useCallback, useContext, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Compass, Home as HomeIcon, Star } from 'lucide-react';
import { WeatherStoreContext } from '../store/Weather/context';
import {
  addFavoriteCity,
  addRecentCity,
  removeFavoriteCity,
  setPrimaryCity,
} from '../store/Weather/actions';
import {
  fetchCityWeatherApi,
  findKnownCityBySlug,
  formatClockTime,
  formatRomanianDay,
  formatRomanianShortDate,
  formatTemp,
  formatWind,
  formatWindDirection,
  getAqiInfo,
  getUvLabel,
  getWeatherCodeInfo,
  searchCitiesApi,
  slugifyCityName,
} from '../../services/weatherApi';
import { AtmosphericBackdrop, WeatherIcon } from '../../components/WeatherVisuals';
import { ToolbarV2 } from '../components/ToolbarV2';
import { HourlyChartV2 } from '../components/HourlyChartV2';
import type { CityLocation, CityWeatherBundle } from '../../types/weather';

export function City() {
  // Preluăm parametrul dinamic :id din URL (exact ca în modelul StackBlitz Product.jsx)
  const params = useParams<{ id: string }>();
  const rawId = params.id ?? 'bucuresti';
  const id = decodeURI(rawId);

  const [searchParams] = useSearchParams();
  const { weatherState, weatherDispatch } = useContext(WeatherStoreContext);
  const { favorites, primaryCity, tempUnit, windUnit } = weatherState;

  const [city, setCity] = useState<CityLocation | null>(null);
  const [bundle, setBundle] = useState<CityWeatherBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const latParam = searchParams.get('lat');
  const lonParam = searchParams.get('lon');
  const numeParam = searchParams.get('nume');
  const taraParam = searchParams.get('tara');
  const regiuneParam = searchParams.get('regiune');
  const codParam = searchParams.get('cod');

  const resolveAndFetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let targetCity: CityLocation | undefined;

      if (latParam && lonParam && numeParam) {
        const lat = Number(latParam);
        const lon = Number(lonParam);
        if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
          targetCity = {
            slug: slugifyCityName(id),
            name: numeParam,
            region: regiuneParam ?? undefined,
            country: taraParam ?? 'România',
            countryCode: codParam ?? '',
            latitude: lat,
            longitude: lon,
          };
        }
      }

      if (!targetCity) {
        targetCity = findKnownCityBySlug(id);
      }

      if (!targetCity) {
        const queryName = id.replace(/-/g, ' ');
        const found = await searchCitiesApi(queryName);
        if (found.length > 0) {
          targetCity = found[0];
        }
      }

      if (!targetCity) {
        setCity(null);
        setBundle(null);
        setError(`Nu am găsit localitatea „${id}” în baza de date meteorologică.`);
        return;
      }

      setCity(targetCity);
      weatherDispatch(addRecentCity(targetCity));
      const weatherData = await fetchCityWeatherApi(targetCity, true);
      setBundle(weatherData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Nu s-au putut încărca datele meteorologice pentru acest oraș.'
      );
    } finally {
      setLoading(false);
    }
  }, [id, latParam, lonParam, numeParam, taraParam, regiuneParam, codParam, weatherDispatch]);

  useEffect(() => {
    void resolveAndFetch();
  }, [resolveAndFetch]);

  if (loading && !bundle) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-5 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 w-full animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-72 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (error || !city) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
          Localitate indisponibilă
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
          {error ?? 'Adresa solicitată nu a putut fi rezolvată.'}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to="/orase"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Înapoi la lista de orașe</span>
          </Link>
        </div>
      </div>
    );
  }

  const isFav = favorites.some((c) => c.slug === city.slug);
  const isPrimary = primaryCity.slug === city.slug;
  const weatherInfo = bundle ? getWeatherCodeInfo(bundle.current.weatherCode) : null;
  const today = bundle?.daily[0];
  const weekMin = bundle ? Math.min(...bundle.daily.map((d) => d.temperatureMin)) : 0;
  const weekMax = bundle ? Math.max(...bundle.daily.map((d) => d.temperatureMax)) : 1;
  const weekRange = Math.max(weekMax - weekMin, 1);

  const uvInfo = getUvLabel(bundle?.current.uvIndex ?? today?.uvIndexMax ?? 0);
  const aqiInfo = getAqiInfo(bundle?.airQuality?.europeanAqi ?? null);

  function handleToggleFavorite() {
    if (!city) return;
    if (isFav) {
      weatherDispatch(removeFavoriteCity(city.slug));
    } else {
      weatherDispatch(addFavoriteCity(city));
    }
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Cale navigare"
        className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
      >
        <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
          Acasă
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/orase" className="hover:text-slate-900 dark:hover:text-white">
          Orașe
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-slate-900 dark:text-white">{city.name}</span>
      </nav>

      {/* Atmospheric Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-900 text-white dark:border-slate-800">
        <AtmosphericBackdrop
          weatherCode={bundle?.current.weatherCode ?? 0}
          cityName={city.name}
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
                <span>{[city.region, city.country].filter(Boolean).join(', ')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {city.latitude.toFixed(2)}°N, {city.longitude.toFixed(2)}°E
                </span>
                {bundle?.city.elevation !== undefined && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Altitudine {Math.round(bundle.city.elevation)} m
                    </span>
                  </>
                )}
              </div>

              <div>
                <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {city.name}
                </h1>
                {weatherInfo && (
                  <p className="mt-1 text-sm text-slate-200">
                    {weatherInfo.label} — {weatherInfo.description}
                  </p>
                )}
              </div>

              {bundle && weatherInfo && (
                <div className="flex flex-wrap items-end gap-6">
                  <span className="font-display text-6xl font-semibold tracking-tight tabular-nums sm:text-7xl">
                    {formatTemp(bundle.current.temperature, tempUnit, false)}
                  </span>
                  <div className="space-y-1 text-sm text-slate-200">
                    <div className="flex items-center gap-2 font-medium text-white">
                      <WeatherIcon
                        code={bundle.current.weatherCode}
                        isDay={bundle.current.isDay}
                        className="h-5 w-5"
                      />
                      <span>{weatherInfo.label}</span>
                    </div>
                    <div className="font-mono text-xs tabular-nums text-slate-300">
                      Resimțită {formatTemp(bundle.current.apparentTemperature, tempUnit)}
                      {today && (
                        <>
                          {' · '}Min {formatTemp(today.temperatureMin, tempUnit, false)} / Max{' '}
                          {formatTemp(today.temperatureMax, tempUnit, false)}
                        </>
                      )}
                    </div>
                    {today && (
                      <div className="font-mono text-xs tabular-nums text-slate-300">
                        Răsărit {formatClockTime(today.sunrise)} · Apus {formatClockTime(today.sunset)}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleFavorite}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
              >
                <Star
                  className={`h-3.5 w-3.5 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFav ? 'Elimină din favorite' : 'Adaugă la favorite'}</span>
              </button>

              <button
                type="button"
                disabled={isPrimary}
                onClick={() => weatherDispatch(setPrimaryCity(city))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/20 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <HomeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isPrimary ? 'Oraș principal' : 'Setează principal'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <ToolbarV2
        lastUpdated={bundle?.fetchedAt}
        onRefresh={() => void resolveAndFetch()}
        isRefreshing={loading}
      />

      {bundle && (
        <>
          <section
            aria-labelledby="v2-detail-hourly"
            className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2
              id="v2-detail-hourly"
              className="mb-5 font-display text-xl font-semibold text-slate-900 dark:text-white"
            >
              Prognoză orară (următoarele 24 de ore)
            </h2>
            <HourlyChartV2 hourly={bundle.hourly} />
          </section>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* 7-day forecast */}
            <section
              aria-labelledby="v2-daily-heading"
              className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2
                  id="v2-daily-heading"
                  className="font-display text-xl font-semibold text-slate-900 dark:text-white"
                >
                  Prognoză pe 7 zile
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Min / Max zilnic
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {bundle.daily.map((day, idx) => {
                  const info = getWeatherCodeInfo(day.weatherCode);
                  const leftPct = ((day.temperatureMin - weekMin) / weekRange) * 100;
                  const widthPct = Math.max(
                    ((day.temperatureMax - day.temperatureMin) / weekRange) * 100,
                    8
                  );

                  return (
                    <div
                      key={day.date}
                      className="grid grid-cols-12 items-center gap-3 py-3 text-sm"
                    >
                      <div className="col-span-4 sm:col-span-3">
                        <div className="font-medium text-slate-900 dark:text-white">
                          {formatRomanianDay(day.date, idx)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {formatRomanianShortDate(day.date)}
                        </div>
                      </div>

                      <div className="col-span-3 sm:col-span-4 flex items-center gap-2.5 min-w-0">
                        <WeatherIcon code={day.weatherCode} isDay className="h-5 w-5 shrink-0" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                            {info.shortLabel}
                          </div>
                          <div className="font-mono text-[11px] tabular-nums text-sky-700 dark:text-sky-400">
                            {day.precipitationProbabilityMax > 0
                              ? `${day.precipitationProbabilityMax}% · ${day.precipitationSum.toFixed(1)} mm`
                              : 'Fără precipitații'}
                          </div>
                        </div>
                      </div>

                      <div className="col-span-5 flex items-center gap-2.5">
                        <span className="w-9 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {formatTemp(day.temperatureMin, tempUnit, false)}
                        </span>
                        <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-500 to-amber-500"
                            style={{
                              left: `${leftPct}%`,
                              width: `${Math.min(widthPct, 100 - leftPct)}%`,
                            }}
                          />
                        </div>
                        <span className="w-9 font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                          {formatTemp(day.temperatureMax, tempUnit, false)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Atmospheric Indicators & Air Quality */}
            <section
              aria-labelledby="v2-metrics-heading"
              className="lg:col-span-5 space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <h2
                id="v2-metrics-heading"
                className="font-display text-xl font-semibold text-slate-900 dark:text-white"
              >
                Indicatori atmosferici
              </h2>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-b border-slate-100 pb-6 dark:border-slate-800">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Vânt și rafale</dt>
                  <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatWind(bundle.current.windSpeed, windUnit)}
                  </dd>
                  <dd className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Compass className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    <span>
                      {formatWindDirection(bundle.current.windDirection)} · Rafale{' '}
                      {formatWind(bundle.current.windGusts, windUnit)}
                    </span>
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Umiditate relativă</dt>
                  <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                    {bundle.current.humidity}%
                  </dd>
                  <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {bundle.current.dewPoint !== undefined
                      ? `Punct de rouă ${formatTemp(bundle.current.dewPoint, tempUnit)}`
                      : 'Nivel standard'}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Presiune</dt>
                  <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                    {Math.round(bundle.current.pressureMsl)} hPa
                  </dd>
                  <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {bundle.current.pressureMsl >= 1020
                      ? 'Ridicată (stabil)'
                      : bundle.current.pressureMsl <= 1005
                        ? 'Scăzută (instabil)'
                        : 'Normală'}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Indice UV</dt>
                  <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                    {(bundle.current.uvIndex ?? today?.uvIndexMax ?? 0).toFixed(1)}
                  </dd>
                  <dd className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Nivel {uvInfo.label.toLowerCase()}
                  </dd>
                </div>
              </dl>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Calitatea aerului (EAQI)
                  </h3>
                  <span
                    className={`text-xs font-semibold ${
                      aqiInfo.tone === 'good'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : aqiInfo.tone === 'moderate'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {aqiInfo.label}
                    {bundle.airQuality?.europeanAqi !== null &&
                    bundle.airQuality?.europeanAqi !== undefined
                      ? ` (${Math.round(bundle.airQuality.europeanAqi)})`
                      : ''}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{aqiInfo.detail}</p>

                {bundle.airQuality && (
                  <div className="grid grid-cols-3 gap-3 pt-1 text-xs">
                    <div>
                      <div className="text-slate-400 dark:text-slate-500">PM2.5</div>
                      <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-white">
                        {bundle.airQuality.pm25 !== null
                          ? `${bundle.airQuality.pm25.toFixed(1)} µg/m³`
                          : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 dark:text-slate-500">PM10</div>
                      <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-white">
                        {bundle.airQuality.pm10 !== null
                          ? `${bundle.airQuality.pm10.toFixed(1)} µg/m³`
                          : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 dark:text-slate-500">Ozon (O₃)</div>
                      <div className="mt-0.5 font-mono font-medium tabular-nums text-slate-900 dark:text-white">
                        {bundle.airQuality.ozone !== null
                          ? `${bundle.airQuality.ozone.toFixed(0)} µg/m³`
                          : '—'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

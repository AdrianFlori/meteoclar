import type {
  AirQualityData,
  CityLocation,
  CityWeatherBundle,
  DailyForecastItem,
  HourlyForecastItem,
  TempUnit,
  WeatherCategory,
  WeatherCodeInfo,
  WindUnit,
} from '../types/weather';

const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const AIR_QUALITY_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export const WEATHER_BACKDROPS: Record<WeatherCategory, string> = {
  clear: '/src/assets/images/weather_clear_sky_1796728125031.jpg',
  cloudy: '/src/assets/images/weather_cloudy_mist_1796728123690.jpg',
  fog: '/src/assets/images/weather_cloudy_mist_1796728123690.jpg',
  rain: '/src/assets/images/weather_rain_storm_1796728123703.jpg',
  storm: '/src/assets/images/weather_rain_storm_1796728123703.jpg',
  snow: '/src/assets/images/weather_snow_alpine_1796728125189.jpg',
};

export const FEATURED_CITIES: CityLocation[] = [
  {
    slug: 'bucuresti',
    name: 'București',
    region: 'Muntenia',
    country: 'România',
    countryCode: 'RO',
    latitude: 44.4268,
    longitude: 26.1025,
    timezone: 'Europe/Bucharest',
  },
  {
    slug: 'cluj-napoca',
    name: 'Cluj-Napoca',
    region: 'Transilvania',
    country: 'România',
    countryCode: 'RO',
    latitude: 46.7712,
    longitude: 23.6236,
    timezone: 'Europe/Bucharest',
  },
  {
    slug: 'brasov',
    name: 'Brașov',
    region: 'Transilvania',
    country: 'România',
    countryCode: 'RO',
    latitude: 45.6427,
    longitude: 25.5887,
    timezone: 'Europe/Bucharest',
  },
  {
    slug: 'timisoara',
    name: 'Timișoara',
    region: 'Banat',
    country: 'România',
    countryCode: 'RO',
    latitude: 45.7489,
    longitude: 21.2087,
    timezone: 'Europe/Bucharest',
  },
  {
    slug: 'iasi',
    name: 'Iași',
    region: 'Moldova',
    country: 'România',
    countryCode: 'RO',
    latitude: 47.1585,
    longitude: 27.6014,
    timezone: 'Europe/Bucharest',
  },
  {
    slug: 'constanta',
    name: 'Constanța',
    region: 'Dobrogea',
    country: 'România',
    countryCode: 'RO',
    latitude: 44.1598,
    longitude: 28.6348,
    timezone: 'Europe/Bucharest',
  },
];

export const EXTRA_KNOWN_CITIES: CityLocation[] = [
  {
    slug: 'sibiu',
    name: 'Sibiu',
    region: 'Transilvania',
    country: 'România',
    countryCode: 'RO',
    latitude: 45.7983,
    longitude: 24.1256,
    timezone: 'Europe/Bucharest',
  },
  {
    slug: 'oradea',
    name: 'Oradea',
    region: 'Crișana',
    country: 'România',
    countryCode: 'RO',
    latitude: 47.0465,
    longitude: 21.9189,
    timezone: 'Europe/Bucharest',
  },
  {
    slug: 'craiova',
    name: 'Craiova',
    region: 'Oltenia',
    country: 'România',
    countryCode: 'RO',
    latitude: 44.3302,
    longitude: 23.7949,
    timezone: 'Europe/Bucharest',
  },
  {
    slug: 'viena',
    name: 'Viena',
    region: 'Vienna',
    country: 'Austria',
    countryCode: 'AT',
    latitude: 48.2082,
    longitude: 16.3738,
    timezone: 'Europe/Vienna',
  },
  {
    slug: 'paris',
    name: 'Paris',
    region: 'Île-de-France',
    country: 'Franța',
    countryCode: 'FR',
    latitude: 48.8566,
    longitude: 2.3522,
    timezone: 'Europe/Paris',
  },
  {
    slug: 'londra',
    name: 'Londra',
    region: 'Greater London',
    country: 'Regatul Unit',
    countryCode: 'GB',
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
  },
];

export function slugifyCityName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function findKnownCityBySlug(slug: string): CityLocation | undefined {
  const normalized = slugifyCityName(slug);
  return [...FEATURED_CITIES, ...EXTRA_KNOWN_CITIES].find(
    (c) => c.slug === normalized
  );
}

export function getWeatherCodeInfo(code: number): WeatherCodeInfo {
  switch (code) {
    case 0:
      return {
        label: 'Cer senin',
        shortLabel: 'Senin',
        category: 'clear',
        description: 'Vizibilitate excelentă, fără nori semnificativi.',
      };
    case 1:
      return {
        label: 'Predominant senin',
        shortLabel: 'Mai mult senin',
        category: 'clear',
        description: 'Cer în mare parte degajat cu câțiva nori izolați.',
      };
    case 2:
      return {
        label: 'Parțial noros',
        shortLabel: 'Parțial noros',
        category: 'cloudy',
        description: 'Alternanță de intervale însorite și înnorări trecătoare.',
      };
    case 3:
      return {
        label: 'Cer acoperit',
        shortLabel: 'Noros',
        category: 'cloudy',
        description: 'Strat dens de nori pe cea mai mare parte a cerului.',
      };
    case 45:
    case 48:
      return {
        label: code === 48 ? 'Ceață cu chiciură' : 'Ceață',
        shortLabel: 'Ceață',
        category: 'fog',
        description: 'Vizibilitate redusă în stratul inferior al atmosferei.',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: code === 55 ? 'Burniță densă' : 'Burniță ușoară',
        shortLabel: 'Burniță',
        category: 'rain',
        description: 'Precipitații fine, continue, cu umiditate ridicată.',
      };
    case 56:
    case 57:
      return {
        label: 'Burniță cu polei',
        shortLabel: 'Polei',
        category: 'snow',
        description: 'Precipitații care îngheață la contactul cu solul.',
      };
    case 61:
    case 63:
    case 65:
      return {
        label:
          code === 65
            ? 'Ploaie abundentă'
            : code === 63
              ? 'Ploaie moderată'
              : 'Ploaie ușoară',
        shortLabel: 'Ploaie',
        category: 'rain',
        description: 'Precipitații lichide persistente din nori stratiformi.',
      };
    case 66:
    case 67:
      return {
        label: 'Ploaie înghețată',
        shortLabel: 'Ploaie înghețată',
        category: 'snow',
        description: 'Risc de formare a poleiului pe carosabil și trotuare.',
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label:
          code === 75
            ? 'Ninsoare abundentă'
            : code === 73
              ? 'Ninsoare moderată'
              : 'Ninsoare ușoară',
        shortLabel: 'Ninsoare',
        category: 'snow',
        description: 'Precipitații sub formă de fulgi de zăpadă.',
      };
    case 80:
    case 81:
    case 82:
      return {
        label:
          code === 82
            ? 'Averse torențiale'
            : code === 81
              ? 'Averse moderate'
              : 'Averse de ploaie',
        shortLabel: 'Averse',
        category: 'rain',
        description: 'Episoade scurte de ploaie cu intensitate variabilă.',
      };
    case 85:
    case 86:
      return {
        label: 'Averse de ninsoare',
        shortLabel: 'Ninsoare',
        category: 'snow',
        description: 'Fulgii alternează cu scurte intervale de acalmie.',
      };
    case 95:
    case 96:
    case 99:
      return {
        label: code >= 96 ? 'Furtună cu grindină' : 'Furtună cu descărcări',
        shortLabel: 'Furtună',
        category: 'storm',
        description: 'Instabilitate atmosferică accentuată și rafale de vânt.',
      };
    default:
      return {
        label: 'Condiții variabile',
        shortLabel: 'Variabil',
        category: 'cloudy',
        description: 'Evoluție meteorologică moderată.',
      };
  }
}

export function formatTemp(celsius: number, unit: TempUnit, includeUnit = true): string {
  const val = unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
  const rounded = Math.round(val);
  return includeUnit ? `${rounded}°${unit}` : `${rounded}°`;
}

export function formatWind(kmh: number, unit: WindUnit): string {
  if (unit === 'ms') {
    return `${(kmh / 3.6).toFixed(1)} m/s`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatWindDirection(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SV', 'V', 'NV'];
  const idx = Math.round(((degrees % 360) + 360) % 360 / 45) % 8;
  return directions[idx];
}

export function getUvLabel(uv: number): { label: string; tone: 'low' | 'moderate' | 'high' | 'extreme' } {
  if (uv < 3) return { label: 'Scăzut', tone: 'low' };
  if (uv < 6) return { label: 'Moderat', tone: 'moderate' };
  if (uv < 8) return { label: 'Ridicat', tone: 'high' };
  return { label: 'Foarte ridicat', tone: 'extreme' };
}

export function getAqiInfo(aqi: number | null): {
  label: string;
  detail: string;
  tone: 'good' | 'fair' | 'moderate' | 'poor';
} {
  if (aqi === null || Number.isNaN(aqi)) {
    return { label: 'Indisponibil', detail: 'Fără măsurători curente', tone: 'fair' };
  }
  if (aqi <= 20) {
    return { label: 'Excelent', detail: 'Aer curat, ideal pentru activități în aer liber', tone: 'good' };
  }
  if (aqi <= 40) {
    return { label: 'Bun', detail: 'Calitate bună a aerului pentru toți locuitorii', tone: 'good' };
  }
  if (aqi <= 60) {
    return { label: 'Moderat', detail: 'Acceptabil; persoanele sensibile pot simți disconfort ușor', tone: 'moderate' };
  }
  if (aqi <= 80) {
    return { label: 'Scăzut', detail: 'Reducerea efortului intens în exterior este recomandată', tone: 'poor' };
  }
  return { label: 'Slab', detail: 'Nivel crescut de particule în atmosferă', tone: 'poor' };
}

export function formatRomanianDay(dateStr: string, index: number): string {
  if (index === 0) return 'Astăzi';
  if (index === 1) return 'Mâine';
  const date = new Date(`${dateStr}T12:00:00`);
  const formatted = new Intl.DateTimeFormat('ro-RO', { weekday: 'long' }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatRomanianShortDate(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00`);
  return new Intl.DateTimeFormat('ro-RO', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatClockTime(isoString: string): string {
  const parts = isoString.split('T');
  if (parts.length === 2) {
    return parts[1].slice(0, 5);
  }
  return isoString;
}

export function buildCityPath(city: CityLocation): string {
  const params = new URLSearchParams({
    lat: city.latitude.toFixed(4),
    lon: city.longitude.toFixed(4),
    nume: city.name,
    tara: city.country,
  });
  if (city.region) {
    params.set('regiune', city.region);
  }
  if (city.countryCode) {
    params.set('cod', city.countryCode);
  }
  return `/oras/${encodeURIComponent(city.slug)}?${params.toString()}`;
}

interface GeocodingApiResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
  elevation?: number;
}

export async function searchCitiesApi(query: string, signal?: AbortSignal): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = new URL(GEOCODING_BASE);
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '7');
  url.searchParams.set('language', 'ro');
  url.searchParams.set('format', 'json');

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error('Serviciul de căutare a orașelor nu a răspuns.');
  }

  const data = (await response.json()) as { results?: GeocodingApiResult[] };
  if (!data.results || data.results.length === 0) {
    return [];
  }

  return data.results.map((item) => ({
    slug: slugifyCityName(item.name),
    name: item.name,
    region: item.admin1,
    country: item.country ?? 'Necunoscut',
    countryCode: item.country_code ?? '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
    elevation: item.elevation,
  }));
}

interface OpenMeteoForecastResponse {
  latitude: number;
  longitude: number;
  elevation?: number;
  timezone: string;
  utc_offset_seconds: number;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    precipitation: number[];
    weather_code: number[];
    wind_speed_10m: number[];
    relative_humidity_2m: number[];
    uv_index: number[];
    visibility?: number[];
    dew_point_2m?: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max: number[];
    apparent_temperature_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max: number[];
  };
}

interface OpenMeteoAirQualityResponse {
  current?: {
    european_aqi?: number;
    pm2_5?: number;
    pm10?: number;
    ozone?: number;
    nitrogen_dioxide?: number;
  };
}

export async function fetchCityWeatherApi(
  city: CityLocation,
  includeAirQuality = true
): Promise<CityWeatherBundle> {
  const forecastUrl = new URL(FORECAST_BASE);
  forecastUrl.searchParams.set('latitude', city.latitude.toString());
  forecastUrl.searchParams.set('longitude', city.longitude.toString());
  forecastUrl.searchParams.set('timezone', 'auto');
  forecastUrl.searchParams.set(
    'current',
    [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(',')
  );
  forecastUrl.searchParams.set(
    'hourly',
    [
      'temperature_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'relative_humidity_2m',
      'uv_index',
      'visibility',
      'dew_point_2m',
      'is_day',
    ].join(',')
  );
  forecastUrl.searchParams.set(
    'daily',
    [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_gusts_10m_max',
    ].join(',')
  );
  forecastUrl.searchParams.set('forecast_days', '7');

  const forecastPromise = fetch(forecastUrl.toString()).then(async (res) => {
    if (!res.ok) {
      throw new Error(`Eroare la încărcarea prognozei meteo (HTTP ${res.status}).`);
    }
    return (await res.json()) as OpenMeteoForecastResponse;
  });

  let airQualityPromise: Promise<AirQualityData | null> = Promise.resolve(null);
  if (includeAirQuality) {
    const aqUrl = new URL(AIR_QUALITY_BASE);
    aqUrl.searchParams.set('latitude', city.latitude.toString());
    aqUrl.searchParams.set('longitude', city.longitude.toString());
    aqUrl.searchParams.set('current', 'european_aqi,pm2_5,pm10,ozone,nitrogen_dioxide');
    aqUrl.searchParams.set('timezone', 'auto');

    airQualityPromise = fetch(aqUrl.toString())
      .then(async (res) => {
        if (!res.ok) return null;
        const aq = (await res.json()) as OpenMeteoAirQualityResponse;
        if (!aq.current) return null;
        return {
          europeanAqi: aq.current.european_aqi ?? null,
          pm25: aq.current.pm2_5 ?? null,
          pm10: aq.current.pm10 ?? null,
          ozone: aq.current.ozone ?? null,
          nitrogenDioxide: aq.current.nitrogen_dioxide ?? null,
        };
      })
      .catch(() => null);
  }

  const [data, airQuality] = await Promise.all([forecastPromise, airQualityPromise]);

  const currentHourPrefix = data.current.time.slice(0, 13);
  let startIdx = data.hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
  if (startIdx < 0) startIdx = 0;

  const hourly: HourlyForecastItem[] = data.hourly.time
    .slice(startIdx, startIdx + 24)
    .map((time, idx) => {
      const i = startIdx + idx;
      return {
        time,
        temperature: data.hourly.temperature_2m[i] ?? data.current.temperature_2m,
        apparentTemperature:
          data.hourly.apparent_temperature[i] ?? data.current.apparent_temperature,
        precipitationProbability: data.hourly.precipitation_probability[i] ?? 0,
        precipitation: data.hourly.precipitation[i] ?? 0,
        weatherCode: data.hourly.weather_code[i] ?? data.current.weather_code,
        windSpeed: data.hourly.wind_speed_10m[i] ?? data.current.wind_speed_10m,
        humidity: data.hourly.relative_humidity_2m[i] ?? data.current.relative_humidity_2m,
        uvIndex: data.hourly.uv_index[i] ?? 0,
        isDay: (data.hourly.is_day[i] ?? 1) === 1,
      };
    });

  const daily: DailyForecastItem[] = data.daily.time.map((date, i) => ({
    date,
    weatherCode: data.daily.weather_code[i] ?? 0,
    temperatureMax: data.daily.temperature_2m_max[i] ?? 0,
    temperatureMin: data.daily.temperature_2m_min[i] ?? 0,
    apparentTemperatureMax: data.daily.apparent_temperature_max[i] ?? 0,
    apparentTemperatureMin: data.daily.apparent_temperature_min[i] ?? 0,
    sunrise: data.daily.sunrise[i] ?? '',
    sunset: data.daily.sunset[i] ?? '',
    uvIndexMax: data.daily.uv_index_max[i] ?? 0,
    precipitationSum: data.daily.precipitation_sum[i] ?? 0,
    precipitationProbabilityMax: data.daily.precipitation_probability_max[i] ?? 0,
    windSpeedMax: data.daily.wind_speed_10m_max[i] ?? 0,
    windGustsMax: data.daily.wind_gusts_10m_max[i] ?? 0,
  }));

  return {
    city: {
      ...city,
      elevation: data.elevation ?? city.elevation,
      timezone: data.timezone,
    },
    current: {
      time: data.current.time,
      temperature: data.current.temperature_2m,
      apparentTemperature: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      isDay: data.current.is_day === 1,
      precipitation: data.current.precipitation,
      weatherCode: data.current.weather_code,
      cloudCover: data.current.cloud_cover,
      pressureMsl: data.current.pressure_msl,
      windSpeed: data.current.wind_speed_10m,
      windDirection: data.current.wind_direction_10m,
      windGusts: data.current.wind_gusts_10m,
      visibility: data.hourly.visibility?.[startIdx],
      uvIndex: data.hourly.uv_index?.[startIdx],
      dewPoint: data.hourly.dew_point_2m?.[startIdx],
    },
    hourly,
    daily,
    airQuality,
    fetchedAt: Date.now(),
    timezone: data.timezone,
    utcOffsetSeconds: data.utc_offset_seconds,
  };
}

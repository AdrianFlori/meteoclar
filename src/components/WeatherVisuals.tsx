import { useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { WEATHER_BACKDROPS, getWeatherCodeInfo } from '../services/weatherApi';
import type { WeatherCategory } from '../types/weather';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
}

export function WeatherIcon({ code, isDay = true, className = 'h-5 w-5' }: WeatherIconProps) {
  if (code === 0 || code === 1) {
    return isDay ? (
      <Sun className={`${className} text-amber-500`} aria-hidden="true" />
    ) : (
      <Moon className={`${className} text-sky-300`} aria-hidden="true" />
    );
  }
  if (code === 2) {
    return <CloudSun className={`${className} text-sky-500`} aria-hidden="true" />;
  }
  if (code === 3) {
    return <Cloud className={`${className} text-slate-400`} aria-hidden="true" />;
  }
  if (code === 45 || code === 48) {
    return <CloudFog className={`${className} text-slate-400`} aria-hidden="true" />;
  }
  if (code >= 51 && code <= 57) {
    return <CloudDrizzle className={`${className} text-sky-500`} aria-hidden="true" />;
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain className={`${className} text-sky-600 dark:text-sky-400`} aria-hidden="true" />;
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return <CloudSnow className={`${className} text-sky-300`} aria-hidden="true" />;
  }
  if (code >= 95) {
    return <CloudLightning className={`${className} text-amber-500`} aria-hidden="true" />;
  }
  return <Cloud className={`${className} text-slate-400`} aria-hidden="true" />;
}

const FALLBACK_GRADIENTS: Record<WeatherCategory, string> = {
  clear: 'from-sky-900 via-sky-800 to-slate-900',
  cloudy: 'from-slate-800 via-slate-700 to-slate-900',
  fog: 'from-slate-700 via-slate-800 to-slate-900',
  rain: 'from-slate-900 via-sky-950 to-slate-950',
  storm: 'from-slate-950 via-slate-900 to-sky-950',
  snow: 'from-slate-700 via-sky-900 to-slate-900',
};

interface AtmosphericBackdropProps {
  weatherCode: number;
  cityName: string;
}

export function AtmosphericBackdrop({ weatherCode, cityName }: AtmosphericBackdropProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const info = getWeatherCodeInfo(weatherCode);
  const src = WEATHER_BACKDROPS[info.category];

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-br ${FALLBACK_GRADIENTS[info.category]}`}
      aria-hidden="true"
    >
      {!imgFailed && (
        <img
          src={src}
          alt={`Peisaj atmosferic pentru ${cityName} — ${info.label}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center opacity-90 transition-transform duration-500"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/35" />
    </div>
  );
}

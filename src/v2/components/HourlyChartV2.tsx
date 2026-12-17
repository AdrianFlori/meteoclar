import { useContext, useState } from 'react';
import {
  formatClockTime,
  formatTemp,
  formatWind,
  getWeatherCodeInfo,
} from '../../services/weatherApi';
import { WeatherStoreContext } from '../store/Weather/context';
import { WeatherIcon } from '../../components/WeatherVisuals';
import type { HourlyForecastItem } from '../../types/weather';

interface HourlyChartV2Props {
  hourly: HourlyForecastItem[];
}

export function HourlyChartV2({ hourly }: HourlyChartV2Props) {
  const { weatherState } = useContext(WeatherStoreContext);
  const { tempUnit, windUnit } = weatherState;
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (hourly.length === 0) return null;

  const active = hourly[selectedIdx] ?? hourly[0];
  const temps = hourly.map((h) =>
    tempUnit === 'F' ? (h.temperature * 9) / 5 + 32 : h.temperature
  );
  const minVal = Math.min(...temps);
  const maxVal = Math.max(...temps);
  const range = Math.max(maxVal - minVal, 4);

  const width = 760;
  const height = 190;
  const padX = 28;
  const padTop = 26;
  const padBottom = 34;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const points = hourly.map((item, i) => {
    const x = padX + (i / Math.max(hourly.length - 1, 1)) * plotW;
    const norm = (temps[i] - (minVal - 1)) / (range + 2);
    const y = padTop + (1 - norm) * plotH;
    return { x, y, item, displayTemp: Math.round(temps[i]) };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    height - padBottom
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padBottom).toFixed(1)} Z`;

  const activePoint = points[selectedIdx] ?? points[0];
  const activeInfo = getWeatherCodeInfo(active.weatherCode);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <WeatherIcon code={active.weatherCode} isDay={active.isDay} className="h-6 w-6" />
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
              <span className="font-mono tabular-nums">{formatClockTime(active.time)}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span>{activeInfo.label}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Selectează orice oră pe grafic sau în lista de mai jos.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-300">
          <div>
            <span className="text-slate-400 dark:text-slate-500">Temperatură </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
              {formatTemp(active.temperature, tempUnit)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 dark:text-slate-500">Resimțită </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
              {formatTemp(active.apparentTemperature, tempUnit)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 dark:text-slate-500">Precipitații </span>
            <span className="font-mono font-semibold tabular-nums text-sky-700 dark:text-sky-400">
              {active.precipitationProbability}%
            </span>
          </div>
          <div>
            <span className="text-slate-400 dark:text-slate-500">Vânt </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
              {formatWind(active.windSpeed, windUnit)}
            </span>
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-48 w-full min-w-[600px] select-none"
          role="img"
          aria-label="Grafic evoluție temperatură și precipitații pe 24 de ore"
        >
          <defs>
            <linearGradient id="tempAreaGradV2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0.2, 0.5, 0.8].map((ratio) => {
            const y = padTop + ratio * plotH;
            return (
              <line
                key={ratio}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            );
          })}

          {points.map((p, i) => {
            const prob = p.item.precipitationProbability;
            if (prob <= 0) return null;
            const barH = (prob / 100) * 42;
            return (
              <rect
                key={`rain-${p.item.time}`}
                x={p.x - 5}
                y={height - padBottom - barH}
                width={10}
                height={barH}
                rx={2}
                className={
                  i === selectedIdx
                    ? 'fill-sky-500/45 dark:fill-sky-400/45'
                    : 'fill-sky-400/20 dark:fill-sky-500/20'
                }
              />
            );
          })}

          <path d={areaPath} fill="url(#tempAreaGradV2)" />
          <path
            d={linePath}
            fill="none"
            className="stroke-sky-600 dark:stroke-sky-400"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <line
            x1={activePoint.x}
            y1={padTop}
            x2={activePoint.x}
            y2={height - padBottom}
            className="stroke-sky-600/50 dark:stroke-sky-400/50"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {points.map((p, i) => {
            const isSelected = i === selectedIdx;
            const showLabel = i % 3 === 0 || isSelected;
            return (
              <g
                key={p.item.time}
                className="cursor-pointer"
                onMouseEnter={() => setSelectedIdx(i)}
                onClick={() => setSelectedIdx(i)}
              >
                <rect
                  x={p.x - plotW / hourly.length / 2}
                  y={0}
                  width={plotW / hourly.length}
                  height={height}
                  fill="transparent"
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 5 : 2.5}
                  className={
                    isSelected
                      ? 'fill-sky-600 stroke-white stroke-2 dark:fill-sky-400 dark:stroke-slate-900'
                      : 'fill-sky-600/60 dark:fill-sky-400/60'
                  }
                />
                {showLabel && (
                  <text
                    x={p.x}
                    y={p.y - 10}
                    textAnchor="middle"
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected
                        ? 'fill-slate-900 font-semibold dark:fill-white'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {p.displayTemp}°
                  </text>
                )}
                {i % 3 === 0 && (
                  <text
                    x={p.x}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-slate-400 font-mono text-[10px] tabular-nums dark:fill-slate-500"
                  >
                    {formatClockTime(p.item.time)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {hourly.slice(0, 12).map((item, idx) => {
          const isSelected = idx === selectedIdx;
          return (
            <button
              key={item.time}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`flex min-w-[74px] flex-col items-center gap-1.5 rounded-lg border px-2.5 py-2.5 text-center transition-colors ${
                isSelected
                  ? 'border-sky-600 bg-sky-50/80 dark:border-sky-500 dark:bg-sky-950/50'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700'
              }`}
            >
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {idx === 0 ? 'Acum' : formatClockTime(item.time)}
              </span>
              <WeatherIcon code={item.weatherCode} isDay={item.isDay} className="h-4 w-4" />
              <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatTemp(item.temperature, tempUnit, false)}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-sky-700 dark:text-sky-400">
                {item.precipitationProbability}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { useContext } from 'react';
import { Moon, RefreshCw, Sun } from 'lucide-react';
import { ThemeContext } from '../contexts/ThemeContext';
import { WeatherStoreContext } from '../store/Weather/context';
import { setTempUnit, setWindUnit } from '../store/Weather/actions';

interface ToolbarV2Props {
  lastUpdated?: number;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function ToolbarV2({
  lastUpdated,
  onRefresh,
  isRefreshing = false,
}: ToolbarV2Props) {
  const { theme, setTheme } = useContext(ThemeContext);
  const { weatherState, weatherDispatch } = useContext(WeatherStoreContext);

  function handleThemeChange() {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }

  const updatedLabel = lastUpdated
    ? new Intl.DateTimeFormat('ro-RO', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(lastUpdated))
    : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>Date meteorologice live Open-Meteo</span>
        {updatedLabel && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Actualizat la {updatedLabel}</span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Temperature unit switcher */}
        <div
          role="group"
          aria-label="Unitate temperatură"
          className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-900"
        >
          <button
            type="button"
            onClick={() => weatherDispatch(setTempUnit('C'))}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              weatherState.tempUnit === 'C'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            °C
          </button>
          <button
            type="button"
            onClick={() => weatherDispatch(setTempUnit('F'))}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              weatherState.tempUnit === 'F'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            °F
          </button>
        </div>

        {/* Wind speed switcher */}
        <div
          role="group"
          aria-label="Unitate viteză vânt"
          className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-900"
        >
          <button
            type="button"
            onClick={() => weatherDispatch(setWindUnit('kmh'))}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              weatherState.windUnit === 'kmh'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            km/h
          </button>
          <button
            type="button"
            onClick={() => weatherDispatch(setWindUnit('ms'))}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              weatherState.windUnit === 'ms'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            m/s
          </button>
        </div>

        {/* Theme toggle wired to ThemeContext */}
        <button
          type="button"
          onClick={handleThemeChange}
          aria-label={theme === 'dark' ? 'Comută la tema luminoasă' : 'Comută la tema întunecată'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span>Luminos</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
              <span>Întunecat</span>
            </>
          )}
        </button>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-sky-600' : ''}`}
              aria-hidden="true"
            />
            <span>Actualizează</span>
          </button>
        )}
      </div>
    </div>
  );
}

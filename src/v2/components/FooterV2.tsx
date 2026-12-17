import { Link } from 'react-router-dom';
import { FEATURED_CITIES } from '../../services/weatherApi';
import { buildV2CityRoute } from './CitySearchV2';

export function FooterV2() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="space-y-1">
          <div className="font-display text-base font-semibold text-slate-900 dark:text-white">
            MeteoClar
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Date meteorologice live Open-Meteo.
          </p>
        </div>

        <nav
          aria-label="Linkuri rapide orașe"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400"
        >
          {FEATURED_CITIES.map((city) => (
            <Link
              key={city.slug}
              to={buildV2CityRoute(city)}
              className="hover:text-slate-900 dark:hover:text-white"
            >
              {city.name}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

import React, { useEffect, useReducer, useState } from 'react';
import { Link, RouterProvider, createBrowserRouter } from 'react-router-dom';
import { Home } from './v2/pages/Home';
import { Cities } from './v2/pages/Cities';
import { City } from './v2/pages/City';
import { Favorites } from './v2/pages/Favorites';
import { Header } from './v2/components/Header';
import { FooterV2 } from './v2/components/FooterV2';
import { ThemeContext } from './v2/contexts/ThemeContext';
import { WeatherStoreContext } from './v2/store/Weather/context';
import {
  V2_STORAGE_KEY,
  loadInitialWeatherState,
  weatherReducer,
} from './v2/store/Weather/reducer';
import type { ThemeMode } from './types/weather';

function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FB] text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <FooterV2 />
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
      <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
        Pagina nu a fost găsită
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        Ruta accesată nu există. Poți reveni la pagina principală sau explora lista de orașe.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
      >
        Înapoi acasă
      </Link>
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <PageLayout>
        <Home />
      </PageLayout>
    ),
  },
  {
    path: '/orase',
    element: (
      <PageLayout>
        <Cities />
      </PageLayout>
    ),
  },
  {
    path: '/oras/:id',
    element: (
      <PageLayout>
        <City />
      </PageLayout>
    ),
  },
  {
    path: '/favorite',
    element: (
      <PageLayout>
        <Favorites />
      </PageLayout>
    ),
  },
  {
    path: '*',
    element: (
      <PageLayout>
        <NotFoundPage />
      </PageLayout>
    ),
  },
]);

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return window.localStorage.getItem('meteoclar_v2_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [weatherState, weatherDispatch] = useReducer(
    weatherReducer,
    undefined,
    loadInitialWeatherState
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('meteoclar_v2_theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(weatherState));
    } catch {
      // Ignore storage errors
    }
  }, [weatherState]);

  const themeContextValue = {
    theme,
    setTheme,
  };

  const weatherContextValue = {
    weatherState,
    weatherDispatch,
  };

  return (
    <ThemeContext.Provider value={themeContextValue}>
      <WeatherStoreContext.Provider value={weatherContextValue}>
        <RouterProvider router={router} />
      </WeatherStoreContext.Provider>
    </ThemeContext.Provider>
  );
}

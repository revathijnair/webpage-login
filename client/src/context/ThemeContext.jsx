import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'color-scheme';

function getSystemPrefersDark() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function getStoredOverride() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function applyThemeToDocument(override) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const resolved = override ?? (getSystemPrefersDark() ? 'dark' : 'light');

  if (meta) {
    meta.setAttribute('content', override ?? 'light dark');
  }
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  return resolved;
}

export function ThemeProvider({ children }) {
  const [override, setOverride] = useState(() => getStoredOverride());
  const [resolvedTheme, setResolvedTheme] = useState(() =>
    applyThemeToDocument(getStoredOverride())
  );

  // Sync whenever override changes
  useEffect(() => {
    setResolvedTheme(applyThemeToDocument(override));
  }, [override]);

  // Listen for OS color-scheme changes while following system preference
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleSystemChange = () => {
      // Never delete an explicit stored override; only update rendered theme if following system
      if (!getStoredOverride()) {
        setResolvedTheme(applyThemeToDocument(null));
      }
    };

    mediaQuery.addEventListener('change', handleSystemChange);
    return () => mediaQuery.removeEventListener('change', handleSystemChange);
  }, []);

  // Sync theme changes across browser tabs
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY) {
        const nextOverride =
          event.newValue === 'light' || event.newValue === 'dark'
            ? event.newValue
            : null;
        setOverride(nextOverride);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Two-state toggle: switches to opposite of currently rendered scheme,
  // and clears localStorage when returning to the current system preference.
  const toggleTheme = useCallback(() => {
    const systemScheme = getSystemPrefersDark() ? 'dark' : 'light';
    const currentRendered = override ?? systemScheme;
    const target = currentRendered === 'dark' ? 'light' : 'dark';

    try {
      if (target === systemScheme) {
        localStorage.removeItem(STORAGE_KEY);
        setOverride(null);
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        setOverride(target);
      }
    } catch {
      // Still apply in-memory even if localStorage is blocked
      setOverride(target === systemScheme ? null : target);
    }
  }, [override]);

  return (
    <ThemeContext.Provider
      value={{
        theme: resolvedTheme,
        isDark: resolvedTheme === 'dark',
        isSystemDefault: override === null,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LightTheme, DarkTheme } from '@/shared/ui/tokens/colors';
import type { ThemeColors } from '@/shared/ui/tokens/colors';

const THEME_KEY = 'medora_theme_pref';
type ThemePref = 'light' | 'dark' | 'system';

type ThemeContextValue = {
  colors: ThemeColors;
  isDark: boolean;
  themePref: ThemePref;
  toggleTheme: () => void;
  setThemePref: (pref: ThemePref) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themePref, setThemePrefState] = useState<ThemePref>('system');
  const [hydrated, setHydrated] = useState(false);

  // Load saved preference from storage on mount
  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          setThemePrefState(saved);
        }
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  const setThemePref = useCallback((pref: ThemePref) => {
    setThemePrefState(pref);
    AsyncStorage.setItem(THEME_KEY, pref).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    setThemePref(
      themePref === 'dark' ? 'light' : 'dark'
    );
  }, [themePref, setThemePref]);

  const resolvedDark =
    themePref === 'system'
      ? systemScheme === 'dark'
      : themePref === 'dark';

  const colors: ThemeColors = resolvedDark ? DarkTheme : LightTheme;

  // Don't render children until AsyncStorage pref is loaded, to avoid flash
  if (!hydrated) return null;

  return (
    <ThemeContext.Provider
      value={{ colors, isDark: resolvedDark, themePref, toggleTheme, setThemePref }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

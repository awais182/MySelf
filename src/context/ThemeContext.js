import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {Appearance} from 'react-native';
import {getSettings, saveSettings} from '../storage/settingsStorage';
import {themes} from '../constants/themes';

const ThemeContext = createContext(null);

export const DEFAULT_SETTINGS = {
  theme: 'system',
  showReflections: true,
  compactCards: false,
};

export function ThemeProvider({children}) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [systemMode, setSystemMode] = useState(
    Appearance.getColorScheme() || 'light',
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    getSettings()
      .then(savedSettings => {
        if (mounted) {
          setSettings({...DEFAULT_SETTINGS, ...savedSettings});
        }
      })
      .catch(storageError => {
        if (mounted) {
          setError(
            storageError instanceof Error
              ? storageError.message
              : 'Could not load your settings.',
          );
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    const subscription = Appearance.addChangeListener(({colorScheme}) => {
      setSystemMode(colorScheme || 'light');
    });

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const updateSettings = useCallback(
    async updates => {
      const next = {...settings, ...updates};
      try {
        await saveSettings(next);
        setSettings(next);
      } catch (storageError) {
        setError(
          storageError instanceof Error
            ? storageError.message
            : 'Could not save your settings.',
        );
      }
    },
    [settings],
  );

  const resetSettings = useCallback(async () => {
    await saveSettings(DEFAULT_SETTINGS);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const mode =
    settings.theme === 'system' ? systemMode : settings.theme;
  const theme = themes[mode] || themes.light;

  const value = useMemo(
    () => ({
      theme,
      mode,
      settings,
      loading,
      error,
      updateSettings,
      resetSettings,
    }),
    [error, loading, mode, resetSettings, settings, theme, updateSettings],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider.');
  }
  return context;
}

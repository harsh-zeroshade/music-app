/**
 * ThemeContext — manages dynamic color themes (extracted from album art or preset)
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { ColorPalette, ThemePreset } from '../lib/colorExtractor';
import { extractColors, PRESET_THEMES } from '../lib/colorExtractor';

type ThemeMode = 'auto' | 'preset';

interface ThemeValue {
  palette: ColorPalette;
  mode: ThemeMode;
  preset: ThemePreset | null;
  setPreset: (preset: ThemePreset) => void;
  setAutoTheme: (imageUrl: string) => Promise<void>;
  resetToDefault: () => void;
}

const DEFAULT_PALETTE: ColorPalette = {
  primary: '#CF0F47',
  accent: '#FF0B55',
  background: '#1a0a0f',
  text: '#ffffff',
};

const ThemeContext = createContext<ThemeValue>({
  palette: DEFAULT_PALETTE,
  mode: 'preset',
  preset: 'hotPink',
  setPreset: () => {},
  setAutoTheme: async () => {},
  resetToDefault: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [palette, setPalette] = useState<ColorPalette>(DEFAULT_PALETTE);
  const [mode, setMode] = useState<ThemeMode>('preset');
  const [preset, setPresetState] = useState<ThemePreset | null>('hotPink');

  // Apply theme CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-primary', palette.primary);
    root.style.setProperty('--theme-accent', palette.accent);
    root.style.setProperty('--theme-background', palette.background);
    root.style.setProperty('--theme-text', palette.text);
    
    // Also update sp-green for compatibility
    root.style.setProperty('--color-sp-green', palette.primary);
    root.style.setProperty('--color-sp-green-h', palette.accent);
  }, [palette]);

  const setPreset = (p: ThemePreset) => {
    const theme = PRESET_THEMES[p];
    setPalette({
      primary: theme.primary,
      accent: theme.accent,
      background: theme.background,
      text: theme.text,
    });
    setMode('preset');
    setPresetState(p);
    localStorage.setItem('musium_theme_mode', 'preset');
    localStorage.setItem('musium_theme_preset', p);
  };

  const setAutoTheme = async (imageUrl: string) => {
    try {
      const extracted = await extractColors(imageUrl);
      setPalette(extracted);
      setMode('auto');
      setPresetState(null);
      localStorage.setItem('musium_theme_mode', 'auto');
    } catch (err) {
      console.error('Color extraction failed:', err);
    }
  };

  const resetToDefault = () => {
    setPreset('hotPink');
  };

  // Restore theme on mount
  useEffect(() => {
    const savedMode = localStorage.getItem('musium_theme_mode') as ThemeMode | null;
    const savedPreset = localStorage.getItem('musium_theme_preset') as ThemePreset | null;

    if (savedMode === 'preset' && savedPreset && PRESET_THEMES[savedPreset]) {
      setPreset(savedPreset);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ palette, mode, preset, setPreset, setAutoTheme, resetToDefault }}>
      {children}
    </ThemeContext.Provider>
  );
}

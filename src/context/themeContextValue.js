import { createContext } from 'react';

export const THEME_STORAGE_KEY = 'theme';
export const VALID_THEMES = ['light', 'dark', 'system'];
export const DEFAULT_THEME = 'dark';

export const ThemeContext = createContext({
    theme: DEFAULT_THEME,
    resolvedTheme: 'dark',
    setTheme: () => {},
});

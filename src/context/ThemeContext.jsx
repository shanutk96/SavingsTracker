import React, { useEffect, useState, useCallback } from 'react';
import { ThemeContext, THEME_STORAGE_KEY, VALID_THEMES, DEFAULT_THEME } from './themeContextValue';

const getSavedTheme = () => {
    if (typeof window === 'undefined') return DEFAULT_THEME;
    try {
        const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
        return VALID_THEMES.includes(saved) ? saved : DEFAULT_THEME;
    } catch {
        return DEFAULT_THEME;
    }
};

const getSystemDark = () => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

export const ThemeProvider = ({ children }) => {
    const [theme, setThemeState] = useState(getSavedTheme);
    const [systemDark, setSystemDark] = useState(getSystemDark);

    const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return;
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const handleChange = (event) => {
            setSystemDark(event.matches);
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        const isDark = resolvedTheme === 'dark';
        root.classList.toggle('dark', isDark);
        root.style.colorScheme = resolvedTheme;
        root.dataset.theme = resolvedTheme;
    }, [resolvedTheme]);

    useEffect(() => {
        const handleStorage = (event) => {
            if (event.key === THEME_STORAGE_KEY) {
                setThemeState(VALID_THEMES.includes(event.newValue) ? event.newValue : DEFAULT_THEME);
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    const setTheme = useCallback((nextTheme) => {
        const normalized = VALID_THEMES.includes(nextTheme) ? nextTheme : DEFAULT_THEME;
        setThemeState(normalized);
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
        } catch {
            // Ignore storage access errors
        }
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

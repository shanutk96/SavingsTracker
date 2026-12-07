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
        root.style.backgroundColor = '';
        root.dataset.theme = resolvedTheme;

        const computed = getComputedStyle(root);
        const headerColor =
            computed.getPropertyValue('--color-bg-surface').trim() ||
            (isDark ? '#1E293B' : '#FFFFFF');
        const primaryColor =
            computed.getPropertyValue('--color-primary').trim() ||
            (isDark ? '#818CF8' : '#4F46E5');

        let themeColorMeta =
            document.getElementById('app-theme-color') ||
            document.querySelector('meta[name="theme-color"]');
        if (!themeColorMeta) {
            themeColorMeta = document.createElement('meta');
            themeColorMeta.id = 'app-theme-color';
            themeColorMeta.name = 'theme-color';
            document.head.appendChild(themeColorMeta);
        }
        themeColorMeta.setAttribute('content', headerColor);

        let colorSchemeMeta =
            document.getElementById('app-color-scheme') ||
            document.querySelector('meta[name="color-scheme"]');
        if (!colorSchemeMeta) {
            colorSchemeMeta = document.createElement('meta');
            colorSchemeMeta.id = 'app-color-scheme';
            colorSchemeMeta.name = 'color-scheme';
            document.head.appendChild(colorSchemeMeta);
        }
        colorSchemeMeta.setAttribute('content', resolvedTheme);

        const favicon = document.getElementById('app-favicon');
        if (favicon) {
            const stroke = encodeURIComponent(primaryColor);
            favicon.setAttribute(
                'href',
                `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'%3E%3Cpath d='M 20 82.5 H 64.5 A 14.5 14.5 0 0 0 64.5 53.5 H 34.5 A 14.5 14.5 0 0 1 34.5 24.5 H 77 M 63 10.5 L 77 24.5 L 63 38.5' stroke='${stroke}' stroke-width='11' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E`
            );
        }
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

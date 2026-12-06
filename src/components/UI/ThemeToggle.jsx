import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Monitor, Check } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

const THEME_OPTIONS = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
];

const ThemeToggle = ({ variant = 'dropdown' }) => {
    const { theme, resolvedTheme, setTheme } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    if (variant === 'segmented') {
        return (
            <div
                role="group"
                aria-label="Theme preference"
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '2px',
                    padding: '3px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-bg-subtle)',
                    border: '1px solid var(--color-border)',
                }}
            >
                {THEME_OPTIONS.map((option) => {
                    const OptionIcon = option.icon;
                    const isActive = theme === option.value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => setTheme(option.value)}
                            aria-pressed={isActive}
                            title={`Theme: ${option.label}`}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '6px 10px',
                                borderRadius: 'calc(var(--radius-md) - 3px)',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '0.8rem',
                                fontWeight: isActive ? 600 : 500,
                                background: isActive ? 'var(--color-bg-surface)' : 'transparent',
                                color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                                transition: 'background-color var(--transition-fast), color var(--transition-fast)',
                                minHeight: '34px',
                            }}
                        >
                            <OptionIcon size={14} />
                            <span>{option.label}</span>
                        </button>
                    );
                })}
            </div>
        );
    }

    const ActiveIcon = resolvedTheme === 'dark' ? Moon : Sun;
    const statusLabel = theme === 'system'
        ? `Theme: System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})`
        : `Theme: ${theme === 'dark' ? 'Dark' : 'Light'}`;

    return (
        <div ref={containerRef} style={{ position: 'relative', display: 'inline-flex' }}>
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-label="Toggle color theme"
                title={statusLabel}
                style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-bg-surface)',
                    color: 'var(--color-text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'background-color var(--transition-fast), color var(--transition-fast), border-color var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary)';
                    e.currentTarget.style.background = 'var(--color-bg-subtle)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-text-muted)';
                    e.currentTarget.style.background = 'var(--color-bg-surface)';
                }}
            >
                <ActiveIcon size={16} />
                {theme === 'system' && (
                    <span
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            bottom: '4px',
                            right: '4px',
                            width: '5px',
                            height: '5px',
                            borderRadius: '50%',
                            background: 'var(--color-primary)',
                        }}
                    />
                )}
            </button>

            {isOpen && (
                <div
                    role="menu"
                    aria-label="Select theme"
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        right: 0,
                        minWidth: '132px',
                        padding: '4px',
                        borderRadius: '10px',
                        background: 'var(--color-bg-surface)',
                        border: '1px solid var(--color-border)',
                        boxShadow: 'var(--shadow-md)',
                        zIndex: 100,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                    }}
                >
                    {THEME_OPTIONS.map((option) => {
                        const OptionIcon = option.icon;
                        const isSelected = theme === option.value;
                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="menuitemradio"
                                aria-checked={isSelected}
                                onClick={() => {
                                    setTheme(option.value);
                                    setIsOpen(false);
                                }}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '8px',
                                    width: '100%',
                                    padding: '7px 10px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '0.825rem',
                                    fontWeight: isSelected ? 600 : 500,
                                    background: isSelected ? 'var(--color-primary-light)' : 'transparent',
                                    color: isSelected ? 'var(--color-primary)' : 'var(--color-text-main)',
                                    transition: 'background-color var(--transition-fast), color var(--transition-fast)',
                                }}
                                onMouseEnter={(e) => {
                                    if (!isSelected) {
                                        e.currentTarget.style.background = 'var(--color-bg-subtle)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!isSelected) {
                                        e.currentTarget.style.background = 'transparent';
                                    }
                                }}
                            >
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                    <OptionIcon size={14} />
                                    {option.label}
                                </span>
                                {isSelected && <Check size={13} />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ThemeToggle;

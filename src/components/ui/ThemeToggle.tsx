'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { SunIcon, MoonIcon, ComputerDesktopIcon } from '@heroicons/react/24/outline';
import { useThemeStore, type Theme } from '@/lib/stores/themeStore';
import { useMessages } from '@/lib/i18n/useMessages';
import { cn } from '@/lib/utils';

interface ThemeOption {
  value: Theme;
  label: string;
  icon: ReactNode;
}

const themeButtonClass = cn(
  'flex items-center justify-center w-8 h-8 rounded-md',
  'text-muted hover:text-primary hover:bg-surface',
  'transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 cursor-pointer'
);

function useThemeOptions(): ThemeOption[] {
  const messages = useMessages();

  return [
    {
      value: 'system',
      label: messages.theme.system,
      icon: <ComputerDesktopIcon className="h-[15px] w-[15px]" />,
    },
    {
      value: 'light',
      label: messages.theme.light,
      icon: <SunIcon className="h-[15px] w-[15px]" />,
    },
    {
      value: 'dark',
      label: messages.theme.dark,
      icon: <MoonIcon className="h-[15px] w-[15px]" />,
    },
  ];
}

export function ThemeToggle() {
  const { theme, setTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);
  const messages = useMessages();
  const themes = useThemeOptions();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center w-8 h-8 rounded-md">
        <div className="w-3.5 h-3.5 rounded-full bg-neutral-200 animate-pulse" />
      </div>
    );
  }

  const currentTheme = themes.find((t) => t.value === theme) || themes[0];

  return (
    <div className="relative">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          const order: Theme[] = ['system', 'light', 'dark'];
          const index = order.indexOf(theme);
          const next = order[(index + 1) % order.length];
          setTheme(next);
        }}
        className={themeButtonClass}
        aria-label={`${messages.theme.currentTheme}: ${currentTheme.label}`}
        title={`${messages.theme.currentTheme}: ${currentTheme.label}. ${messages.theme.cycleTheme}.`}
      >
        <motion.div
          key={theme}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18 }}
        >
          {theme === 'system' ? (
            <ComputerDesktopIcon className="h-[15px] w-[15px]" />
          ) : theme === 'dark' ? (
            <MoonIcon className="h-[15px] w-[15px]" />
          ) : (
            <SunIcon className="h-[15px] w-[15px]" />
          )}
        </motion.div>
      </button>
    </div>
  );
}

export function ThemeToggleDropdown() {
  const { theme, setTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messages = useMessages();
  const themes = useThemeOptions();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center w-8 h-8 rounded-md">
        <div className="w-3.5 h-3.5 rounded-full bg-neutral-200 animate-pulse" />
      </div>
    );
  }

  const currentTheme = themes.find((t) => t.value === theme) || themes[0];

  return (
    <div className="relative">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setIsOpen(!isOpen)}
        className={themeButtonClass}
        title={`${messages.theme.currentTheme}: ${currentTheme.label}`}
      >
        {currentTheme.icon}
      </button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="card-bg absolute right-0 mt-2 w-32 rounded-md border border-rule shadow-md z-50 py-1"
        >
          {themes.map((themeOption) => (
            <button
              key={themeOption.value}
              onClick={() => {
                setTheme(themeOption.value);
                setIsOpen(false);
              }}
              className={cn(
                'flex items-center w-full px-3 py-1.5 text-[13px] transition-colors',
                'hover:bg-surface',
                theme === themeOption.value
                  ? 'text-primary font-medium'
                  : 'text-muted'
              )}
            >
              <span className="mr-2">{themeOption.icon}</span>
              {themeOption.label}
            </button>
          ))}
        </motion.div>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}

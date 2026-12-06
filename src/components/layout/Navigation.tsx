'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Disclosure, useClose } from '@headlessui/react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import LanguageToggle from '@/components/ui/LanguageToggle';
import type { SiteConfig } from '@/lib/config';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { useMessages } from '@/lib/i18n/useMessages';
import type { I18nRuntimeConfig } from '@/types/i18n';

interface NavigationProps {
  items: SiteConfig['navigation'];
  siteTitle: string;
  enableOnePageMode?: boolean;
  i18n: I18nRuntimeConfig;
  itemsByLocale?: Record<string, SiteConfig['navigation']>;
  siteTitleByLocale?: Record<string, string>;
}

function MobileMenuEscape() {
  const close = useClose();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        close();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [close]);

  return null;
}

export default function Navigation({
  items,
  siteTitle,
  enableOnePageMode,
  i18n,
  itemsByLocale,
  siteTitleByLocale,
}: NavigationProps) {
  const pathname = usePathname();
  const locale = useLocaleStore((state) => state.locale);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState('');
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const messages = useMessages();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
  } | null>(null);
  const resolvedLocale = i18n.enabled ? locale : i18n.defaultLocale;

  const effectiveItems = useMemo(() => {
    return itemsByLocale?.[resolvedLocale] || itemsByLocale?.[i18n.defaultLocale] || items;
  }, [i18n.defaultLocale, items, itemsByLocale, resolvedLocale]);

  const effectiveSiteTitle = useMemo(() => {
    return siteTitleByLocale?.[resolvedLocale] || siteTitleByLocale?.[i18n.defaultLocale] || siteTitle;
  }, [i18n.defaultLocale, resolvedLocale, siteTitle, siteTitleByLocale]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const visibleSections = useRef(new Set<string>());

  useEffect(() => {
    if (enableOnePageMode) {
      setActiveHash(window.location.hash);
      const handleHashChange = () => setActiveHash(window.location.hash);
      window.addEventListener('hashchange', handleHashChange);

      visibleSections.current.clear();

      const observerCallback = (entries: IntersectionObserverEntry[]) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.current.add(entry.target.id);
          } else {
            visibleSections.current.delete(entry.target.id);
          }
        });

        const firstVisible = effectiveItems.find(
          (item) => item.type === 'page' && visibleSections.current.has(item.target)
        );
        if (firstVisible) {
          setActiveHash(firstVisible.target === 'about' ? '' : `#${firstVisible.target}`);
        }
      };

      const observer = new IntersectionObserver(observerCallback, {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0,
      });

      effectiveItems.forEach((item) => {
        if (item.type === 'page') {
          const element = document.getElementById(item.target);
          if (element) observer.observe(element);
        }
      });

      return () => {
        window.removeEventListener('hashchange', handleHashChange);
        observer.disconnect();
      };
    }
  }, [enableOnePageMode, effectiveItems]);

  const isDesktopItemActive = (item: SiteConfig['navigation'][number]) =>
    enableOnePageMode
      ? activeHash === `#${item.target}` || (!activeHash && item.target === 'about')
      : (item.href === '/'
        ? pathname === '/'
        : pathname.startsWith(item.href));

  const getDesktopItemHref = (item: SiteConfig['navigation'][number]) =>
    enableOnePageMode ? `/#${item.target}` : item.href;

  const activeItem = effectiveItems.find((item) => isDesktopItemActive(item)) ?? null;
  const activeHref = activeItem ? getDesktopItemHref(activeItem) : null;
  const indicatorHref = hoveredHref ?? activeHref;

  const measureIndicator = useCallback(() => {
    const container = navContainerRef.current;
    if (!container || !indicatorHref) {
      setIndicatorStyle(null);
      return;
    }
    const el = container.querySelector<HTMLElement>(
      `[data-nav-href="${CSS.escape(indicatorHref)}"]`
    );
    if (!el) {
      setIndicatorStyle(null);
      return;
    }
    setIndicatorStyle({
      left: el.offsetLeft,
      width: el.offsetWidth,
    });
  }, [indicatorHref]);

  useEffect(() => {
    measureIndicator();
  }, [measureIndicator]);

  useEffect(() => {
    window.addEventListener('resize', measureIndicator);
    return () => window.removeEventListener('resize', measureIndicator);
  }, [measureIndicator]);

  const isHomePage = pathname === '/';

  return (
    <Disclosure as="nav" className="fixed top-0 left-0 right-0 z-50">
      {({ open }) => (
        <>
          <div
            className={cn(
              'border-b bg-background/88 backdrop-blur-md transition-colors duration-200',
              scrolled || open ? 'border-rule' : 'border-transparent'
            )}
          >
            <div className="max-w-5xl mx-auto px-6 sm:px-8">
              <div className="flex justify-between items-center h-16">
                <Link
                  href="/"
                  className={cn(
                    'font-serif text-[17px] font-normal tracking-[-0.015em] transition-colors duration-200 hover:text-accent',
                    isHomePage && !scrolled ? 'text-muted hover:text-primary' : 'text-primary'
                  )}
                >
                  {effectiveSiteTitle}
                </Link>

                <div className="hidden lg:flex items-center gap-6">
                  <div
                    ref={navContainerRef}
                    className="relative flex items-center gap-6"
                    onMouseLeave={() => setHoveredHref(null)}
                  >
                    {indicatorStyle && (
                      <motion.div
                        className={cn(
                          'absolute -bottom-[1px] h-[1.5px] pointer-events-none',
                          hoveredHref && hoveredHref !== activeHref
                            ? 'bg-neutral-400'
                            : 'bg-primary'
                        )}
                        initial={false}
                        animate={{
                          left: indicatorStyle.left,
                          width: indicatorStyle.width,
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                        }}
                      />
                    )}
                    {effectiveItems.map((item) => {
                      const isActive = isDesktopItemActive(item);
                      const href = getDesktopItemHref(item);

                      return (
                        <Link
                          key={item.target}
                          href={href}
                          data-nav-href={href}
                          aria-current={isActive ? (enableOnePageMode ? 'location' : 'page') : undefined}
                          prefetch={true}
                          onClick={() => enableOnePageMode && setActiveHash(`#${item.target}`)}
                          onMouseEnter={() => setHoveredHref(href)}
                          className={cn(
                            'relative py-1.5 text-[13.5px] tracking-[0.01em] transition-colors duration-150',
                            isActive
                              ? 'text-primary font-medium'
                              : hoveredHref === href
                                ? 'text-primary'
                                : 'text-muted'
                          )}
                        >
                          {item.title}
                        </Link>
                      );
                    })}
                  </div>

                  <div className="h-3.5 w-px bg-rule" aria-hidden="true" />

                  <div className="flex items-center gap-1.5">
                    <LanguageToggle i18n={i18n} />
                    <ThemeToggle />
                  </div>
                </div>

                <div className="lg:hidden flex items-center gap-1.5">
                  <LanguageToggle i18n={i18n} />
                  <ThemeToggle />
                  <Disclosure.Button className="inline-flex items-center justify-center p-1.5 rounded-md text-muted hover:text-primary hover:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 transition-colors duration-150">
                    <span className="sr-only">{open ? messages.navigation.closeMainMenu : messages.navigation.openMainMenu}</span>
                    {open ? (
                      <XMarkIcon className="block h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Bars3Icon className="block h-5 w-5" aria-hidden="true" />
                    )}
                  </Disclosure.Button>
                </div>
              </div>
            </div>
          </div>

          {open && <MobileMenuEscape />}
          <AnimatePresence>
            {open && (
              <Disclosure.Panel static>
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22 }}
                  className="lg:hidden bg-background/95 backdrop-blur-xl border-b border-rule overflow-hidden"
                >
                  <div className="max-w-5xl mx-auto px-6 sm:px-8 py-3 space-y-1">
                    {effectiveItems.map((item) => {
                      const isActive = enableOnePageMode
                        ? (item.href === '/' ? pathname === '/' && !activeHash : activeHash === `#${item.target}`)
                        : (item.href === '/'
                          ? pathname === '/'
                          : pathname.startsWith(item.href));

                      const href = enableOnePageMode
                        ? (item.href === '/' ? '/' : `/#${item.target}`)
                        : item.href;

                      return (
                        <Disclosure.Button
                          key={item.target}
                          as={Link}
                          href={href}
                          aria-current={isActive ? (enableOnePageMode ? 'location' : 'page') : undefined}
                          prefetch={true}
                          onClick={() => enableOnePageMode && setActiveHash(item.href === '/' ? '' : `#${item.target}`)}
                          className={cn(
                            'block py-2 text-[15px] transition-colors duration-150',
                            isActive
                              ? 'text-primary font-medium'
                              : 'text-muted hover:text-primary'
                          )}
                        >
                          {item.title}
                        </Disclosure.Button>
                      );
                    })}
                  </div>
                </motion.div>
              </Disclosure.Panel>
            )}
          </AnimatePresence>
        </>
      )}
    </Disclosure>
  );
}

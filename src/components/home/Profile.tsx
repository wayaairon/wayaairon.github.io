'use client';

import { useState, useEffect } from 'react';
import { Popover, PopoverButton, PopoverGroup, PopoverPanel } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  EnvelopeIcon,
  AcademicCapIcon,
  HeartIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { Github, Linkedin, ArrowUpRight } from 'lucide-react';
import type { SiteConfig } from '@/lib/config';
import { useMessages } from '@/lib/i18n/useMessages';

const OrcidIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z" />
  </svg>
);

export type ResearchInterest = string | { title: string; description?: string };

interface ProfileProps {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  researchInterests?: ResearchInterest[];
}

const linkPillClass =
  'inline-flex items-center gap-1.5 rounded-sm text-[13px] leading-5 text-body transition-colors duration-150 hover:text-accent focus-visible:outline-accent focus-visible:outline-offset-4 cursor-pointer';
const popoverPanelClass =
  'card-bg z-40 w-max max-w-[calc(100vw-2rem)] rounded-md border border-rule px-4 py-3 text-left text-[13px] shadow-md';
const popoverActionClass =
  'mt-2.5 inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:text-accent-hover underline underline-offset-4 decoration-accent/40';
const contactAnchor = { to: 'bottom start', gap: '0.5rem', padding: '1rem' } as const;

export default function Profile({ author, social, features, researchInterests }: ProfileProps) {
  const messages = useMessages();

  const [hasLiked, setHasLiked] = useState(false);
  const [showThanks, setShowThanks] = useState(false);

  useEffect(() => {
    if (!features.enable_likes) return;

    const userHasLiked = localStorage.getItem('wenyu-website-user-liked');
    if (userHasLiked === 'true') {
      setHasLiked(true);
    }
  }, [features.enable_likes]);

  const handleLike = () => {
    const newLikedState = !hasLiked;
    setHasLiked(newLikedState);

    if (newLikedState) {
      localStorage.setItem('wenyu-website-user-liked', 'true');
      setShowThanks(true);
      setTimeout(() => setShowThanks(false), 2000);
    } else {
      localStorage.removeItem('wenyu-website-user-liked');
      setShowThanks(false);
    }
  };

  const socialLinks = [
    ...(social.google_scholar ? [{
      name: 'Scholar',
      href: social.google_scholar,
      icon: AcademicCapIcon,
    }] : []),
    ...(social.orcid ? [{
      name: 'ORCID',
      href: social.orcid,
      icon: OrcidIcon,
    }] : []),
    ...(social.github ? [{
      name: 'GitHub',
      href: social.github,
      icon: Github,
    }] : []),
    ...(social.linkedin ? [{
      name: 'LinkedIn',
      href: social.linkedin,
      icon: Linkedin,
    }] : []),
  ];

  return (
    <motion.aside
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="lg:sticky lg:top-24"
    >
      {/* Masthead block: side-by-side on mobile, stacked left-aligned on desktop */}
      <div className="flex items-start gap-5 sm:gap-6 lg:block">
        <div className="relative aspect-square w-24 sm:w-28 lg:w-[180px] shrink-0 overflow-hidden rounded-md bg-surface ring-1 ring-black/[0.07] dark:ring-white/[0.09] lg:mb-4">
          <Image
            src={author.avatar}
            alt={author.name}
            fill
            sizes="(max-width: 1024px) 112px, 192px"
            className="object-cover object-center"
            priority
          />
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-[1.75rem] sm:text-[1.9rem] lg:text-[2rem] font-normal leading-[1.12] tracking-[-0.025em] text-primary">
            {author.name}
          </h1>

          <div className="mt-2.5 space-y-1.5">
            <div>
              <p className="text-[13.5px] font-medium leading-snug text-primary/90">
                {author.title}
              </p>
              <p className="text-[13px] leading-snug text-muted">
                {author.institution}
              </p>
            </div>
            {author.subtitle && (
              <div>
                <p className="text-[13.5px] font-medium leading-snug text-primary/90">
                  {author.subtitle}
                </p>
                {author.subtitle_institution && (
                  <p className="text-[13px] leading-snug text-muted">
                    {author.subtitle_institution}
                  </p>
                )}
              </div>
            )}
          </div>

          {social.location && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] text-muted">
              <MapPinIcon aria-hidden="true" className="size-3.5 shrink-0 text-neutral-400" />
              <span>{social.location}</span>
            </p>
          )}
        </div>
      </div>

      {/* Contact & Social links */}
      <PopoverGroup className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-3.5">
        {social.email && (
          <Popover className="flex items-center">
            <PopoverButton
              aria-label={messages.profile.email}
              className={`${linkPillClass} data-open:text-accent`}
            >
              <EnvelopeIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
              <span>{messages.profile.email}</span>
            </PopoverButton>
            <PopoverPanel anchor={contactAnchor} className={popoverPanelClass}>
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                {messages.profile.email}
              </p>
              <p className="mt-1 font-mono text-[12.5px] text-primary wrap-anywhere">
                {social.email.replace('@', ' (at) ')}
              </p>
              <a href={`mailto:${social.email}`} className={popoverActionClass}>
                <span>{messages.profile.sendEmail}</span>
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </a>
            </PopoverPanel>
          </Popover>
        )}

        {socialLinks.map(({ name, href, icon: Icon }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={linkPillClass}
            aria-label={name}
          >
            <Icon aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
            <span>{name}</span>
          </a>
        ))}
      </PopoverGroup>

      {/* Research Interests — borderless editorial ledger */}
      {researchInterests && researchInterests.length > 0 && (
        <div className="mt-5 border-t border-rule pt-4">
          <h2 className="mb-2.5 font-mono text-[11px] font-normal uppercase tracking-[0.12em] text-muted">
            {messages.profile.researchInterests}
          </h2>
          <ul className="space-y-2.5">
            {researchInterests.map((interest, index) => (
              <li key={index}>
                {typeof interest === 'string' ? (
                  <p className="text-[13.5px] font-medium text-primary">{interest}</p>
                ) : (
                  <>
                    <p className="text-[13.5px] font-medium leading-snug text-primary">
                      {interest.title}
                    </p>
                    {interest.description && (
                      <p className="mt-0.5 text-[12.5px] leading-[1.55] text-muted">
                        {interest.description}
                      </p>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Optional Like Button */}
      {features.enable_likes && (
        <div className="mt-6">
          <div className="relative inline-block">
            <button
              type="button"
              onClick={handleLike}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-md border text-[13px] transition-colors duration-150 cursor-pointer ${
                hasLiked
                  ? 'border-red-200 dark:border-red-900/40 bg-red-50/70 dark:bg-red-950/30 text-red-600 dark:text-red-400'
                  : 'border-rule text-muted hover:text-primary hover:border-neutral-300'
              }`}
            >
              {hasLiked ? (
                <HeartSolidIcon className="h-3.5 w-3.5" />
              ) : (
                <HeartIcon className="h-3.5 w-3.5" />
              )}
              <span>{hasLiked ? messages.profile.liked : messages.profile.like}</span>
            </button>

            <AnimatePresence>
              {showThanks && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: -8 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="absolute bottom-full left-0 mb-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-background shadow-md whitespace-nowrap"
                >
                  {messages.profile.thanks}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </motion.aside>
  );
}

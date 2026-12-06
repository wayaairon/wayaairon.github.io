'use client';

import { useState, useEffect } from 'react';
import { Popover, PopoverButton, PopoverGroup, PopoverPanel } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
    EnvelopeIcon,
    AcademicCapIcon,
    HeartIcon,
    MapPinIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { Github, Linkedin } from 'lucide-react';
import type { SiteConfig } from '@/lib/config';
import { useMessages } from '@/lib/i18n/useMessages';

// Custom ORCID icon component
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

const contactIconClass = 'inline-flex size-10 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:text-accent-hover focus-visible:outline-accent dark:text-neutral-500 dark:hover:text-accent-hover';
const contactPanelClass = 'card-bg z-40 w-max max-w-[calc(100vw-2rem)] rounded-xl border border-home-card-border px-4 py-3 text-center text-sm shadow-lg';
const contactActionClass = 'mt-2 inline-flex items-center gap-1.5 rounded-md bg-accent/10 px-2.5 py-1.5 text-xs font-medium text-accent hover:bg-accent/15 hover:text-accent-hover';
const contactAnchor = { to: 'top', gap: '0.5rem', padding: '1rem' } as const;

export default function Profile({ author, social, features, researchInterests }: ProfileProps) {
    const messages = useMessages();

    const [hasLiked, setHasLiked] = useState(false);
    const [showThanks, setShowThanks] = useState(false);

    // Check local storage for user's like status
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
            name: 'Google Scholar',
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
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24"
        >
            {/* Profile Image */}
            <div className="relative mx-auto mb-5 aspect-square w-full max-w-64 overflow-hidden rounded-2xl bg-neutral-100 shadow-md">
                <Image
                    src={author.avatar}
                    alt={author.name}
                    fill
                    sizes="256px"
                    className="object-cover object-center"
                    priority
                />
            </div>

            {/* Name and Title */}
            <div className="mb-3 text-center">
                <h1 className="mb-1.5 font-serif text-3xl font-bold text-primary">
                    {author.name}
                </h1>
                <p className="text-lg font-medium text-accent">
                    {author.title}
                </p>
                <p className="text-neutral-600">
                    {author.institution}
                </p>
                {author.subtitle && (
                    <div className="mt-2.5">
                        <p className="text-lg font-medium text-accent">
                            {author.subtitle}
                        </p>
                        {author.subtitle_institution && (
                            <p className="text-neutral-600">
                                {author.subtitle_institution}
                            </p>
                        )}
                    </div>
                )}
            </div>

            <PopoverGroup className="mb-4 flex flex-wrap justify-center gap-2 sm:gap-3">
                {social.email && (
                    <Popover>
                        <PopoverButton aria-label={messages.profile.email} className={`${contactIconClass} data-open:bg-accent/10 data-open:text-accent dark:data-open:text-accent`}>
                            <EnvelopeIcon aria-hidden="true" className="size-5" />
                        </PopoverButton>
                        <PopoverPanel anchor={contactAnchor} className={contactPanelClass}>
                            <p className="font-semibold text-primary">{messages.profile.email}</p>
                            <p className="mt-1 wrap-anywhere text-neutral-600">{social.email.replace('@', ' (at) ')}</p>
                            <a href={`mailto:${social.email}`} className={contactActionClass}>{messages.profile.sendEmail}</a>
                        </PopoverPanel>
                    </Popover>
                )}
                {(social.location || !!social.location_details?.length) && (
                    <Popover>
                        <PopoverButton aria-label={messages.profile.location} className={`${contactIconClass} data-open:bg-accent/10 data-open:text-accent dark:data-open:text-accent`}>
                            <MapPinIcon aria-hidden="true" className="size-5" />
                        </PopoverButton>
                        <PopoverPanel anchor={contactAnchor} className={contactPanelClass}>
                            <p className="wrap-anywhere font-semibold text-primary">{social.location || messages.profile.location}</p>
                            {social.location_details?.map((line, i) => (
                                <p key={i} className="mt-1 wrap-anywhere text-neutral-600">{line}</p>
                            ))}
                            {social.location_url && (
                                <a href={social.location_url} target="_blank" rel="noopener noreferrer" className={contactActionClass}>
                                    {messages.profile.googleMap}
                                </a>
                            )}
                        </PopoverPanel>
                    </Popover>
                )}
                {socialLinks.map(({ name, href, icon: Icon }) => (
                    <a
                        key={name}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={contactIconClass}
                        aria-label={name}
                    >
                        <Icon aria-hidden="true" className="size-5" />
                    </a>
                ))}
            </PopoverGroup>

            {/* Research Interests */}
            {researchInterests && researchInterests.length > 0 && (
                <div className="card-bg rounded-xl border border-home-card-border p-5 shadow-sm">
                    <h3 className="mb-3 font-semibold text-primary">{messages.profile.researchInterests}</h3>
                    <div className="space-y-3 text-sm text-neutral-700 dark:text-neutral-500">
                        {researchInterests.map((interest, index) => (
                            <div key={index}>
                                {typeof interest === 'string' ? interest : (
                                    <>
                                        <p className="font-semibold text-primary leading-snug">{interest.title}</p>
                                        {interest.description && (
                                            <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-500">{interest.description}</p>
                                        )}
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Like Button */}
            {features.enable_likes && (
                <div className="mt-5 flex justify-center">
                    <div className="relative">
                        <motion.button
                            onClick={handleLike}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${hasLiked
                                ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 cursor-pointer'
                                }`}
                        >
                            {hasLiked ? (
                                <HeartSolidIcon className="h-4 w-4" />
                            ) : (
                                <HeartIcon className="h-4 w-4" />
                            )}
                            <span>{hasLiked ? messages.profile.liked : messages.profile.like}</span>
                        </motion.button>

                        {/* Thanks bubble */}
                        <AnimatePresence>
                            {showThanks && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                    animate={{ opacity: 1, y: -10, scale: 1 }}
                                    exit={{ opacity: 0, y: -20, scale: 0.8 }}
                                    className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full bg-accent text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg whitespace-nowrap"
                                >
                                    {messages.profile.thanks} 😊
                                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-accent"></div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            )}
        </motion.div>
    );
}

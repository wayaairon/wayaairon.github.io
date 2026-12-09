'use client';

import { useState, useMemo } from 'react';
import { Label, Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  CheckIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  BookOpenIcon,
  ClipboardDocumentIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { Publication } from '@/types/publication';
import { PublicationPageConfig } from '@/types/page';
import SectionLayout from '@/components/pages/SectionLayout';
import { useMessages } from '@/lib/i18n/useMessages';
import FormattedBibTeXText from './FormattedBibTeXText';

interface PublicationsListProps {
  config: PublicationPageConfig;
  publications: Publication[];
  embedded?: boolean;
}

const resourceClass =
  'inline-flex items-center rounded-sm border border-rule px-2.5 py-1 font-mono text-[11.5px] text-body transition-colors hover:border-accent/50 hover:text-accent aria-expanded:border-accent/60 aria-expanded:text-accent cursor-pointer';

interface PublicationFilterProps<T extends string | number> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

function PublicationFilter<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: PublicationFilterProps<T>) {
  const currentLabel = options.find((option) => option.value === value)?.label ?? String(value);

  return (
    <Listbox as="div" className="min-w-0" value={value} onChange={onChange}>
      <Label className="block font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
        {label}
      </Label>
      <ListboxButton className="mt-1 flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-rule bg-background px-2.5 text-left text-[13px] text-primary focus-visible:outline-accent cursor-pointer">
        <span className="truncate">{currentLabel}</span>
        <ChevronDownIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
      </ListboxButton>
      <ListboxOptions
        anchor={{ to: 'bottom start', gap: '0.25rem', padding: '1rem' }}
        modal={false}
        className="card-bg z-40 max-h-60 w-[var(--button-width)] overflow-y-auto rounded-md border border-rule p-1 text-[13px] text-primary shadow-md focus:outline-none"
      >
        {options.map((option) => (
          <ListboxOption
            key={option.value}
            value={option.value}
            className="group flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1 data-focus:bg-surface data-selected:font-medium"
          >
            <span className="min-w-0 wrap-anywhere">{option.label}</span>
            <CheckIcon aria-hidden="true" className="invisible size-3.5 shrink-0 text-accent group-data-selected:visible" />
          </ListboxOption>
        ))}
      </ListboxOptions>
    </Listbox>
  );
}

function formatVenue(pub: Publication) {
  const venue = pub.journal || pub.conference || '';
  if (!venue) return String(pub.year || '');
  const hasYear = venue.split(/\D+/).includes(String(pub.year));
  return hasYear ? venue : [venue, pub.year].filter(Boolean).join(' ');
}

export default function PublicationsList({
  config,
  publications,
  embedded = false,
}: PublicationsListProps) {
  const messages = useMessages();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [selectedType, setSelectedType] = useState<string | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedBibtexId, setExpandedBibtexId] = useState<string | null>(null);
  const [expandedAbstractId, setExpandedAbstractId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const years = useMemo(() => {
    const uniqueYears = Array.from(new Set(publications.map((p) => p.year)));
    return uniqueYears.sort((a, b) => b - a);
  }, [publications]);

  const types = useMemo(() => {
    const uniqueTypes = Array.from(new Set(publications.map((p) => p.type)));
    return uniqueTypes.sort();
  }, [publications]);

  const filteredPublications = useMemo(() => {
    return publications.filter((pub) => {
      const matchesSearch =
        pub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pub.authors.some((author) => author.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        pub.journal?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pub.conference?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesYear = selectedYear === 'all' || pub.year === selectedYear;
      const matchesType = selectedType === 'all' || pub.type === selectedType;

      return matchesSearch && matchesYear && matchesType;
    });
  }, [publications, searchQuery, selectedYear, selectedType]);

  const showControls = publications.length > 1;

  const controls = showControls ? (
    <div className="mt-6 max-w-sm space-y-2.5">
      <div className="relative">
        <MagnifyingGlassIcon aria-hidden="true" className="absolute left-2.5 top-2.5 size-3.5 text-muted" />
        <input
          type="search"
          aria-label={messages.publications.searchPlaceholder}
          placeholder={messages.publications.searchPlaceholder}
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="h-9 w-full rounded-md border border-rule bg-background pl-8 pr-2.5 text-[13px] text-primary placeholder:text-muted focus:border-accent/60 focus:outline-none"
        />
      </div>
      <button
        type="button"
        aria-expanded={showFilters}
        onClick={() => setShowFilters((open) => !open)}
        className="flex items-center gap-1.5 py-1 text-[13px] text-muted hover:text-primary cursor-pointer"
      >
        <FunnelIcon className="size-3.5" />
        {messages.publications.filters}
      </button>
      {showFilters && (
        <div className="grid grid-cols-2 gap-3 pt-1 lg:grid-cols-1">
          <PublicationFilter<number | 'all'>
            label={messages.publications.year}
            value={selectedYear}
            onChange={setSelectedYear}
            options={[
              { value: 'all', label: messages.common.all },
              ...years.map((year) => ({ value: year, label: String(year) })),
            ]}
          />
          <PublicationFilter
            label={messages.publications.type}
            value={selectedType}
            onChange={setSelectedType}
            options={[
              { value: 'all', label: messages.common.all },
              ...types.map((type) => ({ value: type, label: type.replace('-', ' ') })),
            ]}
          />
        </div>
      )}
    </div>
  ) : null;

  return (
    <SectionLayout config={config} embedded={embedded} controls={controls}>
      <div className="min-w-0 divide-y divide-rule">
        {filteredPublications.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-muted">
            {messages.publications.noResults}
          </div>
        ) : (
          filteredPublications.map((pub) => (
            <article key={pub.id} className="py-7 first:pt-0">
              <div className="flex flex-col md:flex-row gap-6">
                {pub.preview && (
                  <div className="w-full md:w-44 flex-shrink-0">
                    <div className="aspect-video md:aspect-[4/3] relative rounded-md overflow-hidden bg-surface ring-1 ring-rule">
                      <Image
                        src={`/papers/${pub.preview}`}
                        alt={pub.title}
                        fill
                        className="object-contain"
                        sizes="(max-width: 768px) 100vw, 176px"
                      />
                    </div>
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-col gap-0.5 font-mono text-[12px] tracking-[0.02em] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2.5 sm:gap-y-1">
                    <span className="text-muted">{formatVenue(pub)}</span>
                    {pub.note && (
                      <>
                        <span className="hidden text-neutral-300 sm:inline" aria-hidden="true">·</span>
                        <span className="font-medium text-accent">{pub.note}</span>
                      </>
                    )}
                  </div>

                  <h2
                    className={`${
                      embedded ? 'text-[1.2rem]' : 'text-[1.4rem]'
                    } mb-2 font-serif font-normal leading-[1.32] tracking-[-0.015em] text-primary`}
                  >
                    <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
                  </h2>

                  <p className="mb-2.5 text-[14px] leading-relaxed text-muted">
                    {pub.authors.map((author, idx) => (
                      <span key={idx}>
                        <span
                          className={`${author.isHighlighted ? 'font-medium text-primary' : ''} ${
                            author.isCoAuthor
                              ? `underline underline-offset-4 ${
                                  author.isHighlighted ? 'decoration-accent' : 'decoration-neutral-300'
                                }`
                              : ''
                          }`}
                        >
                          {author.name}
                        </span>
                        {author.isCorresponding && (
                          <sup className={`ml-0.5 ${author.isHighlighted ? 'text-accent' : 'text-muted'}`}>
                            †
                          </sup>
                        )}
                        {idx < pub.authors.length - 1 && ', '}
                      </span>
                    ))}
                  </p>

                  {pub.description && (
                    <p className="mb-4 text-[14.5px] leading-[1.7] text-body">
                      {pub.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {pub.url && (
                      <a
                        href={pub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={resourceClass}
                      >
                        <DocumentTextIcon className="h-3 w-3 mr-1.5" />
                        PDF
                      </a>
                    )}
                    {pub.doi && (
                      <a
                        href={`https://doi.org/${pub.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={resourceClass}
                      >
                        DOI
                      </a>
                    )}
                    {pub.code && (
                      <a
                        href={pub.code}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={resourceClass}
                      >
                        {messages.publications.code}
                      </a>
                    )}
                    {pub.abstract && (
                      <button
                        type="button"
                        onClick={() => setExpandedAbstractId(expandedAbstractId === pub.id ? null : pub.id)}
                        aria-expanded={expandedAbstractId === pub.id}
                        className={resourceClass}
                      >
                        <DocumentTextIcon className="h-3 w-3 mr-1.5" />
                        {messages.publications.abstract}
                      </button>
                    )}
                    {pub.bibtex && (
                      <button
                        type="button"
                        onClick={() => setExpandedBibtexId(expandedBibtexId === pub.id ? null : pub.id)}
                        aria-expanded={expandedBibtexId === pub.id}
                        className={resourceClass}
                      >
                        <BookOpenIcon className="h-3 w-3 mr-1.5" />
                        {messages.publications.bibtex}
                      </button>
                    )}
                  </div>

                  <AnimatePresence>
                    {expandedAbstractId === pub.id && pub.abstract ? (
                      <motion.div
                        key="abstract"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-4"
                      >
                        <div className="rounded-md border border-rule bg-surface/70 p-4">
                          <p className="text-[13.5px] leading-[1.7] text-body">
                            {pub.abstract}
                          </p>
                        </div>
                      </motion.div>
                    ) : null}
                    {expandedBibtexId === pub.id && pub.bibtex ? (
                      <motion.div
                        key="bibtex"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-4"
                      >
                        <div className="relative rounded-md border border-rule bg-surface/70 p-4">
                          <pre className="pr-9 font-mono text-[12px] leading-relaxed text-body overflow-x-auto whitespace-pre">
                            {pub.bibtex}
                          </pre>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(pub.bibtex || '');
                              setCopiedId(pub.id);
                              setTimeout(() => setCopiedId(null), 1600);
                            }}
                            className="absolute top-2.5 right-2.5 rounded-sm border border-rule bg-background p-1.5 text-muted transition-colors hover:text-primary cursor-pointer"
                            title={messages.common.copyToClipboard}
                          >
                            {copiedId === pub.id ? (
                              <CheckIcon className="h-3.5 w-3.5 text-accent" />
                            ) : (
                              <ClipboardDocumentIcon className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </SectionLayout>
  );
}

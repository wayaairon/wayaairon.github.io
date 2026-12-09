'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Publication } from '@/types/publication';
import { useMessages } from '@/lib/i18n/useMessages';
import FormattedBibTeXText from '@/components/publications/FormattedBibTeXText';

interface SelectedPublicationsProps {
  publications: Publication[];
  title?: string;
  enableOnePageMode?: boolean;
  bordered?: boolean;
}

function formatVenue(pub: Publication) {
  const venue = pub.journal || pub.conference || '';
  if (!venue) return String(pub.year || '');
  const hasYear = venue.split(/\D+/).includes(String(pub.year));
  return hasYear ? venue : [venue, pub.year].filter(Boolean).join(' ');
}

export default function SelectedPublications({
  publications,
  title,
  enableOnePageMode = false,
  bordered = true,
}: SelectedPublicationsProps) {
  const messages = useMessages();
  const resolvedTitle = title || messages.home.selectedPublications;

  if (!publications.length) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.14, ease: 'easeOut' }}
      className={bordered ? 'border-t border-rule pt-8' : ''}
    >
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-[1.45rem] font-normal tracking-[-0.015em] text-primary">
          {resolvedTitle}
        </h2>
        <Link
          href={enableOnePageMode ? '/#publications' : '/publications'}
          prefetch={true}
          className="inline-flex items-center gap-1 text-[13px] text-muted transition-colors hover:text-accent"
        >
          <span>{messages.home.viewAll}</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="divide-y divide-rule/75">
        {publications.map((pub) => (
          <article key={pub.id} className="py-5 first:pt-0 last:pb-0">
            <div className="mb-1.5 flex flex-col gap-0.5 font-mono text-[11.5px] tracking-[0.02em] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2.5 sm:gap-y-1">
              <span className="text-muted">{formatVenue(pub)}</span>
              {pub.note && (
                <>
                  <span className="hidden text-neutral-300 sm:inline" aria-hidden="true">·</span>
                  <span className="font-medium text-accent">{pub.note}</span>
                </>
              )}
            </div>

            <h3 className="font-serif text-[1.15rem] font-normal leading-[1.38] tracking-[-0.01em] text-primary">
              {pub.url ? (
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-accent"
                >
                  <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
                </a>
              ) : (
                <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
              )}
            </h3>

            <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
              {pub.authors.map((author, idx) => (
                <span key={idx}>
                  <span
                    className={`${author.isHighlighted ? 'font-medium text-primary' : ''} ${
                      author.isCoAuthor
                        ? `underline underline-offset-4 ${author.isHighlighted ? 'decoration-accent' : 'decoration-neutral-300'}`
                        : ''
                    }`}
                  >
                    {author.name}
                  </span>
                  {author.isCorresponding && (
                    <sup className={`ml-0.5 ${author.isHighlighted ? 'text-accent' : 'text-muted'}`}>†</sup>
                  )}
                  {idx < pub.authors.length - 1 && ', '}
                </span>
              ))}
            </p>

            {pub.description && (
              <p className="mt-2 text-[13.5px] leading-[1.65] text-body/85">
                {pub.description}
              </p>
            )}
          </article>
        ))}
      </div>
    </motion.section>
  );
}

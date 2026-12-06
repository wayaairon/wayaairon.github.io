'use client';

import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useMessages } from '@/lib/i18n/useMessages';

export interface NewsItem {
  date: string;
  content: string;
}

interface NewsProps {
  items: NewsItem[];
  title?: string;
  description?: string;
  dateColumn?: 'month' | 'range';
  bordered?: boolean;
}

function normalizeLedgerDate(date: string, mode: 'month' | 'range') {
  if (mode === 'range') {
    return date.replace(/\s*[-–]\s*/g, ' – ');
  }
  return date.replace(/^(\d{4})-(\d{2})$/, '$1.$2');
}

export default function News({
  items,
  title,
  description,
  dateColumn = 'month',
  bordered = true,
}: NewsProps) {
  const messages = useMessages();
  const resolvedTitle = title || messages.home.news;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2, ease: 'easeOut' }}
      className={bordered ? 'border-t border-rule pt-8' : ''}
    >
      <div className="mb-5">
        <h2 className="font-serif text-[1.45rem] font-normal tracking-[-0.015em] text-primary">
          {resolvedTitle}
        </h2>
        {description && (
          <p className="mt-1.5 text-[13.5px] text-muted">{description}</p>
        )}
      </div>

      <ul className="space-y-3">
        {items.map((item, index) => (
          <li
            key={index}
            className="grid grid-cols-1 gap-y-0.5 sm:grid-cols-[var(--date-col)_minmax(0,1fr)] sm:gap-x-5 items-baseline"
            style={
              {
                '--date-col': dateColumn === 'range' ? '8.75rem' : '4.75rem',
              } as React.CSSProperties
            }
          >
            <span className="font-mono text-[12px] tabular-nums text-muted whitespace-nowrap">
              {normalizeLedgerDate(item.date, dateColumn)}
            </span>
            <div className="min-w-0 text-[14.5px] leading-[1.68] text-body">
              <ReactMarkdown
                components={{
                  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                  strong: ({ children }) => <strong className="font-medium text-primary">{children}</strong>,
                  a: ({ ...props }) => (
                    <a
                      {...props}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link"
                    />
                  ),
                }}
              >
                {item.content}
              </ReactMarkdown>
            </div>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}

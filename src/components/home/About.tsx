'use client';

import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useMessages } from '@/lib/i18n/useMessages';
import DailyQuantLightbox from './DailyQuantLightbox';

interface AboutProps {
  content: string;
  title?: string;
  bordered?: boolean;
}

export default function About({ content, title, bordered = false }: AboutProps) {
  const messages = useMessages();
  const resolvedTitle = title || messages.home.about;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
      className={bordered ? 'border-t border-rule pt-8' : ''}
    >
      <h2 className="mb-5 font-serif text-[1.45rem] font-normal tracking-[-0.015em] text-primary">
        {resolvedTitle}
      </h2>
      <div className="max-w-[64ch] text-[15.5px] leading-[1.8] text-body">
        <ReactMarkdown
          components={{
            h1: ({ children }) => (
              <h1 className="mt-8 mb-4 font-serif text-2xl font-normal text-primary">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="mt-8 mb-4 border-b border-rule pb-2 font-serif text-xl font-normal text-primary">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="mt-6 mb-3 text-base font-medium text-primary">{children}</h3>
            ),
            p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
            ul: ({ children }) => <ul className="mb-4 ml-4 list-disc list-inside space-y-1">{children}</ul>,
            ol: ({ children }) => <ol className="mb-4 ml-4 list-decimal list-inside space-y-1">{children}</ol>,
            li: ({ children }) => <li className="mb-1">{children}</li>,
            a: ({ href, title: linkTitle, children }) =>
              href === '/dailyquant-xiaohongshu.jpg' ? (
                <DailyQuantLightbox className="editorial-link">{children}</DailyQuantLightbox>
              ) : (
                <a
                  href={href}
                  title={linkTitle}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link"
                >
                  {children}
                </a>
              ),
            blockquote: ({ children }) => (
              <blockquote className="my-4 border-l-2 border-rule pl-4 italic text-muted">
                {children}
              </blockquote>
            ),
            strong: ({ children }) => <strong className="font-medium text-primary">{children}</strong>,
            em: ({ children }) => <em className="italic text-body">{children}</em>,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </motion.section>
  );
}

import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import type { BasePageConfig } from '@/types/page';

interface SectionLayoutProps {
  config: BasePageConfig;
  embedded: boolean;
  controls?: ReactNode;
  children: ReactNode;
}

export default function SectionLayout({ config, embedded, controls, children }: SectionLayoutProps) {
  return (
    <div
      className={`grid items-start gap-y-8 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-x-16 ${
        embedded ? 'border-t border-rule pt-8' : ''
      }`}
    >
      <header className="lg:sticky lg:top-24">
        <h1
          className={`font-serif font-normal tracking-[-0.02em] text-primary ${
            embedded ? 'text-[1.45rem]' : 'text-[2rem] leading-[1.15]'
          }`}
        >
          {config.title}
        </h1>
        {config.description && (
          <div className="mt-2.5 text-[13.5px] leading-relaxed text-muted">
            <ReactMarkdown>{config.description}</ReactMarkdown>
          </div>
        )}
        {controls}
      </header>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

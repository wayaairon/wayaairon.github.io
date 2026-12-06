'use client';

import Profile, { type ResearchInterest } from '@/components/home/Profile';
import About from '@/components/home/About';
import SelectedPublications from '@/components/home/SelectedPublications';
import News, { NewsItem } from '@/components/home/News';
import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import type { SiteConfig } from '@/lib/config';
import { Publication } from '@/types/publication';
import { CardPageConfig, PublicationPageConfig, TextPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { Building2 } from 'lucide-react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import type { CardItem } from '@/types/page';

interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list' | 'cards';
  title?: string;
  description?: string;
  date_column?: 'month' | 'range';
  source?: string;
  filter?: string;
  limit?: number;
  content?: string;
  publications?: Publication[];
  items?: NewsItem[];
  cards?: CardItem[];
}

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; config: PublicationPageConfig; publications: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'card'; id: string; config: CardPageConfig };

export interface HomePageLocaleData {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  enableOnePageMode?: boolean;
  researchInterests?: ResearchInterest[];
  pagesToShow: PageData[];
}

interface HomePageClientProps {
  dataByLocale: Record<string, HomePageLocaleData>;
  defaultLocale: string;
}

function formatEditorialDate(value?: string) {
  if (!value) return '';
  return value.replace(/\s*[–-]\s*/g, ' – ');
}

export default function HomePageClient({ dataByLocale, defaultLocale }: HomePageClientProps) {
  const locale = useLocaleStore((state) => state.locale);
  const fallback = dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const data = dataByLocale[locale] || fallback;

  if (!data) {
    return null;
  }

  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-8 pt-10 pb-20 lg:pt-14 lg:pb-28 bg-background min-h-screen">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-16">
        <div>
          <Profile
            author={data.author}
            social={data.social}
            features={data.features}
            researchInterests={data.researchInterests}
          />
        </div>

        <div className="min-w-0 space-y-12 lg:space-y-14">
          {data.pagesToShow.map((page) => (
            <div key={page.id} id={page.id} className="scroll-mt-24 space-y-12 lg:space-y-14">
              {page.type === 'about' && page.sections.map((section: SectionConfig, sectionIndex: number) => {
                const isFirstSection = sectionIndex === 0;
                switch (section.type) {
                  case 'cards':
                    return (
                      <section
                        key={section.id}
                        aria-labelledby={`${section.id}-heading`}
                        className={isFirstSection ? '' : 'border-t border-rule pt-8'}
                      >
                        <h2
                          id={`${section.id}-heading`}
                          className="mb-6 font-serif text-[1.45rem] font-normal tracking-[-0.015em] text-primary"
                        >
                          {section.title}
                        </h2>
                        <div className="divide-y divide-rule/75">
                          {(section.cards || []).map((card, index) => (
                            <article
                              key={`${card.title}-${index}`}
                              className="py-5 first:pt-0 last:pb-0"
                            >
                              <div className="flex items-start gap-4">
                                {card.image ? (
                                  <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white p-1.5 ring-1 ring-black/[0.07] dark:bg-[#F3F1EC] dark:ring-white/10">
                                    <Image
                                      src={card.image}
                                      alt={`${card.title} logo`}
                                      width={88}
                                      height={88}
                                      className="h-full w-full object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div
                                    className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-surface text-muted ring-1 ring-rule"
                                    aria-hidden="true"
                                  >
                                    <Building2 size={18} strokeWidth={1.6} />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-4 gap-y-0.5">
                                    <h3 className="text-[15.5px] font-medium leading-snug text-primary">
                                      {card.title}
                                    </h3>
                                    {card.date && (
                                      <span className="shrink-0 font-mono text-[12px] tabular-nums text-muted">
                                        {formatEditorialDate(card.date)}
                                      </span>
                                    )}
                                  </div>
                                  {card.subtitle && (
                                    <p className="mt-1 text-[14px] leading-relaxed text-body">
                                      {card.subtitle}
                                    </p>
                                  )}
                                  {card.content && (
                                    <div className="mt-1 text-[13.5px] leading-relaxed text-muted">
                                      <ReactMarkdown
                                        components={{
                                          p: ({ children }) => <p className="m-0">{children}</p>,
                                          a: ({ children, ...props }) => (
                                            <a
                                              {...props}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="editorial-link"
                                            >
                                              {children}
                                            </a>
                                          ),
                                        }}
                                      >
                                        {card.content}
                                      </ReactMarkdown>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </article>
                          ))}
                        </div>
                      </section>
                    );
                  case 'markdown':
                    return (
                      <About
                        key={section.id}
                        content={section.content || ''}
                        title={section.title}
                        bordered={!isFirstSection}
                      />
                    );
                  case 'publications':
                    return (
                      <SelectedPublications
                        key={section.id}
                        publications={section.publications || []}
                        title={section.title}
                        enableOnePageMode={data.enableOnePageMode}
                        bordered={!isFirstSection}
                      />
                    );
                  case 'list':
                    return (
                      <News
                        key={section.id}
                        items={section.items || []}
                        title={section.title}
                        description={section.description}
                        dateColumn={section.date_column}
                        bordered={!isFirstSection}
                      />
                    );
                  default:
                    return null;
                }
              })}
              {page.type === 'publication' && (
                <PublicationsList
                  config={page.config}
                  publications={page.publications}
                  embedded={true}
                />
              )}
              {page.type === 'text' && (
                <TextPage
                  config={page.config}
                  content={page.content}
                  embedded={true}
                />
              )}
              {page.type === 'card' && (
                <CardPage
                  config={page.config}
                  embedded={true}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

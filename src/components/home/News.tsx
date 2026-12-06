'use client';

import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useMessages } from '@/lib/i18n/useMessages';

export interface NewsItem {
    date: string;
    content: string;
}

interface NewsProps {
    items: NewsItem[];
    icon?: LucideIcon;
    title?: string;
    description?: string;
    dateColumn?: 'month' | 'range';
}

export default function News({ items, icon: Icon, title, description, dateColumn = 'month' }: NewsProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.news;

    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
        >
            <h2 className="mb-4 flex items-center gap-2.5 font-serif text-2xl font-bold text-primary">
                {Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-accent" strokeWidth={1.75} />}
                {resolvedTitle}
            </h2>
            {description && <p className="mb-4 text-sm text-neutral-700">{description}</p>}
            <div className="space-y-3">
                {items.map((item, index) => (
                    <div key={index} className="flex items-start space-x-3">
                        <span className={`text-xs text-neutral-500 mt-1 flex-shrink-0 ${dateColumn === 'range' ? 'w-28 whitespace-nowrap' : 'w-16'}`}>{item.date}</span>
                        <div className="min-w-0 text-sm text-neutral-700">
                            <ReactMarkdown
                                components={{
                                    p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                    strong: ({ children }) => <strong className="font-semibold text-primary">{children}</strong>,
                                    a: ({ ...props }) => (
                                        <a
                                            {...props}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-medium text-accent underline-offset-4 hover:text-accent-hover hover:underline"
                                        />
                                    ),
                                }}
                            >
                                {item.content}
                            </ReactMarkdown>
                        </div>
                    </div>
                ))}
            </div>
        </motion.section>
    );
}

'use client';

import { useState, type ReactNode } from 'react';
import { CloseButton, Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { X } from 'lucide-react';
import Image from 'next/image';
import { useMessages } from '@/lib/i18n/useMessages';

export default function DailyQuantLightbox({ children, className }: { children: ReactNode; className: string }) {
    const messages = useMessages();
    const [open, setOpen] = useState(false);

    return (
        <>
            <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={`${className} cursor-pointer text-left`}>
                {children}
            </button>
            <Dialog open={open} onClose={setOpen} className="relative z-[60]">
                <DialogBackdrop className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" />
                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <DialogPanel className="card-bg w-full max-w-xl rounded-2xl border border-home-card-border p-3 shadow-2xl sm:p-4">
                        <div className="mb-2 flex items-center justify-between gap-3 pl-1">
                            <DialogTitle className="text-sm font-medium text-primary">{children}</DialogTitle>
                            <CloseButton
                                data-autofocus
                                aria-label={messages.common.close}
                                className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-primary focus-visible:outline-accent dark:hover:bg-neutral-200"
                            >
                                <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
                            </CloseButton>
                        </div>
                        <Image
                            src="/dailyquant-xiaohongshu.jpg"
                            alt={messages.home.dailyQuantImage}
                            width={987}
                            height={1347}
                            sizes="(max-width: 640px) calc(100vw - 3.5rem), 540px"
                            className="mx-auto h-auto max-h-[calc(100dvh-7rem)] w-auto max-w-full rounded-lg object-contain"
                        />
                    </DialogPanel>
                </div>
            </Dialog>
        </>
    );
}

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
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`${className} cursor-pointer text-left`}
      >
        {children}
      </button>
      <Dialog open={open} onClose={setOpen} className="relative z-[60]">
        <DialogBackdrop className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="card-bg w-full max-w-md rounded-lg border border-rule p-3 shadow-2xl sm:p-4">
            <div className="mb-2.5 flex items-center justify-between gap-3 pl-1">
              <DialogTitle className="font-serif text-[15px] font-normal text-primary">
                {children}
              </DialogTitle>
              <CloseButton
                data-autofocus
                aria-label={messages.common.close}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-primary focus-visible:outline-accent cursor-pointer"
              >
                <X aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </CloseButton>
            </div>
            {/* Reserved aspect-ratio container prevents layout shift while the card image loads */}
            <div className="relative mx-auto aspect-[987/1347] w-full max-h-[calc(100dvh-7.5rem)] overflow-hidden rounded-md bg-surface">
              <Image
                src="/dailyquant-xiaohongshu.jpg"
                alt={messages.home.dailyQuantImage}
                fill
                priority
                sizes="(max-width: 640px) calc(100vw - 3rem), 416px"
                className="object-contain"
              />
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PDFThumbnailService } from '../lib/pdf-thumbnail-queue';
import { ThumbnailResult } from '../types';

interface PDFPageThumbnailProps {
  thumbnailService: PDFThumbnailService | null;
  pageNumber: number;
  pageWidth?: number;
  pageHeight?: number;
  rotation?: number;
  className?: string;
}

export const PDFPageThumbnail: React.FC<PDFPageThumbnailProps> = ({
  thumbnailService,
  pageNumber,
  pageWidth,
  pageHeight,
  rotation = 0,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [thumbnail, setThumbnail] = useState<ThumbnailResult | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');

  const isLandscapeBase = (pageWidth || 595) > (pageHeight || 842);
  const isTransposed = rotation === 90 || rotation === 270;
  const isEffectivelyLandscape = isTransposed ? !isLandscapeBase : isLandscapeBase;

  useEffect(() => {
    if (!thumbnailService) {
      setThumbnail(null);
      setStatus('idle');
      return;
    }

    const cached = thumbnailService.hasCached(pageNumber) ? thumbnailService.getCached(pageNumber) : undefined;
    if (cached) {
      setThumbnail(cached);
      setStatus('loaded');
      return;
    }

    let isMounted = true;
    let observer: IntersectionObserver | null = null;
    let inProgress = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const startLoading = (priority: number) => {
      if (!isMounted || inProgress) return;
      inProgress = true;
      setStatus('loading');

      thumbnailService
        .requestThumbnail(pageNumber, priority)
        .then((res) => {
          inProgress = false;
          if (isMounted) {
            setThumbnail(res);
            setStatus('loaded');
          }
        })
        .catch(() => {
          inProgress = false;
          if (isMounted) setStatus('error');
        });
    };

    if (typeof IntersectionObserver !== 'undefined' && containerRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            if (timer) clearTimeout(timer);
            startLoading(1);
            observer?.disconnect();
          }
        },
        { rootMargin: '200px', threshold: 0.01 }
      );
      observer.observe(containerRef.current);
      timer = setTimeout(() => startLoading(0), 50);
    } else {
      startLoading(0);
    }

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
      observer?.disconnect();
      if (inProgress) thumbnailService.cancelThumbnail(pageNumber);
    };
  }, [thumbnailService, pageNumber]);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center bg-white rounded overflow-hidden ${className}`}
      style={{
        width: isEffectivelyLandscape ? '140px' : '105px',
        height: isEffectivelyLandscape ? '105px' : '140px',
      }}
    >
      {status === 'loading' && (
        <div className="w-full h-full flex items-center justify-center bg-neutral-50 border border-neutral-200 text-red-600 p-2">
          <span className="text-[10px] font-semibold">Loading...</span>
        </div>
      )}

      {status === 'idle' && (
        <div className="w-full h-full flex items-center justify-center bg-neutral-50 border border-neutral-200 text-neutral-400 p-2">
          <span className="text-[10px] font-medium">Page {pageNumber}</span>
        </div>
      )}

      {status === 'loaded' && thumbnail && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={thumbnail.dataUrl}
          alt={`PDF Page ${pageNumber} Preview`}
          loading="lazy"
          className="w-full h-full object-contain pointer-events-none select-none"
        />
      )}

      {status === 'error' && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 border border-red-200 text-red-700 p-2 text-center">
          <span className="text-[9px] font-semibold">Preview error</span>
          <button
            type="button"
            onClick={() => {
              if (!thumbnailService) return;
              setStatus('loading');
              thumbnailService
                .requestThumbnail(pageNumber, 1)
                .then((res) => {
                  setThumbnail(res);
                  setStatus('loaded');
                })
                .catch(() => setStatus('error'));
            }}
            className="mt-1 text-[9px] underline text-red-600"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
};

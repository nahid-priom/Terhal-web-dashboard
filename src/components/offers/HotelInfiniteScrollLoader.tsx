'use client';

import React, { useRef, useEffect, useCallback } from 'react';

import { Button } from '@/components/common/button';
import { Loader2 } from 'lucide-react';

export interface HotelInfiniteScrollLoaderProps {
  /** Called when user scrolls to loader (IntersectionObserver) */
  onLoadMore: () => void;
  /** Whether a fetch is in progress */
  isLoading: boolean;
  /** Whether more items are available (hide loader when false) */
  hasMore: boolean;
  /** Translation for loading state */
  loadingLabel: string;
  /** Translation for retry button */
  retryLabel: string;
  /** Error state - show retry instead of loader */
  hasError?: boolean;
  /** Message shown when error (e.g. "Failed to load. Please try again.") */
  errorMessage?: string;
  /** Called when user clicks retry */
  onRetry?: () => void;
  /** Root element for IntersectionObserver (usually the scroll container) */
  rootRef?: React.RefObject<HTMLDivElement | null>;
  /** Root margin for intersection (e.g. "100px" to trigger earlier) */
  rootMargin?: string;
  /** Minimum items before showing loader (e.g. 16) */
  minItemsToShow?: number;
  /** Current number of items displayed */
  itemCount: number;
  /** Optional class name for the container */
  className?: string;
}

/**
 * Reusable infinite scroll loader for hotel lists.
 * - Triggers onLoadMore when scrolled into view (IntersectionObserver)
 * - Shows inline loader with spinner + text when loading
 * - Invisible sentinel when idle (hasMore) to enable scroll-triggered fetch
 * - Shows retry UI when hasError
 * - Prevents duplicate fetches while isLoading
 */
export function HotelInfiniteScrollLoader({
  onLoadMore,
  isLoading,
  hasMore,
  loadingLabel,
  retryLabel,
  hasError = false,
  errorMessage,
  onRetry,
  rootRef,
  rootMargin = '100px',
  minItemsToShow = 0,
  itemCount,
  className = '',
}: HotelInfiniteScrollLoaderProps) {
  const loaderRef = useRef<HTMLDivElement>(null);
  const isLoadingRef = useRef(false);
  const hasTriggeredRef = useRef(false);

  isLoadingRef.current = isLoading;

  const triggerLoad = useCallback(() => {
    if (isLoadingRef.current || !hasMore || hasError) return;
    hasTriggeredRef.current = true;
    onLoadMore();
  }, [onLoadMore, hasMore, hasError]);

  useEffect(() => {
    if (!hasMore || hasError || itemCount < minItemsToShow) return;

    const root = rootRef?.current ?? null;
    const target = loaderRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        if (isLoadingRef.current) return;
        triggerLoad();
      },
      {
        root,
        rootMargin,
        threshold: 0.1,
      }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, hasError, itemCount, minItemsToShow, rootRef, rootMargin, triggerLoad]);

  if (!hasMore || itemCount < minItemsToShow) return null;

  if (hasError && onRetry) {
    return (
      <div
        ref={loaderRef}
        className={`flex flex-col items-center justify-center gap-2 py-4 ${className}`}
      >
        <p className="text-sm text-amber-600 dark:text-amber-400">
          {errorMessage ?? loadingLabel}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            hasTriggeredRef.current = false;
            onRetry();
          }}
        >
          {retryLabel}
        </Button>
      </div>
    );
  }

  return (
    <div
      ref={loaderRef}
      className={`flex min-h-[48px] flex-row items-center justify-center gap-2 py-3 ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2
            className="h-5 w-5 animate-spin text-primary-400"
            aria-hidden
          />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {loadingLabel}
          </span>
        </>
      ) : (
        <div className="min-h-[24px]" aria-hidden />
      )}
    </div>
  );
}

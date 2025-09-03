import { useEffect, useRef, useCallback } from 'react';
import { FaSpinner } from 'react-icons/fa';

interface InfiniteScrollContainerProps {
  children: React.ReactNode;
  onLoadMore: () => void;
  hasMore: boolean;
  loading: boolean;
  threshold?: number;
  className?: string;
}

export function InfiniteScroll({
  children,
  onLoadMore,
  hasMore,
  loading,
  threshold = 50,
  className = ''
}: InfiniteScrollContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isLoadingRef = useRef(false);

  const handleScroll = useCallback(() => {
    if (!containerRef.current || isLoadingRef.current || !hasMore || loading) {
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight <= threshold;

    console.log('📊 Scroll stats:', {
      scrollTop: Math.round(scrollTop),
      scrollHeight,
      clientHeight,
      distanceFromBottom: Math.round(scrollHeight - scrollTop - clientHeight),
      threshold,
      isNearBottom,
      hasMore,
      loading
    });

    if (isNearBottom) {
      console.log('🔽 Triggering load more...');
      isLoadingRef.current = true;
      onLoadMore();
    }
  }, [onLoadMore, hasMore, threshold, loading]);

  // Sync loading state
  useEffect(() => {
    isLoadingRef.current = loading;
  }, [loading]);

  // Attach scroll listener
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Throttle scroll events
    let ticking = false;
    const throttledScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener('scroll', throttledScroll, { passive: true });
    
    // Check if we need to load more on mount (if content doesn't fill container)
    setTimeout(() => {
      if (container.scrollHeight <= container.clientHeight && hasMore && !loading) {
        console.log('🔍 Content doesn\'t fill container, auto-loading...');
        onLoadMore();
      }
    }, 100);

    return () => container.removeEventListener('scroll', throttledScroll);
  }, [handleScroll, hasMore, loading, onLoadMore]);

  return (
    <div
      ref={containerRef}
      className={`overflow-y-auto ${className}`}
      style={{ maxHeight: 'inherit' }}
    >
      {children}
      
      {/* Loading indicator */}
      {loading && (
        <div className="flex items-center justify-center py-4">
          <FaSpinner className="animate-spin text-lg text-gray-400 mr-2" />
          <span className="text-sm text-gray-500">Loading more...</span>
        </div>
      )}
      
      {/* End message */}
      {!hasMore && !loading && (
        <div className="text-center py-4">
          <p className="text-xs text-gray-400">No more items to load</p>
        </div>
      )}
    </div>
  );
}
'use client';

import Image, { ImageProps } from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildRetryImageSrc } from '@/lib/image-retry';

type Props = Omit<ImageProps, 'onError' | 'onLoad'> & {
  fallbackSrc?: string;
  maxRetries?: number;
  retryDelayMs?: number;
  onLoadingStateChange?: (isLoading: boolean) => void;
};

function sourceUrl(src: ImageProps['src']) {
  if (typeof src === 'string') return src;
  return 'default' in src ? src.default.src : src.src;
}

export default function SafeImage(props: Props) {
  return <ImageWithRetry key={sourceUrl(props.src)} {...props} />;
}

function ImageWithRetry({
  src,
  alt,
  fallbackSrc,
  maxRetries = 2,
  retryDelayMs = 800,
  onLoadingStateChange,
  ...rest
}: Props) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [isLoading, setIsLoading] = useState(true);
  const retryCountRef = useRef(0);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const resolvedFallback = useMemo(() => fallbackSrc ?? '/images/og-image.png', [fallbackSrc]);

  useEffect(() => () => clearTimeout(retryTimer.current), []);

  useEffect(() => {
    onLoadingStateChange?.(isLoading);
  }, [isLoading, onLoadingStateChange]);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  const scheduleRetry = useCallback(() => {
    if (retryCountRef.current >= maxRetries) {
      setCurrentSrc(resolvedFallback);
      setIsLoading(true);
      return;
    }

    retryCountRef.current += 1;
    setIsLoading(true);

    // URL에 타임스탬프 추가하여 재시도
    const original = sourceUrl(src);
    try {
      const next = buildRetryImageSrc(
        original,
        Date.now(),
        typeof window !== 'undefined' ? window.location.origin : 'http://localhost',
      );

      clearTimeout(retryTimer.current);
      retryTimer.current = setTimeout(() => setCurrentSrc(next), retryDelayMs);
    } catch {
      // URL 파싱 실패 시 즉시 fallback
      setCurrentSrc(resolvedFallback);
      setIsLoading(true);
    }
  }, [maxRetries, retryDelayMs, resolvedFallback, src]);

  return (
    <Image
      {...rest}
      key={sourceUrl(currentSrc)}
      src={currentSrc}
      alt={alt}
      onLoad={handleLoad}
      onError={scheduleRetry}
    />
  );
}

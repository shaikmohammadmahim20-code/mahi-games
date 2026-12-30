import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
  fallbackTitle?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackGradient = 'from-[#2A141B] via-[#1A1519] to-[#110E11]',
  fallbackTitle,
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${fallbackGradient} text-[#B7A6A0] ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="h-8 w-8 opacity-45 mb-2" strokeWidth={1.4} />
        {fallbackTitle && (
          <span className="font-display text-lg text-[#F5ECE6]/80 px-4 text-center">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

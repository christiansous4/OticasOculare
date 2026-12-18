import { CSSProperties, useState } from 'react';
import { Glasses } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  fallbackTitle?: string;
  priority?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  style,
  fallbackTitle = 'Oculare',
  priority = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F1EFEA] via-[#EAE7E0] to-[#DFDBD2] text-[#4A4945] p-6 text-center ${className}`}
      >
        <Glasses className="w-8 h-8 mb-3 stroke-[1.25] text-[#1A332C]" aria-hidden="true" />
        <span className="font-serif text-lg font-medium text-[#141413]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      onError={() => setHasError(true)}
      style={style}
      className={className}
    />
  );
}

import { useState } from 'react';
import { Monitor } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  fallbackLabel?: string;
}

export function MediaFrame({
  src,
  alt,
  aspectClass = 'aspect-video',
  className = '',
  fallbackLabel = 'Einsteinium Technical Configuration',
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#16161a] via-[#111113] to-[#0c0c0e] p-6 text-center ${aspectClass} ${className}`}
      >
        <Monitor className="mb-3 h-8 w-8 text-[#00ff66]" aria-hidden="true" />
        <span className="font-mono text-xs font-medium text-[#f2f2f2]/60">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0c0c0e] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

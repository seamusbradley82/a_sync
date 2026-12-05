import { useState } from 'react';
import { EyeOff } from 'lucide-react';

interface EvidenceImageProps {
  src?: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  className?: string;
}

export function EvidenceImage({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: EvidenceImageProps) {
  const [failed, setFailed] = useState(false);

  const resolvedSrc = src
    ? src.startsWith('/')
      ? `${import.meta.env.BASE_URL}${src.slice(1)}`
      : src
    : undefined;

  return (
    <figure className={`w-full ${className}`}>
      <div
        className={`relative w-full overflow-hidden bg-[#07110a] border border-[#173620] ${aspectClass}`}
      >
        {resolvedSrc && !failed ? (
          <>
            <img
              src={resolvedSrc}
              alt={alt}
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className="w-full h-full object-cover object-center contrast-110 brightness-95"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050a06]/70 via-transparent to-[#050a06]/20"
              aria-hidden="true"
            />
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(circle_at_center,_#0f2415_0%,_#050a06_100%)]">
            <EyeOff className="w-7 h-7 text-[#39ff72]/60 mb-3" />
            <p className="font-mono text-xs uppercase tracking-widest text-[#78ab87]">
              Visual Packet Scrubbed
            </p>
            <p className="font-mono text-[11px] text-[#78ab87]/70 mt-1 max-w-xs">
              {alt}
            </p>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2.5 font-mono text-xs text-[#78ab87] leading-relaxed">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

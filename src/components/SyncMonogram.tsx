import { useEffect, useState } from 'react';

type GlyphState = '[@_@]' | '[@_o]' | '[@_~]';

interface SyncMonogramProps {
  className?: string;
}

export function SyncMonogram({ className = '' }: SyncMonogramProps) {
  const [glyph, setGlyph] = useState<GlyphState>('[@_@]');
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let timeoutId: number | undefined;

    const scheduleGlitch = () => {
      const waitMs = 2600 + Math.floor(Math.random() * 2800);
      timeoutId = window.setTimeout(() => {
        const nextGlyph: GlyphState = Math.random() > 0.45 ? '[@_o]' : '[@_~]';
        setIsGlitching(true);
        setGlyph(nextGlyph);

        window.setTimeout(() => {
          setIsGlitching(false);
        }, 160);

        window.setTimeout(() => {
          setGlyph('[@_@]');
          scheduleGlitch();
        }, 720);
      }, waitMs);
    };

    scheduleGlitch();
    return () => {
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  const handleMouseEnter = () => {
    setIsGlitching(true);
    setGlyph((prev) => (prev === '[@_o]' ? '[@_~]' : '[@_o]'));
    window.setTimeout(() => setIsGlitching(false), 140);
  };

  const handleMouseLeave = () => {
    setGlyph('[@_@]');
  };

  return (
    <span
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label="@_Sync monogram"
      className={`inline-block font-mono font-semibold tracking-tight transition-transform duration-100 select-none ${
        isGlitching
          ? 'text-[#f5b041] translate-x-[1px] skew-x-[-6deg]'
          : 'text-[#39ff72]'
      } ${className}`}
    >
      {glyph}
    </span>
  );
}

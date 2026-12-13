import { useId } from 'react';

interface BrandMonogramBadgeProps {
  variant?: 'header' | 'hero';
  className?: string;
}

/**
 * Animated futuristic E=TC² cyber-engineering monogram badge.
 * Uses pure SVG gradients + CSS keyframes (honors prefers-reduced-motion)
 * and unique React useId() SVG defs so multiple instances render cleanly.
 */
export function BrandMonogramBadge({
  variant = 'header',
  className = '',
}: BrandMonogramBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const gradBorderId = `etc2-border-${uid}`;
  const gradTextId = `etc2-text-${uid}`;
  const gradBgId = `etc2-bg-${uid}`;
  const clipId = `etc2-clip-${uid}`;

  if (variant === 'hero') {
    return (
      <div
        className={`relative inline-flex shrink-0 items-center gap-3 rounded-xl border border-[#30363d] bg-[#161b22]/90 px-3.5 py-2.5 shadow-[0_0_28px_rgba(56,139,253,0.12)] ${className}`}
        aria-label="Einsteinium Technical Configuration E=TC² Monogram"
      >
        <div className="relative h-14 w-[98px] shrink-0 overflow-hidden rounded-lg">
          <svg
            viewBox="0 0 120 68"
            className="h-full w-full"
            role="img"
            aria-label="E=TC² Futuristic Monogram Emblem"
          >
            <defs>
              <linearGradient id={gradBgId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#090d14" />
                <stop offset="55%" stopColor="#121a26" />
                <stop offset="100%" stopColor="#0b111a" />
              </linearGradient>
              <linearGradient id={gradBorderId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3fb950" />
                <stop offset="50%" stopColor="#388bfd" />
                <stop offset="100%" stopColor="#ab7df8" />
              </linearGradient>
              <linearGradient id={gradTextId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e6edf3" />
                <stop offset="48%" stopColor="#58a6ff" />
                <stop offset="100%" stopColor="#3fb950" />
              </linearGradient>
              <clipPath id={clipId}>
                <polygon points="10,2 110,2 118,10 118,58 110,66 10,66 2,58 2,10" />
              </clipPath>
            </defs>

            {/* Chamfered obsidian core */}
            <polygon
              points="10,2 110,2 118,10 118,58 110,66 10,66 2,58 2,10"
              fill={`url(#${gradBgId})`}
              stroke="#30363d"
              strokeWidth="1.2"
            />

            {/* Subtle cyber-grid & rotating orbital reticle inside clip */}
            <g clipPath={`url(#${clipId})`}>
              <path
                d="M0 22 H120 M0 46 H120 M30 0 V68 M90 0 V68"
                stroke="#388bfd"
                strokeOpacity="0.09"
                strokeWidth="0.75"
              />
              <g className="etc2-orbit-ring" style={{ transformOrigin: '60px 34px' }}>
                <ellipse
                  cx="60"
                  cy="34"
                  rx="44"
                  ry="18"
                  fill="none"
                  stroke={`url(#${gradBorderId})`}
                  strokeOpacity="0.28"
                  strokeWidth="1"
                  strokeDasharray="10 8"
                />
                <circle cx="104" cy="34" r="2.2" fill="#3fb950" />
                <circle cx="16" cy="34" r="1.8" fill="#388bfd" />
              </g>
              {/* Periodic subtle sheen sweep */}
              <rect
                x="0"
                y="-10"
                width="34"
                height="88"
                fill="white"
                fillOpacity="0.16"
                className="etc2-shimmer-bar"
              />
            </g>

            {/* Animated energy border trace */}
            <polygon
              points="10,2 110,2 118,10 118,58 110,66 10,66 2,58 2,10"
              fill="none"
              stroke={`url(#${gradBorderId})`}
              strokeWidth="1.8"
              strokeLinecap="round"
              className="etc2-trace-path"
            />

            {/* Corner circuit telemetry nodes */}
            <circle cx="10" cy="8" r="1.5" fill="#3fb950" className="etc2-node-dot" />
            <circle cx="110" cy="60" r="1.5" fill="#388bfd" className="etc2-node-dot" />

            {/* High-contrast E=TC² monogram typography */}
            <text
              x="57"
              y="43"
              textAnchor="middle"
              fill={`url(#${gradTextId})`}
              fontFamily="Oswald, ui-sans-serif, system-ui, sans-serif"
              fontWeight="700"
              fontSize="26"
              letterSpacing="1.6"
            >
              E=TC
            </text>
            <text
              x="92"
              y="30"
              textAnchor="start"
              fill="#3fb950"
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              fontWeight="700"
              fontSize="13"
            >
              2
            </text>
          </svg>
        </div>

        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#3fb950] uppercase">
            Verified Core Identity
          </p>
          <p className="mt-0.5 font-display text-sm font-bold tracking-wider text-[#e6edf3] uppercase">
            Einsteinium Technical
          </p>
          <p className="font-mono text-[10px] text-[#8b949e]">
            E=TC² · Lab &amp; Remote Ops
          </p>
        </div>
      </div>
    );
  }

  return (
    <span
      className={`relative inline-flex h-9 w-[66px] shrink-0 items-center justify-center overflow-hidden rounded-md ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 88 44" className="h-full w-full">
        <defs>
          <linearGradient id={gradBgId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#090d14" />
            <stop offset="100%" stopColor="#161b22" />
          </linearGradient>
          <linearGradient id={gradBorderId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3fb950" />
            <stop offset="52%" stopColor="#388bfd" />
            <stop offset="100%" stopColor="#ab7df8" />
          </linearGradient>
          <linearGradient id={gradTextId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e6edf3" />
            <stop offset="55%" stopColor="#58a6ff" />
            <stop offset="100%" stopColor="#3fb950" />
          </linearGradient>
          <clipPath id={clipId}>
            <polygon points="7,1.5 81,1.5 86.5,7 86.5,37 81,42.5 7,42.5 1.5,37 1.5,7" />
          </clipPath>
        </defs>

        <polygon
          points="7,1.5 81,1.5 86.5,7 86.5,37 81,42.5 7,42.5 1.5,37 1.5,7"
          fill={`url(#${gradBgId})`}
          stroke="#30363d"
          strokeWidth="1.2"
        />

        <g clipPath={`url(#${clipId})`}>
          <rect
            x="0"
            y="-6"
            width="24"
            height="56"
            fill="white"
            fillOpacity="0.18"
            className="etc2-shimmer-bar"
          />
        </g>

        <polygon
          points="7,1.5 81,1.5 86.5,7 86.5,37 81,42.5 7,42.5 1.5,37 1.5,7"
          fill="none"
          stroke={`url(#${gradBorderId})`}
          strokeWidth="1.75"
          strokeLinecap="round"
          className="etc2-trace-path"
        />

        <circle cx="7" cy="6" r="1.2" fill="#3fb950" className="etc2-node-dot" />
        <circle cx="81" cy="38" r="1.2" fill="#388bfd" className="etc2-node-dot" />

        <text
          x="40"
          y="29"
          textAnchor="middle"
          fill={`url(#${gradTextId})`}
          fontFamily="Oswald, ui-sans-serif, system-ui, sans-serif"
          fontWeight="700"
          fontSize="20"
          letterSpacing="1"
        >
          E=TC
        </text>
        <text
          x="66"
          y="19"
          textAnchor="start"
          fill="#3fb950"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontWeight="700"
          fontSize="10.5"
        >
          2
        </text>
      </svg>
    </span>
  );
}

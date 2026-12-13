import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Bot,
  Cpu,
  ExternalLink,
  Film,
  Headphones,
  MonitorCheck,
  PhoneCall,
  Play,
  ShieldCheck,
} from 'lucide-react';
import hardwareBenchImg from '../assets/images/division_hardware_bench_1794615460597.jpg';
import enterpriseAiImg from '../assets/images/division_enterprise_ai_1794615461783.jpg';
import {
  AI_CERTIFICATIONS,
  CREATOR_VIDEO_SAMPLES,
  DIVISIONS,
  type DivisionId,
  SITE_CONFIG,
} from '../config/site';
import { MediaFrame } from './MediaFrame';

interface DivisionsSectionProps {
  onSelectDivision: (division: DivisionId) => void;
  onOpenCertifications: (certId?: string) => void;
}

const DIVISION_MEDIA: Partial<Record<DivisionId, { src: string; alt: string }>> = {
  repair: {
    src: hardwareBenchImg,
    alt: 'Precision laptop and smartphone hardware repair workbench',
  },
  ai: {
    src: enterpriseAiImg,
    alt: 'Corporate AI engineering and workflow automation studio',
  },
};

function DivisionIcon({ id, className }: { id: DivisionId; className: string }) {
  switch (id) {
    case 'remote':
      return <Headphones className={className} aria-hidden="true" />;
    case 'repair':
      return <Cpu className={className} aria-hidden="true" />;
    case 'creator':
      return <Film className={className} aria-hidden="true" />;
    case 'ai':
      return <Bot className={className} aria-hidden="true" />;
  }
}

export function DivisionsSection({
  onSelectDivision,
  onOpenCertifications,
}: DivisionsSectionProps) {
  const [selectedVideoId, setSelectedVideoId] = useState<string>(CREATOR_VIDEO_SAMPLES[0].id);

  const activeVideo =
    CREATOR_VIDEO_SAMPLES.find((sample) => sample.id === selectedVideoId) ??
    CREATOR_VIDEO_SAMPLES[0];

  return (
    <section id="services" className="border-t border-[#30363d] py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.12em] text-[#8b949e] uppercase">
            Operational Divisions
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#e6edf3] uppercase sm:text-3xl">
            Four Specialized Engineering &amp; Media Units
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-[#8b949e]">
          Click any division track to configure the right-hand Dispatcher Intake panel, preview
          Division 03 commercial reels, or inspect verified Google AI credentials.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
        {DIVISIONS.map((division) => {
          const media = DIVISION_MEDIA[division.id];

          return (
            <article
              key={division.id}
              id={`division-${division.id}`}
              className={`flex flex-col justify-between overflow-hidden rounded-xl border border-[#30363d] bg-[#161b22] transition-colors duration-150 ${division.borderHoverClass}`}
            >
              <div>
                {division.id === 'creator' ? (
                  <div className="border-b border-[#30363d] bg-[#0d1117]">
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                      <video
                        key={activeVideo.src}
                        controls
                        playsInline
                        preload="metadata"
                        aria-label={activeVideo.title}
                        className="h-full w-full object-contain"
                      >
                        <source src={activeVideo.src} type="video/mp4" />
                      </video>
                    </div>

                    <div className="border-t border-[#30363d] bg-[#161b22] px-4 py-3 sm:px-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#e6edf3]">
                            {activeVideo.title}
                          </p>
                          <p className="truncate text-[11px] text-[#8b949e]">
                            {activeVideo.description}
                          </p>
                        </div>
                        <span className="shrink-0 rounded border border-[#ab7df8]/50 px-1.5 py-0.5 font-mono text-[10px] text-[#ab7df8] uppercase">
                          {activeVideo.category}
                        </span>
                      </div>

                      <div
                        role="tablist"
                        aria-label="Division 03 recent video and commercial previews"
                        className="mt-3 grid grid-cols-3 gap-2"
                      >
                        {CREATOR_VIDEO_SAMPLES.map((sample) => {
                          const isSelected = sample.id === activeVideo.id;
                          return (
                            <button
                              key={sample.id}
                              type="button"
                              role="tab"
                              aria-selected={isSelected}
                              onClick={() => setSelectedVideoId(sample.id)}
                              className={`inline-flex min-h-[34px] cursor-pointer items-center justify-center gap-1 rounded-md border px-1.5 py-1.5 font-mono text-[10px] font-medium tracking-tight whitespace-nowrap transition-colors ${
                                isSelected
                                  ? 'border-[#ab7df8] bg-[#ab7df8]/15 text-[#e6edf3]'
                                  : 'border-[#30363d] bg-[#0d1117] text-[#8b949e] hover:border-[#8b949e] hover:text-[#e6edf3]'
                              }`}
                            >
                              <Play className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{sample.tabLabel}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : media ? (
                  <div className="relative border-b border-[#30363d]">
                    <MediaFrame
                      src={media.src}
                      alt={media.alt}
                      aspectClass="aspect-[16/9]"
                      fallbackLabel={division.title}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161b22] via-transparent to-transparent"
                    />
                  </div>
                ) : (
                  <div className="relative flex aspect-[16/9] flex-col justify-between overflow-hidden border-b border-[#30363d] bg-[#0d1117] p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <MonitorCheck className="h-4 w-4 text-[#388bfd]" aria-hidden="true" />
                        <span className="text-xs font-semibold text-[#e6edf3]">
                          Instant Browser Screen-Share Desk
                        </span>
                      </div>
                      <span className="rounded border border-[#388bfd]/60 px-1.5 py-0.5 font-mono text-[10px] text-[#388bfd] uppercase">
                        Zero Install
                      </span>
                    </div>

                    <div className="my-auto grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div className="rounded-lg border border-[#30363d] bg-[#161b22] p-3">
                        <p className="font-mono text-[10px] font-bold text-[#388bfd] tabular-nums">
                          01
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#e6edf3]">Open Live Link</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#8b949e]">
                          Launch in Chrome, Edge, or Safari.
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#30363d] bg-[#161b22] p-3">
                        <p className="font-mono text-[10px] font-bold text-[#388bfd] tabular-nums">
                          02
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#e6edf3]">Share Screen</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#8b949e]">
                          Stay in control while we guide every click.
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#30363d] bg-[#161b22] p-3">
                        <p className="font-mono text-[10px] font-bold text-[#388bfd] tabular-nums">
                          03
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#e6edf3]">Verified Fix</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#8b949e]">
                          PC, Mac, Wi-Fi, email &amp; printers solved live.
                        </p>
                      </div>
                    </div>

                    <p className="font-mono text-[10px] tracking-wider text-[#8b949e] uppercase">
                      Windows · macOS · Encrypted Jitsi Support Room
                    </p>
                  </div>
                )}

                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${division.tagClass}`}
                      >
                        {division.code}
                      </span>
                      <DivisionIcon
                        id={division.id}
                        className={`h-3.5 w-3.5 ${division.textAccentClass}`}
                      />
                      <span className="font-mono text-[11px] text-[#8b949e]">
                        {division.scopeTag}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold tracking-wide text-[#e6edf3] uppercase">
                    {division.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#e6edf3]/90">{division.subtitle}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#8b949e]">
                    {division.summary}
                  </p>

                  <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-[#30363d] pt-4 sm:grid-cols-2">
                    {division.capabilities.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#e6edf3]/90"
                      >
                        <span
                          className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${division.indicatorDotClass}`}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {division.id === 'ai' && (
                    <div className="mt-4 border-t border-[#30363d] pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#3fb950]">
                          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>
                            Google &amp; Coursera Verified Credentials ({AI_CERTIFICATIONS.length})
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-[#8b949e]">
                          John Henry Williams · Oct 2026
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {AI_CERTIFICATIONS.map((cert) => (
                          <button
                            key={cert.id}
                            type="button"
                            onClick={() => onOpenCertifications(cert.id)}
                            className="group flex cursor-pointer items-center justify-between gap-2 rounded-md border border-[#30363d] bg-[#0d1117] px-2.5 py-2 text-left text-xs transition-colors hover:border-[#238636] hover:text-white"
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <Award
                                className="h-3.5 w-3.5 shrink-0 text-[#3fb950]"
                                aria-hidden="true"
                              />
                              <span className="truncate text-[11px] font-medium text-[#e6edf3]">
                                {cert.title.replace(' (8-Course Program)', '')}
                              </span>
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-[#8b949e] tabular-nums group-hover:text-[#3fb950]">
                              Verify
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-[#30363d] bg-[#0d1117]/60 px-5 py-3.5">
                {division.id === 'remote' && (
                  <>
                    <a
                      href={SITE_CONFIG.instantSupportRoomUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-2 rounded-md bg-[#388bfd] px-3.5 py-2 font-display text-xs font-medium tracking-wider text-[#0d1117] uppercase transition-colors hover:bg-[#58a6ff]"
                    >
                      Join Live Room
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={SITE_CONFIG.secretaryPhoneHref}
                      title="Call our secretary for a live over-the-phone walkthrough or to book an appointment"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#238636] bg-[#238636]/15 px-3 py-2 font-mono text-[11px] font-semibold text-[#3fb950] transition-colors hover:bg-[#238636]/25"
                    >
                      <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Phone Walkthrough · {SITE_CONFIG.secretaryPhoneDisplay}</span>
                    </a>
                  </>
                )}

                {division.id === 'ai' && (
                  <button
                    type="button"
                    onClick={() => onOpenCertifications(AI_CERTIFICATIONS[0].id)}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-md border border-[#238636] bg-[#238636]/15 px-3.5 py-2 font-mono text-[11px] font-semibold text-[#3fb950] transition-colors hover:bg-[#238636]/25"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Verify AI Certifications ({AI_CERTIFICATIONS.length})
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onSelectDivision(division.id)}
                  className={
                    division.id === 'remote'
                      ? 'inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-md border border-[#30363d] bg-[#161b22] px-3.5 py-2 font-display text-xs font-medium tracking-wider text-[#e6edf3] uppercase transition-colors hover:border-[#388bfd]'
                      : `inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-md px-3.5 py-2 font-display text-xs font-medium tracking-wider uppercase transition-colors ${division.buttonAccentClass}`
                  }
                >
                  {division.id === 'remote' ? 'Book Session' : `Start ${division.shortLabel}`}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

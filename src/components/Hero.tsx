import { ArrowRight, CheckCircle2, ExternalLink, Globe2, PhoneCall, ShieldCheck } from 'lucide-react';
import heroLabImg from '../assets/images/hero_tech_lab_1794615460552.jpg';
import { DIVISIONS, type DivisionId, SITE_CONFIG } from '../config/site';
import { BrandMonogramBadge } from './BrandMonogramBadge';
import { MediaFrame } from './MediaFrame';

interface HeroProps {
  onSelectDivision: (division: DivisionId) => void;
}

const TRUST_SIGNALS = [
  {
    icon: CheckCircle2,
    title: 'Real Human Step-by-Step Support',
    detail: 'Patient live walkthroughs in plain English—never scripted chatbots.',
  },
  {
    icon: Globe2,
    title: 'Tuscaloosa Local & Nationwide Service',
    detail: 'Drop-off bench in Tuscaloosa / Holt, AL plus nationwide remote & mail-in.',
  },
  {
    icon: ShieldCheck,
    title: 'Built to Save Time, Cut Costs & Scale',
    detail: 'Flat-rate fixes for households and measurable ROI systems for teams.',
  },
] as const;

export function Hero({ onSelectDivision }: HeroProps) {
  return (
    <section id="top" className="pb-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#30363d] pb-6 xl:flex-row xl:items-center">
        <div>
          <p className="font-mono text-[11px] tracking-[0.12em] text-[#8b949e] uppercase">
            E=TC² Core Operations · {SITE_CONFIG.serviceAreas}
          </p>
          <h1
            className="mt-2 font-display font-bold tracking-tight text-[#e6edf3] uppercase [text-wrap:balance]"
            style={{ fontSize: 'clamp(2.25rem, 3.6vw, 3.25rem)', lineHeight: 1.02 }}
          >
            Engineering Overview
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#8b949e]">
            Direct human execution for live remote troubleshooting, hardware bench repair, creator
            media production, and corporate AI workflows.
          </p>
        </div>

        <BrandMonogramBadge variant="hero" className="self-start xl:self-center" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-[#30363d] bg-[#161b22] p-5 xl:col-span-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.1em] text-[#3fb950] uppercase">
              Direct Track Dispatch
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#e6edf3] uppercase">
              Precision Tech Repair, Live Support, Creator Media &amp; AI.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#8b949e]">
              Select any operational track below to configure the Dispatcher Intake panel on the
              right, or call our secretary at{' '}
              <a
                href={SITE_CONFIG.secretaryPhoneHref}
                className="font-mono font-semibold whitespace-nowrap text-[#3fb950] underline-offset-4 hover:underline"
              >
                {SITE_CONFIG.secretaryPhoneDisplay}
              </a>{' '}
              for a live over-the-phone walkthrough and appointment scheduling.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DIVISIONS.map((division) => (
              <button
                key={division.id}
                type="button"
                onClick={() => onSelectDivision(division.id)}
                className={`group flex min-h-[42px] cursor-pointer items-center justify-between gap-1.5 rounded-lg border border-[#30363d] bg-[#0d1117] px-2.5 py-2 text-left transition-colors duration-150 ${division.borderHoverClass}`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${division.tagClass}`}
                  >
                    {division.code}
                  </span>
                  <span className="whitespace-nowrap text-[11.5px] font-semibold text-[#e6edf3]">
                    {division.shortLabel}
                  </span>
                </span>
                <ArrowRight
                  className={`h-3.5 w-3.5 shrink-0 text-[#8b949e] transition-transform duration-150 group-hover:translate-x-0.5 ${division.textAccentClass}`}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-[#30363d] bg-[#161b22] xl:col-span-6">
          <MediaFrame
            src={heroLabImg}
            alt="Einsteinium Technical Configuration engineering operations studio"
            aspectClass="aspect-[16/10] xl:aspect-auto xl:h-full"
            fallbackLabel="E=TC² Engineering & Diagnostics Studio"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1117]/95 via-[#0d1117]/45 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#8b949e] uppercase">
              Tuscaloosa / Holt Bench · Nationwide Remote Desk
            </p>
            <p className="mt-1 text-sm font-semibold text-[#e6edf3]">
              Zero-install encrypted browser screen-share &amp; live phone appointment desk.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <a
                href={SITE_CONFIG.instantSupportRoomUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-2 rounded-md bg-[#238636] px-3.5 py-2 font-display text-xs font-medium tracking-wider text-white uppercase transition-colors hover:bg-[#2ea043]"
              >
                Join Live Support Room
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={SITE_CONFIG.secretaryPhoneHref}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#388bfd]/70 bg-[#0d1117]/90 px-3.5 py-2 font-mono text-[11px] font-semibold tracking-wider text-[#e6edf3] transition-colors hover:border-[#388bfd] hover:text-white"
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#3fb950]" aria-hidden="true" />
                Call {SITE_CONFIG.secretaryPhoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {TRUST_SIGNALS.map((signal) => {
          const Icon = signal.icon;
          return (
            <div
              key={signal.title}
              className="flex items-start gap-3 rounded-xl border border-[#30363d] bg-[#161b22] p-4"
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#3fb950]" aria-hidden="true" />
              <div>
                <h2 className="text-xs font-semibold text-[#e6edf3]">{signal.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#8b949e]">{signal.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

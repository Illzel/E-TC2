import { useEffect } from 'react';
import { ArrowRight, ExternalLink, MonitorCheck, PhoneCall, X } from 'lucide-react';
import { DIVISIONS, type DivisionId, SITE_CONFIG } from '../config/site';

interface RapidDispatchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectDivision: (division: DivisionId) => void;
}

export function RapidDispatchModal({
  open,
  onClose,
  onSelectDivision,
}: RapidDispatchModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rapid-dispatch-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-xl border border-[#30363d] bg-[#161b22] p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#30363d] pb-4">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-wider text-[#3fb950] uppercase">
              {SITE_CONFIG.shortBrand} Rapid Dispatch
            </p>
            <h2
              id="rapid-dispatch-title"
              className="mt-1 font-display text-2xl font-bold text-[#e6edf3] uppercase"
            >
              Choose How You Want To Connect
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dispatch modal"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#30363d] bg-[#0d1117] text-[#8b949e] transition-colors hover:border-[#8b949e] hover:text-[#e6edf3]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <div className="rounded-lg border border-[#238636]/70 bg-[#238636]/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-[#3fb950]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#e6edf3]">
                    Live Over-the-Phone Walkthrough &amp; Appointments
                  </p>
                  <p className="mt-0.5 text-xs text-[#8b949e]">
                    Speak directly with our secretary to set an appointment or get guided step-by-step over the phone.
                  </p>
                </div>
              </div>
              <a
                href={SITE_CONFIG.secretaryPhoneHref}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-md bg-[#238636] px-4 py-2 font-mono text-xs font-bold tracking-wider text-white transition-colors hover:bg-[#2ea043]"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                {SITE_CONFIG.secretaryPhoneDisplay}
              </a>
            </div>
          </div>

          <div className="rounded-lg border border-[#388bfd]/50 bg-[#388bfd]/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <MonitorCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#388bfd]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#e6edf3]">
                    Instant Live Browser Screen-Share Room
                  </p>
                  <p className="mt-0.5 text-xs text-[#8b949e]">
                    Best for urgent PC/Mac troubleshooting—opens in your browser with zero downloads.
                  </p>
                </div>
              </div>
              <a
                href={SITE_CONFIG.instantSupportRoomUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-2 rounded-md bg-[#388bfd] px-4 py-2 font-display text-xs font-medium tracking-wider text-[#0d1117] uppercase transition-colors hover:bg-[#58a6ff]"
              >
                Join Live Room
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <p className="font-mono text-[11px] tracking-wider text-[#8b949e] uppercase">
            Or configure a specific intake track:
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {DIVISIONS.map((division) => (
              <button
                key={division.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectDivision(division.id);
                }}
                className={`group flex min-h-[52px] cursor-pointer items-center justify-between rounded-lg border border-[#30363d] bg-[#0d1117] px-4 py-3 text-left transition-colors ${division.borderHoverClass}`}
              >
                <div>
                  <p className={`font-mono text-[10px] font-bold ${division.textAccentClass}`}>
                    {division.code}
                  </p>
                  <p className="font-display text-sm font-bold tracking-wide text-[#e6edf3] uppercase">
                    {division.shortLabel}
                  </p>
                </div>
                <ArrowRight
                  className={`h-4 w-4 text-[#8b949e] transition-transform group-hover:translate-x-0.5 ${division.textAccentClass}`}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

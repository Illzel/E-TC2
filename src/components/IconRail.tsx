import { Award, Bot, ClipboardList, ExternalLink } from 'lucide-react';
import { DIVISIONS, type DivisionId, SITE_CONFIG } from '../config/site';

interface IconRailProps {
  activeRailItem: 'overview' | DivisionId;
  consoleMode: 'dispatch' | 'chat' | 'tickets';
  ticketCount: number;
  onSelectOverview: () => void;
  onSelectDivision: (division: DivisionId) => void;
  onOpenConsoleMode: (mode: 'dispatch' | 'chat' | 'tickets') => void;
  onOpenCertifications: () => void;
}

export function IconRail({
  activeRailItem,
  consoleMode,
  ticketCount,
  onSelectOverview,
  onSelectDivision,
  onOpenConsoleMode,
  onOpenCertifications,
}: IconRailProps) {
  return (
    <aside
      aria-label="Division Quick Switcher"
      className="hidden flex-col items-center justify-between border-r border-[#30363d] bg-[#161b22] py-4 lg:row-span-3 lg:flex"
    >
      <div className="flex flex-col items-center gap-3.5">
        <button
          type="button"
          onClick={onSelectOverview}
          title="Engineering Overview (E=TC²)"
          aria-label="Engineering Overview"
          aria-current={activeRailItem === 'overview' ? 'page' : undefined}
          className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border font-display text-xs font-bold tracking-wider uppercase transition-colors ${
            activeRailItem === 'overview'
              ? 'border-[#238636] bg-[#238636]/15 text-[#3fb950]'
              : 'border-[#30363d] bg-[#0d1117] text-[#e6edf3] hover:border-[#8b949e]'
          }`}
        >
          TC
        </button>

        <div className="h-px w-7 bg-[#30363d]" aria-hidden="true" />

        {DIVISIONS.map((division) => {
          const isActive = activeRailItem === division.id;
          return (
            <button
              key={division.id}
              type="button"
              onClick={() => onSelectDivision(division.id)}
              title={`${division.number}: ${division.shortLabel}`}
              aria-label={`Jump to ${division.shortLabel}`}
              aria-pressed={isActive}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border font-display text-xs font-bold tracking-wider uppercase transition-colors ${
                isActive
                  ? `${division.tagClass} bg-[#0d1117]`
                  : 'border-[#30363d] bg-[#0d1117]/60 text-[#8b949e] hover:border-[#8b949e] hover:text-[#e6edf3]'
              }`}
            >
              {division.railCode}
            </button>
          );
        })}

        <div className="h-px w-7 bg-[#30363d]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onOpenConsoleMode('chat')}
          title="Open E=TC² Gemini AI Assistant"
          aria-label="Open Gemini AI Assistant"
          aria-pressed={consoleMode === 'chat'}
          className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
            consoleMode === 'chat'
              ? 'border-[#388bfd] bg-[#388bfd]/15 text-[#388bfd]'
              : 'border-[#30363d] bg-[#0d1117] text-[#8b949e] hover:border-[#388bfd] hover:text-[#388bfd]'
          }`}
        >
          <Bot className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onOpenConsoleMode('tickets')}
          title="Saved Cloud Tickets"
          aria-label="View Saved Cloud Tickets"
          aria-pressed={consoleMode === 'tickets'}
          className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
            consoleMode === 'tickets'
              ? 'border-[#238636] bg-[#238636]/15 text-[#3fb950]'
              : 'border-[#30363d] bg-[#0d1117] text-[#8b949e] hover:border-[#238636] hover:text-[#3fb950]'
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          {ticketCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#238636] px-1 font-mono text-[9px] font-bold text-white tabular-nums">
              {ticketCount}
            </span>
          )}
        </button>
      </div>

      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onOpenCertifications}
          title="Verified Google AI Certifications (8)"
          aria-label="View Verified AI Certifications"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#30363d] bg-[#0d1117] text-[#3fb950] transition-colors hover:border-[#238636]"
        >
          <Award className="h-4 w-4" aria-hidden="true" />
        </button>

        <a
          href={SITE_CONFIG.instantSupportRoomUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Open Live Browser Support Room"
          aria-label="Open Live Browser Support Room"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#30363d] bg-[#0d1117] text-[#388bfd] transition-colors hover:border-[#388bfd]"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}

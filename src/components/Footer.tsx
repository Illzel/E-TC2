import { SITE_CONFIG } from '../config/site';

export function Footer() {
  return (
    <footer className="border-t border-[#30363d] bg-[#0d1117] px-4 py-2.5 font-mono text-[11px] text-[#8b949e] sm:px-6 lg:col-span-2 lg:flex lg:h-[40px] lg:items-center lg:py-0 lg:px-8">
      <div className="flex w-full flex-wrap items-center gap-x-5 gap-y-1.5">
        <span className="inline-flex items-center gap-2 font-medium whitespace-nowrap text-[#e6edf3]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#238636]" aria-hidden="true" />
          SUPPORT DESK LIVE
        </span>
        <span className="hidden md:inline">TUSCALOOSA &amp; HOLT, AL</span>
        <a
          href={SITE_CONFIG.secretaryPhoneHref}
          className="font-semibold whitespace-nowrap text-[#3fb950] underline-offset-4 transition-colors hover:underline"
        >
          WALKTHROUGH &amp; APPT: {SITE_CONFIG.secretaryPhoneDisplay}
        </a>
        <a
          href={`mailto:${SITE_CONFIG.supportEmail}`}
          className="hidden text-[#8b949e] underline-offset-4 transition-colors hover:text-[#e6edf3] hover:underline xl:inline"
        >
          {SITE_CONFIG.supportEmail}
        </a>
        <a
          href={SITE_CONFIG.instantSupportRoomUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap text-[#388bfd] underline-offset-4 transition-colors hover:underline"
        >
          LIVE JITSI ROOM
        </a>
        <span className="sm:ml-auto whitespace-nowrap">
          © {new Date().getFullYear()} {SITE_CONFIG.shortBrand}
        </span>
      </div>
    </footer>
  );
}

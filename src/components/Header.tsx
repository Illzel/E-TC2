import { useState } from 'react';
import {
  Bot,
  CalendarClock,
  ClipboardList,
  LogIn,
  LogOut,
  Menu,
  PhoneCall,
  Search,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useFirebase } from '../contexts/FirebaseContext';
import type { SecretaryAvailability } from '../utils/secretaryStatus';
import type { SearchAction } from '../utils/siteSearch';
import { BrandMonogramBadge } from './BrandMonogramBadge';
import { HeaderSearch } from './HeaderSearch';

interface HeaderProps {
  secretaryAvailability: SecretaryAvailability;
  onOpenStatusModal: () => void;
  onOpenConnectModal: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenConsoleMode: (mode: 'dispatch' | 'chat' | 'tickets') => void;
  onSelectSearchAction: (action: SearchAction) => void;
  onAskAiFallback: (query: string) => void;
}

const NAV_LINKS = [
  { id: 'services', label: 'Divisions' },
  { id: 'testimonials', label: 'Outcomes' },
  { id: 'how-it-works', label: 'Process' },
  { id: 'pricing', label: 'Rates' },
] as const;

export function Header({
  secretaryAvailability,
  onOpenStatusModal,
  onOpenConnectModal,
  onNavigateSection,
  onOpenConsoleMode,
  onSelectSearchAction,
  onAskAiFallback,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { user, authBusy, tickets, signInWithGoogle, signOutUser } = useFirebase();

  function handleNavClick(sectionId: string) {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    onNavigateSection(sectionId);
  }

  function handleModeClick(mode: 'dispatch' | 'chat' | 'tickets') {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    onOpenConsoleMode(mode);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#30363d] bg-[#0d1117]/95 backdrop-blur-md lg:static lg:col-span-2 lg:bg-[#0d1117]">
      <div className="flex h-[60px] items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('top');
            }}
            aria-label={`${SITE_CONFIG.shortBrand} ${SITE_CONFIG.businessName}`}
            className="flex min-w-0 items-center gap-2 whitespace-nowrap text-[#e6edf3] sm:gap-2.5"
          >
            <BrandMonogramBadge variant="header" />
            <span className="hidden truncate font-display text-base font-bold tracking-wider text-[#e6edf3] uppercase sm:inline sm:max-w-[165px] lg:text-lg xl:max-w-[215px] 2xl:max-w-none">
              {SITE_CONFIG.businessName}
            </span>
            <span className="hidden truncate font-display text-sm font-bold tracking-wider text-[#e6edf3] uppercase min-[420px]:inline sm:hidden">
              Tech Desk
            </span>
          </a>

          <button
            type="button"
            data-testid="system-status-trigger"
            onClick={onOpenStatusModal}
            title={
              secretaryAvailability.isLive
                ? `Secretary Desk Live (${secretaryAvailability.centralTimeLabel}) — Click for phone walkthrough or options`
                : `Secretary Offline (${secretaryAvailability.centralTimeLabel}) — Click to schedule a callback`
            }
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase transition-colors ${
              secretaryAvailability.isLive
                ? 'border-[#238636] bg-[#238636]/15 text-[#3fb950] hover:bg-[#238636]/25'
                : 'border-[#d29922]/80 bg-[#d29922]/15 text-[#e3b341] hover:bg-[#d29922]/25'
            }`}
          >
            {secretaryAvailability.isLive ? (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3fb950]"
              />
            ) : (
              <CalendarClock className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden 2xl:inline">System:</span>
            <span>{secretaryAvailability.isLive ? 'Live' : 'Offline'}</span>
            {!secretaryAvailability.isLive && (
              <span className="hidden text-[#e6edf3]/80 2xl:inline">· Callback</span>
            )}
          </button>
        </div>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-4 xl:flex 2xl:gap-6"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.id);
              }}
              className="shrink-0 whitespace-nowrap font-mono text-xs uppercase tracking-wider text-[#8b949e] underline-offset-8 transition-colors duration-150 hover:text-[#e6edf3] hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <HeaderSearch
            variant="desktop"
            onSelectAction={onSelectSearchAction}
            onAskAiFallback={onAskAiFallback}
          />

          <button
            type="button"
            data-testid="mobile-search-toggle"
            onClick={() => {
              setMobileMenuOpen(false);
              setMobileSearchOpen((prev) => !prev);
            }}
            aria-expanded={mobileSearchOpen}
            aria-label={mobileSearchOpen ? 'Close search bar' : 'Search services or contacts'}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border transition-colors md:hidden ${
              mobileSearchOpen
                ? 'border-[#388bfd] bg-[#388bfd]/15 text-[#58a6ff]'
                : 'border-[#30363d] bg-[#161b22] text-[#e6edf3] hover:border-[#8b949e]'
            }`}
          >
            {mobileSearchOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href={SITE_CONFIG.secretaryPhoneHref}
            title={SITE_CONFIG.secretaryDeskLabel}
            className="hidden items-center gap-1.5 rounded-md border border-[#30363d] bg-[#161b22] px-2.5 py-1.5 font-mono text-[11px] font-medium whitespace-nowrap text-[#e6edf3] transition-colors hover:border-[#238636] hover:text-[#3fb950] 2xl:inline-flex"
          >
            <PhoneCall className="h-3.5 w-3.5 text-[#3fb950]" aria-hidden="true" />
            <span>{SITE_CONFIG.secretaryPhoneDisplay}</span>
          </a>

          {user ? (
            <div className="hidden items-center gap-1.5 md:flex">
              <button
                type="button"
                onClick={() => handleModeClick('tickets')}
                title="View your saved Firestore tickets"
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-[#30363d] bg-[#161b22] px-2.5 font-mono text-[11px] text-[#e6edf3] transition-colors hover:border-[#388bfd]"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#238636] font-mono text-[10px] font-bold text-white">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[96px] truncate">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
                {tickets.length > 0 && (
                  <span className="rounded bg-[#238636]/20 px-1 text-[10px] text-[#3fb950] tabular-nums">
                    {tickets.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signOutUser()}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#30363d] bg-[#161b22] text-[#8b949e] transition-colors hover:border-[#f78166] hover:text-[#f78166]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#30363d] bg-[#161b22] px-3 font-mono text-[11px] font-medium text-[#e6edf3] transition-colors hover:border-[#388bfd] hover:text-white disabled:opacity-60 md:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 text-[#388bfd]" aria-hidden="true" />
              Sign In
            </button>
          )}

          {SITE_CONFIG.bookingUrl ? (
            <a
              href={SITE_CONFIG.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 whitespace-nowrap rounded-md bg-[#238636] px-3.5 py-2 font-display text-xs font-medium tracking-wider text-white uppercase transition-colors duration-150 hover:bg-[#2ea043] sm:px-4 sm:text-sm"
            >
              Connect Now
            </a>
          ) : (
            <button
              type="button"
              onClick={onOpenConnectModal}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-md bg-[#238636] px-3.5 py-2 font-display text-xs font-medium tracking-wider text-white uppercase transition-colors duration-150 hover:bg-[#2ea043] sm:px-4 sm:text-sm"
            >
              Connect Now
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#30363d] bg-[#161b22] text-[#e6edf3] transition-colors hover:border-[#8b949e] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileSearchOpen && (
        <div
          id="mobile-search-panel"
          className="border-t border-[#30363d] bg-[#0d1117] px-4 py-2.5 md:hidden"
        >
          <HeaderSearch
            variant="mobile"
            autoFocus
            onSelectAction={onSelectSearchAction}
            onAskAiFallback={onAskAiFallback}
            onCloseMobile={() => setMobileSearchOpen(false)}
          />
        </div>
      )}

      {mobileMenuOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile Navigation"
          className="border-t border-[#30363d] bg-[#161b22] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.id);
                }}
                className="rounded-md px-3 py-2 font-mono text-xs uppercase tracking-wider text-[#e6edf3] transition-colors hover:bg-[#0d1117]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => handleModeClick('chat')}
              className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left font-mono text-xs uppercase tracking-wider text-[#388bfd] transition-colors hover:bg-[#0d1117]"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              Gemini AI Assistant
            </button>
            <button
              type="button"
              onClick={() => handleModeClick('tickets')}
              className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left font-mono text-xs uppercase tracking-wider text-[#3fb950] transition-colors hover:bg-[#0d1117]"
            >
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              {user ? `Saved Tickets (${tickets.length})` : 'Dispatcher & Cloud Tickets'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenStatusModal();
              }}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-left font-mono text-xs uppercase tracking-wider transition-colors hover:bg-[#0d1117] ${
                secretaryAvailability.isLive ? 'text-[#3fb950]' : 'text-[#e3b341]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                {secretaryAvailability.isLive
                  ? 'Secretary Desk: Live'
                  : 'Secretary Offline · Schedule Callback'}
              </span>
              <span className="text-[10px]">Open →</span>
            </button>
            <a
              href={SITE_CONFIG.secretaryPhoneHref}
              className="flex items-center gap-2 rounded-md px-3 py-2 font-mono text-xs uppercase tracking-wider text-[#e6edf3] transition-colors hover:bg-[#0d1117]"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#3fb950]" aria-hidden="true" />
              Call Secretary: {SITE_CONFIG.secretaryPhoneDisplay}
            </a>
            <div className="mt-1 border-t border-[#30363d] pt-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signOutUser();
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-md border border-[#30363d] bg-[#0d1117] px-3 py-2 font-mono text-xs text-[#f78166]"
                >
                  <span className="truncate text-[#e6edf3]">{user.email}</span>
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signInWithGoogle();
                  }}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#388bfd] bg-[#388bfd]/15 px-3 py-2 font-mono text-xs font-semibold text-[#e6edf3]"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#388bfd]" aria-hidden="true" />
                  Sign In with Google
                </button>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

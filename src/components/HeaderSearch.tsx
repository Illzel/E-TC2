import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowRight,
  Award,
  Bot,
  CalendarClock,
  DollarSign,
  Film,
  Layers,
  PhoneCall,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import {
  searchSiteIndex,
  type SearchAction,
  type SearchCategory,
  type SiteSearchItem,
} from '../utils/siteSearch';

interface HeaderSearchProps {
  onSelectAction: (action: SearchAction) => void;
  onAskAiFallback: (query: string) => void;
  variant?: 'desktop' | 'mobile';
  autoFocus?: boolean;
  onCloseMobile?: () => void;
}

function getCategoryIcon(category: SearchCategory, id: string) {
  if (id === 'contact-callback') return CalendarClock;
  if (id === 'contact-ai-chat' || id === 'contact-live-voice') return Bot;
  switch (category) {
    case 'contact':
      return PhoneCall;
    case 'division':
      return Layers;
    case 'service':
      return Wrench;
    case 'pricing':
      return DollarSign;
    case 'certification':
      return Award;
    case 'showcase':
      return Film;
    case 'process':
    default:
      return ArrowRight;
  }
}

export function HeaderSearch({
  onSelectAction,
  onAskAiFallback,
  variant = 'desktop',
  autoFocus = false,
  onCloseMobile,
}: HeaderSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  const results = useMemo(() => searchSiteIndex(query, 8), [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
      setOpen(true);
    }
  }, [autoFocus]);

  // Global keyboard shortcut: "/" or Cmd/Ctrl+K focuses desktop search bar
  useEffect(() => {
    if (variant !== 'desktop') return;

    function handleGlobalKeyDown(event: globalThis.KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
        return;
      }

      if (event.key === '/' && !isEditable && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [variant]);

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;

    function handleOutsidePointer(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsidePointer);
    return () => document.removeEventListener('mousedown', handleOutsidePointer);
  }, [open]);

  function handleSelect(item: SiteSearchItem) {
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    onCloseMobile?.();
    onSelectAction(item.action);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setOpen(false);
      if (query) {
        setQuery('');
      } else {
        inputRef.current?.blur();
        onCloseMobile?.();
      }
      return;
    }

    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }

    if (results.length === 0) {
      if (event.key === 'Enter' && query.trim()) {
        event.preventDefault();
        const q = query.trim();
        setOpen(false);
        setQuery('');
        onCloseMobile?.();
        onAskAiFallback(q);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = results[activeIndex] ?? results[0];
      if (chosen) handleSelect(chosen);
    }
  }

  const activeDescendantId =
    open && results[activeIndex] ? `${listboxId}-opt-${results[activeIndex].id}` : undefined;

  return (
    <div
      ref={containerRef}
      className={
        variant === 'desktop'
          ? 'relative hidden md:block md:w-44 lg:w-48 xl:w-56'
          : 'relative w-full'
      }
    >
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#8b949e]"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label="Search services, divisions, or contact info"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeDescendantId}
          data-testid={variant === 'desktop' ? 'header-search-input' : 'mobile-header-search-input'}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search services, contact..."
          className="h-9 w-full rounded-md border border-[#30363d] bg-[#161b22] pr-7 pl-8 font-mono text-[11px] text-[#e6edf3] placeholder-[#8b949e]/75 transition-colors focus:border-[#388bfd] focus:bg-[#0d1117] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#8b949e] transition-colors hover:text-[#e6edf3]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          variant === 'desktop' && (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-2 hidden rounded border border-[#30363d] bg-[#0d1117] px-1 py-0.5 font-mono text-[9.5px] leading-none text-[#8b949e] lg:inline-block"
            >
              /
            </kbd>
          )
        )}
      </div>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          data-testid="header-search-results"
          className={`z-50 mt-1.5 overflow-hidden rounded-lg border border-[#30363d] bg-[#161b22] shadow-2xl ${
            variant === 'desktop'
              ? 'absolute right-0 w-[340px] sm:w-[390px]'
              : 'absolute right-0 left-0 w-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#30363d] bg-[#0d1117] px-3 py-1.5 font-mono text-[10px] text-[#8b949e]">
            <span>
              {query.trim()
                ? `${results.length} match${results.length === 1 ? '' : 'es'}`
                : 'Quick Jump · Services & Contacts'}
            </span>
            <span className="hidden sm:inline">↑↓ Navigate · Enter</span>
          </div>

          {results.length === 0 ? (
            <div className="p-3.5 text-center">
              <p className="font-mono text-xs text-[#e6edf3]">
                No direct match for “{query.trim()}”
              </p>
              <p className="mt-1 text-[11px] text-[#8b949e]">
                Try searching “remote”, “MacBook”, “Shorts”, “AI”, or “(205) 454-5481”.
              </p>
              <button
                type="button"
                onClick={() => {
                  const q = query.trim();
                  setOpen(false);
                  setQuery('');
                  onCloseMobile?.();
                  onAskAiFallback(q);
                }}
                className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#388bfd]/60 bg-[#388bfd]/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#58a6ff] transition-colors hover:bg-[#388bfd]/20"
              >
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                Ask Gemini AI Assistant →
              </button>
            </div>
          ) : (
            <ul className="max-h-[340px] divide-y divide-[#30363d]/60 overflow-y-auto py-1">
              {results.map((item, idx) => {
                const Icon = getCategoryIcon(item.category, item.id);
                const isActive = idx === activeIndex;

                return (
                  <li
                    key={item.id}
                    id={`${listboxId}-opt-${item.id}`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={`flex w-full cursor-pointer items-start gap-2.5 px-3 py-2 text-left transition-colors ${
                        isActive ? 'bg-[#388bfd]/15' : 'hover:bg-[#0d1117]/70'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border ${
                          isActive
                            ? 'border-[#388bfd]/70 bg-[#388bfd]/15 text-[#58a6ff]'
                            : 'border-[#30363d] bg-[#0d1117] text-[#8b949e]'
                        }`}
                        aria-hidden="true"
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] text-[#8b949e]">
                          {item.categoryLabel}
                        </p>
                        <p className="truncate text-xs font-semibold text-[#e6edf3]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11px] text-[#8b949e]">{item.subtitle}</p>
                      </div>
                      <ArrowRight
                        className={`mt-1.5 h-3.5 w-3.5 shrink-0 transition-transform ${
                          isActive ? 'translate-x-0.5 text-[#58a6ff]' : 'text-[#8b949e]/60'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

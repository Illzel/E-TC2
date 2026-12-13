import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AudioLines,
  CalendarClock,
  Clock,
  Cloud,
  ExternalLink,
  LogIn,
  Mail,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DIVISIONS, SITE_CONFIG, type DivisionId } from '../config/site';
import { useFirebase } from '../contexts/FirebaseContext';
import type { DeskStatusMode } from '../utils/blueprintValidators';
import {
  CALLBACK_WINDOW_OPTIONS,
  buildCallbackId,
  buildCallbackMailtoHref,
  getDefaultCallbackDate,
  type SecretaryAvailability,
} from '../utils/secretaryStatus';

interface SystemStatusModalProps {
  open: boolean;
  onClose: () => void;
  availability: SecretaryAvailability;
  activeDivision: DivisionId;
  onStartLiveVoice: () => void;
}

interface CallbackReceipt {
  callbackCode: string;
  fullName: string;
  phone: string;
  preferredDate: string;
  preferredWindow: string;
  division: DivisionId;
  savedToFirestore: boolean;
  mailtoHref: string;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-md border border-[#30363d] bg-[#0d1117] px-3 py-2 font-mono text-xs text-[#e6edf3] placeholder-[#8b949e]/70 transition-colors focus:border-[#388bfd] focus:outline-none';

export function SystemStatusModal({
  open,
  onClose,
  availability,
  activeDivision,
  onStartLiveVoice,
}: SystemStatusModalProps) {
  const {
    user,
    isAdmin,
    deskStatus,
    deskStatusSaving,
    updateDeskStatus,
    saveScheduledCallback,
    signInWithGoogle,
  } = useFirebase();

  const [view, setView] = useState<'desk' | 'callback'>(
    availability.isLive ? 'desk' : 'callback',
  );
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [division, setDivision] = useState<DivisionId>(activeDivision);
  const [preferredDate, setPreferredDate] = useState(() => getDefaultCallbackDate());
  const [preferredWindow, setPreferredWindow] = useState<string>(CALLBACK_WINDOW_OPTIONS[0]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<CallbackReceipt | null>(null);

  // Admin note draft for live Firestore desk status override
  const [adminNote, setAdminNote] = useState(deskStatus.statusNote);
  const [adminFeedback, setAdminFeedback] = useState('');

  useEffect(() => {
    setAdminNote(deskStatus.statusNote);
  }, [deskStatus.statusNote]);

  useEffect(() => {
    if (!open) return;
    setView(availability.isLive ? 'desk' : 'callback');
    setDivision(activeDivision);
    setPreferredDate(getDefaultCallbackDate());
    setFormError('');
    setAdminFeedback('');
  }, [open, availability.isLive, activeDivision]);

  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || user.displayName || '');
    setEmail((prev) => prev || user.email || '');
  }, [user]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleAdminModeChange(nextMode: DeskStatusMode) {
    setAdminFeedback('');
    try {
      const ok = await updateDeskStatus({ mode: nextMode, statusNote: adminNote });
      if (ok) {
        setAdminFeedback(
          nextMode === 'live'
            ? 'Header synced globally to LIVE.'
            : nextMode === 'offline'
              ? 'Header synced globally to OFFLINE (Callback Form active).'
              : 'Header synced globally to Auto CT business hours.',
        );
      }
    } catch {
      setAdminFeedback('Could not update secretary desk status right now.');
    }
  }

  async function handleCallbackSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, '');

    if (!trimmedName) {
      setFormError('Please enter your name so our secretary knows who to ask for.');
      return;
    }
    if (digitsOnly.length < 7) {
      setFormError('Please enter a valid phone number (at least 7 digits).');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      setFormError('Please select a preferred callback date.');
      return;
    }

    setFormError('');
    setSubmitting(true);

    const callbackCode = buildCallbackId();
    const mailtoHref = buildCallbackMailtoHref({
      callbackCode,
      supportEmail: SITE_CONFIG.supportEmail,
      fullName: trimmedName,
      phone: trimmedPhone,
      email: email.trim() || undefined,
      division,
      preferredDate,
      preferredWindow,
      notes: notes.trim() || undefined,
    });

    try {
      let savedToFirestore = false;
      if (user) {
        const docId = await saveScheduledCallback({
          callbackCode,
          division,
          fullName: trimmedName,
          phone: trimmedPhone,
          email: email.trim() || undefined,
          preferredDate,
          preferredWindow,
          notes: notes.trim() || undefined,
        });
        savedToFirestore = Boolean(docId);
      }

      setReceipt({
        callbackCode,
        fullName: trimmedName,
        phone: trimmedPhone,
        preferredDate,
        preferredWindow,
        division,
        savedToFirestore,
        mailtoHref,
      });
    } catch {
      setFormError('Unable to save your callback request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetCallback() {
    setReceipt(null);
    setNotes('');
    setFormError('');
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="system-status-modal-title"
      data-testid="system-status-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-[#30363d] bg-[#161b22] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#30363d] pb-4">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-widest text-[#8b949e] uppercase">
              Secretary Phone Desk Status · {availability.centralTimeLabel}
            </p>
            <div className="mt-1.5 flex items-center gap-2.5">
              <h2
                id="system-status-modal-title"
                className="font-display text-2xl font-bold tracking-wide text-[#e6edf3] uppercase"
              >
                {availability.isLive ? 'Secretary Desk Live' : 'Secretary Currently Offline'}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                  availability.isLive
                    ? 'border-[#238636] bg-[#238636]/15 text-[#3fb950]'
                    : 'border-[#d29922]/70 bg-[#d29922]/15 text-[#e3b341]'
                }`}
              >
                {availability.isLive ? 'Live' : 'Offline'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8b949e]">
              {availability.summaryLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close system status modal"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#30363d] bg-[#0d1117] text-[#8b949e] transition-colors hover:border-[#8b949e] hover:text-[#e6edf3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs inside Modal */}
        <div
          role="tablist"
          aria-label="Secretary Desk Actions"
          className="mt-4 grid grid-cols-2 gap-1.5 rounded-lg border border-[#30363d] bg-[#0d1117] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'desk'}
            onClick={() => setView('desk')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-2 font-mono text-[11px] font-semibold transition-colors ${
              view === 'desk'
                ? 'bg-[#238636] text-white'
                : 'text-[#8b949e] hover:text-[#e6edf3]'
            }`}
          >
            {availability.isLive ? (
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Desk Status
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'callback'}
            onClick={() => setView('callback')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-2 font-mono text-[11px] font-semibold transition-colors ${
              view === 'callback'
                ? 'bg-[#388bfd] text-[#0d1117]'
                : 'text-[#8b949e] hover:text-[#e6edf3]'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            Schedule Callback
          </button>
        </div>

        {view === 'desk' ? (
          <div className="mt-4 space-y-3">
            {availability.isLive ? (
              <div className="rounded-lg border border-[#238636] bg-[#238636]/10 p-4">
                <p className="font-mono text-[11px] font-semibold text-[#3fb950] uppercase">
                  Direct Line Open Now
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#e6edf3]/90">
                  Call our secretary directly for a live over-the-phone walkthrough or immediate
                  appointment scheduling.
                </p>
                <a
                  href={SITE_CONFIG.secretaryPhoneHref}
                  className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#238636] px-4 py-2 font-mono text-sm font-bold text-white transition-colors hover:bg-[#2ea043]"
                >
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  Call {SITE_CONFIG.secretaryPhoneDisplay}
                </a>
              </div>
            ) : (
              <div className="rounded-lg border border-[#d29922]/60 bg-[#d29922]/10 p-4">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#e3b341]" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-[#e3b341] uppercase">
                      Phone Desk Away · {availability.scheduleHint}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#e6edf3]/85">
                      Our secretary is stepped away from the phone line right now. Reserve a
                      priority callback slot and she will reach out first thing when back online.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setView('callback')}
                  className="mt-3 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#388bfd] px-4 py-2 font-display text-xs font-semibold tracking-wider text-[#0d1117] uppercase transition-colors hover:bg-[#58a6ff]"
                >
                  <CalendarClock className="h-4 w-4" aria-hidden="true" />
                  Open Scheduled Callback Form
                </button>
              </div>
            )}

            <div className="grid gap-2.5 sm:grid-cols-2">
              <a
                href={SITE_CONFIG.instantSupportRoomUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border border-[#30363d] bg-[#0d1117] px-3 py-2 font-mono text-[11px] font-medium text-[#e6edf3] transition-colors hover:border-[#238636] hover:text-[#3fb950]"
              >
                Live Browser Room
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartLiveVoice();
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-md border border-[#388bfd]/60 bg-[#388bfd]/10 px-3 py-2 font-mono text-[11px] font-semibold text-[#58a6ff] transition-colors hover:bg-[#388bfd]/20"
              >
                <AudioLines className="h-3.5 w-3.5" aria-hidden="true" />
                Talk to Gemini Live AI
              </button>
            </div>
          </div>
        ) : receipt ? (
          <div
            key={receipt.callbackCode}
            data-testid="callback-confirmation"
            role="status"
            aria-live="polite"
            className="mt-4 space-y-3"
          >
            <div className="intake-confirm-enter relative overflow-hidden rounded-lg border border-[#238636] bg-[#238636]/10 p-4">
              <span
                aria-hidden="true"
                className="intake-frame-flash pointer-events-none absolute inset-0 rounded-lg bg-[#3fb950]/15 ring-1 ring-[#3fb950]/70 ring-inset"
              />
              <span
                aria-hidden="true"
                className="intake-sweep-line pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#3fb950]/25 to-transparent"
              />
              <div className="relative flex items-start gap-3">
                <span
                  className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center"
                  aria-hidden="true"
                >
                  <span className="intake-check-ring-pulse pointer-events-none absolute inset-0 rounded-full border border-[#3fb950]/70" />
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-[#3fb950]">
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      className="intake-check-circle"
                    />
                    <path
                      d="M7.75 12.25L10.6 15.1L16.4 9.2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="intake-check-mark"
                    />
                  </svg>
                </span>
                <div>
                  <p className="font-mono text-[11px] font-bold text-[#3fb950] tabular-nums">
                    Callback Scheduled · {receipt.callbackCode}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#e6edf3]/90">
                    {receipt.savedToFirestore
                      ? `Saved to Firestore for ${receipt.fullName}. Our secretary will call ${receipt.phone} on ${receipt.preferredDate} (${receipt.preferredWindow}).`
                      : `Callback details prepared for ${receipt.fullName} (${receipt.phone}) on ${receipt.preferredDate} (${receipt.preferredWindow}). Send the confirmation email draft below to lock it in.`}
                  </p>
                </div>
              </div>
            </div>

            <div className="intake-confirm-stagger-1 flex flex-col gap-2 sm:flex-row">
              <a
                href={receipt.mailtoHref}
                className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-md bg-[#238636] px-4 py-2 font-mono text-xs font-semibold text-white transition-colors hover:bg-[#2ea043]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Send Email Confirmation
              </a>
              <button
                type="button"
                onClick={handleResetCallback}
                className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#30363d] bg-[#0d1117] px-3.5 py-2 font-mono text-xs text-[#8b949e] transition-colors hover:border-[#8b949e] hover:text-[#e6edf3]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                New Request
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCallbackSubmit} noValidate className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="callback-full-name"
                  className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                >
                  Full Name <span className="text-[#f78166]">*</span>
                </label>
                <input
                  id="callback-full-name"
                  type="text"
                  required
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jordan Vance"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label
                  htmlFor="callback-phone"
                  className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                >
                  Callback Number <span className="text-[#f78166]">*</span>
                </label>
                <input
                  id="callback-phone"
                  type="tel"
                  required
                  maxLength={40}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(205) 555-0199"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="callback-date"
                  className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                >
                  Preferred Date <span className="text-[#f78166]">*</span>
                </label>
                <input
                  id="callback-date"
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label
                  htmlFor="callback-window"
                  className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                >
                  Preferred Window (CT)
                </label>
                <select
                  id="callback-window"
                  value={preferredWindow}
                  onChange={(e) => setPreferredWindow(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {CALLBACK_WINDOW_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="callback-division"
                  className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                >
                  Division / Topic
                </label>
                <select
                  id="callback-division"
                  value={division}
                  onChange={(e) => setDivision(e.target.value as DivisionId)}
                  className={INPUT_CLASS}
                >
                  {DIVISIONS.map((div) => (
                    <option key={div.id} value={div.id}>
                      {div.tabLabel}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="callback-email"
                  className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                >
                  Email (Optional)
                </label>
                <input
                  id="callback-email"
                  type="email"
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="callback-notes"
                className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
              >
                Walkthrough / Appointment Notes (Optional)
              </label>
              <textarea
                id="callback-notes"
                rows={2}
                maxLength={1000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Briefly describe your device, repair, or scheduling need..."
                className={INPUT_CLASS}
              />
            </div>

            {formError && (
              <p
                role="alert"
                className="flex items-center gap-2 rounded-md border border-[#f78166]/50 bg-[#f78166]/10 px-3 py-2 text-[11px] text-[#f78166]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#238636] px-4 py-2 font-display text-sm font-medium tracking-wider text-white uppercase transition-colors hover:bg-[#2ea043] disabled:opacity-60"
            >
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Scheduling Callback...' : 'Schedule Secretary Callback'}
            </button>

            <p className="flex items-center justify-center gap-1.5 font-mono text-[10px] text-[#8b949e]">
              <Cloud className="h-3 w-3 text-[#3fb950]" aria-hidden="true" />
              {user
                ? 'Syncs to your Firestore account + email confirmation ready'
                : 'No account needed · Confirmation email draft prepared immediately'}
            </p>
          </form>
        )}

        {/* Owner / Admin Live Firestore Toggle Section */}
        <div className="mt-5 border-t border-[#30363d] pt-4">
          {isAdmin ? (
            <div className="space-y-2.5" data-testid="admin-desk-controls">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#3fb950] uppercase">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Owner Desk Override (Firestore Live Sync)
                </span>
                <span className="font-mono text-[10px] text-[#8b949e]">
                  Mode: {deskStatus.mode.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'auto', label: 'Auto (CT)' },
                    { id: 'live', label: 'Set Live' },
                    { id: 'offline', label: 'Set Offline' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={deskStatusSaving}
                    onClick={() => void handleAdminModeChange(opt.id)}
                    className={`cursor-pointer rounded-md border px-2 py-1.5 font-mono text-[10.5px] font-semibold transition-colors disabled:opacity-50 ${
                      deskStatus.mode === opt.id
                        ? opt.id === 'offline'
                          ? 'border-[#d29922] bg-[#d29922]/20 text-[#e3b341]'
                          : 'border-[#238636] bg-[#238636]/20 text-[#3fb950]'
                        : 'border-[#30363d] bg-[#0d1117] text-[#8b949e] hover:border-[#8b949e] hover:text-[#e6edf3]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={200}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Optional public note (e.g. Back at 2:30 PM CT)..."
                  aria-label="Optional public secretary desk note"
                  className="min-w-0 flex-1 rounded-md border border-[#30363d] bg-[#0d1117] px-2.5 py-1.5 font-mono text-[11px] text-[#e6edf3] placeholder-[#8b949e]/70 focus:border-[#388bfd] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={deskStatusSaving}
                  onClick={() => void handleAdminModeChange(deskStatus.mode)}
                  className="shrink-0 cursor-pointer rounded-md border border-[#30363d] bg-[#0d1117] px-2.5 py-1.5 font-mono text-[10.5px] font-medium text-[#e6edf3] hover:border-[#3fb950]"
                >
                  Save Note
                </button>
              </div>

              {adminFeedback && (
                <p className="font-mono text-[10px] text-[#3fb950]">{adminFeedback}</p>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#8b949e]">
              <span>Hours: {SITE_CONFIG.operationalHours}</span>
              {!user && (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex cursor-pointer items-center gap-1 text-[#388bfd] hover:underline"
                >
                  <LogIn className="h-3 w-3" aria-hidden="true" />
                  Owner Sign-In
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

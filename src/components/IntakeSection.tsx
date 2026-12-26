import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Bot,
  Check,
  ClipboardList,
  Cloud,
  ExternalLink,
  Mail,
  RotateCcw,
  Send,
} from 'lucide-react';
import {
  AI_CERTIFICATIONS,
  DIVISIONS,
  type DivisionId,
  MONTHLY_SUBSCRIPTION_PLAN,
  SITE_CONFIG,
} from '../config/site';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  AI_COMPANY_SIZE_OPTIONS,
  AI_FOCUS_OPTIONS,
  CREATOR_FORMAT_OPTIONS,
  CREATOR_VOLUME_OPTIONS,
  REMOTE_SESSION_OPTIONS,
  REMOTE_SYSTEM_OPTIONS,
  REPAIR_DEVICE_OPTIONS,
  REPAIR_FULFILLMENT_OPTIONS,
  type IntakeFormState,
  type ValidationErrors,
  buildFormspreePayload,
  buildMailtoHref,
  buildTicketId,
  getDefaultFormState,
  getDivisionDisplayName,
  getTrackSpecificSummary,
  validateIntakeForm,
} from '../utils/dispatch';
import { GeminiChatPanel, type ChatSubMode } from './GeminiChatPanel';
import { SavedTicketsPanel } from './SavedTicketsPanel';

export type ConsoleMode = 'dispatch' | 'chat' | 'tickets';

interface IntakeSectionProps {
  consoleMode: ConsoleMode;
  onConsoleModeChange: (mode: ConsoleMode) => void;
  chatSubMode: ChatSubMode;
  onChatSubModeChange: (subMode: ChatSubMode) => void;
  secretaryLive: boolean;
  onOpenStatusModal: () => void;
  activeTab: DivisionId;
  onTabChange: (division: DivisionId) => void;
  submitted: boolean;
  onSubmittedChange: (submitted: boolean) => void;
  resetSignal: number;
  subscriptionSignal: number;
  onOpenCertifications: () => void;
}

interface SubmissionReceipt {
  ticketId: string;
  mailtoHref: string;
  channel: 'formspree' | 'mailto';
  savedToFirestore: boolean;
  snapshot: IntakeFormState;
}

const PLACEHOLDER_MAP: Record<DivisionId, string> = {
  remote: 'Describe symptoms (slow Windows boot, printer offline, account recovery, pop-ups)...',
  repair: 'Device model & issue (iPhone OLED crack, MacBook battery/USB-C port, thermal repaste)...',
  creator: 'Channel style, pacing notes, or podcast/stream episode length...',
  ai: 'Project scope (30s AI commercial, 24/7 AI lead intake agent, internal SOP automation)...',
};

const FIELD_CLASS =
  'mt-1 block w-full rounded-md border border-[#30363d] bg-[#0d1117] px-2.5 py-1.5 font-mono text-xs text-[#e6edf3] placeholder-[#8b949e]/70 transition-colors focus:border-[#388bfd] focus:outline-none';

export function IntakeSection({
  consoleMode,
  onConsoleModeChange,
  chatSubMode,
  onChatSubModeChange,
  secretaryLive,
  onOpenStatusModal,
  activeTab,
  onTabChange,
  submitted,
  onSubmittedChange,
  resetSignal,
  subscriptionSignal,
  onOpenCertifications,
}: IntakeSectionProps) {
  const { user, tickets, saveDispatchTicket } = useFirebase();
  const [form, setForm] = useState<IntakeFormState>(() => getDefaultFormState(activeTab));
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      division: activeTab,
    }));
    setErrors({});
    setSubmitError('');
  }, [activeTab]);

  // Auto-populate name & email from signed-in Google account when fields are blank
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user.displayName || '',
      email: prev.email || user.email || '',
    }));
  }, [user]);

  useEffect(() => {
    if (resetSignal === 0) return;
    setForm({
      ...getDefaultFormState(activeTab),
      fullName: user?.displayName || '',
      email: user?.email || '',
    });
    setErrors({});
    setSubmitError('');
    setReceipt(null);
  }, [resetSignal, activeTab, user]);

  useEffect(() => {
    if (subscriptionSignal === 0) return;
    setForm((prev) => ({
      ...prev,
      monthlySubscription: true,
    }));
    setSubmitError('');
  }, [subscriptionSignal]);

  const activeDivision = DIVISIONS.find((d) => d.id === activeTab)!;

  function updateField<K extends keyof IntakeFormState>(key: K, value: IntakeFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (submitError) setSubmitError('');
  }

  async function persistTicketIfSignedIn(ticketId: string, snapshot: IntakeFormState): Promise<boolean> {
    if (!user) return false;
    const summaryText = getTrackSpecificSummary(snapshot)
      .map((item) => `${item.label}: ${item.value}`)
      .join(' · ');

    const docId = await saveDispatchTicket({
      ticketCode: ticketId,
      division: snapshot.division,
      fullName: snapshot.fullName,
      email: snapshot.email,
      phone: snapshot.phone,
      trackSummary: summaryText || getDivisionDisplayName(snapshot.division),
      projectDetails: snapshot.projectDetails,
    });
    return Boolean(docId);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validation = validateIntakeForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const ticketId = buildTicketId(form.division);
    const mailtoHref = buildMailtoHref(form, SITE_CONFIG.supportEmail, ticketId);

    setSubmitting(true);
    setSubmitError('');

    try {
      const savedToFirestore = await persistTicketIfSignedIn(ticketId, form);

      if (SITE_CONFIG.formspreeEndpoint) {
        const response = await fetch(SITE_CONFIG.formspreeEndpoint, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(buildFormspreePayload(form, ticketId)),
        });

        if (!response.ok) {
          throw new Error('Submission service returned an error.');
        }

        setReceipt({
          ticketId,
          mailtoHref,
          channel: 'formspree',
          savedToFirestore,
          snapshot: { ...form },
        });
        onSubmittedChange(true);
        return;
      }

      const link = document.createElement('a');
      link.href = mailtoHref;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setReceipt({
        ticketId,
        mailtoHref,
        channel: 'mailto',
        savedToFirestore,
        snapshot: { ...form },
      });
      onSubmittedChange(true);
    } catch {
      setSubmitError(
        `Unable to dispatch right now. Check your connection or call ${SITE_CONFIG.secretaryPhoneDisplay} directly.`,
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setForm({
      ...getDefaultFormState(activeTab),
      fullName: user?.displayName || '',
      email: user?.email || '',
    });
    setErrors({});
    setSubmitError('');
    setReceipt(null);
    onSubmittedChange(false);
  }

  return (
    <aside
      id="intake"
      aria-label="Dispatcher Intake Control Panel"
      className="flex flex-col justify-between gap-3 border-t border-[#30363d] bg-[#161b22] p-4 sm:p-5 lg:overflow-y-auto lg:border-t-0 lg:border-l"
    >
      <div className="flex flex-1 flex-col">
        {/* Top 3-Mode Engineering Console Switcher */}
        <div
          role="tablist"
          aria-label="Control Console Mode"
          className="grid grid-cols-3 gap-1 rounded-lg border border-[#30363d] bg-[#0d1117] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={consoleMode === 'dispatch'}
            onClick={() => onConsoleModeChange('dispatch')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-md px-2 py-1.5 font-mono text-[10px] font-semibold uppercase transition-colors ${
              consoleMode === 'dispatch'
                ? 'bg-[#238636] text-white'
                : 'text-[#8b949e] hover:text-[#e6edf3]'
            }`}
          >
            <Send className="h-3 w-3 shrink-0" aria-hidden="true" />
            Dispatch
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={consoleMode === 'chat'}
            onClick={() => onConsoleModeChange('chat')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-md px-2 py-1.5 font-mono text-[10px] font-semibold uppercase transition-colors ${
              consoleMode === 'chat'
                ? 'bg-[#388bfd] text-[#0d1117]'
                : 'text-[#8b949e] hover:text-[#e6edf3]'
            }`}
          >
            <Bot className="h-3 w-3 shrink-0" aria-hidden="true" />
            AI Chat
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={consoleMode === 'tickets'}
            onClick={() => onConsoleModeChange('tickets')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-md px-2 py-1.5 font-mono text-[10px] font-semibold uppercase transition-colors ${
              consoleMode === 'tickets'
                ? 'bg-[#161b22] text-[#3fb950] ring-1 ring-[#238636]'
                : 'text-[#8b949e] hover:text-[#e6edf3]'
            }`}
          >
            <ClipboardList className="h-3 w-3 shrink-0" aria-hidden="true" />
            Tickets{tickets.length > 0 ? ` (${tickets.length})` : ''}
          </button>
        </div>

        {consoleMode === 'chat' ? (
          <div className="mt-3 flex flex-1 flex-col">
            <GeminiChatPanel
              activeDivision={activeTab}
              subMode={chatSubMode}
              onSubModeChange={onChatSubModeChange}
              secretaryLive={secretaryLive}
              onOpenStatusModal={onOpenStatusModal}
              onJumpToDispatch={(div) => {
                if (div) onTabChange(div);
                onConsoleModeChange('dispatch');
              }}
            />
          </div>
        ) : consoleMode === 'tickets' ? (
          <div className="mt-3 flex flex-1 flex-col">
            <SavedTicketsPanel
              onCreateNewTicket={(div) => {
                if (div) onTabChange(div);
                onConsoleModeChange('dispatch');
              }}
            />
          </div>
        ) : (
          <div className="mt-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10.5px] font-medium tracking-[0.12em] text-[#8b949e] uppercase">
                Dispatcher Intake
              </p>
              <span
                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${activeDivision.tagClass}`}
              >
                {activeDivision.code}
              </span>
            </div>

            <h2 className="mt-0.5 font-display text-lg font-bold tracking-wide text-[#e6edf3] uppercase">
              {activeDivision.shortLabel} Dispatch
            </h2>

            <div
              role="tablist"
              aria-label="Service Division Intake Tracks"
              className="mt-2.5 grid grid-cols-2 gap-1.5"
            >
              {DIVISIONS.map((division) => {
                const isSelected = activeTab === division.id;
                return (
                  <button
                    key={division.id}
                    type="button"
                    role="tab"
                    id={`tab-${division.id}`}
                    aria-selected={isSelected}
                    aria-controls="intake-panel"
                    onClick={() => onTabChange(division.id)}
                    className={`flex min-h-[32px] cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                      isSelected
                        ? division.activeTabClass
                        : 'border-[#30363d] bg-[#0d1117] text-[#8b949e] hover:border-[#8b949e] hover:text-[#e6edf3]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${division.indicatorDotClass}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{division.tabLabel}</span>
                  </button>
                );
              })}
            </div>

            <div
              id="intake-panel"
              role="tabpanel"
              aria-labelledby={`tab-${activeTab}`}
              className="mt-2.5"
            >
              {submitted && receipt ? (
                <div
                  key={receipt.ticketId}
                  data-testid="intake-confirmation"
                  role="status"
                  aria-live="polite"
                  className="space-y-3"
                >
                  <div className="intake-confirm-enter relative overflow-hidden rounded-lg border border-[#238636] bg-[#238636]/10 p-3.5">
                    {/* Single-shot subtle border & surface confirmation flash */}
                    <span
                      aria-hidden="true"
                      className="intake-frame-flash pointer-events-none absolute inset-0 rounded-lg bg-[#3fb950]/15 ring-1 ring-[#3fb950]/70 ring-inset"
                    />
                    <span
                      aria-hidden="true"
                      className="intake-sweep-line pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#3fb950]/25 to-transparent"
                    />
                    <div className="relative flex items-start gap-2.5">
                      <span
                        className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center"
                        aria-hidden="true"
                      >
                        <span className="intake-check-ring-pulse pointer-events-none absolute inset-0 rounded-full border border-[#3fb950]/70" />
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-5 w-5 text-[#3fb950]"
                        >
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
                          Ticket Prepared · {receipt.ticketId}
                        </p>
                        <h3 className="mt-1 font-display text-base font-bold text-[#e6edf3] uppercase">
                          {receipt.snapshot.monthlySubscription
                            ? `${MONTHLY_SUBSCRIPTION_PLAN.price}/mo All-Access Request Ready`
                            : `${getDivisionDisplayName(receipt.snapshot.division)} Ready`}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#e6edf3]/80">
                          {receipt.savedToFirestore
                            ? 'Saved to your Firestore account and prepared for direct engineering dispatch.'
                            : `Email ticket draft to ${SITE_CONFIG.supportEmail} prepared. Open the draft below or join the live room directly.`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <dl className="intake-confirm-stagger-1 space-y-2 rounded-lg border border-[#30363d] bg-[#0d1117] p-3 text-xs">
                    <div>
                      <dt className="font-mono text-[10px] text-[#8b949e] uppercase">Client</dt>
                      <dd className="mt-0.5 font-semibold text-[#e6edf3]">
                        {receipt.snapshot.fullName} ({receipt.snapshot.email})
                      </dd>
                    </div>
                    {getTrackSpecificSummary(receipt.snapshot).map((item) => (
                      <div key={item.label}>
                        <dt className="font-mono text-[10px] text-[#8b949e] uppercase">
                          {item.label}
                        </dt>
                        <dd className="mt-0.5 text-[#e6edf3]">{item.value}</dd>
                      </div>
                    ))}
                    <div>
                      <dt className="font-mono text-[10px] text-[#8b949e] uppercase">Scope</dt>
                      <dd className="mt-0.5 text-[#8b949e]">{receipt.snapshot.projectDetails}</dd>
                    </div>
                  </dl>

                  <div className="intake-confirm-stagger-2 flex flex-col gap-2">
                    {receipt.savedToFirestore && (
                      <button
                        type="button"
                        onClick={() => onConsoleModeChange('tickets')}
                        className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#238636] bg-[#238636]/15 px-4 py-2 font-mono text-[11px] font-semibold text-[#3fb950] transition-colors hover:bg-[#238636]/25"
                      >
                        <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                        View Saved Cloud Tickets
                      </button>
                    )}

                    <a
                      href={SITE_CONFIG.instantSupportRoomUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-md bg-[#238636] px-4 py-2 font-display text-xs font-medium tracking-wider text-white uppercase transition-colors hover:bg-[#2ea043]"
                    >
                      Enter Live Support Room
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    <a
                      href={receipt.mailtoHref}
                      className="inline-flex min-h-[36px] w-full items-center justify-center gap-2 rounded-md border border-[#30363d] bg-[#0d1117] px-4 py-2 font-mono text-[11px] font-medium text-[#e6edf3] transition-colors hover:border-[#8b949e]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      Open Email Draft
                    </a>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#30363d] px-4 py-2 font-mono text-[11px] text-[#8b949e] transition-colors hover:border-[#8b949e] hover:text-[#e6edf3]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Submit Another Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.monthlySubscription}
                    data-testid="intake-subscription-toggle"
                    onClick={() => updateField('monthlySubscription', !form.monthlySubscription)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-left transition-colors ${
                      form.monthlySubscription
                        ? 'border-[#238636] bg-[#238636]/15 text-[#e6edf3]'
                        : 'border-[#30363d] bg-[#0d1117] text-[#8b949e] hover:border-[#8b949e] hover:text-[#e6edf3]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10.5px] font-semibold text-[#e6edf3]">
                        All-Access Monthly ·{' '}
                        <span className="text-[#3fb950] tabular-nums">
                          {MONTHLY_SUBSCRIPTION_PLAN.price}/mo
                        </span>
                      </p>
                      <p className="text-[10.5px] leading-snug text-[#8b949e]">
                        Includes all 4 divisions (Remote, Bench, Creator &amp; AI)
                      </p>
                    </div>
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        form.monthlySubscription
                          ? 'border-[#3fb950] bg-[#238636] text-white'
                          : 'border-[#30363d] bg-[#161b22] text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  </button>

                  <div>
                    <label
                      htmlFor="intake-full-name"
                      className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                    >
                      Full Name <span className="text-[#f78166]">*</span>
                    </label>
                    <input
                      id="intake-full-name"
                      name="fullName"
                      type="text"
                      required
                      maxLength={120}
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="JORDAN VANCE"
                      aria-invalid={Boolean(errors.fullName)}
                      className={FIELD_CLASS}
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1 flex items-center gap-1.5 text-[11px] text-[#f78166]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="intake-email"
                      className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                    >
                      Email Address <span className="text-[#f78166]">*</span>
                    </label>
                    <input
                      id="intake-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="YOU@DOMAIN.COM"
                      aria-invalid={Boolean(errors.email)}
                      className={FIELD_CLASS}
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1 flex items-center gap-1.5 text-[11px] text-[#f78166]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="intake-phone"
                      className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                    >
                      Phone (Optional)
                    </label>
                    <input
                      id="intake-phone"
                      name="phone"
                      type="tel"
                      maxLength={40}
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="(205) 555-0199"
                      className={FIELD_CLASS}
                    />
                  </div>

                  {activeTab === 'remote' && (
                    <>
                      <div>
                        <label
                          htmlFor="remote-system"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          Device / System Type
                        </label>
                        <select
                          id="remote-system"
                          value={form.remoteSystemType}
                          onChange={(e) => updateField('remoteSystemType', e.target.value)}
                          className={FIELD_CLASS}
                        >
                          {REMOTE_SYSTEM_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="remote-session"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          Session Preference
                        </label>
                        <select
                          id="remote-session"
                          value={form.remoteSessionPref}
                          onChange={(e) => updateField('remoteSessionPref', e.target.value)}
                          className={FIELD_CLASS}
                        >
                          {REMOTE_SESSION_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {activeTab === 'repair' && (
                    <>
                      <div>
                        <label
                          htmlFor="repair-device"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          Device Type
                        </label>
                        <select
                          id="repair-device"
                          value={form.repairDeviceType}
                          onChange={(e) => updateField('repairDeviceType', e.target.value)}
                          className={FIELD_CLASS}
                        >
                          {REPAIR_DEVICE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="repair-fulfillment"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          Fulfillment Method
                        </label>
                        <select
                          id="repair-fulfillment"
                          value={form.repairFulfillment}
                          onChange={(e) => updateField('repairFulfillment', e.target.value)}
                          className={FIELD_CLASS}
                        >
                          {REPAIR_FULFILLMENT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {activeTab === 'creator' && (
                    <>
                      <div>
                        <label
                          htmlFor="creator-format"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          Content Format
                        </label>
                        <select
                          id="creator-format"
                          value={form.creatorFormat}
                          onChange={(e) => updateField('creatorFormat', e.target.value)}
                          className={FIELD_CLASS}
                        >
                          {CREATOR_FORMAT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="creator-volume"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          Target Volume
                        </label>
                        <select
                          id="creator-volume"
                          value={form.creatorVolume}
                          onChange={(e) => updateField('creatorVolume', e.target.value)}
                          className={FIELD_CLASS}
                        >
                          {CREATOR_VOLUME_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="creator-footage-url"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          Channel / Drive Raw Footage URL (Optional)
                        </label>
                        <input
                          id="creator-footage-url"
                          name="creatorFootageUrl"
                          type="url"
                          value={form.creatorFootageUrl}
                          onChange={(e) => updateField('creatorFootageUrl', e.target.value)}
                          placeholder="https://drive.google.com/..."
                          aria-invalid={Boolean(errors.creatorFootageUrl)}
                          className={FIELD_CLASS}
                        />
                        {errors.creatorFootageUrl && (
                          <p role="alert" className="mt-1 flex items-center gap-1.5 text-[11px] text-[#f78166]">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.creatorFootageUrl}</span>
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  {activeTab === 'ai' && (
                    <>
                      <div>
                        <label
                          htmlFor="ai-focus"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          AI Implementation Focus
                        </label>
                        <select
                          id="ai-focus"
                          value={form.aiFocus}
                          onChange={(e) => updateField('aiFocus', e.target.value)}
                          className={FIELD_CLASS}
                        >
                          {AI_FOCUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="ai-company-size"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          Company Size
                        </label>
                        <select
                          id="ai-company-size"
                          value={form.aiCompanySize}
                          onChange={(e) => updateField('aiCompanySize', e.target.value)}
                          className={FIELD_CLASS}
                        >
                          {AI_COMPANY_SIZE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="ai-website-url"
                          className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                        >
                          Company Website URL (Optional)
                        </label>
                        <input
                          id="ai-website-url"
                          name="aiWebsiteUrl"
                          type="url"
                          value={form.aiWebsiteUrl}
                          onChange={(e) => updateField('aiWebsiteUrl', e.target.value)}
                          placeholder="https://yourcompany.com"
                          aria-invalid={Boolean(errors.aiWebsiteUrl)}
                          className={FIELD_CLASS}
                        />
                        {errors.aiWebsiteUrl && (
                          <p role="alert" className="mt-1 flex items-center gap-1.5 text-[11px] text-[#f78166]">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.aiWebsiteUrl}</span>
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  <div>
                    <label
                      htmlFor="intake-details"
                      className="block font-mono text-[10px] font-semibold tracking-wider text-[#8b949e] uppercase"
                    >
                      Problem / Scope Description <span className="text-[#f78166]">*</span>
                    </label>
                    <textarea
                      id="intake-details"
                      name="projectDetails"
                      required
                      rows={2}
                      maxLength={2000}
                      value={form.projectDetails}
                      onChange={(e) => updateField('projectDetails', e.target.value)}
                      placeholder={
                        form.monthlySubscription
                          ? 'Tell us which divisions you want to kick off first under the $225/mo All-Access plan...'
                          : PLACEHOLDER_MAP[activeTab]
                      }
                      aria-invalid={Boolean(errors.projectDetails)}
                      className={FIELD_CLASS}
                    />
                    {errors.projectDetails && (
                      <p role="alert" className="mt-1 flex items-center gap-1.5 text-[11px] text-[#f78166]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.projectDetails}</span>
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <p
                      role="alert"
                      className="flex items-center gap-2 rounded-md border border-[#f78166]/50 bg-[#f78166]/10 px-3 py-2 text-[11px] text-[#f78166]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{submitError}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#238636] px-4 py-2 font-display text-sm font-medium tracking-wider text-white uppercase transition-colors hover:bg-[#2ea043] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting
                      ? 'Dispatching...'
                      : form.monthlySubscription
                        ? `Request ${MONTHLY_SUBSCRIPTION_PLAN.price}/mo All-Access Plan`
                        : `Submit ${activeDivision.shortLabel} Request`}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <p className="text-center font-mono text-[10px] text-[#8b949e]">
                    {user
                      ? 'Syncs to Firestore + ticket draft ready'
                      : `Ticket draft → ${SITE_CONFIG.supportEmail}`}
                  </p>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenCertifications}
        className="group w-full cursor-pointer rounded-lg border border-[#30363d] bg-[#0d1117] p-2.5 text-left transition-colors hover:border-[#238636]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-widest text-[#3fb950] uppercase">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Certified Credentials
          </span>
          <span className="font-mono text-[10px] text-[#8b949e] group-hover:text-[#3fb950]">
            Inspect →
          </span>
        </div>
        <p className="mt-1 text-[11px] leading-snug font-medium text-[#e6edf3]">
          John Henry Williams ({AI_CERTIFICATIONS.length} Google AI Professional Certifications)
        </p>
      </button>
    </aside>
  );
}

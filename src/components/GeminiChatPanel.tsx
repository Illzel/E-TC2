import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AudioLines,
  Bot,
  Cloud,
  Loader2,
  MessageSquare,
  PhoneCall,
  Send,
  Sparkles,
  Trash2,
  User as UserIcon,
  Zap,
} from 'lucide-react';
import { DIVISIONS, SITE_CONFIG, type DivisionId } from '../config/site';
import { useFirebase } from '../contexts/FirebaseContext';
import { LiveVoicePanel } from './LiveVoicePanel';

interface LocalChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  model?: string;
}

export type ChatSubMode = 'text' | 'voice';

interface GeminiChatPanelProps {
  activeDivision: DivisionId;
  subMode: ChatSubMode;
  onSubModeChange: (mode: ChatSubMode) => void;
  secretaryLive: boolean;
  onOpenStatusModal: () => void;
  onJumpToDispatch: (division?: DivisionId) => void;
}

const STARTER_PROMPTS = [
  'My Windows PC is freezing—how does live remote support work?',
  'Quote a MacBook screen or USB-C port repair in Tuscaloosa.',
  'What is included in the $149 Creator Shorts starter batch?',
  'How do I book an appointment over the phone with your secretary?',
] as const;

export function GeminiChatPanel({
  activeDivision,
  subMode,
  onSubModeChange,
  secretaryLive,
  onOpenStatusModal,
  onJumpToDispatch,
}: GeminiChatPanelProps) {
  const {
    user,
    chatMessages,
    chatLoading,
    signInWithGoogle,
    persistChatMessage,
    clearPersistedChat,
  } = useFirebase();

  const [localMessages, setLocalMessages] = useState<LocalChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'standard' | 'fast'>('standard');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeDivisionMeta = DIVISIONS.find((d) => d.id === activeDivision)!;

  // Use Firestore-persisted history when signed in; local in-session history when signed out
  const displayedMessages: LocalChatTurn[] = user
    ? chatMessages.map((m) => ({
        id: m.id,
        role: m.role,
        text: m.text,
        model: m.model,
      }))
    : localMessages;

  useEffect(() => {
    const container = scrollRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [displayedMessages.length, sending]);

  async function sendPrompt(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    setError('');
    setInput('');
    setSending(true);

    const priorHistory = displayedMessages.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    const userTurnId = `local-user-${Date.now()}`;
    if (user) {
      try {
        await persistChatMessage({
          role: 'user',
          text: trimmed,
          divisionContext: activeDivision,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? 'Could not save message to cloud history.'
            : 'Cloud sync error.',
        );
      }
    } else {
      setLocalMessages((prev) => [...prev, { id: userTurnId, role: 'user', text: trimmed }]);
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          activeDivision,
          secretaryLive,
          messages: [...priorHistory, { role: 'user', text: trimmed }],
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        model?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || `Gemini assistant returned HTTP ${response.status}.`,
        );
      }

      if (user) {
        await persistChatMessage({
          role: 'model',
          text: data.reply,
          model: data.model,
          divisionContext: activeDivision,
        });
      } else {
        setLocalMessages((prev) => [
          ...prev,
          {
            id: `local-model-${Date.now()}`,
            role: 'model',
            text: data.reply!,
            model: data.model,
          },
        ]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the Gemini engineering assistant.',
      );
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendPrompt(input);
  }

  async function handleClear() {
    setError('');
    if (user) {
      await clearPersistedChat();
    } else {
      setLocalMessages([]);
    }
  }

  return (
    <div className="flex min-h-[430px] flex-1 flex-col lg:min-h-0">
      {/* Text Chat vs Real-Time Gemini Live Voice Switcher */}
      <div
        role="tablist"
        aria-label="Gemini Assistant Interaction Mode"
        className="mb-2.5 grid grid-cols-2 gap-1 rounded-md border border-[#30363d] bg-[#0d1117] p-0.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'text'}
          onClick={() => onSubModeChange('text')}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded px-2 py-1 font-mono text-[10px] font-semibold uppercase transition-colors ${
            subMode === 'text'
              ? 'bg-[#161b22] text-[#e6edf3] ring-1 ring-[#30363d]'
              : 'text-[#8b949e] hover:text-[#e6edf3]'
          }`}
        >
          <MessageSquare className="h-3 w-3" aria-hidden="true" />
          Text Chat
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'voice'}
          onClick={() => onSubModeChange('voice')}
          data-testid="live-voice-tab"
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded px-2 py-1 font-mono text-[10px] font-semibold uppercase transition-colors ${
            subMode === 'voice'
              ? 'bg-[#238636] text-white'
              : 'text-[#8b949e] hover:text-[#e6edf3]'
          }`}
        >
          <AudioLines className="h-3 w-3" aria-hidden="true" />
          Live Voice
        </button>
      </div>

      {subMode === 'voice' ? (
        <LiveVoicePanel
          activeDivision={activeDivision}
          secretaryLive={secretaryLive}
          onOpenStatusModal={onOpenStatusModal}
        />
      ) : (
        <>
          {/* Assistant Header & Model Speed Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363d] pb-2.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#238636] bg-[#238636]/15 text-[#3fb950]">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-xs font-bold tracking-wider text-[#e6edf3] uppercase">
                  E=TC² Gemini Engineer
                </p>
                <p className="font-mono text-[10px] text-[#8b949e]">
                  Context: {activeDivisionMeta.code} · {activeDivisionMeta.shortLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <div
                role="group"
                aria-label="Gemini Model Mode"
                className="inline-flex rounded-md border border-[#30363d] bg-[#0d1117] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setMode('standard')}
                  title="gemini-4-hydrogen (General technical troubleshooting)"
                  className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-mono text-[10px] transition-colors ${
                    mode === 'standard'
                      ? 'bg-[#238636] text-white'
                      : 'text-[#8b949e] hover:text-[#e6edf3]'
                  }`}
                >
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  Hydrogen
                </button>
                <button
                  type="button"
                  onClick={() => setMode('fast')}
                  title="gemini-3.1-flash-lite (Fast instant answers)"
                  className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-mono text-[10px] transition-colors ${
                    mode === 'fast'
                      ? 'bg-[#388bfd] text-[#0d1117] font-semibold'
                      : 'text-[#8b949e] hover:text-[#e6edf3]'
                  }`}
                >
                  <Zap className="h-2.5 w-2.5" aria-hidden="true" />
                  Fast
                </button>
              </div>

              {displayedMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleClear()}
                  title="Clear chat history"
                  aria-label="Clear chat history"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#30363d] bg-[#0d1117] text-[#8b949e] transition-colors hover:border-[#f78166] hover:text-[#f78166]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Cloud Sync Banner */}
          <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-[#30363d] bg-[#0d1117] px-2.5 py-1.5 font-mono text-[10px]">
            {user ? (
              <span className="inline-flex items-center gap-1.5 text-[#3fb950]">
                <Cloud className="h-3 w-3 shrink-0" aria-hidden="true" />
                Synced to Firestore · {user.displayName?.split(' ')[0] || 'Account'}
              </span>
            ) : (
              <>
                <span className="text-[#8b949e]">Session chat · Sign in to save</span>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="cursor-pointer font-semibold text-[#388bfd] hover:underline"
                >
                  Google Sign-In →
                </button>
              </>
            )}
          </div>

      {/* Scrollable Conversation Thread */}
      <div
        ref={scrollRef}
        data-testid="gemini-chat-thread"
        aria-live="polite"
        className="mt-2.5 flex-1 space-y-2.5 overflow-y-auto rounded-lg border border-[#30363d] bg-[#0d1117] p-3"
        style={{ maxHeight: '360px', minHeight: '220px' }}
      >
        {chatLoading ? (
          <div className="flex h-full items-center justify-center gap-2 py-10 font-mono text-xs text-[#8b949e]">
            <Loader2 className="h-4 w-4 animate-spin text-[#3fb950]" aria-hidden="true" />
            Loading saved conversation...
          </div>
        ) : displayedMessages.length === 0 ? (
          <div className="space-y-3">
            <div className="rounded-lg border border-[#30363d] bg-[#161b22] p-3">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-[#3fb950] uppercase">
                Triage Ready · Multi-Turn Diagnostic Chat
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#e6edf3]/90">
                Ask about slow PCs, hardware repair estimates, creator Shorts packages, or
                enterprise AI workflows. Need a live over-the-phone walkthrough or appointment? Call
                our secretary directly at{' '}
                <a
                  href={SITE_CONFIG.secretaryPhoneHref}
                  className="font-mono font-semibold text-[#3fb950] underline underline-offset-2"
                >
                  {SITE_CONFIG.secretaryPhoneDisplay}
                </a>
                .
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono text-[10px] tracking-wider text-[#8b949e] uppercase">
                Quick Diagnostics
              </p>
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendPrompt(prompt)}
                  className="block w-full cursor-pointer rounded-md border border-[#30363d] bg-[#161b22]/70 px-2.5 py-2 text-left text-[11.5px] leading-snug text-[#e6edf3]/90 transition-colors hover:border-[#388bfd] hover:text-white"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          displayedMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-lg border px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'border-[#388bfd]/60 bg-[#388bfd]/15 text-[#e6edf3]'
                      : 'border-[#30363d] bg-[#161b22] text-[#e6edf3]'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-wider text-[#8b949e]">
                    <span className="inline-flex items-center gap-1">
                      {isUser ? (
                        <>
                          <UserIcon className="h-2.5 w-2.5 text-[#388bfd]" aria-hidden="true" />
                          You
                        </>
                      ) : (
                        <>
                          <Bot className="h-2.5 w-2.5 text-[#3fb950]" aria-hidden="true" />
                          E=TC² Assistant
                        </>
                      )}
                    </span>
                    {!isUser && msg.model && (
                      <span className="text-[#3fb950]/80">{msg.model}</span>
                    )}
                  </div>
                  <p>{msg.text}</p>
                </div>
              </div>
            );
          })
        )}

        {sending && (
          <div className="flex items-start">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#30363d] bg-[#161b22] px-3 py-2 font-mono text-[11px] text-[#8b949e]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3fb950]" aria-hidden="true" />
              Analyzing with {mode === 'fast' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen'}...
            </div>
          </div>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2 flex items-start gap-1.5 rounded-md border border-[#f78166]/50 bg-[#f78166]/10 px-2.5 py-2 text-[11px] text-[#f78166]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      {/* Composer */}
      <form onSubmit={handleSubmit} className="mt-2.5 flex items-center gap-2">
        <label htmlFor="gemini-chat-input" className="sr-only">
          Message E=TC² Gemini Engineering Assistant
        </label>
        <input
          id="gemini-chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
          placeholder="Ask about repairs, live support, pricing..."
          maxLength={2000}
          className="min-w-0 flex-1 rounded-md border border-[#30363d] bg-[#0d1117] px-3 py-2 font-mono text-xs text-[#e6edf3] placeholder-[#8b949e]/70 transition-colors focus:border-[#388bfd] focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          aria-label="Send chat message"
          className="inline-flex h-[36px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#238636] px-3 font-display text-xs font-medium tracking-wider text-white uppercase transition-colors hover:bg-[#2ea043] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Send
        </button>
      </form>

      {/* Direct Action Footer */}
      <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[10px]">
        {secretaryLive ? (
          <a
            href={SITE_CONFIG.secretaryPhoneHref}
            className="inline-flex items-center gap-1 text-[#3fb950] hover:underline"
          >
            <PhoneCall className="h-3 w-3" aria-hidden="true" />
            Secretary: {SITE_CONFIG.secretaryPhoneDisplay}
          </a>
        ) : (
          <button
            type="button"
            onClick={onOpenStatusModal}
            className="inline-flex cursor-pointer items-center gap-1 text-[#e3b341] hover:underline"
          >
            <PhoneCall className="h-3 w-3" aria-hidden="true" />
            Offline · Schedule Callback
          </button>
        )}
        <button
          type="button"
          onClick={() => onJumpToDispatch(activeDivision)}
          className="cursor-pointer text-[#8b949e] hover:text-[#e6edf3] hover:underline"
        >
          Open Ticket Form →
        </button>
      </div>
        </>
      )}
    </div>
  );
}

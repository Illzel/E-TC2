import { useEffect, useRef } from 'react';
import {
  AlertCircle,
  AudioLines,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Trash2,
  Volume2,
} from 'lucide-react';
import { DIVISIONS, SITE_CONFIG, type DivisionId } from '../config/site';
import {
  useGeminiLiveVoice,
  type LiveVoiceName,
} from '../hooks/useGeminiLiveVoice';

const VOICE_OPTIONS: readonly LiveVoiceName[] = ['Zephyr', 'Kore', 'Puck', 'Fenrir', 'Charon'];

const VOICE_NUDGES = [
  'Walk me through your remote support session pricing.',
  'How does laptop or phone mail-in repair work?',
  'Can I schedule a callback with your secretary?',
] as const;

interface LiveVoicePanelProps {
  activeDivision: DivisionId;
  secretaryLive: boolean;
  onOpenStatusModal: () => void;
}

export function LiveVoicePanel({
  activeDivision,
  secretaryLive,
  onOpenStatusModal,
}: LiveVoicePanelProps) {
  const {
    status,
    voice,
    setVoice,
    muted,
    setMuted,
    speaking,
    micLevel,
    error,
    transcripts,
    startSession,
    stopSession,
    sendTextNudge,
    clearTranscripts,
  } = useGeminiLiveVoice({ activeDivision, secretaryLive });

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const activeDivisionMeta = DIVISIONS.find((d) => d.id === activeDivision)!;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [transcripts.length, speaking]);

  const isLive = status === 'live';
  const isConnecting = status === 'connecting';

  // 7 visualizer bars driven by live RMS mic input or active model playback
  const barMultipliers = [0.45, 0.72, 0.95, 1.0, 0.88, 0.68, 0.42];

  return (
    <div className="flex flex-1 flex-col" data-testid="gemini-live-voice-panel">
      {/* Live Voice Status & Audio Visualizer Card */}
      <div className="rounded-lg border border-[#30363d] bg-[#0d1117] p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border ${
                isLive
                  ? 'border-[#238636] bg-[#238636]/20 text-[#3fb950]'
                  : 'border-[#30363d] bg-[#161b22] text-[#388bfd]'
              }`}
            >
              <AudioLines className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[10.5px] font-semibold text-[#e6edf3]">
                {isLive
                  ? speaking
                    ? 'Gemini Speaking · Live'
                    : muted
                      ? 'Mic Muted · Connected'
                      : 'Listening · Speak Now'
                  : isConnecting
                    ? 'Opening Live Audio Channel...'
                    : 'Gemini 3.8 Live Voice'}
              </p>
              <p className="font-mono text-[9.5px] text-[#8b949e]">
                {activeDivisionMeta.code} · {voice} · 16k/24k PCM
              </p>
            </div>
          </div>

          <label className="flex items-center gap-1.5 font-mono text-[10px] text-[#8b949e]">
            <span className="sr-only">Voice Persona</span>
            <select
              aria-label="Voice Persona"
              value={voice}
              disabled={isLive || isConnecting}
              onChange={(e) => setVoice(e.target.value as LiveVoiceName)}
              className="rounded border border-[#30363d] bg-[#161b22] px-1.5 py-1 font-mono text-[10px] text-[#e6edf3] focus:border-[#388bfd] focus:outline-none disabled:opacity-50"
            >
              {VOICE_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Real-time Audio Level Visualizer */}
        <div
          aria-hidden="true"
          className="mt-3 flex h-9 items-center justify-center gap-1.5 rounded-md border border-[#30363d]/80 bg-[#161b22] px-3"
        >
          {barMultipliers.map((mult, idx) => {
            const energy = isLive
              ? speaking
                ? 0.45 + ((idx % 3) * 0.18 + 0.15)
                : muted
                  ? 0.08
                  : Math.max(0.12, micLevel * mult)
              : 0.08;
            const scaleY = Math.min(1, Math.max(0.14, energy));
            return (
              <span
                key={idx}
                className={`h-6 w-1.5 rounded-full transition-transform duration-100 ${
                  speaking
                    ? 'bg-[#3fb950]'
                    : isLive && !muted
                      ? 'bg-[#388bfd]'
                      : 'bg-[#30363d]'
                }`}
                style={{ transform: `scaleY(${scaleY})` }}
              />
            );
          })}
        </div>

        {/* Primary Voice Controls */}
        <div className="mt-3 flex items-center gap-2">
          {isLive || isConnecting ? (
            <>
              <button
                type="button"
                onClick={stopSession}
                className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#da3633] px-3 py-1.5 font-display text-xs font-medium tracking-wider text-white uppercase transition-colors hover:bg-[#f85149]"
              >
                {isConnecting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isConnecting ? 'Cancel' : 'End Voice'}
              </button>
              <button
                type="button"
                disabled={!isLive}
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
                className={`inline-flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                  muted
                    ? 'border-[#f78166] bg-[#f78166]/15 text-[#f78166]'
                    : 'border-[#30363d] bg-[#161b22] text-[#e6edf3] hover:border-[#388bfd]'
                }`}
              >
                {muted ? (
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void startSession()}
              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#238636] px-3.5 py-2 font-display text-xs font-medium tracking-wider text-white uppercase transition-colors hover:bg-[#2ea043]"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              Start Live Voice Call
            </button>
          )}
        </div>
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

      {/* Live Transcript Thread */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] tracking-wider text-[#8b949e] uppercase">
          Live Audio Transcript
        </p>
        {transcripts.length > 0 && (
          <button
            type="button"
            onClick={clearTranscripts}
            className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] text-[#8b949e] hover:text-[#f78166]"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      <div
        ref={scrollRef}
        aria-live="polite"
        className="mt-1.5 flex-1 space-y-2 overflow-y-auto rounded-lg border border-[#30363d] bg-[#0d1117] p-3"
        style={{ maxHeight: '235px', minHeight: '165px' }}
      >
        {transcripts.length === 0 ? (
          <div className="space-y-2">
            <p className="text-xs leading-relaxed text-[#8b949e]">
              {isLive
                ? 'Microphone is active. Speak naturally—you can interrupt Gemini mid-sentence at any time, or tap a prompt below.'
                : 'Start a real-time spoken conversation with the E=TC² Gemini Live Engineer for instant triage, pricing, and troubleshooting.'}
            </p>
            {isLive && (
              <div className="space-y-1.5 pt-1">
                {VOICE_NUDGES.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendTextNudge(prompt)}
                    className="block w-full cursor-pointer rounded-md border border-[#30363d] bg-[#161b22] px-2.5 py-1.5 text-left text-[11px] text-[#e6edf3]/90 transition-colors hover:border-[#388bfd]"
                  >
                    “{prompt}”
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          transcripts.map((entry) => (
            <div
              key={entry.id}
              className={`rounded-md border px-2.5 py-2 text-xs leading-relaxed ${
                entry.role === 'user'
                  ? 'border-[#388bfd]/50 bg-[#388bfd]/10 text-[#e6edf3]'
                  : 'border-[#30363d] bg-[#161b22] text-[#e6edf3]'
              }`}
            >
              <span className="mb-0.5 flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-wider text-[#8b949e]">
                {entry.role === 'model' && (
                  <Volume2 className="h-2.5 w-2.5 text-[#3fb950]" aria-hidden="true" />
                )}
                {entry.role === 'user' ? 'You (Voice)' : `Gemini Live (${voice})`}
              </span>
              <p>{entry.text}</p>
            </div>
          ))
        )}
      </div>

      {/* Human Escalation Footer */}
      <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[10px]">
        {secretaryLive ? (
          <a
            href={SITE_CONFIG.secretaryPhoneHref}
            className="inline-flex items-center gap-1 text-[#3fb950] hover:underline"
          >
            <PhoneCall className="h-3 w-3" aria-hidden="true" />
            Human Desk Live: {SITE_CONFIG.secretaryPhoneDisplay}
          </a>
        ) : (
          <button
            type="button"
            onClick={onOpenStatusModal}
            className="inline-flex cursor-pointer items-center gap-1 text-[#d29922] hover:underline"
          >
            <PhoneCall className="h-3 w-3" aria-hidden="true" />
            Secretary Away · Schedule Callback →
          </button>
        )}
      </div>
    </div>
  );
}

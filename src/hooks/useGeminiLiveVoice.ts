import { useCallback, useEffect, useRef, useState } from 'react';
import type { DivisionId } from '../config/site';

export type LiveVoiceName = 'Zephyr' | 'Kore' | 'Puck' | 'Fenrir' | 'Charon';
export type LiveVoiceStatus = 'idle' | 'connecting' | 'live' | 'error';

export interface LiveTranscriptEntry {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface UseGeminiLiveVoiceOptions {
  activeDivision: DivisionId;
  secretaryLive: boolean;
}

function downsampleTo16k(input: Float32Array, inputSampleRate: number): Float32Array {
  if (inputSampleRate === 16000) return input;
  const ratio = inputSampleRate / 16000;
  const newLength = Math.max(1, Math.round(input.length / ratio));
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i += 1) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j += 1) {
      sum += input[j];
      count += 1;
    }
    result[i] = count > 0 ? sum / count : input[start] ?? 0;
  }
  return result;
}

function float32ToBase64Pcm16(float32: Float32Array): string {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    pcm16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(pcm16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm24kToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i += 1) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

export function useGeminiLiveVoice({
  activeDivision,
  secretaryLive,
}: UseGeminiLiveVoiceOptions) {
  const [status, setStatus] = useState<LiveVoiceStatus>('idle');
  const [voice, setVoice] = useState<LiveVoiceName>('Zephyr');
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [error, setError] = useState('');
  const [transcripts, setTranscripts] = useState<LiveTranscriptEntry[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const mutedRef = useRef(false);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const lastLevelUpdateRef = useRef(0);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const stopPlaybackQueue = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Already stopped
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setSpeaking(false);
  }, []);

  const schedulePcm24kChunk = useCallback((base64Audio: string) => {
    const outCtx = outputAudioCtxRef.current;
    if (!outCtx) return;

    if (outCtx.state === 'suspended') {
      void outCtx.resume();
    }

    const float32 = base64Pcm24kToFloat32(base64Audio);
    if (float32.length === 0) return;

    const buffer = outCtx.createBuffer(1, float32.length, 24000);
    buffer.copyToChannel(new Float32Array(float32), 0);

    const source = outCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outCtx.destination);

    const now = outCtx.currentTime;
    const startTime = Math.max(now + 0.015, nextStartTimeRef.current);
    nextStartTimeRef.current = startTime + buffer.duration;

    activeSourcesRef.current.add(source);
    setSpeaking(true);

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setSpeaking(false);
      }
    };

    source.start(startTime);
  }, []);

  const appendTranscript = useCallback((role: 'user' | 'model', chunk: string) => {
    const cleaned = chunk;
    if (!cleaned.trim()) return;
    setTranscripts((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === role) {
        const needsSpace =
          !last.text.endsWith(' ') && !cleaned.startsWith(' ') && !/^[.,!?;:'")\]]/.test(cleaned);
        return [
          ...prev.slice(0, -1),
          { ...last, text: `${last.text}${needsSpace ? ' ' : ''}${cleaned}` },
        ];
      }
      return [
        ...prev,
        {
          id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          text: cleaned.trimStart(),
        },
      ];
    });
  }, []);

  const teardown = useCallback(() => {
    stopPlaybackQueue();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore disconnect error
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      void inputAudioCtxRef.current.close();
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current) {
      void outputAudioCtxRef.current.close();
      outputAudioCtxRef.current = null;
    }

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify({ type: 'stop' }));
        } catch {
          // Ignore send on closing socket
        }
      }
      ws.close();
    }

    setMicLevel(0);
    setSpeaking(false);
  }, [stopPlaybackQueue]);

  const stopSession = useCallback(() => {
    teardown();
    setStatus('idle');
  }, [teardown]);

  const startSession = useCallback(async () => {
    if (status === 'connecting' || status === 'live') return;

    setError('');
    setStatus('connecting');

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone access is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;

      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const params = new URLSearchParams({
        division: activeDivision,
        voice,
        secretaryStatus: secretaryLive ? 'live' : 'offline',
      });
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live?${params.toString()}`);
      wsRef.current = ws;

      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      sourceNodeRef.current = source;
      processorRef.current = processor;

      // Connect through a zero-gain node so mic audio never echoes into speakers locally
      const silentGain = inputCtx.createGain();
      silentGain.gain.value = 0;
      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(inputCtx.destination);

      processor.onaudioprocess = (event) => {
        const socket = wsRef.current;
        if (!socket || socket.readyState !== WebSocket.OPEN || mutedRef.current) {
          if (mutedRef.current) {
            setMicLevel(0);
          }
          return;
        }

        const rawChannel = event.inputBuffer.getChannelData(0);

        // Compute real RMS mic level (throttled ~15fps to avoid excessive React renders)
        const now = performance.now();
        if (now - lastLevelUpdateRef.current > 65) {
          let sumSq = 0;
          for (let i = 0; i < rawChannel.length; i += 1) {
            sumSq += rawChannel[i] * rawChannel[i];
          }
          const rms = Math.sqrt(sumSq / rawChannel.length);
          setMicLevel(Math.min(1, rms * 5.5));
          lastLevelUpdateRef.current = now;
        }

        const pcm16k = downsampleTo16k(rawChannel, inputCtx.sampleRate);
        const base64 = float32ToBase64Pcm16(pcm16k);
        socket.send(JSON.stringify({ type: 'audio', data: base64 }));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            type?: string;
            data?: string;
            text?: string;
            error?: string;
          };

          if (msg.type === 'ready') {
            setStatus('live');
          } else if (msg.type === 'audio' && msg.data) {
            schedulePcm24kChunk(msg.data);
          } else if (msg.type === 'inputTranscript' && msg.text) {
            appendTranscript('user', msg.text);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            appendTranscript('model', msg.text);
          } else if (msg.type === 'interrupted') {
            stopPlaybackQueue();
          } else if (msg.type === 'error' && msg.error) {
            setError(msg.error);
            setStatus('error');
            teardown();
          } else if (msg.type === 'closed') {
            teardown();
            setStatus('idle');
          }
        } catch {
          // Ignore malformed WS message
        }
      };

      ws.onerror = () => {
        setError('Live voice connection interrupted. Please try reconnecting.');
        setStatus('error');
        teardown();
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          teardown();
          setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
        }
      };
    } catch (err) {
      const msg =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Allow mic access in your browser to start Live Voice.'
          : err instanceof Error
            ? err.message
            : 'Unable to start Gemini Live Voice session.';
      setError(msg);
      setStatus('error');
      teardown();
    }
  }, [
    activeDivision,
    appendTranscript,
    schedulePcm24kChunk,
    secretaryLive,
    status,
    stopPlaybackQueue,
    teardown,
    voice,
  ]);

  const sendTextNudge = useCallback(
    (text: string) => {
      const socket = wsRef.current;
      const trimmed = text.trim();
      if (!socket || socket.readyState !== WebSocket.OPEN || !trimmed) return;
      appendTranscript('user', trimmed);
      socket.send(JSON.stringify({ type: 'text', text: trimmed }));
    },
    [appendTranscript],
  );

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
  }, []);

  useEffect(() => {
    return () => {
      teardown();
    };
  }, [teardown]);

  return {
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
  };
}

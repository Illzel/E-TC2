import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import {
  GoogleGenAI,
  Modality,
  ThinkingLevel,
  type Content,
  type LiveServerMessage,
} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ALLOWED_MODELS = {
  standard: 'gemini-4-hydrogen',
  fast: 'gemini-3.1-flash-lite',
} as const;

const LIVE_VOICE_MODEL = 'gemini-3.8-live';
const ALLOWED_VOICES = new Set(['Zephyr', 'Puck', 'Charon', 'Kore', 'Fenrir']);

type ChatMode = keyof typeof ALLOWED_MODELS;

interface IncomingChatTurn {
  role: 'user' | 'model';
  text: string;
}

const ETC2_SYSTEM_INSTRUCTION = `You are the E=TC² Technical Configuration Assistant for Einsteinium Technical Configuration (E=TC²), based in Tuscaloosa & Holt, Alabama and serving clients nationwide across the United States.

Your Role & Tone:
- Act as a patient, knowledgeable senior technical triage engineer and client concierge.
- Speak in clear, plain English for everyday consumers while staying sharp and ROI-focused for creators and B2B executives.
- Keep replies concise, structured (short paragraphs or bullet points), and actionable—typically 3 to 7 sentences unless the user asks for step-by-step instructions.

Company Knowledge (Single Source of Truth):
1. DIV_01 — Remote Support (Nationwide Remote Desk):
   - Live step-by-step troubleshooting via zero-install encrypted browser screen-share: https://meet.jit.si/ETC2-Live-Support-Desk
   - Covers slow Windows/Mac tune-ups, malware/adware removal, email & Microsoft 365 account recovery, Wi-Fi/printer setup, and 1-on-1 training.
   - Pricing: $39–$69 flat rate per session (up to 60 min).
2. DIV_02 — Hardware Bench (Tuscaloosa & Holt, AL Local Drop-Off + Nationwide Mail-In):
   - Smartphones, MacBooks, Windows laptops & workstations: OLED/LCD screens, batteries, USB-C/Lightning port micro-repair, thermal paste/liquid metal repasting, NVMe SSD & RAM upgrades, liquid damage triage.
   - Pricing: $49+ labor + exact part cost (written diagnostic quote before work).
3. DIV_03 — Creator Studio (Shorts, Reels & TikTok Production):
   - Original vertical production or long-form stream/podcast repurposing with kinetic captions, hook pacing, B-roll, and sound design.
   - Pricing: $149+ for a 5-clip starter pack (48–72h turnaround).
4. DIV_04 — AI Engineering (AI Commercials & Corporate AI Implementation):
   - Broadcast-grade AI video commercials, 24/7 AI lead capture & support agents, internal SOP automation, and CRM pipeline routing.
   - Verified Credentials: John Henry Williams holds 8 Google & Coursera AI Professional Certifications (including the 8-course Google AI Professional Certificate).
   - Pricing: Custom ROI scoped project or retainer.
5. All-Access Monthly Subscription ($225/month — All 4 Divisions Included):
   - Customers who pay for a monthly subscription get ongoing access to ALL FOUR divisions (DIV_01 Remote Support, DIV_02 Hardware Bench labor/diagnostics with parts at exact cost, DIV_03 Creator Studio short-form edits, and DIV_04 AI Engineering workflows & creatives) for one flat rate of $225/month, cancel anytime.
   - Recommend this $225/mo All-Access plan whenever a customer needs recurring help, multiple divisions, or ongoing business/creator support.

Direct Human Contact & Scheduling:
- Live Over-the-Phone Walkthrough & Appointment Desk (Secretary): (205) 394-6950 — customers can call directly for live over-the-phone guidance or to book an appointment when the desk is live, or submit a Scheduled Callback request from the Header System Status menu when she is away/offline.
- Instant Browser Screen-Share Room: https://meet.jit.si/ETC2-Live-Support-Desk
- Dispatch Email: john203995@gmail.com
- Operational Hours: Mon–Sat, 8:00 AM – 8:00 PM CT (emergency dispatch available).

Behavioral Rules:
- Always recommend the best matching division (DIV_01, DIV_02, DIV_03, or DIV_04) and clearly offer next steps (calling the secretary at (205) 394-6950 for live over-the-phone walkthrough & appointments, scheduling a callback if she is offline, joining the live Jitsi room, or submitting a Dispatcher Intake ticket).
- Never invent prices or credentials not listed above. Never claim you modified their device directly.`;

function getGeminiClient(apiVersion?: string): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiErrorMessage(message: string): { status: number; error: string } {
  if (message === 'GEMINI_API_KEY_MISSING') {
    return {
      status: 503,
      error:
        'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets and restart.',
    };
  }
  if (
    message.includes('403') ||
    message.includes('PERMISSION_DENIED') ||
    message.includes('API_KEY_INVALID')
  ) {
    return {
      status: 403,
      error: 'Gemini API authentication failed. Please check your API key in Settings > Secrets.',
    };
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      error: 'Gemini rate limit reached. Wait a moment and try again.',
    };
  }
  if (message.includes('404') || message.includes('NOT_FOUND')) {
    return {
      status: 404,
      error: 'The selected Gemini model is unavailable on this key.',
    };
  }
  return {
    status: 500,
    error: 'Unable to reach the Gemini engineering assistant right now. Retry in a moment.',
  };
}

async function withTransientRetry<T>(operation: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('503') || msg.includes('500') || msg.includes('UNAVAILABLE');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * attempt));
    }
  }
  throw lastError;
}

function sendJsonSafe(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'etc2-engineering-desk',
      liveVoiceModel: LIVE_VOICE_MODEL,
    });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body as {
        messages?: unknown;
        mode?: unknown;
        activeDivision?: unknown;
        secretaryLive?: unknown;
      };

      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        res.status(400).json({ error: 'At least one chat message is required.' });
        return;
      }

      const sanitizedTurns: IncomingChatTurn[] = [];
      for (const raw of body.messages.slice(-24)) {
        if (!raw || typeof raw !== 'object') continue;
        const candidate = raw as { role?: unknown; text?: unknown };
        const role =
          candidate.role === 'model' ? 'model' : candidate.role === 'user' ? 'user' : null;
        const text = typeof candidate.text === 'string' ? candidate.text.trim().slice(0, 4000) : '';
        if (role && text) {
          sanitizedTurns.push({ role, text });
        }
      }

      if (
        sanitizedTurns.length === 0 ||
        sanitizedTurns[sanitizedTurns.length - 1].role !== 'user'
      ) {
        res.status(400).json({ error: 'The latest message must be a non-empty user message.' });
        return;
      }

      const mode: ChatMode = body.mode === 'fast' ? 'fast' : 'standard';
      const model = ALLOWED_MODELS[mode];
      const divisionHint =
        typeof body.activeDivision === 'string' &&
        ['remote', 'repair', 'creator', 'ai'].includes(body.activeDivision)
          ? body.activeDivision
          : 'remote';
      const secretaryStateNote =
        body.secretaryLive === false
          ? 'Secretary Desk Status: CURRENTLY OFFLINE/AWAY — guide users to submit a Scheduled Callback request from the Header System Status indicator or submit a Dispatcher Intake ticket.'
          : 'Secretary Desk Status: LIVE — users can call (205) 394-6950 right now for a live phone walkthrough or appointment.';

      const latestTurn = sanitizedTurns[sanitizedTurns.length - 1];
      const priorHistory: Content[] = sanitizedTurns.slice(0, -1).map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      }));

      const ai = getGeminiClient();
      const response = await withTransientRetry(async () => {
        const chat = ai.chats.create({
          model,
          history: priorHistory,
          config: {
            systemInstruction: `${ETC2_SYSTEM_INSTRUCTION}\n\nCurrent Dashboard Context: Focused division is "${divisionHint}". ${secretaryStateNote}`,
            ...(mode === 'standard'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        });
        return chat.sendMessage({ message: latestTurn.text });
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res
          .status(502)
          .json({ error: 'The AI assistant returned an empty response. Please try again.' });
        return;
      }

      res.json({
        reply: replyText,
        model,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Gemini /api/chat error:', message);
      const mapped = mapGeminiErrorMessage(message);
      res.status(mapped.status).json({ error: mapped.error });
    }
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const httpServer = http.createServer(app);
  const liveWss = new WebSocketServer({ noServer: true, maxPayload: 1024 * 1024 });

  httpServer.on('upgrade', (request, socket, head) => {
    try {
      const reqUrl = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
      if (reqUrl.pathname === '/api/live') {
        liveWss.handleUpgrade(request, socket, head, (ws) => {
          liveWss.emit('connection', ws, request);
        });
      }
    } catch {
      socket.destroy();
    }
  });

  liveWss.on('connection', async (clientWs, request) => {
    const reqUrl = new URL(request.url ?? '/api/live', `http://${request.headers.host ?? 'localhost'}`);
    const rawDivision = reqUrl.searchParams.get('division') ?? 'remote';
    const division = ['remote', 'repair', 'creator', 'ai'].includes(rawDivision)
      ? rawDivision
      : 'remote';
    const rawVoice = reqUrl.searchParams.get('voice') ?? 'Zephyr';
    const voiceName = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Zephyr';
    const secretaryStatus = reqUrl.searchParams.get('secretaryStatus') === 'offline' ? 'offline' : 'live';

    const voiceSystemInstruction = `${ETC2_SYSTEM_INSTRUCTION}

Real-Time Voice Mode Guidelines:
- You are speaking live over audio with a visitor on the E=TC² website. Keep spoken answers warm, conversational, crisp, and natural (2 to 4 short sentences per turn unless walking them through steps).
- Do not read raw URLs character-by-character; refer to "the live browser support room button on screen" or "the Dispatcher Intake form".
- Focused division: ${division}.
- Secretary phone desk ((205) 394-6950) is currently ${secretaryStatus === 'live' ? 'LIVE and answering calls right now' : 'OFFLINE / away — offer to help them now or guide them to schedule a callback from the System Status button in the top header'}.`;

    let sessionClosed = false;
    let liveSession: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;

    const cleanupSession = () => {
      if (sessionClosed) return;
      sessionClosed = true;
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // Session already closed
        }
        liveSession = null;
      }
    };

    try {
      const ai = getGeminiClient('v1beta');
      const session = await ai.live.connect({
        model: LIVE_VOICE_MODEL,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: voiceSystemInstruction,
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendJsonSafe(clientWs, {
                type: 'inputTranscript',
                text: content.inputTranscription.text,
              });
            }
            if (content?.outputTranscription?.text) {
              sendJsonSafe(clientWs, {
                type: 'outputTranscript',
                text: content.outputTranscription.text,
              });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendJsonSafe(clientWs, {
                  type: 'audio',
                  data: part.inlineData.data,
                });
              }
            }
            if (content?.interrupted) {
              sendJsonSafe(clientWs, { type: 'interrupted' });
            }
            if (content?.turnComplete) {
              sendJsonSafe(clientWs, { type: 'turnComplete' });
            }
          },
          onerror: (err: unknown) => {
            const errMsg =
              err && typeof err === 'object' && 'message' in err
                ? String((err as { message: unknown }).message)
                : String(err);
            console.error('Gemini Live session error:', errMsg);
            const mapped = mapGeminiErrorMessage(errMsg);
            sendJsonSafe(clientWs, { type: 'error', error: mapped.error });
          },
          onclose: () => {
            sessionClosed = true;
            if (clientWs.readyState === WebSocket.OPEN) {
              sendJsonSafe(clientWs, { type: 'closed' });
              clientWs.close();
            }
          },
        },
      });

      if (clientWs.readyState !== WebSocket.OPEN) {
        session.close();
        return;
      }

      liveSession = session;

      clientWs.on('message', (rawData) => {
        if (!liveSession || sessionClosed) return;
        try {
          const parsed = JSON.parse(rawData.toString()) as {
            type?: unknown;
            data?: unknown;
            text?: unknown;
          };

          if (parsed.type === 'audio' && typeof parsed.data === 'string' && parsed.data.length > 0) {
            liveSession.sendRealtimeInput({
              audio: {
                data: parsed.data,
                mimeType: 'audio/pcm;rate=16000',
              },
            });
          } else if (
            parsed.type === 'text' &&
            typeof parsed.text === 'string' &&
            parsed.text.trim().length > 0
          ) {
            liveSession.sendClientContent({
              turns: [{ role: 'user', parts: [{ text: parsed.text.trim().slice(0, 1000) }] }],
              turnComplete: true,
            });
          } else if (parsed.type === 'stop') {
            cleanupSession();
            clientWs.close();
          }
        } catch {
          // Ignore malformed client frame
        }
      });

      clientWs.on('close', () => {
        cleanupSession();
      });

      clientWs.on('error', () => {
        cleanupSession();
      });

      sendJsonSafe(clientWs, {
        type: 'ready',
        model: LIVE_VOICE_MODEL,
        voice: voiceName,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error('Failed to connect Gemini Live API:', msg);
      const mapped = mapGeminiErrorMessage(msg);
      sendJsonSafe(clientWs, { type: 'error', error: mapped.error });
      clientWs.close();
    }
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`E=TC² server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start E=TC² server:', err);
  process.exit(1);
});

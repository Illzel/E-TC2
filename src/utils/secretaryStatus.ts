import type { DivisionId } from '../config/site';
import type { DeskStatusMode } from './blueprintValidators';
import { getDivisionDisplayName } from './dispatch';

export const CALLBACK_WINDOW_OPTIONS = [
  'Next Available (Mon–Sat 8:00 AM CT)',
  'Morning (8:00 AM – 12:00 PM CT)',
  'Afternoon (12:00 PM – 5:00 PM CT)',
  'Evening (5:00 PM – 8:00 PM CT)',
] as const;

export interface SecretaryAvailability {
  readonly isLive: boolean;
  readonly mode: DeskStatusMode;
  readonly centralTimeLabel: string;
  readonly summaryLabel: string;
  readonly scheduleHint: string;
}

interface CentralDateParts {
  weekday: string;
  hour: number;
  minute: number;
  year: string;
  month: string;
  day: string;
}

function getCentralDateParts(now: Date): CentralDateParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const lookup = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';

  const rawHour = Number(lookup('hour'));
  return {
    weekday: lookup('weekday'),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(lookup('minute')),
    year: lookup('year'),
    month: lookup('month'),
    day: lookup('day'),
  };
}

export function formatCentralTime(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(now);
}

/**
 * Standard E=TC² secretary desk hours: Mon–Sat, 8:00 AM – 8:00 PM Central Time.
 */
export function isWithinSecretaryBusinessHours(now: Date = new Date()): boolean {
  const ct = getCentralDateParts(now);
  if (ct.weekday === 'Sun') return false;
  return ct.hour >= 8 && ct.hour < 20;
}

export function resolveSecretaryAvailability(
  mode: DeskStatusMode,
  now: Date = new Date(),
  customNote?: string,
): SecretaryAvailability {
  const centralTimeLabel = formatCentralTime(now);
  const autoLive = isWithinSecretaryBusinessHours(now);
  const isLive = mode === 'live' ? true : mode === 'offline' ? false : autoLive;

  const trimmedNote = customNote?.trim();

  if (isLive) {
    return {
      isLive: true,
      mode,
      centralTimeLabel,
      summaryLabel:
        trimmedNote ||
        (mode === 'live'
          ? 'Secretary desk manually set Live for direct phone walkthroughs.'
          : 'Secretary desk is open for live phone walkthroughs & appointment booking.'),
      scheduleHint: 'Mon–Sat · 8:00 AM – 8:00 PM CT',
    };
  }

  return {
    isLive: false,
    mode,
    centralTimeLabel,
    summaryLabel:
      trimmedNote ||
      (mode === 'offline'
        ? 'Secretary is currently away from the phone desk. Schedule a callback below.'
        : 'Outside live phone hours (Mon–Sat, 8:00 AM – 8:00 PM CT). Schedule a callback below.'),
    scheduleHint: 'Next open desk window: Mon–Sat 8:00 AM CT',
  };
}

export function getDefaultCallbackDate(now: Date = new Date()): string {
  const ct = getCentralDateParts(now);
  const baseDate = new Date(Date.UTC(Number(ct.year), Number(ct.month) - 1, Number(ct.day), 12));

  // If it's Sunday or after 7 PM CT, default to next open business day
  if (ct.weekday === 'Sun' || ct.hour >= 19) {
    baseDate.setUTCDate(baseDate.getUTCDate() + 1);
    if (baseDate.getUTCDay() === 0) {
      baseDate.setUTCDate(baseDate.getUTCDate() + 1);
    }
  }

  const yyyy = baseDate.getUTCFullYear();
  const mm = String(baseDate.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(baseDate.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function buildCallbackId(): string {
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `ETC2-CBK-${suffix}`;
}

export function buildCallbackMailtoHref(input: {
  callbackCode: string;
  supportEmail: string;
  fullName: string;
  phone: string;
  email?: string;
  division: DivisionId;
  preferredDate: string;
  preferredWindow: string;
  notes?: string;
}): string {
  const subject = `[${input.callbackCode}] Scheduled Callback Request — ${getDivisionDisplayName(input.division)}`;
  const lines = [
    `Callback Reference: ${input.callbackCode}`,
    `Division: ${getDivisionDisplayName(input.division)}`,
    `Client Name: ${input.fullName.trim()}`,
    `Callback Phone: ${input.phone.trim()}`,
    input.email?.trim() ? `Client Email: ${input.email.trim()}` : null,
    `Preferred Date: ${input.preferredDate}`,
    `Preferred Window: ${input.preferredWindow}`,
    '',
    'Notes:',
    input.notes?.trim() || 'Requested a phone walkthrough / appointment callback.',
  ].filter((line): line is string => line !== null);

  return `mailto:${encodeURIComponent(input.supportEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

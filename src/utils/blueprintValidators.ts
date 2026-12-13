import type { DivisionId } from '../config/site';

/**
 * Verbatim constants synced with firebase-blueprint.json and firestore.rules
 * so every outgoing Firestore mutation adheres programmatically to schema bounds.
 */
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  ticketCodePattern: /^ETC2-[A-Z]{3}-[0-9]{6}$/,
  ticketCodeMinLength: 12,
  ticketCodeMaxLength: 32,
  displayNameMaxLength: 120,
  emailMaxLength: 254,
  photoURLMaxLength: 512,
  fullNameMaxLength: 120,
  phoneMaxLength: 40,
  trackSummaryMaxLength: 500,
  projectDetailsMaxLength: 2000,
  chatTextMaxLength: 8000,
  modelNameMaxLength: 64,
  statusNoteMaxLength: 200,
  callbackCodePattern: /^ETC2-CBK-[0-9]{6}$/,
  callbackCodeMinLength: 12,
  callbackCodeMaxLength: 32,
  phoneMinLength: 7,
  preferredDatePattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  preferredWindowMaxLength: 80,
  callbackNotesMaxLength: 1000,
} as const;

export const ALLOWED_DIVISIONS: readonly DivisionId[] = ['remote', 'repair', 'creator', 'ai'];
export const ALLOWED_TICKET_STATUSES = ['submitted', 'in_review', 'resolved'] as const;
export const ALLOWED_DESK_MODES = ['auto', 'live', 'offline'] as const;
export const ALLOWED_CALLBACK_STATUSES = ['scheduled', 'completed', 'cancelled'] as const;
export type TicketStatus = (typeof ALLOWED_TICKET_STATUSES)[number];
export type DeskStatusMode = (typeof ALLOWED_DESK_MODES)[number];
export type CallbackStatus = (typeof ALLOWED_CALLBACK_STATUSES)[number];
export type ChatSpeakerRole = 'user' | 'model';

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isValidFirestoreId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= BLUEPRINT_LIMITS.idMaxLength &&
    BLUEPRINT_LIMITS.idPattern.test(id)
  );
}

export interface SanitizedUserProfilePayload {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'client';
}

export function sanitizeUserProfilePayload(input: {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
}): SanitizedUserProfilePayload {
  const payload: SanitizedUserProfilePayload = {
    uid: clampString(input.uid, BLUEPRINT_LIMITS.idMaxLength),
    email: clampString(input.email || 'client@einsteinium.local', BLUEPRINT_LIMITS.emailMaxLength),
    displayName: clampString(input.displayName || 'E=TC² Client', BLUEPRINT_LIMITS.displayNameMaxLength),
    role: 'client',
  };
  if (input.photoURL && input.photoURL.trim().length > 0) {
    payload.photoURL = clampString(input.photoURL, BLUEPRINT_LIMITS.photoURLMaxLength);
  }
  return payload;
}

export interface SanitizedTicketPayload {
  userId: string;
  ticketCode: string;
  division: DivisionId;
  fullName: string;
  email: string;
  phone?: string;
  trackSummary: string;
  projectDetails: string;
  status: 'submitted';
}

export function sanitizeTicketPayload(input: {
  userId: string;
  ticketCode: string;
  division: DivisionId;
  fullName: string;
  email: string;
  phone?: string;
  trackSummary: string;
  projectDetails: string;
}): SanitizedTicketPayload {
  const payload: SanitizedTicketPayload = {
    userId: clampString(input.userId, BLUEPRINT_LIMITS.idMaxLength),
    ticketCode: clampString(input.ticketCode, BLUEPRINT_LIMITS.ticketCodeMaxLength),
    division: ALLOWED_DIVISIONS.includes(input.division) ? input.division : 'remote',
    fullName: clampString(input.fullName, BLUEPRINT_LIMITS.fullNameMaxLength),
    email: clampString(input.email, BLUEPRINT_LIMITS.emailMaxLength),
    trackSummary: clampString(input.trackSummary || 'Standard Track', BLUEPRINT_LIMITS.trackSummaryMaxLength),
    projectDetails: clampString(input.projectDetails, BLUEPRINT_LIMITS.projectDetailsMaxLength),
    status: 'submitted',
  };
  if (input.phone && input.phone.trim().length > 0) {
    payload.phone = clampString(input.phone, BLUEPRINT_LIMITS.phoneMaxLength);
  }
  return payload;
}

export interface SanitizedChatMessagePayload {
  userId: string;
  role: ChatSpeakerRole;
  text: string;
  model?: string;
  divisionContext: DivisionId;
}

export function sanitizeChatMessagePayload(input: {
  userId: string;
  role: ChatSpeakerRole;
  text: string;
  model?: string;
  divisionContext: DivisionId;
}): SanitizedChatMessagePayload {
  const payload: SanitizedChatMessagePayload = {
    userId: clampString(input.userId, BLUEPRINT_LIMITS.idMaxLength),
    role: input.role === 'model' ? 'model' : 'user',
    text: clampString(input.text, BLUEPRINT_LIMITS.chatTextMaxLength),
    divisionContext: ALLOWED_DIVISIONS.includes(input.divisionContext)
      ? input.divisionContext
      : 'remote',
  };
  if (input.model && input.model.trim().length > 0) {
    payload.model = clampString(input.model, BLUEPRINT_LIMITS.modelNameMaxLength);
  }
  return payload;
}

export interface SanitizedDeskStatusPayload {
  mode: DeskStatusMode;
  statusNote?: string;
}

export function sanitizeDeskStatusPayload(input: {
  mode: DeskStatusMode;
  statusNote?: string;
}): SanitizedDeskStatusPayload {
  const payload: SanitizedDeskStatusPayload = {
    mode: ALLOWED_DESK_MODES.includes(input.mode) ? input.mode : 'auto',
  };
  if (input.statusNote && input.statusNote.trim().length > 0) {
    payload.statusNote = clampString(input.statusNote, BLUEPRINT_LIMITS.statusNoteMaxLength);
  }
  return payload;
}

export interface SanitizedCallbackPayload {
  userId: string;
  callbackCode: string;
  division: DivisionId;
  fullName: string;
  phone: string;
  email?: string;
  preferredDate: string;
  preferredWindow: string;
  notes?: string;
  status: 'scheduled';
}

export function sanitizeCallbackPayload(input: {
  userId: string;
  callbackCode: string;
  division: DivisionId;
  fullName: string;
  phone: string;
  email?: string;
  preferredDate: string;
  preferredWindow: string;
  notes?: string;
}): SanitizedCallbackPayload {
  const payload: SanitizedCallbackPayload = {
    userId: clampString(input.userId, BLUEPRINT_LIMITS.idMaxLength),
    callbackCode: clampString(input.callbackCode, BLUEPRINT_LIMITS.callbackCodeMaxLength),
    division: ALLOWED_DIVISIONS.includes(input.division) ? input.division : 'remote',
    fullName: clampString(input.fullName, BLUEPRINT_LIMITS.fullNameMaxLength),
    phone: clampString(input.phone, BLUEPRINT_LIMITS.phoneMaxLength),
    preferredDate: clampString(input.preferredDate, 10),
    preferredWindow: clampString(input.preferredWindow, BLUEPRINT_LIMITS.preferredWindowMaxLength),
    status: 'scheduled',
  };
  if (input.email && input.email.trim().length > 0) {
    payload.email = clampString(input.email, BLUEPRINT_LIMITS.emailMaxLength);
  }
  if (input.notes && input.notes.trim().length > 0) {
    payload.notes = clampString(input.notes, BLUEPRINT_LIMITS.callbackNotesMaxLength);
  }
  return payload;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  BLUEPRINT_LIMITS,
  isValidFirestoreId,
  sanitizeCallbackPayload,
  sanitizeChatMessagePayload,
  sanitizeDeskStatusPayload,
  sanitizeTicketPayload,
  sanitizeUserProfilePayload,
} from './src/utils/blueprintValidators.ts';

const rulesPath = fs.existsSync('DRAFT_firestore.rules') ? 'DRAFT_firestore.rules' : 'firestore.rules';
const rulesContent = fs.readFileSync(rulesPath, 'utf8');

test('Dirty Dozen #1 & #2: Rules enforce global deny-all, verified writes, and owner-only PII reads', () => {
  assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.doesNotMatch(rulesContent, /allow read:\s*if isSignedIn\(\)/);
  assert.match(rulesContent, /match \/users\/\{userId\}[\s\S]*allow list: if false;/);
});

test('Dirty Dozen #3, #4, #5: Rules block identity spoofing, self-assigned roles, and shadow fields', () => {
  assert.match(rulesContent, /data\.role is string && data\.role == 'client'/);
  assert.match(rulesContent, /data\.keys\(\)\.hasOnly\(\['uid', 'email', 'displayName', 'photoURL', 'role', 'createdAt', 'updatedAt'\]\)/);
  assert.match(rulesContent, /data\.userId is string && data\.userId == request\.auth\.uid/);
});

test('Dirty Dozen #6, #7, #8: Rules enforce parent Master Gate, ID regex guard, and string size caps', () => {
  assert.match(rulesContent, /parentUserExists\(userId\)/);
  assert.match(rulesContent, /id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/);
  assert.match(rulesContent, /data\.projectDetails\.size\(\) <= 2000/);
  assert.match(rulesContent, /data\.text\.size\(\) <= 8000/);
  assert.equal(isValidFirestoreId('valid-id_123'), true);
  assert.equal(isValidFirestoreId('bad$id/..'), false);
  assert.equal(isValidFirestoreId('a'.repeat(129)), false);
});

test('Dirty Dozen #9, #10, #11, #12: Rules enforce server timestamps, immutability, terminal lock, and append-only chat', () => {
  assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesContent, /existing\(\)\.status != 'resolved'/);
  assert.match(rulesContent, /incoming\(\)\.ticketCode == existing\(\)\.ticketCode/);
  assert.match(rulesContent, /match \/chatMessages\/\{messageId\}[\s\S]*allow update: if false;/);
});

test('DeskStatus & ScheduledCallback rules enforce verified admin writes, zero PII leak, and callback terminal locking', () => {
  assert.match(rulesContent, /function isAdmin\(\)\s*\{\s*return isVerifiedUser\(\) && request\.auth\.token\.email == 'john203995@gmail\.com';\s*\}/);
  assert.match(rulesContent, /match \/deskStatus\/\{statusId\}[\s\S]*allow list: if false;/);
  assert.match(rulesContent, /match \/deskStatus\/\{statusId\}[\s\S]*allow create: if isAdmin\(\)/);
  assert.match(rulesContent, /match \/deskStatus\/\{statusId\}[\s\S]*allow delete: if false;/);
  assert.match(rulesContent, /match \/callbacks\/\{callbackId\}[\s\S]*existing\(\)\.status == 'scheduled'/);
  assert.match(rulesContent, /data\.callbackCode\.matches\('\^ETC2-CBK-\[0-9\]\{6\}\$'\)/);
});

test('Defensive client payload sanitizers enforce verbatim blueprint limits', () => {
  const profile = sanitizeUserProfilePayload({
    uid: 'user_123',
    email: 'client@example.com',
    displayName: 'A'.repeat(200),
    photoURL: '',
  });
  assert.equal(profile.role, 'client');
  assert.equal(profile.displayName.length, BLUEPRINT_LIMITS.displayNameMaxLength);
  assert.equal('photoURL' in profile, false);

  const ticket = sanitizeTicketPayload({
    userId: 'user_123',
    ticketCode: 'ETC2-REM-123456',
    division: 'remote',
    fullName: 'Jordan Vance',
    email: 'jordan@example.com',
    phone: '',
    trackSummary: 'Windows PC',
    projectDetails: 'X'.repeat(2500),
  });
  assert.equal(ticket.projectDetails.length, BLUEPRINT_LIMITS.projectDetailsMaxLength);
  assert.equal(ticket.status, 'submitted');
  assert.equal('phone' in ticket, false);

  const msg = sanitizeChatMessagePayload({
    userId: 'user_123',
    role: 'model',
    text: 'Y'.repeat(9000),
    model: 'gemini-4-hydrogen',
    divisionContext: 'ai',
  });
  assert.equal(msg.text.length, BLUEPRINT_LIMITS.chatTextMaxLength);
  assert.equal(msg.model, 'gemini-4-hydrogen');

  const desk = sanitizeDeskStatusPayload({
    mode: 'offline',
    statusNote: 'Z'.repeat(300),
  });
  assert.equal(desk.mode, 'offline');
  assert.equal(desk.statusNote?.length, BLUEPRINT_LIMITS.statusNoteMaxLength);

  const callback = sanitizeCallbackPayload({
    userId: 'user_123',
    callbackCode: 'ETC2-CBK-654321',
    division: 'repair',
    fullName: 'Taylor Brooks',
    phone: '(205) 555-0192',
    email: '',
    preferredDate: '2026-11-25',
    preferredWindow: 'Morning (8:00 AM – 12:00 PM CT)',
    notes: 'N'.repeat(1500),
  });
  assert.equal(callback.status, 'scheduled');
  assert.equal(callback.notes?.length, BLUEPRINT_LIMITS.callbackNotesMaxLength);
  assert.equal('email' in callback, false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCallbackId,
  buildCallbackMailtoHref,
  getDefaultCallbackDate,
  isWithinSecretaryBusinessHours,
  resolveSecretaryAvailability,
} from './secretaryStatus.ts';

test('isWithinSecretaryBusinessHours evaluates Mon-Sat 8:00 AM - 8:00 PM Central Time accurately', () => {
  // Tuesday 2026-11-24 10:00 AM CST = 16:00 UTC -> Live
  assert.equal(isWithinSecretaryBusinessHours(new Date('2026-11-24T16:00:00Z')), true);

  // Tuesday 2026-11-24 9:30 PM CST = 2026-11-25 03:30 UTC -> Offline
  assert.equal(isWithinSecretaryBusinessHours(new Date('2026-11-25T03:30:00Z')), false);

  // Sunday 2026-11-22 12:00 PM CST = 18:00 UTC -> Offline
  assert.equal(isWithinSecretaryBusinessHours(new Date('2026-11-22T18:00:00Z')), false);
});

test('resolveSecretaryAvailability honors manual live/offline Firestore overrides and custom note', () => {
  const afterHoursUtc = new Date('2026-11-25T04:00:00Z'); // 10 PM CT (normally offline)
  const forcedLive = resolveSecretaryAvailability('live', afterHoursUtc, 'Late night support open');
  assert.equal(forcedLive.isLive, true);
  assert.equal(forcedLive.summaryLabel, 'Late night support open');

  const businessHoursUtc = new Date('2026-11-24T17:00:00Z'); // 11 AM CT (normally live)
  const forcedOffline = resolveSecretaryAvailability('offline', businessHoursUtc, 'Back at 2 PM CT');
  assert.equal(forcedOffline.isLive, false);
  assert.equal(forcedOffline.summaryLabel, 'Back at 2 PM CT');
});

test('buildCallbackId and buildCallbackMailtoHref match blueprint pattern and include details', () => {
  const code = buildCallbackId();
  assert.match(code, /^ETC2-CBK-[0-9]{6}$/);

  const date = getDefaultCallbackDate(new Date('2026-11-24T17:00:00Z'));
  assert.match(date, /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/);

  const href = buildCallbackMailtoHref({
    callbackCode: code,
    supportEmail: 'john203995@gmail.com',
    fullName: 'Jordan Vance',
    phone: '(205) 555-0199',
    division: 'remote',
    preferredDate: date,
    preferredWindow: 'Morning (8:00 AM – 12:00 PM CT)',
    notes: 'Wi-Fi router setup',
  });
  assert.ok(href.startsWith('mailto:john203995%40gmail.com?subject='));
  assert.ok(href.includes(encodeURIComponent(code)));
});

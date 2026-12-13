import test from 'node:test';
import assert from 'node:assert/strict';
import { searchSiteIndex } from './siteSearch.ts';

test('searchSiteIndex returns curated featured items on empty query', () => {
  const results = searchSiteIndex('');
  assert.ok(results.length >= 4);
  assert.ok(results.some((r) => r.id === 'contact-secretary-phone'));
  assert.ok(results.some((r) => r.id === 'division-remote'));
});

test('searchSiteIndex finds secretary phone by partial or full number and contact terms', () => {
  const byDigits = searchSiteIndex('205-454-5481');
  assert.equal(byDigits[0]?.id, 'contact-secretary-phone');

  const byCallback = searchSiteIndex('callback offline');
  assert.ok(byCallback.some((r) => r.id === 'contact-callback'));
});

test('searchSiteIndex finds specific hardware repair and remote support services', () => {
  const usbRepair = searchSiteIndex('USB-C port');
  assert.ok(usbRepair.length > 0);
  assert.equal(usbRepair[0]?.action.type, 'division');
  if (usbRepair[0]?.action.type === 'division') {
    assert.equal(usbRepair[0].action.divisionId, 'repair');
  }

  const malware = searchSiteIndex('malware');
  assert.ok(malware.length > 0);
  assert.equal(malware[0]?.action.type, 'division');
  if (malware[0]?.action.type === 'division') {
    assert.equal(malware[0].action.divisionId, 'remote');
  }
});

test('searchSiteIndex finds pricing tiers and verified AI certifications by code', () => {
  const pricing = searchSiteIndex('$149 shorts');
  assert.ok(pricing.some((r) => r.category === 'pricing'));

  const cert = searchSiteIndex('ZRFTWL3MFHQL');
  assert.equal(cert[0]?.category, 'certification');
  assert.equal(cert[0]?.action.type, 'certification');
});

test('searchSiteIndex returns empty array when no records match', () => {
  const none = searchSiteIndex('zzzz-nonexistent-query-999');
  assert.equal(none.length, 0);
});

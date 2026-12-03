import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeInvoiceTax, invoiceNumber } from './invoice';

test('Maharashtra customer gets CGST + SGST on 18% inclusive total', () => {
  const t = computeInvoiceTax(118, 'Maharashtra');
  assert.deepEqual([t.taxable, t.cgst, t.sgst, t.igst], [100, 9, 9, 0]);
});
test('Other state customer gets IGST', () => {
  const t = computeInvoiceTax(2326, 'Rajasthan', 355);
  assert.deepEqual([t.taxable, t.cgst, t.igst], [1971, 0, 355]);
});
test('Invoice number uses Indian financial year', () => {
  assert.equal(invoiceNumber('e42cd17d-aaaa', '2026-03-31T10:00:00Z'), 'VS/2025-26/E42CD17D');
  assert.equal(invoiceNumber('e42cd17d-aaaa', '2026-12-03T10:00:00Z'), 'VS/2026-27/E42CD17D');
});

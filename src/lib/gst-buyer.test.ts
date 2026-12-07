import { test } from "node:test";
import assert from "node:assert/strict";
import { gstInvoiceError, gstinState, isValidGstin } from "./gst-buyer";
import { computeInvoiceTax } from "./invoice";

test("valid GSTIN accepted, state from first two digits", () => {
  assert.equal(isValidGstin("27aalcv3345h1z2"), true);
  assert.equal(gstinState("29AABCA1234F1Z5"), "Karnataka");
  assert.equal(isValidGstin("27AALCV3345H1Z"), false);
});
test("company details required once requested", () => {
  assert.equal(gstInvoiceError(null), null);
  assert.ok(gstInvoiceError({ company_name: "", gstin: "27AALCV3345H1Z2", billing_address: "Some long address" }));
  assert.equal(gstInvoiceError({ company_name: "Acme", gstin: "27AALCV3345H1Z2", billing_address: "123 Tech Park, Pune" }), null);
});
test("Maharashtra GSTIN gives CGST+SGST, other state IGST", () => {
  assert.equal(computeInvoiceTax(118, gstinState("27AALCV3345H1Z2")).intraState, true);
  assert.equal(computeInvoiceTax(118, gstinState("29AABCA1234F1Z5")).intraState, false);
});

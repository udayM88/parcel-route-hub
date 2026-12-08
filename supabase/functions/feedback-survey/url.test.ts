import { describe, expect, it } from "bun:test";
import {
  canonicalFeedbackOrigin,
  feedbackDeliveryBaseUrl,
  safeBaseUrl,
} from "./url";

describe("feedback invitation URLs", () => {
  it("allows localhost only for local link previews", () => {
    expect(safeBaseUrl("http://127.0.0.1:8080/admin/analytics")).toBe(
      "http://127.0.0.1:8080",
    );
    expect(safeBaseUrl("http://localhost:4173")).toBe(
      "http://localhost:4173",
    );
  });

  it("always uses a public HTTPS origin for delivered messages", () => {
    expect(feedbackDeliveryBaseUrl("http://127.0.0.1:8080")).toBe(
      canonicalFeedbackOrigin,
    );
    expect(feedbackDeliveryBaseUrl("http://localhost:4173")).toBe(
      canonicalFeedbackOrigin,
    );
    expect(feedbackDeliveryBaseUrl("https://feedback.viasetu.com/path")).toBe(
      "https://feedback.viasetu.com",
    );
  });

  it("fails closed to the canonical site for invalid configuration", () => {
    expect(feedbackDeliveryBaseUrl("javascript:alert(1)")).toBe(
      canonicalFeedbackOrigin,
    );
    expect(feedbackDeliveryBaseUrl(undefined)).toBe(canonicalFeedbackOrigin);
  });
});

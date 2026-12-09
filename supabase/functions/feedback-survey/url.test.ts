import { describe, expect, it } from "bun:test";
import {
  canonicalFeedbackOrigin,
  canonicalFeedbackSmsOrigin,
  feedbackDeliveryBaseUrl,
  feedbackSmsInvitationUrl,
  feedbackSmsVariableMaxLength,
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

  it("keeps the DLT variable at the provider's 40-character limit", () => {
    const token = "AbCd12345678901234";
    const link = feedbackSmsInvitationUrl(token);

    expect(link).toBe(`${canonicalFeedbackSmsOrigin}/f/${token}`);
    expect(link.length).toBe(feedbackSmsVariableMaxLength);
  });

  it("rejects an SMS link that the provider would truncate", () => {
    expect(() => feedbackSmsInvitationUrl("A".repeat(19))).toThrow(
      "sms_link_too_long",
    );
  });
});

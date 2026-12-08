import { describe, expect, test } from "bun:test";
import { formatMaskedContact } from "./contact-mask";

describe("formatMaskedContact", () => {
  test("renders ASCII-safe masks as bullets", () => {
    expect(formatMaskedContact("******3222")).toBe("••••••3222");
    expect(formatMaskedContact("a******@example.com")).toBe("a••••••@example.com");
  });

  test("repairs masks returned by older mojibake deployments", () => {
    expect(formatMaskedContact("â€¢â€¢â€¢3222")).toBe("•••3222");
    expect(formatMaskedContact("â€”")).toBe("—");
  });

  test("uses an em dash for missing contacts", () => {
    expect(formatMaskedContact("--")).toBe("—");
    expect(formatMaskedContact(null)).toBe("—");
  });
});

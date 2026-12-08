import { describe, expect, test } from "bun:test";
import { parseFeedbackAudienceRows } from "./feedback-audience-import";

const bookings = [
  "11111111-1111-4111-8111-aaaaaaaa1234",
  "22222222-2222-4222-8222-bbbbbbbb5678",
];

describe("feedback audience spreadsheet import", () => {
  test("accepts human-readable headers and full order IDs", () => {
    const result = parseFeedbackAudienceRows(
      [{ "Order ID": bookings[0], "Customer Name": "Example" }],
      bookings,
    );
    expect(result.bookingIds).toEqual([bookings[0]]);
    expect(result.invalidReferences).toEqual([]);
  });

  test("accepts the short order reference shown in the dashboard", () => {
    const result = parseFeedbackAudienceRows(
      [{ "Order Reference": "#AAAA1234" }],
      bookings,
    );
    expect(result.bookingIds).toEqual([bookings[0]]);
  });

  test("deduplicates matches and reports unknown orders", () => {
    const result = parseFeedbackAudienceRows(
      [
        { "Booking Reference": "BBBB5678" },
        { "Booking Reference": bookings[1] },
        { "Booking Reference": "UNKNOWN" },
      ],
      bookings,
    );
    expect(result.bookingIds).toEqual([bookings[1]]);
    expect(result.duplicateRows).toBe(1);
    expect(result.invalidReferences).toEqual(["unknown"]);
  });

  test("rejects machine-only or ambiguous header names", () => {
    expect(() =>
      parseFeedbackAudienceRows([{ id: bookings[0] }], bookings),
    ).toThrow('"Order ID"');
  });
});

export type FeedbackAudienceImportResult = {
  bookingIds: string[];
  duplicateRows: number;
  invalidReferences: string[];
  rowCount: number;
};
const orderHeaderNames = new Set([
  "order id",
  "order reference",
  "order number",
  "booking id",
  "booking reference",
]);

const normalizeHeader = (value: string) =>
  value.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");

const normalizeReference = (value: unknown) =>
  String(value ?? "")
    .trim()
    .replace(/^#/, "")
    .toLowerCase();
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const parseFeedbackAudienceRows = (
  rows: Record<string, unknown>[],
  validBookingIds: string[],
): FeedbackAudienceImportResult => {
  if (!rows.length)
    return {
      bookingIds: [],
      duplicateRows: 0,
      invalidReferences: [],
      rowCount: 0,
    };

  const header = Object.keys(rows[0]).find((key) =>
    orderHeaderNames.has(normalizeHeader(key)),
  );
  if (!header)
    throw new Error(
      'Add a human-readable "Order ID" or "Order Reference" column.',
    );

  const fullLookup = new Map(
    validBookingIds.map((id) => [id.toLowerCase(), id] as const),
  );
  const shortLookup = new Map<string, string | null>();
  for (const id of validBookingIds) {
    const short = id.slice(-8).toLowerCase();
    shortLookup.set(short, shortLookup.has(short) ? null : id);
  }

  const bookingIds: string[] = [];
  const seen = new Set<string>();
  const invalidReferences: string[] = [];
  let duplicateRows = 0;

  for (const row of rows) {
    const reference = normalizeReference(row[header]);
    if (!reference) continue;
    const matched =
      fullLookup.get(reference) ||
      shortLookup.get(reference) ||
      (uuid.test(reference) ? reference : null);
    if (!matched) {
      if (invalidReferences.length < 12) invalidReferences.push(reference);
      continue;
    }
    if (seen.has(matched)) {
      duplicateRows += 1;
      continue;
    }
    seen.add(matched);
    bookingIds.push(matched);
  }

  return {
    bookingIds,
    duplicateRows,
    invalidReferences,
    rowCount: rows.length,
  };
};

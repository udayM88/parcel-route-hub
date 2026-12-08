const MOJIBAKE_BULLET = /(?:â€¢|Ã¢â‚¬¢)/g;
const MOJIBAKE_EM_DASH = /(?:â€”|Ã¢â‚¬”)/g;

/**
 * Contact masks can come from older Edge Function deployments whose Unicode
 * literals were decoded as Windows-1252. Keep the API payload ASCII-safe and
 * repair legacy values at the presentation boundary.
 */
export const formatMaskedContact = (value: unknown) => {
  const normalized = String(value ?? "")
    .trim()
    .replace(MOJIBAKE_BULLET, "*")
    .replace(MOJIBAKE_EM_DASH, "--");

  if (!normalized || normalized === "--" || normalized === "-") return "—";
  return normalized.replace(/\*/g, "•");
};

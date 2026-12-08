export const canonicalFeedbackOrigin = "https://www.viasetu.com";

export const safeBaseUrl = (value: unknown) => {
  let parsed: URL;
  try {
    parsed = new URL(String(value || "").replace(/\/$/, ""));
  } catch {
    return null;
  }
  if (
    parsed.protocol !== "https:" &&
    parsed.hostname !== "localhost" &&
    parsed.hostname !== "127.0.0.1"
  )
    return null;
  return parsed.origin;
};

export const feedbackDeliveryBaseUrl = (configuredValue: unknown) => {
  const configured = safeBaseUrl(configuredValue);
  return configured?.startsWith("https://")
    ? configured
    : canonicalFeedbackOrigin;
};

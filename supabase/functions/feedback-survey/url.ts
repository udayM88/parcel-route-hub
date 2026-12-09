export const canonicalFeedbackOrigin = "https://www.viasetu.com";
export const canonicalFeedbackSmsOrigin = "https://viasetu.com";
export const feedbackSmsVariableMaxLength = 40;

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

export const feedbackSmsInvitationUrl = (token: string) => {
  const link = `${canonicalFeedbackSmsOrigin}/f/${encodeURIComponent(token)}`;
  if (link.length > feedbackSmsVariableMaxLength)
    throw new Error("sms_link_too_long");
  return link;
};

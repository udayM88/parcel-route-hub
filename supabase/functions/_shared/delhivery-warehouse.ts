export interface PickupAddress {
  sender_name: string;
  sender_phone: string;
  sender_address: string;
  sender_city: string;
  sender_state: string;
  sender_pincode: string;
}

const normalize = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

/** Never reuse the legacy phone-only pickup location or mutate its address. */
export async function pickupWarehouseName(address: PickupAddress): Promise<string> {
  const canonical = JSON.stringify([
    address.sender_phone, address.sender_pincode, address.sender_address,
    address.sender_city, address.sender_state, address.sender_name,
  ].map(normalize));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  const fingerprint = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
  return `VS_${address.sender_phone}_${address.sender_pincode}_${fingerprint}`;
}

/** HTTP 400 and the mere presence of a data object are never success. */
export function warehouseOutcome(httpOk: boolean, result: Record<string, unknown>): "created" | "existing" | "failed" {
  const data = result.data && typeof result.data === "object" ? result.data as Record<string, unknown> : {};
  const text = JSON.stringify(result).toLowerCase();
  if (result.success === false || result.error || data.error || /1005|unserviceable|serviceability|not serviceable|suspended|embargo/.test(text)) {
    // A genuine duplicate may use an error array, so inspect it below only if
    // there is no stronger serviceability/validation rejection.
    if (/1005|unserviceable|serviceability|not serviceable|suspended|embargo/.test(text)) return "failed";
    return /(?:warehouse|pickup location|name)[^"\n]{0,100}already exists?/.test(text) ? "existing" : "failed";
  }
  if (/(?:warehouse|pickup location|name)[^"\n]{0,100}already exists?/.test(text)) return "existing";
  if (httpOk && (result.success === true || data.success === true ||
      /warehouse (?:created|added|registered) successfully/i.test(String(data.message || result.message || "")))) return "created";
  return "failed";
}
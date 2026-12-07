// Company (B2B) GST invoice details a consumer can add to a booking.
export interface GstInvoiceDetails { company_name: string; gstin: string; billing_address: string }
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const GST_STATE_CODES: Record<string, string> = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand",
  "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim",
  "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya",
  "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh",
  "24": "Gujarat", "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra", "29": "Karnataka", "30": "Goa",
  "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry", "35": "Andaman and Nicobar Islands",
  "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh", "97": "Other Territory",
};
export const gstinState = (gstin: string | null | undefined) => GST_STATE_CODES[String(gstin ?? "").slice(0, 2)] ?? null;
export const normalizeGstin = (g: unknown) => String(g ?? "").toUpperCase().replace(/\s/g, "");
export const isValidGstin = (g: unknown) => GSTIN_REGEX.test(normalizeGstin(g)) && !!gstinState(normalizeGstin(g));
/** Returns an error message, or null when details are absent (not requested) or valid. */
export function gstInvoiceError(d: Partial<GstInvoiceDetails> | null | undefined): string | null {
  if (!d) return null;
  if (!String(d.company_name ?? "").trim()) return "Enter the company's legal name for the GST invoice.";
  if (!isValidGstin(d.gstin)) return "Enter a valid 15-character company GSTIN.";
  if (String(d.billing_address ?? "").trim().length < 10) return "Enter the company's registered billing address.";
  return null;
}

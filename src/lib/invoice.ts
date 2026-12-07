// Shared customer tax-invoice builder (consumer History + Order Details).
// Supplier identity lives here so every invoice prints the same statutory details.
import { PLACE_OF_SUPPLY_STATE } from "./accounts-export";
import { gstinState, type GstInvoiceDetails } from "./gst-buyer";
import logoAsset from "@/assets/viasetu-logo.png.asset.json";

const logoSrc = () => (typeof window !== "undefined" ? window.location.origin : "https://www.viasetu.com") + logoAsset.url;

export const SUPPLIER = {
  legalName: "Viasetu Private Limited",
  address:
    "Flat No. 5, Building No. 3, 2nd Floor, Atur Park, Naylore Road, Koregaon Park, Pune, Maharashtra, India - 411001",
  state: PLACE_OF_SUPPLY_STATE,
  stateCode: "27",
  gstin: "27AALCV3345H1Z2" as string,
  email: "support@viasetu.com",
  sac: "996812",
  sacDescription: "Courier services (facilitation)",
};

export const GST_RATE = 0.18;

export interface InvoiceTax {
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalGst: number;
  total: number;
  intraState: boolean;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/** Split a GST-inclusive total. Intra-state (customer state = supplier state) → CGST+SGST, else IGST. */
export function computeInvoiceTax(
  total: number,
  customerState: string | null | undefined,
  knownGst?: number | null,
): InvoiceTax {
  const t = r2(Number(total) || 0);
  const totalGst = knownGst != null && knownGst > 0 ? r2(knownGst) : r2(t - t / (1 + GST_RATE));
  const taxable = r2(t - totalGst);
  const intraState = (customerState || "").trim().toLowerCase() === SUPPLIER.state.toLowerCase();
  if (intraState) {
    const cgst = r2(totalGst / 2);
    return { taxable, cgst, sgst: r2(totalGst - cgst), igst: 0, totalGst, total: t, intraState };
  }
  return { taxable, cgst: 0, sgst: 0, igst: totalGst, totalGst, total: t, intraState };
}

/** Deterministic invoice number derived from the order id and date (e.g. VS/2026-27/E42CD17D). */
export function invoiceNumber(orderId: string, orderDate: string | Date): string {
  const d = new Date(orderDate);
  const y = isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
  const m = isNaN(d.getTime()) ? 0 : d.getMonth();
  const fyStart = m >= 3 ? y : y - 1;
  const fy = `${fyStart}-${String((fyStart + 1) % 100).padStart(2, "0")}`;
  const short = String(orderId).replace(/-/g, "").slice(0, 8).toUpperCase();
  return `VS/${fy}/${short}`;
}

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export interface InvoiceAddress { name?: string; phone?: string; street?: string; city?: string; state?: string; zip?: string }
export interface InvoiceInput {
  orderId: string;
  orderDate: string;
  carrierName?: string;
  awb?: string;
  paymentId?: string;
  pickup?: InvoiceAddress;
  delivery?: InvoiceAddress;
  total: number;
  gst?: number | null;
  boxes?: number;
  weightKg?: number;
  /** Company buyer details for a B2B GST invoice (place of supply = GSTIN state). */
  company?: GstInvoiceDetails | null;
}

const inr = (v: number) => `₹${v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const addr = (a?: InvoiceAddress) =>
  a ? `<b>${esc(a.name)}</b><br/>${esc(a.phone)}<br/>${esc(a.street)}<br/>${esc(a.city)}, ${esc(a.state)} - ${esc(a.zip)}` : "Not available";

export function buildInvoiceHtml(i: InvoiceInput): string {
  const co = i.company && i.company.gstin ? i.company : null;
  const billState = co ? gstinState(co.gstin) || i.pickup?.state : i.pickup?.state;
  const tax = computeInvoiceTax(i.total, billState, i.gst);
  const no = invoiceNumber(i.orderId, i.orderDate);
  const date = new Date(i.orderDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const taxRows = tax.intraState
    ? `<tr><td>CGST @ 9%</td><td>${inr(tax.cgst)}</td></tr><tr><td>SGST @ 9%</td><td>${inr(tax.sgst)}</td></tr>`
    : `<tr><td>IGST @ 18%</td><td>${inr(tax.igst)}</td></tr>`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>Tax Invoice ${esc(no)}</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Segoe UI,Arial,sans-serif;background:#f4f6f8;padding:32px;color:#000;font-size:13px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.w{max-width:820px;margin:auto;background:#fff;border-radius:10px;overflow:hidden;border:1px solid #e5e7eb}.in{padding:28px 36px 32px}
.top{background:#80FFFF;padding:22px 36px;display:flex;justify-content:space-between;align-items:center}.top img{height:40px;background:#fff;padding:8px 14px;border-radius:8px}.top h2{font-size:22px;letter-spacing:2px;color:#000}
.h{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #000;padding-bottom:16px;margin-bottom:20px}
h1{font-size:16px;margin-bottom:4px}.m{color:#333;line-height:1.6}.g{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:18px}
.b{background:#f0ffff;border-left:4px solid #80FFFF;padding:14px;border-radius:6px;line-height:1.6}.b h3{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#000;margin-bottom:6px}
table{width:100%;border-collapse:collapse;margin-bottom:16px}th{background:#000;color:#80FFFF;text-align:left;padding:9px 8px;font-size:12px}td{padding:9px 8px;border-bottom:1px solid #eee}
.t{width:320px;margin-left:auto}.t td:last-child{text-align:right}.tot td{font-weight:700;background:#80FFFF;font-size:15px;border:none}
.f{margin-top:20px;padding-top:12px;border-top:1px solid #e5e7eb;color:#555;font-size:11px;line-height:1.6}@media print{body{background:#fff;padding:0}.w{border:none;border-radius:0}}</style></head><body><div class="w">
<div class="top"><img src="${logoSrc()}" alt="ViaSetu"/><h2>TAX INVOICE</h2></div><div class="in">
<div class="h"><div><h1>${esc(SUPPLIER.legalName)}</h1><p class="m">${esc(SUPPLIER.address)}<br/>GSTIN: ${esc(SUPPLIER.gstin || "Applied for")} · State: ${esc(SUPPLIER.state)} (${SUPPLIER.stateCode})<br/>${esc(SUPPLIER.email)}</p></div>
<div style="flex-shrink:0"><p class="m" style="text-align:right;white-space:nowrap">Invoice No: <b>${esc(no)}</b><br/>Date: ${esc(date)}<br/>Order ID: ${esc(String(i.orderId).slice(0, 8).toUpperCase())}<br/>Place of supply: ${esc(billState || "—")}</p></div></div>
${co ? `<div class="b" style="margin-bottom:16px"><h3>Billed to (registered recipient)</h3><b>${esc(co.company_name)}</b><br/>GSTIN: ${esc(co.gstin)}<br/>${esc(co.billing_address)}${i.pickup?.name ? `<br/>Attn: ${esc(i.pickup.name)} (${esc(i.pickup.phone)})` : ""}</div>` : ""}
<div class="g"><div class="b"><h3>${co ? "Pickup from" : "Billed to / Pickup"}</h3>${addr(i.pickup)}</div><div class="b"><h3>Deliver to</h3>${addr(i.delivery)}</div></div>
<table><thead><tr><th>Description</th><th>SAC</th><th>Courier / AWB</th><th>Details</th><th style="text-align:right">Taxable value</th></tr></thead>
<tbody><tr><td>${esc(SUPPLIER.sacDescription)}</td><td>${SUPPLIER.sac}</td><td>${esc(i.carrierName || "—")}<br/>${esc(i.awb || "—")}</td><td>${i.boxes ? `${i.boxes} box(es)` : ""}${i.weightKg ? ` · ${i.weightKg} kg` : ""}</td><td style="text-align:right">${inr(tax.taxable)}</td></tr></tbody></table>
<table class="t"><tr><td>Taxable value</td><td>${inr(tax.taxable)}</td></tr>${taxRows}<tr class="tot"><td>Total (incl. GST)</td><td>${inr(tax.total)}</td></tr></table>
${i.paymentId ? `<p class="m">Paid online · Payment ID: ${esc(i.paymentId)}</p>` : ""}
<p class="f">ViaSetu acts as a facilitator between the customer and the independent courier partner. Reverse charge: No. This is a computer-generated invoice and does not require a signature.</p>
</div></div><script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`;
}

/** Opens the invoice in a new tab. Returns false if the popup was blocked. */
export function openInvoice(i: InvoiceInput): boolean {
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.write(buildInvoiceHtml(i));
  w.document.close();
  return true;
}

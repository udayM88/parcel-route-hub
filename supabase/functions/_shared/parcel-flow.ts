export type ParcelFlow = "single" | "per_parcel" | "shadowfax_mps";

/**
 * Prepared business bookings persist one booking_boxes row even for one parcel.
 * Those rows must go through the per-parcel persistence path so the AWB, label
 * and failure state are written back to the box as well as the parent booking.
 * Shadowfax MPS remains reserved for genuine multi-parcel orders.
 */
export function parcelFlowFor(partnerFn: string, boxCount: number): ParcelFlow {
  if (boxCount < 1) return "single";
  if (partnerFn === "shadowfax-booking" && boxCount > 1) return "shadowfax_mps";
  return "per_parcel";
}

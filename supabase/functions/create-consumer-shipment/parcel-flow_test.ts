import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { parcelFlowFor } from "../_shared/parcel-flow.ts";

Deno.test("booking without box rows uses the parent-only flow", () => {
  assertEquals(parcelFlowFor("delhivery-booking", 0), "single");
});

Deno.test("one prepared business parcel persists through the box flow", () => {
  assertEquals(parcelFlowFor("delhivery-booking", 1), "per_parcel");
});

Deno.test("multiple standard parcels use individual courier bookings", () => {
  assertEquals(parcelFlowFor("xpressbees-booking", 3), "per_parcel");
});

Deno.test("only multi-parcel Shadowfax orders use MPS", () => {
  assertEquals(parcelFlowFor("shadowfax-booking", 1), "per_parcel");
  assertEquals(parcelFlowFor("shadowfax-booking", 2), "shadowfax_mps");
});

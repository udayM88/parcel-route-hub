import { assertEquals, assertNotEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { pickupWarehouseName, warehouseOutcome } from "../_shared/delhivery-warehouse.ts";

const goa = { sender_name: "Test Sender", sender_phone: "9999999999", sender_address: "124F Boa Vista", sender_city: "Bastora", sender_state: "Goa", sender_pincode: "403507" };

Deno.test("same phone shipping from Goa and Pune never shares a warehouse", async () => {
  assertNotEquals(await pickupWarehouseName(goa), await pickupWarehouseName({ ...goa, sender_address: "A3 Lane R", sender_city: "Pune", sender_state: "Maharashtra", sender_pincode: "411036" }));
});
Deno.test("different addresses within the same pincode never share a warehouse", async () => {
  assertNotEquals(await pickupWarehouseName(goa), await pickupWarehouseName({ ...goa, sender_address: "125F Boa Vista" }));
});
Deno.test("equivalent address casing and whitespace reuse the same warehouse", async () => {
  assertEquals(await pickupWarehouseName(goa), await pickupWarehouseName({ ...goa, sender_address: " 124F   BOA VISTA " }));
  assertNotEquals(await pickupWarehouseName(goa), "VS_9999999999");
});
Deno.test("serviceability rejection 1005 cannot be treated as an existing warehouse", () => {
  assertEquals(warehouseOutcome(false, { data: { message: "some error while creating/updating warehouse", error: ["Error due to serviceability for pincode: 799045"], error_code: [1005] } }), "failed");
});
Deno.test("generic HTTP 400, unrelated exists errors and empty data fail closed", () => {
  assertEquals(warehouseOutcome(false, { error: "Invalid address" }), "failed");
  assertEquals(warehouseOutcome(false, { error: "User exists" }), "failed");
  assertEquals(warehouseOutcome(true, { data: {} }), "failed");
  assertEquals(warehouseOutcome(true, { message: "Unsuccessful" }), "failed");
});
Deno.test("only explicit creation or a real warehouse duplicate succeeds", () => {
  assertEquals(warehouseOutcome(true, { success: true }), "created");
  assertEquals(warehouseOutcome(false, { error: ["Warehouse already exists"] }), "existing");
  assertEquals(warehouseOutcome(false, { error: ["Warehouse already exists", "Error due to serviceability"], error_code: [1005] }), "failed");
});
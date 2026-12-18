import { assertEquals, assertNotEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { pickupWarehouseName } from "../_shared/delhivery-warehouse.ts";

type Handler = (req: Request) => Promise<Response>;
let handler: Handler;
const originalServe = Deno.serve;
Deno.serve = ((fn: Handler) => { handler = fn; return {}; }) as unknown as typeof Deno.serve;
try { await import("./index.ts"); } finally { Deno.serve = originalServe; }

const address = { sender_name: "Test Sender", sender_phone: "9999999999", sender_address: "124F Boa Vista", sender_city: "Bastora", sender_state: "Goa", sender_pincode: "403507" };

async function invoke(body: unknown, upstream: unknown, status = 200): Promise<{
  response: Response; json: Record<string, unknown>; sent: Record<string, unknown> | null;
}> {
  const originalFetch = globalThis.fetch;
  const originalToken = Deno.env.get("DELHIVERY_PROD_TOKEN");
  let sent: Record<string, unknown> | null = null;
  // Isolated test credential; all network calls are mocked below.
  Deno.env.set("DELHIVERY_PROD_TOKEN", "test-only-not-a-real-token");
  globalThis.fetch = ((_url: unknown, init: RequestInit) => {
    sent = JSON.parse(String(init.body));
    return Promise.resolve(new Response(JSON.stringify(upstream), { status }));
  }) as typeof fetch;
  try {
    const response = await handler(new Request("https://test.invalid/warehouse", {
      method: "POST", headers: { "Content-Type": "application/json", "x-environment": "production" }, body: JSON.stringify(body),
    }));
    return { response, json: await response.json(), sent };
  } finally {
    globalThis.fetch = originalFetch;
    if (originalToken === undefined) Deno.env.delete("DELHIVERY_PROD_TOKEN");
    else Deno.env.set("DELHIVERY_PROD_TOKEN", originalToken);
  }
}

Deno.test("handler registers Goa pickup and return addresses with an address-specific name", async () => {
  const { response, json, sent } = await invoke(address, { success: true });
  assertEquals(response.status, 200);
  assertEquals(json.success, true);
  assertEquals(json.warehouse_name, await pickupWarehouseName(address));
  assertNotEquals(json.warehouse_name, "VS_9999999999");
  assertEquals(sent?.pin, "403507");
  assertEquals(sent?.return_pin, "403507");
  assertEquals(sent?.address, address.sender_address);
  assertEquals(sent?.return_address, address.sender_address);
});
Deno.test("handler returns a blocking error for upstream serviceability rejection", async () => {
  const { response, json } = await invoke(address, { data: { error: ["Error due to serviceability for pincode: 403507"], error_code: [1005] }, success: false }, 400);
  assertEquals(response.status, 502);
  assertEquals(json.success, false);
  assertEquals(json.error, ["Error due to serviceability for pincode: 403507"]);
});
Deno.test("handler rejects missing address before calling the courier", async () => {
  const { response, json, sent } = await invoke({}, { success: true });
  assertEquals(response.status, 400);
  assertEquals(json.success, false);
  assertEquals(sent, null);
});
Deno.test("handler reuses only an explicit existing address-specific warehouse", async () => {
  const name = await pickupWarehouseName(address);
  const { response, json } = await invoke(address, { success: false, error: [`Transaction Failed: client-warehouse of client: test with name: ${name} already exists CLIENT_STORES_CREATE`], error_code: [2000] }, 400);
  assertEquals(response.status, 200);
  assertEquals(json.success, true);
  assertEquals(json.reused, true);
  assertEquals(json.warehouse_name, name);
});
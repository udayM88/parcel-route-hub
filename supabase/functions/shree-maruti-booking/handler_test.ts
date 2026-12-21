import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

Deno.test("booking sends all four address pincodes as strings and keeps kg weight", async () => {
  const originalFetch = globalThis.fetch;
  const originalServe = Deno.serve;
  const originalEnv = Deno.env.toObject();
  let handler: (req: Request) => Promise<Response>;
  let captured: any;
  try {
    Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "test-service");
    Deno.env.set("SUPABASE_URL", "https://test.supabase.co");
    Deno.env.set("SHREE_MARUTI_INNO_API_KEY", "test-key");
    Deno.serve = ((fn: typeof handler) => { handler = fn; return {} as any; }) as typeof Deno.serve;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).includes("/rest/v1/")) {
        return new Response(JSON.stringify([{ value: { shree_maruti: true } }]), { status: 200 });
      }
      captured = JSON.parse(String(init?.body));
      return new Response(JSON.stringify({ data: { orderId: "partner-123", shipments: [{ awbNumber: "SM123" }] } }), { status: 201 });
    }) as typeof fetch;
    await import("./index.ts");
    const preflight = await handler!(new Request("https://test/booking", { method: "OPTIONS" }));
    assertEquals(preflight.status, 200);
    assertEquals(preflight.headers.get("x-viasetu-booking-version"), "string-pincodes-2026-12-21");
    const common = { name: "Test", phone: "9876543210", address: "Test street", city: "Test city", state: "Test state" };
    const body: Record<string, unknown> = { order_id: "TEST", package_weight: 0.25, service_code: "shree_maruti_surface", sender_pincode: "400012", receiver_pincode: 226001 };
    for (const prefix of ["sender", "receiver"]) {
      for (const [key, value] of Object.entries(common)) body[`${prefix}_${key}`] = value;
    }
    const response = await handler!(new Request("https://test/booking", { method: "POST", headers: { "Content-Type": "application/json", "x-internal-key": "test-service", "x-environment": "production" }, body: JSON.stringify(body) }));
    assertEquals(response.status, 201);
    assertEquals(response.headers.get("x-viasetu-booking-version"), "string-pincodes-2026-12-21");
    assertEquals(captured.addresses.map((a: any) => [a.type, a.zip]), [["PICKUP", "400012"], ["DELIVERY", "226001"], ["BILLING", "226001"], ["RETURN", "400012"]]);
    assertEquals(captured.shipments[0].physicalWeight, 0.25);
    assertEquals((await response.json()).orderId, "partner-123");
  } finally {
    globalThis.fetch = originalFetch;
    Deno.serve = originalServe;
    for (const name of ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_URL", "SHREE_MARUTI_INNO_API_KEY"]) {
      if (originalEnv[name] === undefined) Deno.env.delete(name); else Deno.env.set(name, originalEnv[name]);
    }
  }
});
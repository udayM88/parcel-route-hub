import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";

Deno.test("refresh history timeout skips booking updates and notifications", async () => {
  const originalFetch = globalThis.fetch;
  const originalServe = Deno.serve;
  const names = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_ANON_KEY", "CRON_SECRET"];
  const originals = names.map((name) => Deno.env.get(name));
  const requests: { url: string; method: string; body: string }[] = [];
  let handler!: (request: Request) => Promise<Response>;
  try {
    Deno.env.set("SUPABASE_URL", "https://test.supabase.co");
    Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "test-service");
    Deno.env.set("SUPABASE_ANON_KEY", "test-anon");
    Deno.env.set("CRON_SECRET", "test-cron");
    Deno.serve = ((fn: typeof handler) => { handler = fn; return {} as any; }) as typeof Deno.serve;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      requests.push({ url, method: init?.method ?? "GET", body: String(init?.body ?? "") });
      if (url.includes("/rest/v1/bookings")) {
        return Response.json([{ id: "00000000-0000-4000-8000-000000000001", status: "Manifested", partner_id: "delhivery_direct", prayog_awb: "TEST-AWB" }]);
      }
      if (url.includes("/functions/v1/delhivery-tracking")) {
        return Response.json({ statuses: [{ status: "Out for delivery", timestamp: "2026-12-23T09:00:00Z" }] });
      }
      if (url.includes("/rest/v1/shipment_status_events")) {
        return Response.json({ code: "57014", message: "statement timeout" }, { status: 500 });
      }
      if (url.includes("/functions/v1/send-order-sms")) {
        // Existing bounded retry sweep remains intact; it is not a new event.
        assertEquals(JSON.parse(String(init?.body)).mode, "retry");
        return Response.json({ retried: 0 });
      }
      throw new Error(`Unexpected request: ${url}`);
    }) as typeof fetch;
    await import("./index.ts");
    const preflight = await handler(new Request("https://test/refresh", { method: "OPTIONS" }));
    assertEquals(preflight.headers.get("x-viasetu-status-sync-version"), "history-read-guard-2026-12-23");
    const response = await handler(new Request("https://test/refresh", {
      method: "POST", headers: { "Content-Type": "application/json", "x-cron-secret": "test-cron" }, body: "{}",
    }));
    assertEquals(response.status, 200);
    const result = await response.json();
    assertEquals([result.checked, result.updated, result.errors.length], [1, 0, 1]);
    assertStringIncludes(result.errors[0].reason, "history lookup failed");
    assertEquals(requests.filter((r) => r.method === "PATCH").length, 0);
    assertEquals(requests.filter((r) => r.url.includes("shipment_status_events") && r.method === "POST").length, 0);
    assertEquals(requests.filter((r) => r.url.includes("send-notification-email")).length, 0);
  } finally {
    globalThis.fetch = originalFetch;
    Deno.serve = originalServe;
    names.forEach((name, index) => originals[index] === undefined ? Deno.env.delete(name) : Deno.env.set(name, originals[index]!));
  }
});
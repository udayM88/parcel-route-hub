import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { recordCourierStatus } from "./status-sync.ts";

const booking = { id: "test-booking", prayog_awb: "TEST-AWB", courier_name: "Test courier" };
const latest = { status: "Out for delivery", timestamp: "2026-12-23T09:00:00Z" };

async function runCase(opts: {
  previous?: string;
  readError?: { code: string; message: string };
  insertError?: { code: string; message: string };
  event?: typeof latest;
}) {
  let inserts = 0;
  const requests: string[] = [];
  const originalFetch = globalThis.fetch;
  // Test-only network stub: never contact SMS providers or the live database.
  globalThis.fetch = ((input: RequestInfo | URL) => {
    requests.push(String(input));
    return Promise.resolve(new Response("{}", { status: 200 }));
  }) as typeof fetch;
  const admin = {
    from(table: string) {
      assertEquals(table, "shipment_status_events");
      return {
        select(column: string) {
          assertEquals(column, "normalized_status");
          return { eq(key: string, value: string) {
            assertEquals([key, value], ["booking_id", booking.id]);
            return { order(key: string, options: unknown) {
              assertEquals([key, options], ["event_time", { ascending: false }]);
              return { limit(count: number) {
                assertEquals(count, 1);
                return Promise.resolve({ data: opts.previous ? [{ normalized_status: opts.previous }] : [], error: opts.readError ?? null });
              } };
            } };
          } };
        },
        insert(_payload: unknown) {
          inserts++;
          return { select: () => ({ maybeSingle: () => Promise.resolve({ data: opts.insertError ? null : { id: "test-event" }, error: opts.insertError ?? null }) }) };
        },
      };
    },
  };
  try {
    const result = await recordCourierStatus(admin, booking, opts.event ?? latest);
    return { result, inserts, requests };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

Deno.test("history timeout does not insert or dispatch notifications", async () => {
  const { result, inserts, requests } = await runCase({ readError: { code: "57014", message: "statement timeout" } });
  assertEquals(result.historyReadFailed, true);
  assertEquals([result.eventId, result.isNewEvent, result.notified, inserts, requests.length], [null, false, false, 0, 0]);
  assertStringIncludes(result.reason, "statement timeout");
});

Deno.test("other history read errors also fail closed", async () => {
  const { result, inserts, requests } = await runCase({ readError: { code: "42501", message: "permission denied" } });
  assertEquals(result.historyReadFailed, true);
  assertEquals([inserts, requests.length, result.notified], [0, 0, false]);
});

Deno.test("repeated normalized status with a new scan does not notify", async () => {
  const { result, inserts, requests } = await runCase({ previous: "OUT_FOR_DELIVERY" });
  assertEquals([inserts, result.isNewEvent, result.notified, requests.length], [1, false, false, 0]);
});

Deno.test("duplicate event does not notify", async () => {
  const { result, requests } = await runCase({ previous: "IN_TRANSIT", insertError: { code: "23505", message: "duplicate" } });
  assertEquals([result.eventId, result.notified, requests.length], [null, false, 0]);
});

Deno.test("out-of-order scan does not notify", async () => {
  const { result, requests } = await runCase({ previous: "DELIVERED" });
  assertEquals([result.isNewEvent, result.notified, requests.length], [false, false, 0]);
});

Deno.test("successful empty history still permits the first notification", async () => {
  const { result, inserts, requests } = await runCase({});
  assertEquals(result.historyReadFailed, undefined);
  assertEquals([inserts, result.isNewEvent, result.notified, requests.length], [1, true, true, 1]);
});

Deno.test("genuine progression dispatches once", async () => {
  const { result, requests } = await runCase({ previous: "IN_TRANSIT" });
  assertEquals([result.isNewEvent, result.notified, requests.length], [true, true, 1]);
});
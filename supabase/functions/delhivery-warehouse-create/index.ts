// Delhivery Client Warehouse Creation
// POST {base}/api/backend/clientwarehouse/create/
// For C2C forward: registers the SENDER's address as a pickup location so
// Delhivery's agent picks up from the sender (not our company warehouse).
// Idempotent per complete sender address, not phone: historical pickup
// locations must never be reused for a different address or mutated.

import { getDelhiveryConfig, getEnvironmentFromRequest } from "../_shared/environment.ts";
import { pickupWarehouseName, warehouseOutcome } from "../_shared/delhivery-warehouse.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2.120.1/cors";
import { z } from "npm:zod@3";

const BodySchema = z.object({
  sender_name: z.string().trim().min(1).max(255),
  sender_phone: z.string().regex(/^\d{10}$/, "Phone must contain 10 digits"),
  sender_address: z.string().trim().min(1).max(2000),
  sender_city: z.string().trim().min(1).max(255),
  sender_state: z.string().trim().min(1).max(255),
  sender_pincode: z.string().regex(/^\d{6}$/, "Pincode must contain 6 digits"),
  email: z.string().email().optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const env = getEnvironmentFromRequest(req);
    const { apiBaseUrl, token } = getDelhiveryConfig(env);
    if (!token) {
      return new Response(JSON.stringify({ success: false, error: "Delhivery token not configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return new Response(JSON.stringify({ success: false, error: parsed.error.flatten().fieldErrors }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const body = parsed.data;
    const warehouseName = await pickupWarehouseName(body);

    const payload = {
      name: warehouseName,
      email: body.email || "noreply@viasetu.com",
      phone: body.sender_phone,
      address: body.sender_address,
      city: body.sender_city,
      country: "India",
      pin: body.sender_pincode,
      return_address: body.sender_address,
      return_pin: body.sender_pincode,
      return_city: body.sender_city,
      return_state: body.sender_state,
      return_country: "India",
      contact_person: body.sender_name,
    };

    const url = `${apiBaseUrl}/api/backend/clientwarehouse/create/`;
    console.log("[delhivery-warehouse-create] registering address-specific pickup location");

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    let result: Record<string, unknown>;
    try { result = JSON.parse(text); } catch { result = { raw: text }; }
    console.log("[delhivery-warehouse-create] response:", res.status, text.slice(0, 800));

    const outcome = warehouseOutcome(res.ok, result);
    if (outcome !== "failed") {
      return new Response(JSON.stringify({ success: true, warehouse_name: warehouseName, reused: outcome === "existing", delhivery_response: result }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = result.data && typeof result.data === "object" ? result.data as Record<string, unknown> : {};
    return new Response(JSON.stringify({
      success: false,
      error: data.error || result.error || data.message || result.message || `Warehouse create failed (${res.status})`,
      delhivery_response: result,
    }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    console.error("[delhivery-warehouse-create] error:", err);
    return new Response(JSON.stringify({ success: false, error: "Internal server error", details: String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

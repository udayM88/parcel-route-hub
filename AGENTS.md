# Project Architecture Rules

- Include Bun test types in the app TypeScript configuration because existing source-adjacent tests import `bun:test` and are part of preview typechecks.

- Before changing this repository, read `PROJECT_CONTEXT.md` completely. It is the persistent handoff for the ViaSetu merchant-console work, production state, safety constraints, and pending scope. Update it whenever a material architecture, database, deployment, or feature-status change is made.

- All Shree Maruti operations use the documented Innofulfill gateway v2 through one shared authenticated client, so endpoint authentication, retries, and environment isolation remain consistent.
- Shadowfax Regular marketplace coverage checks seller_pickup/Marketplace, customer_delivery/Regular and seller_delivery/RTS through the shared client, so every booking leg and its exact tier are confirmed before quoting.
- Courier partner detection in edge functions uses `_shared/partner-key.ts`, so aliases resolve identically across consumer, business, admin, and retry flows.
- Partner booking responses persist the courier-generated order ID separately from the AWB, because labels and cancellations require the upstream order ID.
- Delhivery pickup locations use a normalized full-address fingerprint and explicit warehouse-response classification, so a reused phone cannot send pickups to a historical address and rejected warehouses cannot be manifested.
- Advertising providers load through one region and browser-privacy gate, so all measurement destinations follow the same no-banner compliance route.
- Admin financial views and exports use the shared saved-order financial adapter, so historical courier costs remain authoritative and GST is never counted as platform revenue; missing rate evidence is flagged rather than repriced.
- Business integrations use hashed, business-scoped API keys and server-calculated wallet charges; wallet movements go through one row-locked, idempotent database function to prevent overspending.
- Refund settlement endpoints require server-only authentication; customer cancellations use scoped partner cancellation handlers rather than requesting arbitrary refunds.
- Customer cancellation charges are computed only server-side by `_shared/cancellation-fee.ts` (settings in system_settings 'cancellation_fees'); only verified staff may waive, so clients can never choose their refund amount.
- Business quotes and booking charges use the shared database-configured B2B paise engine and atomically bound immutable snapshots, so customer input cannot alter freight, fees or saved historical totals; monthly tier assessments use delivery-event evidence in Asia/Kolkata.
- Admin "Try Again" for failed paid bookings goes through admin-retry-booking (staff-verified, no AWB/refund, re-claims the row) so a retry can never double-book or charge again.
- Consumer invoices are built only by `src/lib/invoice.ts` (supplier identity, SAC, CGST/SGST vs IGST split), so History and Order Details always print identical statutory details.

- Consumer company GST invoices store buyer details in bookings.gst_invoice_details, validated by `gst-buyer.ts` (shared client/server); place of supply follows the GSTIN state so CGST/SGST vs IGST is correct for ITC.

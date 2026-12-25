# Current verification and search setup (2026-12-25)
- [x] Recheck previously missing Edge Functions after the reported Supabase Pro upgrade: five still return NOT_FOUND; existing-function version markers remain absent. No deployment attempted during this verification.
- [ ] Complete Google Search Console connection authorization, verify property access and submit a valid published-site sitemap; authorization was declined. Diagnosis reports no covering verified property; live primary-site sitemap is valid XML with 87 same-origin URLs. No verification, submission or publishing occurred.
- [x] Review the supplied December 18–25 search-traffic snapshot: recommend restoring business rates first, then Search Console setup before choosing keyword/page improvements. Search/AI accounts for 159 of 668 sessions; counts are not unique people or conversions.

# Approved SEO findings (2026-12-25)
- [x] Replace the vague business-page heading with its specific bulk-shipping offer.
- [x] Add matching self-referencing sharing URLs on About, How It Works and Courier Partners, preserving existing titles and descriptions.
- [x] Verify the changed pages in the preview and record both completed findings; both are marked fixed awaiting scanner verification.

# Tracking-history timeout repair (2026-12-23)
- [x] Add the matching booking/event-time covering index without changing history or access; live lookup improved from 10,847.9ms to 9.8ms.
- [x] Test shared fail-closed history reads and refresh notification guard — all 8 Deno regressions pass; live invalid-token refresh returns 401.
- [ ] Activate the corrected existing refresh/shared notification guard — deployment reports previous settings running and live OPTIONS lacks `x-viasetu-status-sync-version: history-read-guard-2026-12-23`; awaits successful Supabase deployment access. Index is already live independently.

# Shree Maruti retry (2026-12-21)
- [x] Correct and test string pincodes in all four booking addresses; preview validation passes.
- [ ] Activate corrected existing Shree Maruti function — latest deployment attempts still report previous settings running; live OPTIONS lacks `x-viasetu-booking-version: string-pincodes-2026-12-21`. Explicit entrypoint and safe version marker are saved and tested; awaits a successful existing-function deployment through the owner's Supabase deployment access.
- [x] Recover order 6216D72D through the corrected shared production client, retaining ₹131 payment: AWB VIAS0000000068, CREATED/READY_FOR_DISPATCH, upstream order ID saved and customer confirmation SMS sent.

# Goa pickup correction (2026-12-18)
- [x] Correct address-specific Delhivery pickup locations, required-field validation and fail-closed warehouse error handling; verify regression tests.
- [ ] Activate the corrected existing pickup function — deployment reports source uploaded but live responses still use the legacy phone-only warehouse.
- [x] Register and confirm the address-specific Goa pickup directly with Delhivery, cancel AWB 46554510010706, and re-manifest as 46554510010721; verified Goa_Mapusa_L tracking and Goa-to-Pune PDF label, preserving ₹443 payment.
- [ ] Schedule pickup for the existing replacement AWB — Delhivery rejected the request because wallet balance ₹69.50 is below ₹500; awaiting recharge. Retry pickup only, never re-manifest.

# Approved XpressBees re-dispatch (2026-12-16)
- [x] Confirm production coverage and attempt order 6A775DBB with XpressBees Surface, preserving the ₹159 payment.
- [x] Complete dispatch and notify the customer at no extra charge — AWB 153923660100323 is CREATED/Manifested, the PDF label is available, and the customer confirmation SMS was sent with XpressBees Surface, 5–7 days and the unchanged ₹159 amount.

# Project monitoring fixes (2026-12-07)
- [x] Verify E-Way Bill storage: live private `eway-bills` bucket exists with 10 MB PDF/JPG/PNG limits; finding is stale.
- [x] Fix and test single-parcel business finalization so its box row receives the AWB, label and terminal booking state; function deployed, 4 Deno tests pass, no live paid booking attempted.
- [x] Verify and fix CMS static-route fallback for newly published or metadata-incomplete content without losing crawler SEO.
- [x] Point every WooCommerce download at the 1.2.1 package required by controlled sandbox authorization; focused tests, visible buttons and HTTP 200 downloads verified.

# Shadowfax production activation
- [x] Enable the courier toggle with explicit approval and check the production endpoint.
- [x] Correct coverage queries to documented pickup, delivery and seller-return services and exact Regular tiers.
- [x] Verify corrected deployed production coverage and record activation outcome: 462022 → 456001 serviceable; 560007 → 560068 rejected for pickup/return; 3 tests pass.

# B2B tiered pricing replacement
- [x] Review and approve implementation plan; Growth uses listed slab rates (5kg ₹115, 10kg ₹165, 25kg ₹255).
- [x] Implement effective-dated pricing storage, monthly tiers, server quotes and immutable booking snapshots.
- [x] Connect business pricing/dashboard and super-admin pricing management without changing B2C or refund safety.
- [x] Verify tier/weight boundaries, tax, multi-package, custom rates, quote expiry, historical and consumer regressions.
- [ ] Verify signed-in quote → prepare → payment and admin publish end-to-end — external unmanaged Supabase cannot provide a test session.

# Pricing breakdown correction
- [x] Correct future pricing metadata without changing charged prices.
- [x] Apply evidence-based historical breakdowns across admin views and Excel reports.
- [x] Distinguish quoted courier cost from payable on failed/refunded orders.
- [x] Verify regression tests and preview build (9 tests pass; build OK).

# Business wallet and merchant API
- [ ] Finish wallet safety and authenticated verification — blocked by declined refund-safety migration and unavailable external Supabase test session; wallet shipment creation is paused.
- [x] Diagnose Atulit login role mismatch: active Operations role; use /ops/login.

# Stage-based cancellation charges
- [x] Server-side quote, partial refunds in all six cancel handlers, admin waiver, settings tab, refund policy, business/admin pop-up (6 tests pass).
- [ ] Consumer self-cancel button — consumers currently email support to cancel; needs a decision before adding.
- [ ] Confirm admin-retry-booking is live and test Try Again on a real low-balance failure — deployment is blocked by the Supabase project's maximum Edge Function count; order 6A775DBB was recovered through the existing XpressBees booking connection instead.

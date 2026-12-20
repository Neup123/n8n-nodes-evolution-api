## 4.4.6

- Synchronize Evolution 5.6.4 catalog no-price, visibility and safe diagnostics contract.

# 4.4.5

- Synchronize Evolution 5.6.3 catalog schemas, all-image results and product create/update/delete image array examples. Saved operation keys are unchanged.

# 4.4.4 (2026-12-18)

- Synchronize generated metadata with Evolution 5.6.2 / Baileys 7.2.4. Existing HTTP sendButtons and list DTOs and saved operation keys remain unchanged. The server translates them to native interactive content.

# Changelog

## 4.4.3 - 2026-12-14

- Fix settings-template operations resolving hidden parameters from unrelated routes. List/bindings and edit without replacement settings no longer parse unrelated JSON.
- Omit stale target values for instance-level bindings; preserve PN/LID and existing API contracts.
- Extend compiled route tests and isolated n8n 2.10.4 workflow checks.

## 4.4.2 - 2026-12-14

- Synchronize generated metadata with Evolution 5.6.1 / Baileys 7.2.2 while preserving the existing 135 method allowlist and saved operation parameters.
- Verify full PN/LID removal requests through both group routes and preserve individual provider outcomes. Optional sticker sound is retained in the typed JSON payload.
- Prevent automatic movement of the GHCR latest tag; explicit manual promotion remains available.
- Existing n8n installation and workflows need no migration for this metadata update.

## 4.3.0 - 2026-09-21

- Added guided create, edit, duplicate, delete, list, assign, and unassign operations for shared settings templates.
- Added optional settings-template selection to supported message-send operations.
- Validated phone numbers and full WhatsApp PN, LID, group, status, and broadcast identifiers before sending.
- Added Chat → Delete Message using the complete original WhatsApp message key.
- Requires Evolution API 5.2.0 or later for settings-template operations.

## 4.2.0 - 2026-09-16

- Added a 1–100% near-duplicate similarity threshold to Instances → Set Behavior.
- Clarified that duplicate lookback is time-based and checks every successful send to the same recipient inside the window, not a fixed number of messages.
- Requires Evolution API 5.2.0 or later for approximate duplicate matching.

## 4.1.2 - 2026-09-16

- Documented and exposed the Evolution API 5.1 canonical local-message response, provenance, PN/LID aliases, and delivery evidence.
- Clarified that `PENDING`, `PROVISIONAL`, `SERVER_ACK`, and `SERVER_ACCEPTED` are not recipient-delivery evidence.
- Improved Chat → Search Messages labels and field explanations.
- Documented the breaking PN/LID safety correction: unresolved LID digits are never exposed as a phone number.
- Requires Evolution API 5.1.0 for the new response fields and future message idempotency.

## 4.1.1 - 2026-09-14

- Added controls for unique new/dormant-recipient outreach and the inbound inactivity window.
- Documented `NEW`, `DORMANT`, `ENGAGED`, and `NON_DIRECT` audit categories and the `outreach_recipient_limit` response.
- Requires Evolution API 5.0.0 or later for the new controls and non-2xx runtime-action error contract.

## 4.1.0 - 2026-09-14

- Added complete Automation Safety & Pacing controls to Instances → Set Behavior, including instance daily limits and opt-in recipient allowlisting.
- Added Instances → Get Outbound Safety Audit with recipient and delivery-status filters.
- Added field-by-field policy, output, and retry guidance.
- Requires Evolution API 4.2.0 or later for the new operations.

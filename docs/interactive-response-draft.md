# Archived interactive response (draft API #214)

The Message → Get Interactive Response operation reads an exact Evolution archive `Message.id` from the selected instance. It uses the existing Evolution credential and sends only `messageId`; it never requests a live provider read. The operation requires a server containing the draft API contract at `eb825043ef09ad4f3c7c0940ca22ff66a2e7b52e` or a compatible later version. Production 5.6.10 alone does not establish support. Existing workflow resource and operation values are unchanged.

The server may return a selected button, template, list or supported native-flow ID, a minimized form/galaxy marker, or null. It does not expose form answers or prove payment. The optional `parentMessageId` is archive evidence only; it is not proof of delivery, selected-option membership, campaign outcome or account ownership. Treat absence as unverified. For full conditions see the API draft's `docs/baileys-740-interactive-response-parent-evidence.md`.

Synthetic example: set instance to `demo`, archived message ID to `archive_123`, then inspect `{{$json.data.result.response}}`. Store credentials in n8n's credential manager, never in the workflow. No production workflow is changed by installing this draft.

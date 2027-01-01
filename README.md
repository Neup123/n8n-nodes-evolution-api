# n8n Evolution API Node

This is an unofficial WhatsApp API node for n8n, with direct support for the Baileys 7 API exposed by
[`Neup123/evolution-api`](https://github.com/Neup123/evolution-api).

Version 4 adds a scoped **WhatsApp Archive** resource for Evolution API 4.1, including archive searches, policy management, existing-database backfill, integrity checks, and preview-confirm purges. See [the archive node reference](docs/archive.md). This is a breaking node release because the duplicated legacy all-methods resource was removed.

## Baileys operations

Choose a focused Baileys resource: **Account & Privacy**, **Business & Catalog**, **Call & Message**, **Community**,
**Group**, **Newsletter**, or **Advanced Protocol**. Then select the WhatsApp operation and the connected Evolution API
instance. Every operation has a practical explanation. The node displays a named field for every method argument,
string lists can be entered as repeated values, and enum arguments are dropdowns; for example,
`communityParticipantsUpdate` shows `jid`, `participants`, and an `action` dropdown.

The duplicated **Baileys: All Methods (Legacy)** selector has been removed. Existing focused resources retain the same method values, so migrate a saved legacy node by selecting the corresponding focused Baileys resource. Community, Group, and Newsletter operation names omit the redundant resource prefix. The [generated contract tree](docs/baileys/README.md) documents every request field, its meaning, and every response structure.

```json
{
	"jid": "120363000000000000@g.us",
	"participants": ["5511999999999@s.whatsapp.net"],
	"action": "add"
}
```

For methods that accept `Buffer` or `Uint8Array`, use a Base64 envelope:

```json
[{ "$base64": "SGVsbG8=" }]
```

The node calls `POST /baileys/<group>/<method>/:instanceName`. See the Evolution API Swagger UI at `/docs` or
query `GET /baileys/methods/:instanceName` for the live method registry. Version 2 requires Evolution API v3; the old
ordered-argument routes were removed from that API as a breaking change.

Eligible reads are local-first: Evolution returns a fresh, instance-scoped database snapshot without contacting
WhatsApp. Enable **Force Live WhatsApp Read** when a workflow explicitly needs an immediate refresh. Missing or expired
snapshots and method-relevant empty results are refreshed automatically, persisted, and live failures are returned instead of silently serving stale data.

See the [local-first workflow guide](docs/local-first-reads.md) for supported operations, upgrade requirements, and safe verification.

**Chat → Search Messages** returns the canonical local message record from Evolution API 5.1, including PN/LID aliases, origin, monotonic evidence state, acknowledgement timestamps, and `MessageUpdate[]`. A successful API send or `SERVER_ACK` is not proof of delivery; workflows should require `DELIVERY_ACK`, `READ`, or `PLAYED`. See the [operational message integrity node guide](docs/message-archive-integrity.md).

**Chat → Delete Message** automatically detects whether the archived message belongs to the connected account or another group participant, selects group-admin deletion when applicable, and rejects unconfirmed `PENDING` submissions. See the [Delete Message node guide](docs/delete-message.md).

For participant webhooks, an `@lid` value is not a phone number. Evolution API 5.1 exposes a verified PN as `participantsData[].phoneNumber` only when WhatsApp supplied the mapping; otherwise it is `null` and `identityResolved` is `false`. The same guide documents every normalized identity field.

**Instances → Set Behavior** also exposes the API's complete Automation Safety & Pacing policy: bounded typing indicators, instance/recipient rate limits, quiet hours, suppression and optional recipient allowlisting, configurable exact/near-duplicate blocking, failure pauses, audit retention, and a durable cooldown queue for text messages. Use **Messages → Get Outbound Queue** to inspect its schedule and **Messages → Clear Outbound Queue** to cancel unsent work. See the [n8n policy guide](docs/outbound-automation-safety.md) and [API policy reference](https://github.com/Neup123/evolution-api/blob/main/docs/outbound-automation-safety.md).

The draft **Message → Get Interactive Response** operation reads bounded local archive evidence; see [compatibility and limits](docs/interactive-response-draft.md).

## Building webhook workflows

This fork provides a dedicated AsyncAPI contract—the webhook/event equivalent of Swagger—with all 49 Evolution webhook
events, complete HTTP envelopes, event-specific `data` schemas, allowed values, examples, and useful n8n expressions.
Open `/webhooks/docs` on your Evolution API server, or read the
[webhook payload guide](https://github.com/Neup123/evolution-api/blob/main/docs/webhooks.md).

For a single n8n Webhook node, use its production `/webhook/` URL and leave **Webhook by event** disabled. Route events
with a Switch node using `{{$json.event}}`. When Webhook by event is enabled, Evolution appends a suffix such as
`/messages-upsert`, so n8n needs an exact route for every enabled suffix.

## Install in n8n

The n8n **Install community nodes** screen only accepts package names published to the npm registry. This fork is not
published to npm yet, so install its prebuilt GitHub Release package as a custom extension instead. This avoids the
community-package reconciler removing a package that was not installed from npm. It adds only the node to your
existing n8n installation; it does not install another n8n instance.

For an existing Docker container:

```bash
docker exec -u node -it <your-n8n-container> sh -lc \
  'mkdir -p ~/.n8n/custom && cd ~/.n8n/custom && npm install \
  https://github.com/Neup123/n8n-nodes-evolution-api/releases/download/v4.4.1/n8n-nodes-evolution-api-en-4.4.1.tgz \
  --ignore-scripts'
docker restart <your-n8n-container>
```

For an existing non-Docker, self-hosted n8n:

```bash
mkdir -p ~/.n8n/custom
cd ~/.n8n/custom
npm install \
  https://github.com/Neup123/n8n-nodes-evolution-api/releases/download/v4.4.1/n8n-nodes-evolution-api-en-4.4.1.tgz \
  --ignore-scripts
```

Restart n8n after installation. As an optional alternative, the prebuilt image below contains n8n and this node:

```yaml
services:
  n8n:
    image: ghcr.io/neup123/n8n-evolution-api:latest
    restart: unless-stopped
    ports:
      - '5678:5678'
    volumes:
      - n8n_data:/home/node/.n8n

volumes:
  n8n_data:
```

## Credit

This project is based on the [n8n-nodes-evolution-api](https://github.com/oriondesign2015/n8n-nodes-evolution-api) by [OrionDesign](https://github.com/oriondesign2015).

## Evolution API 5.2 settings templates

See [settings-template compatibility](./docs/settings-template-compatibility.md) for precedence, assignment operations, and per-request overrides.

## Candidate Evolution / Baileys 7.2 compatibility (unreleased)

The draft server candidate [b0a77d1](https://github.com/Neup123/evolution-api/tree/b0a77d199effa8fa3a2a2145f304085588b0520b) (Evolution integration PR #115) exposes optional `gifPlayback` and `gifAttribution` on `POST /message/sendMedia/{instanceName}`. In Message → Send Video, select either field explicitly under Options. Attribution: 0 = None, 1 = GIPHY, 2 = TENOR. Existing workflows omit both keys; no server upgrade is required for unchanged sends. Only use the new options on a server that implements them. A PENDING response is not proof of delivery. The generated 135-method contract and version manifest are synced from server candidate `bfad076045e26b1a35d983b1201cb51732c44241`; existing resource/operation values are unchanged. Four new optional method arguments (retry status session/kind, receipt class, and group-create options) are only forwarded when explicitly supplied. They require the stable candidate server. Experimental history sharing/import, status publishing, linked-media, native newsletter and VoIP activation remain separate gates; the node does not activate them. No live WhatsApp traffic or production changes.

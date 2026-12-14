# Evolution API settings-template compatibility

This node package supports Evolution API's live settings-template hierarchy:

1. per-request template override
2. exact group or contact assignment
3. instance default assignment
4. existing instance and server defaults

Use the **Settings Template** resource to create, edit, duplicate, delete, list, assign, unassign, and inspect bindings. Template settings may contain only `localReadTtlSeconds`, `localReadTtlOverrides`, and `automationSafety`.

All Message operations expose optional **Settings Template ID**. Passing it selects the highest-precedence policy for that request. Leave it blank to use the recipient assignment or instance default. Raw `@username` values remain invalid destinations; use the authoritative full `@lid` from WhatsApp.

## Operation-specific input handling

List and bindings do not require Settings JSON. Saved hidden parameters from previously selected operations are ignored. Edit without replacement settings keeps the current settings; Create and Edit with replacement settings reject malformed JSON before sending a request. Instance-scope assignments do not send a stale group/contact target.

Acceptance: after build, run `node --test test/settings-template-operation.test.cjs` for exact isolated request contracts and hidden-parameter rejection, plus the isolated n8n 2.10.4 workflow suite (`Dockerfile.n8n-candidate-test`, network none) for saved List/Create/Edit node behavior. No connected WhatsApp or production data is used.

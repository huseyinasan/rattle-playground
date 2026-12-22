# Security and privacy

This learning tool runs a bounded interpreter in the browser. It cannot certify the safety of a real program. Please keep confidential code and personal data out of examples, shared links, issue reports and screenshots.

## Report a concern

If the repository has a private **Report a vulnerability** button in its Security tab, use it. Otherwise email [hello@tryrattle.org](mailto:hello@tryrattle.org) to arrange a private channel without disclosing sensitive details. Share the affected version, browser, expected behavior and a minimal harmless reproduction privately. For concerns specific to upstream Rattle, consult the [upstream project](https://github.com/anthropics/rattle).

## Review boundaries

- Run snippets only in the bounded local interpreter. Treat imported files, local storage, fragments and editor content as untrusted input. Validate stored data before use. Invalid share links must never restore or overwrite local work.
- Shared links contain readable code and inputs. Never share confidential code through them.
- Do not add arbitrary code execution, server-side compilation or dynamic evaluation. Review any changes to HTML rendering and link handling.
- Keep code and inputs local. Never collect source, fragments, user files or raw error contents in telemetry.
- Preserve third-party notices and review bundled dependencies before distribution. Do not include credentials or private notes in static assets.
- Keep the [upstream threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md) distinct from the behavior of this independent interpreter.

## Browser and hosting controls

The local HTTP preview and the generated Cloudflare [static header rules](https://developers.cloudflare.com/workers/static-assets/headers/) share the policy in `scripts/headers.cjs`. The [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy) restricts scripts to local files, blocks dynamic evaluation and inline script execution, and disallows script-initiated network connections, framing, form submissions and base URL overrides. CodeMirror requires inline styles and embedded image data. Keep those exceptions limited to styles and images.

Publish only the reviewed static assets and their header rules. Preserve public read access to the example catalog and Markdown. Check the deployed headers on pages, assets and missing routes after release. Repeat those checks whenever the host changes. These HTTP headers do not apply to files opened directly from disk.

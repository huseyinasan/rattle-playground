# Security and privacy

This learning tool runs a bounded interpreter in the browser. It cannot certify the safety of a real program. Please keep confidential code and personal data out of examples, shared links, issue reports and screenshots.

## Report a concern

If the repository has a private **Report a vulnerability** button in its Security tab, use it. Otherwise email [hello@tryrattle.org](mailto:hello@tryrattle.org) to arrange a private channel without disclosing sensitive details. Share the affected version, browser, expected behavior and a minimal harmless reproduction privately. For concerns specific to upstream Rattle, consult the [upstream project](https://github.com/anthropics/rattle).

## Review boundaries

- Treat imported files, local storage, fragments and editor content as untrusted input. Keep parser limits and validate data before use.
- Do not add arbitrary code execution, server-side compilation or dynamic evaluation. Review any changes to HTML rendering and link handling.
- Keep code and inputs local. Never collect source, fragments, user files or raw error contents in telemetry.
- Preserve third-party notices and review bundled dependencies before distribution. Do not include credentials or private notes in static assets.
- Keep the [upstream threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md) distinct from the behavior of this independent interpreter.

# Contributing to Rattle Playground

Learning Rattle? A confusing sentence, a surprising result or a single failing input can be a useful first contribution. Please write in English and follow our [code of conduct](CODE_OF_CONDUCT.md).

## Try a small change

Use Node.js 20 or newer. No package installation is needed. From the project root, run the tests and start the local server.

```sh
npm test
npm run dev
```

Open the local address printed by the server. Everything in `dist/` is public. Keep credentials and private examples out of this directory and out of issue reports.

## Share what you found

- For a bug, give the smallest example you can, the exact input and the result you expected. Check shared links for private code.
- For a lesson, start with a question. For example, what happens when you double 127? What changes at 128? Explain which inputs a precondition excludes.
- For a fix, add a test that catches the original problem. For a visual change, describe what you checked in the browser.

The browser checks a finite set of inputs using a small interpreter. Report how many inputs passed, failed or were skipped when relevant. Reserve formal proof claims for results that a proof checker actually verified.

For a question or wording suggestion, you can also email [hello@tryrattle.org](mailto:hello@tryrattle.org). Please omit private code and personal information.

## Open a pull request

Keep the change focused. Run `npm test` again and report any checks you could not run. Contributions are licensed under Apache-2.0. Preserve attribution and license notices for reused material.

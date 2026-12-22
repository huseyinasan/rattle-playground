# Try Rattle

An independent, open-source Rattle playground for people reviewing code written with AI. Pick a proposed fix for a checkout bug, compare its promise with the change due and open it in an editable playground.

> As machines become better at proving software correct, humans must become better at understanding what correctness means.

## Try it

[Try Rattle](https://tryrattle.org/) · [Try the $30 checkout](https://tryrattle.org/experiments/checkout/) · [Open the playground](https://tryrattle.org/playground/) · [Rattle vs Rust](https://tryrattle.org/learn/rattle-vs-rust/) · [Read the agent guide](https://tryrattle.org/agents/)

Open `dist/index.html` in a browser, or use Node.js 20+ to preview the site locally. There are no packages to install.

```sh
npm test
npm run dev
```

If port 4173 is already in use, run `npm run dev -- --port 4174` and open [the alternate preview](http://127.0.0.1:4174/).

Open [the home page](http://127.0.0.1:4173/) and select **Get Started**. You can also open [the learning guide](http://127.0.0.1:4173/learn/), [the checkout review](http://127.0.0.1:4173/experiments/checkout/), [the average experiment](http://127.0.0.1:4173/experiments/average/), [the ticket counter](http://127.0.0.1:4173/experiments/counter/), [the gift card](http://127.0.0.1:4173/experiments/balance/), [the sorting experiment](http://127.0.0.1:4173/experiments/sort/) or [the playground](http://127.0.0.1:4173/playground/). Stop the server with Ctrl+C. Run `npm run bundle:editor` to create a portable, standalone HTML copy of the editor only.

## How experiments work

Each step introduces one idea. Look at the situation, predict the outcome, then watch what changes. You can pause, replay or scrub a diagram with the arrow keys. Reduced motion shows the final frame first. Expand **Change the numbers** to test a new input or **See the Rattle code and test results** to inspect the program. Each experiment ends with a new situation that tests the same idea. The worked findings remain readable without JavaScript.

## First review

1. Pay $100 for a $70 item. Predict whether giving back $0 passes the register’s one check.
2. Select **Check for exactly $30**. The same $0 now fails. Change the price to $60 and watch the change due increase from $30 to $40.
3. Choose a fix. Compare A, B and C on the same receipt. Fix A only covers exact payments. B passes its limit while giving back $0. C returns the excess. Try the delivery question.
4. To explore the code, open B in the playground. Replace `result ≤ paid` with `result ≡ paid - price` and run with Cmd+Enter or Ctrl+Enter. The unchanged calculation now fails on 32,640 pairs. In a contract, subtraction stops at zero.

## Repair a weak promise

1. In the average experiment, predict whether returning 0 for 10 and 20 passes a rule that forbids answers above the average.
2. Select **Require the exact average**. The program still returns 0. Asking for exactly 15 exposes the bug. Across all pairs, the same calculation goes from 65,536 passes to just 3.
3. Try adding first. With 255 and 255, the sum of 510 overflows a byte before division. Select **Divide each number first** to see how the two leftover halves recover the last unit.
4. Use **Try a new example** to answer the discount question.

## Find the missing input

1. Open the ticket counter. One more sale takes 254 to 255. Predict whether the counter can show 256.
2. Compare the overflow at 255 with the same calculation under `requires { n < 255 }`. Try 254 and 255 under **Change the starting count** on each step.
3. Compare all 256 inputs. Both versions pass 255. The first fails once. The second skips that input. The app must handle the limit separately. Use the return policy question to check your understanding.

## Protect a declined payment

1. Predict the remaining balance when an $8 book costs more than the $5 on a gift card. The original rule skips this purchase.
2. Include declined purchases. In this model, subtraction in a contract stops at zero, so a rule that just subtracts the price accepts a lost balance.
3. Require the card balance to stay unchanged on a decline. The unchanged code now fails on 32,385 pairs. Fix the calculation and try an affordable $3 purchase on the same card.
4. Apply the same reasoning to a failed class booking. The code, report and playground links for each version are available under **See the Rattle code and test results**.

## Keep every price when sorting

In [the sorting experiment](http://127.0.0.1:4173/experiments/sort/), try an empty output, then a program that keeps the length but copies a price. Check that every original price appears just as often after sorting. Change the list and try the café receipt.

This is a conceptual JavaScript model. Lists are outside the local Rattle interpreter. The 24 Rattle example IDs and the standalone checker cover the original subset only. Find this separate [sorting report](http://127.0.0.1:4173/api/v1/models/sort.json) under `models` in the catalog. It includes all 40 inputs and a citation for each program. Run `node --test tests/backlog.test.cjs tests/sort.test.cjs` to reproduce the model checks locally.

## Compare Rattle and Rust

Read [Rattle vs Rust](http://127.0.0.1:4173/learn/rattle-vs-rust/). The guide separates Anthropic’s debug build target from runtime performance and explains what a proof can establish when an agent writes code. Compare the two checkout rules on the same input. The Rust test is illustrative. Both runnable links use the local Rattle subset.

## What the results mean

This is a small browser interpreter. It accepts one short function with one or two unsigned 8-bit inputs, a single byte result, limited arithmetic, comparisons, conditional expressions and simple contracts. It includes a special case for plain text output. Regular expressions and parser limits bound the supported syntax. A source file can be at most 8,192 JavaScript string units.

Numeric checks enumerate 256 inputs or 65,536 pairs. The interpreter skips inputs outside the precondition. Executable intermediate values must fit in a byte. Contract arithmetic models natural numbers within the exact integer range of JavaScript. Exact results are specific to this model. The editor's map summarizes groups of inputs while the checkout experiment uses one cell per pair.

The app does not invoke the Rattle compiler, produce AnTT proofs or establish properties of deployed software. Language support and behavior can differ from upstream. See the [Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) and [threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md). This project has no affiliation with Anthropic.

## Read or check examples with an agent

Use the [agent guide](http://127.0.0.1:4173/agents/) in the local preview. The twelve HTML pages expose the main findings without JavaScript. Each has a Markdown companion. The [reading list](http://127.0.0.1:4173/llms.txt), [JSON catalog](http://127.0.0.1:4173/api/v1/index.json) and [OpenAPI description](http://127.0.0.1:4173/openapi.json) describe 24 public examples. For local testing, resolve the production URL paths against the local server.

```sh
node scripts/check.cjs --list
node scripts/check.cjs --example change-b --args '[100,70]'
node scripts/check.cjs --example checkout-exact --args '[100,70]'
node scripts/check.cjs --example score-b --args '[42,180]'
node scripts/check.cjs --example average-weak --args '[10,20]'
node scripts/check.cjs --example average-exact --args '[10,20]'
node scripts/check.cjs --example average-naive --args '[255,255]'
node scripts/check.cjs --example average-safe --args '[255,255]'
node scripts/check.cjs --example counter-full --args '[255]'
node scripts/check.cjs --example counter-guarded --args '[255]'
node scripts/check.cjs --example balance-restricted --args '[5,8]'
node scripts/check.cjs --example balance-weak --args '[5,8]'
node scripts/check.cjs --example balance-exact --args '[5,8]'
node scripts/check.cjs --example balance-safe --args '[5,8]'
node scripts/check.cjs --stdin --args '[5,8]' < example.rt
```

The last command needs your own two-input example. The score example reports 65,536 contract passes and 32,640 missed records. It returns 42 for a goal of 180. Compare `counts.passed` with `goal.counts.mismatch`, which counts only passing results that miss the goal. A failed postcondition counts under `counts.wrong`. An overflow counts under `counts.unsafe`. Check `status` and `formalProof` before interpreting the report. Use the public record's `citation` to link the result. The downloadable checker in `dist/downloads/` works on its own with the same flags.

The site serves precomputed reports through GET requests. It has no endpoint for submitting source. In browsers supporting WebMCP, the home page offers `compare_rattle_change` and `compare_rattle_scores` and the editor offers `check_rattle_source`. They use only explicit inputs and leave the current edit untouched.

## Update the site

```sh
npm run build
npm run check:generated
npm test
```

With the preview running, use `npm run audit:site -- http://127.0.0.1:4173/` in a second terminal. It checks HTTP responses, canonical links, crawl rules, example data, the downloadable checker and a missing URL. Local tests cannot predict search rankings or inclusion in AI answers.

## Check a release locally

Run `npm run release:check` to compare the public files with the generated outputs and the list of authored assets in `scripts/release.cjs`. Review any unexpected file before adding it to the list. A successful check cannot rule out sensitive content. Inspect the site and included source separately.

After the browser and HTTP checks, `npm run release:prepare` runs the tests and copies only the reviewed site files into `.private/mission-06/<id>/dist/`. The adjacent manifest records file sizes and SHA-256 digests. Repeating the command verifies an existing copy without overwriting it. Compare the full digest before approving the candidate. The local command makes no deployment or DNS changes.

## Where to work

| Location | Contents |
| --- | --- |
| `scripts/site.cjs`, `dist/site.css`, `dist/experiments/illustrations.svg` | Home and Learn pages, shared navigation, footer, original illustrations and styles |
| `dist/review.js`, `dist/review.css`, `dist/experiments/checkout/` | The checkout review, diagrams and comprehension question |
| `dist/experiments/guide.js`, `guide.css` | Shared SVG helpers, playback controls, step indicator and layout for all experiments |
| `dist/change.js` | Checkout candidates and independent goal |
| `dist/scores.js`, `dist/compare.js` | Archived score candidates and the shared comparison of byte pairs with an independent goal |
| `dist/experiments/sort/` | Conceptual list model, guided sorting review and price tag animations |
| `dist/experiments/balance/` | Gift card purchase, included and skipped declines, stronger promise and corrected calculation |
| `dist/experiments/counter/` | One-byte ticket counter, guard, comparison of all starting counts and return policy question |
| `dist/experiments/average/` | Four programs and the independent rule in `lesson.js`, scene descriptions in `steps.js`, SVG diagrams in `art.js`, navigation and playback in `average.js`, HTML and styles |
| `dist/playground/` | Editor UI, examples, finite interpreter and vendor notices |
| `tests/` | Interpreter, lessons, CLI, HTTP, discovery and browser tool tests |
| `serve.cjs`, `bundle.cjs` | Local server and portable editor builder |

The public directory contains both authored and generated files. Keep it under version control and never clear it. The build generates the home and Learn pages in full. On experiment and editor pages, it updates the marked sections in the HTML. Review `scripts/build.cjs` before editing them. The average and balance pages run each selected pair locally and use the generated reports for the all-pairs totals. Change guides in `scripts/guides.cjs`, the comparison in `scripts/rust-comparison.cjs` and catalog formats in `scripts/discovery.cjs` and the shared HTTP security policy in `scripts/headers.cjs`. The editor, CLI and downloadable checker share the same bounded interpreter. Rebuild after changes and commit the refreshed files with the source.

## Contact

Questions, corrections and suggestions are welcome at [hello@tryrattle.org](mailto:hello@tryrattle.org). Please omit private code and personal information.

## Privacy and contributing

[About Try Rattle](http://127.0.0.1:4173/about/) explains the local interpreter, storage, sharing and third-party licenses.

Built-in example edits can be stored in the browser. Download an edited .rt file to keep it. The hosted share control puts source and inputs in the link fragment. Anyone with the link can read them. Links provide no confidentiality. Opened from a local file, the editor offers file import instead.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) before submitting a change. Original project files are offered under [Apache-2.0](LICENSE). The bundled editor keeps its [own notices](dist/playground/editor-licenses.txt). The page layout takes inspiration from the [Rust website](https://rust-lang.org/). Alfa Slab One and Fira Sans are served locally under the [SIL Open Font License](dist/fonts/LICENSE.txt).

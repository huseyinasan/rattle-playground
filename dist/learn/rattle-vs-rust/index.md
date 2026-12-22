# Rattle vs Rust

[Original page](https://tryrattle.org/learn/rattle-vs-rust/)

Safe Rust uses ownership and borrowing to prevent memory errors. Anthropic’s Rattle combines similar rules with proofs about program behavior. When an AI agent writes the code, who decides what it must prove?

## Is Rattle 10× faster than Rust?

[Cite this section](https://tryrattle.org/learn/rattle-vs-rust/#speed)

Anthropic’s 10× target is for debug builds. If Rust took 10 seconds to compile a development version of a program, Rattle’s goal would be about 1 second for the same work. This example illustrates the target. Runtime speed is a separate measurement.

A separate goal is under 100 milliseconds from an edit to a new executable when an incremental build reuses earlier work. Both figures are targets. Try Rattle has run no speed benchmarks.

[Anthropic’s Rattle README](https://github.com/anthropics/rattle)

## Who checks the work of an AI coding agent?

[Cite this section](https://tryrattle.org/learn/rattle-vs-rust/#ai-agents)

Anthropic designed Rattle for a future in which AI models write much of our software and help construct proofs. A human can specify the behavior in a contract. An agent can propose code and a proof. AnTT, Rattle’s proof assistant, checks the proof against the contract.

Our advice is to agree on the rule before the agent changes the code. If an agent can also weaken the rule, a green check can hide a bug. Imagine asking it to fix a checkout that gives back zero.

[Anthropic’s Rattle README](https://github.com/anthropics/rattle) · [Rattle language guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md)

## Where did the $30 go?

[Cite this section](https://tryrattle.org/learn/rattle-vs-rust/#checkout-exact)

You pay $100 for a $70 item. The register gives you $0. Change only the rule and watch the very same answer go from a pass to a failure.

| Rule | Result |
| --- | --- |
| `result ≤ paid` | Pass. $0 is within the $100 limit. |
| `result ≡ paid - price` | Fail. You are owed $30. |

[Try upper limit →](https://tryrattle.org/playground/#code=eyJpbmRleCI6MCwiY29kZSI6IiNbdG90YWxdXG5wdWIgZm4gY2hhbmdlKHBhaWQ6IHU4LCBwcmljZTogdTgpIC0-IHU4XG4gICAgZW5zdXJlcyB7IHJlc3VsdCDiiaQgcGFpZCB9XG57XG4gICAgMFxufSIsImFyZ3MiOlsxMDAsNzBdfQ) · [Try exact change →](https://tryrattle.org/playground/#code=eyJpbmRleCI6MCwiY29kZSI6IiNbdG90YWxdXG5wdWIgZm4gY2hhbmdlKHBhaWQ6IHU4LCBwcmljZTogdTgpIC0-IHU4XG4gICAgZW5zdXJlcyB7IHJlc3VsdCDiiaEgcGFpZCAtIHByaWNlIH1cbntcbiAgICAwXG59IiwiYXJncyI6WzEwMCw3MF19)

Try Rattle checked all 65,536 pairs of whole-dollar amounts from 0 to 255. The upper limit passed every pair, including 32,640 wrong answers. The exact rule rejected those same 32,640 answers. Neither rule excluded any inputs.

This is a finite check in our interpreter. It produces no formal proof. The goal is to return the amount above the price, or zero for an exact or short payment. Subtraction in this contract stops at zero.

[Upper limit data (JSON)](https://tryrattle.org/api/v1/examples/change-b.json) · [Exact change data (JSON)](https://tryrattle.org/api/v1/examples/checkout-exact.json)

## How would you catch this bug in each language?

[Cite this section](https://tryrattle.org/learn/rattle-vs-rust/#code)

In Rust, zero is a valid value of the return type u8, a whole number from 0 to 255. Ownership checks cannot tell that a customer is owed money. A test can check the receipt directly.

### Rust · One receipt

```rust
fn change(_paid: u8, _price: u8) -> u8 {
    0
}

#[test]
fn returns_change() {
    assert_eq!(change(100, 70), 30);
}
```

This test would fail because it expects 30 and gets 0. The Rust snippet is illustrative. This page does not run Rust.

### Rattle · Every allowed receipt

```rattle
#[total]
pub fn change(paid: u8, price: u8) -> u8
    ensures { result ≡ paid - price }
{
    0
}
```

The ensures clause states the required result for every allowed input. A proof of this claim would have to cover the receipt above. Returning zero fails that obligation.

[Ownership in Rust](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html) · [Writing Rust tests](https://doc.rust-lang.org/book/ch11-01-writing-tests.html) · [Rattle language guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md)

## Why a new language if Rust can verify code?

[Cite this section](https://tryrattle.org/learn/rattle-vs-rust/#verification)

You can test every pair in this small example in Rust too. You can also use a tool like Verus to prove properties of programs written in a subset of Rust.

Anthropic’s stated aim is to keep the part of the system you must trust small. Rattle puts contracts and proofs into the language and build process. Its design extends verification through the compiler back end to executable bytes. You still have to trust the translation from source code to the compiler’s intermediate form.

Rattle is a research preview. In a verified build the required proofs must check. Skipping proofs removes that guarantee. Anthropic documents known gaps and advises against production use.

[Verus for Rust](https://github.com/verus-lang/verus) · [Rattle language guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [Rattle threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md) · [Anthropic’s Rattle README](https://github.com/anthropics/rattle)

## What should you ask the agent next?

[Cite this section](https://tryrattle.org/learn/rattle-vs-rust/#review)

“Keep the current code. Find a receipt that passes the upper limit but leaves the customer short.”

Suppose the agent makes the register return $30 every time. It passes that first receipt. Now change the price to $60. You paid $100, so you should get $40. The fixed amount leaves you $10 short. The exact rule catches the mistake on the second receipt too.

[Try the checkout experiment](https://tryrattle.org/experiments/checkout/) · [Read about requires and ensures](https://tryrattle.org/learn/contracts/)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

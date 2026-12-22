# Try Rattle | Interactive Rattle Playground

[Original page](https://tryrattle.org/)

Learn Rattle with five interactive experiments. Test the rules behind AI-written code, compare Rattle with Rust and try the playground in your browser.

If AI can write code and prove it correct, who checks that it’s proving the right thing?

[Learn Rattle](https://tryrattle.org/learn/)

## Why Rattle?

- **Clarity** — Write down what a program must do. At a checkout, the rule can say exactly how much change a customer should get.
- **Verification** — Rattle lets you prove that code follows a written rule. Here, you can test small examples in your browser and see which inputs break a rule.
- **Judgment** — Even a perfect proof can miss your goal. Change the rule, keep the code the same and see how a passing check can hide a mistake.

## Try an experiment

- [Checkout](https://tryrattle.org/experiments/checkout/) — Can you get no change and still pass the check?
- [Average](https://tryrattle.org/experiments/average/) — How can two valid numbers overflow when you add them?
- [Tickets](https://tryrattle.org/experiments/counter/) — What happens when the counter tries to go past 255?
- [Gift card](https://tryrattle.org/experiments/balance/) — Should a declined purchase ever change your balance?
- [Sorting](https://tryrattle.org/experiments/sort/) — Can a sorted list lose a price? Try a small JavaScript model.

[Rattle vs Rust — two rules for the same checkout](https://tryrattle.org/learn/rattle-vs-rust/#checkout-exact)

## Get involved

- [Learn Rattle](https://tryrattle.org/learn/) — Meet Rattle through a small example. See how one line states what a function promises.
- [For agents](https://tryrattle.org/agents/) — Give your agent an example to review. Compare its answer with the source and the results for every input.
- [View on GitHub](https://github.com/huseyinasan/rattle-playground) — Improve an explanation, add a test or suggest a better example. Small contributions are welcome.

Fix B only promises never to give back more than you paid. Pay $100 for a $70 purchase and it gives back $0 instead of $30. It passes all 65,536 checks but shortchanges the customer on 32,640 pairs.

Only the change is measured. It is the amount paid above the price, or zero for an exact or short payment. Fix A checks exact payments only. Fix C gives the right change for every pair.

Fix B promises only that the score never decreases. It passes all 65,536 pairs of byte values but misses 32,640 new records. With an old score of 42 and a new score of 180, it saves 42. The game needs 180.

## Change fix A · Only check exact payments

When you pay the exact price, zero is right. Every payment above the price is outside this check.

```rattle
#[total]
pub fn change(paid: u8, price: u8) -> u8
    requires { paid ≡ price }
    ensures { result ≡ paid - price }
{
    0
}
```

256 of 65,536 input combinations pass the contract, 65,280 are excluded and 0 fail. The checker skips (100, 70). Change due is $30. 0 accepted pairs give the wrong change.

[Check data](https://tryrattle.org/api/v1/examples/change-a.json) · [Cite this example](https://tryrattle.org/#change-a)

## Change fix B · Set a limit on change

Giving back zero always stays under the limit. The rule never says the cashier has to return every extra dollar.

```rattle
#[total]
pub fn change(paid: u8, price: u8) -> u8
    ensures { result ≤ paid }
{
    0
}
```

65,536 of 65,536 input combinations pass the contract, 0 are excluded and 0 fail. For (100, 70), the function returns 0. Change due is $30. 32,640 accepted pairs give the wrong change.

[Check data](https://tryrattle.org/api/v1/examples/change-b.json) · [Cite this example](https://tryrattle.org/#change-b)

## Change fix C · Give back the difference

The rule specifies the exact amount. The program checks that the payment covers the price before subtracting, so the result never goes below zero.

```rattle
#[total]
pub fn change(paid: u8, price: u8) -> u8
    ensures { result ≡ paid - price }
{
    if price <= paid { paid - price } else { 0 }
}
```

65,536 of 65,536 input combinations pass the contract, 0 are excluded and 0 fail. For (100, 70), the function returns 30. Change due is $30. 0 accepted pairs give the wrong change.

[Check data](https://tryrattle.org/api/v1/examples/change-c.json) · [Cite this example](https://tryrattle.org/#change-c)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

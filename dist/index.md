# Try Rattle | Interactive Rattle Playground

[Original page](https://tryrattle.org/)

If AI can write code and prove it correct, who checks that it’s proving the right thing?

You pay $100 for a $70 purchase and get nothing back. Compare three AI fixes in a Rattle playground and find the missing $30.

Fix B only promises never to give back more than you paid. Pay $100 for a $70 purchase and it gives back $0 instead of $30. It passes all 65,536 checks but shortchanges the customer on 32,640 pairs.

Only the change is measured. It is the amount paid above the price, or zero for an exact or short payment. Fix A checks exact payments only. Fix C gives the right change for every pair.

[Rattle vs Rust — two rules for the same checkout](https://tryrattle.org/learn/rattle-vs-rust/#checkout-exact)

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

[Next experiment · Can a broken average pass every check?](https://tryrattle.org/experiments/average/)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

# Your card was declined. Now what?

[Original page](https://tryrattle.org/experiments/balance/)

## What should happen to a gift card balance after a decline?

Keep the original balance. If a card holds $5 and a book costs $8, the payment is declined and the balance should stay at $5. Checking only affordable purchases skips 32,640 pairs, including this one.

With every purchase included, a simple subtraction rule accepts $0 on a decline because subtraction in this contract stops at zero. All 65,536 pairs pass, but 32,385 leave the wrong balance.

Require the price to be deducted on approval and the entire balance to be kept on a decline. The same code now fails 32,385 checks. The other 255 declined cases start with an empty card, so zero happens to be correct. Returning the original balance on a decline meets the goal for all 65,536 pairs.

The model uses whole dollars from 0 to 255 for each input. Only the balance after the purchase is checked.

## Check only purchases you can afford

The original rule excludes every price above the card balance.

```rattle
#[total]
pub fn spend(balance: u8, price: u8) -> u8
    requires { price ≤ balance }
    ensures { result + price ≡ balance }
{
    balance - price
}
```

32,896 of 65,536 input combinations pass the contract, 32,640 are excluded and 0 fail. The checker skips (5, 8). The intended balance for this purchase is $5.

[Check data](https://tryrattle.org/api/v1/examples/balance-restricted.json) · [Cite this example](https://tryrattle.org/experiments/balance/#balance-restricted)

## Include declines with a subtraction rule

The code returns zero on a decline. Subtraction in this contract stops at zero, so the check accepts it.

```rattle
#[total]
pub fn spend(balance: u8, price: u8) -> u8
    ensures { result ≡ balance - price }
{
    if price <= balance {
        balance - price
    } else {
        0
    }
}
```

65,536 of 65,536 input combinations pass the contract, 0 are excluded and 0 fail. For (5, 8), the function returns 0. The intended balance for this purchase is $5. 32,385 passing results lose money on a decline.

[Check data](https://tryrattle.org/api/v1/examples/balance-weak.json) · [Cite this example](https://tryrattle.org/experiments/balance/#balance-weak)

## Require the original balance on a decline

Keep returning zero on a decline. Change only the promise to protect the balance.

```rattle
#[total]
pub fn spend(balance: u8, price: u8) -> u8
    ensures { (price ≤ balance → result + price ≡ balance) × (balance < price → result ≡ balance) }
{
    if price <= balance {
        balance - price
    } else {
        0
    }
}
```

33,151 of 65,536 input combinations pass the contract, 0 are excluded and 32,385 fail. For (5, 8), the check rejects a returned balance of $0. The intended balance for this purchase is $5. 32,385 balances fail the stronger rule. The first failure occurs at (1, 2). Expected undefined, got 0.

[Check data](https://tryrattle.org/api/v1/examples/balance-exact.json) · [Cite this example](https://tryrattle.org/experiments/balance/#balance-exact)

## Keep the money on the card

Keep the stronger promise. Return the original balance when the price is too high.

```rattle
#[total]
pub fn spend(balance: u8, price: u8) -> u8
    ensures { (price ≤ balance → result + price ≡ balance) × (balance < price → result ≡ balance) }
{
    if price <= balance {
        balance - price
    } else {
        balance
    }
}
```

65,536 of 65,536 input combinations pass the contract, 0 are excluded and 0 fail. For (5, 8), the function returns 5. The intended balance for this purchase is $5.

[Check data](https://tryrattle.org/api/v1/examples/balance-safe.json) · [Cite this example](https://tryrattle.org/experiments/balance/#balance-safe)

[Next experiment · Sorting](https://tryrattle.org/experiments/sort/)

[Back to the ticket counter](https://tryrattle.org/experiments/counter/)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

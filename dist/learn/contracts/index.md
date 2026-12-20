# How do requires and ensures work in Rattle?

[Original page](https://tryrattle.org/learn/contracts/)

In Rattle, the requires clause states what a caller must establish before a call. The ensures clause states what must be true if the function returns.

## Can you spend 8 from a balance of 5?

That purchase falls outside the rule price ≤ balance. In verified Rattle code, the caller must prove this condition before calling spend. The clause adds no automatic check at runtime. Try Rattle skips the pair (5, 8), so the contract leaves open what should happen to the balance when the purchase fails.

## Spend a balance

Subtract a price only when it does not exceed the balance.

```rattle
#[total]
pub fn spend(balance: u8, price: u8) -> u8
    requires { price ≤ balance }
    ensures { result + price ≡ balance }
{
    balance - price
}
```

32,896 of 65,536 input combinations pass the contract, 32,640 are excluded and 0 fail. For (100, 30), the function returns 70.

[Check data](https://tryrattle.org/api/v1/examples/spend.json) · [Cite this example](https://tryrattle.org/playground/#example-spend)

## Why does a purchase of 30 leave 70?

Start with 100. The spending rule says the remaining balance plus the price must equal the starting balance. In result + price ≡ balance, the symbol ≡ means equality. A result of 70 works because 70 + 30 equals 100.

## Can you spend the last coin?

Try a balance of 1 and a price of 1. The original contract allows the purchase and the result is 0. Change ≤ to < in requires and run again. Every purchase that would empty the balance now falls outside the contract. Would that match your product rule?

## Primary sources

- [Rattle language guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md)
- [Anthropic’s Rattle research preview](https://github.com/anthropics/rattle)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

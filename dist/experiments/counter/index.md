# What happens after ticket 255?

[Original page](https://tryrattle.org/experiments/counter/)

## Does excluding 255 fix the counter?

No. A byte holds whole numbers from 0 to 255. Starting at 254, adding one returns 255. Starting at 255, the sum is 256. That causes overflow, so the original function has no result for this input.

Adding requires { n < 255 } leaves the calculation unchanged. Of 256 possible starting counts, the original version passes 255 and fails 1. The restricted version passes 255 and skips 1. Whoever calls the function must now supply a number below 255. The rule gives no guarantee for 255 and does not add a runtime check to stop ticket sales.

## Add one to any byte

Try one more ticket at every starting count from 0 through 255.

```rattle
#[total]
pub fn next(n: u8) -> u8
    ensures { result ≡ n + 1 }
{
    n + 1
}
```

255 of 256 input combinations pass the contract, 0 are excluded and 1 fails. At 255, adding one would require 256. The result cannot fit in a byte. The first failure occurs at (255). The calculation exceeds the byte range.

[Check data](https://tryrattle.org/api/v1/examples/counter-full.json) · [Cite this example](https://tryrattle.org/experiments/counter/#counter-full)

## Require a starting count below 255

Keep the calculation and its promise. Only the permitted starting counts change.

```rattle
#[total]
pub fn next(n: u8) -> u8
    requires { n < 255 }
    ensures { result ≡ n + 1 }
{
    n + 1
}
```

255 of 256 input combinations pass the contract, 1 is excluded and 0 fail. The checker skips (255). The precondition excludes 255. No result is checked for that input.

[Check data](https://tryrattle.org/api/v1/examples/counter-guarded.json) · [Cite this example](https://tryrattle.org/experiments/counter/#counter-guarded)

[Next experiment · Gift card](https://tryrattle.org/experiments/balance/)

[Back to the average experiment](https://tryrattle.org/experiments/average/)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

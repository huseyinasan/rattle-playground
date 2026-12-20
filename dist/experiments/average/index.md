# Can a broken average pass every check?

[Original page](https://tryrattle.org/experiments/average/)

## How can zero pass every check?

An upper bound allows any answer from zero up to the average. For (10, 20), the program returns 0 and passes, even though the goal is 15. It passes all 65,536 pairs but misses the goal on 65,533. Only (0, 0), (0, 1) and (1, 0) really average to zero after rounding down.

Changing only the promise exposes 65,533 wrong answers. Adding first causes 32,640 overflows. Halving first and combining the remainders gives the intended answer for all 65,536 pairs.

Every pair of whole numbers from 0 to 255 is allowed. We compare the output with a separate calculation of the average rounded down. The promise uses natural numbers, so its sum can exceed 255. Every step in the program itself must fit in a byte.

## Average with an upper bound

Always return zero. The promise only puts a ceiling on the answer.

```rattle
#[total]
pub fn average(a: u8, b: u8) -> u8
    ensures { result * 2 ≤ a + b }
{
    0
}
```

65,536 of 65,536 input combinations pass the contract, 0 are excluded and 0 fail. For (10, 20), the function returns 0. The goal for this pair is 15. Across all pairs, 65,533 results pass the check but miss the goal. The program returns the correct rounded-down average for 3 pairs.

[Check data](https://tryrattle.org/api/v1/examples/average-weak.json) · [Cite this example](https://tryrattle.org/experiments/average/#average-weak)

## Average with an exact promise

Keep returning zero. Now the answer must equal the average rounded down.

```rattle
#[total]
pub fn average(a: u8, b: u8) -> u8
    ensures { result ≡ (a + b) / 2 }
{
    0
}
```

3 of 65,536 input combinations pass the contract, 0 are excluded and 65,533 fail. For (10, 20), it returns 0 instead of 15. All 65,533 failures violate the postcondition. The program returns the correct rounded-down average for 3 pairs. The first failure occurs at (2, 0). Expected 1, got 0.

[Check data](https://tryrattle.org/api/v1/examples/average-exact.json) · [Cite this example](https://tryrattle.org/experiments/average/#average-exact)

## Average by adding first

Add the inputs before dividing by two. The sum must fit in one byte.

```rattle
#[total]
pub fn average(a: u8, b: u8) -> u8
    ensures { result ≡ (a + b) / 2 }
{
    (a + b) / 2
}
```

32,896 of 65,536 input combinations pass the contract, 0 are excluded and 32,640 fail. For (255, 255), the sum is 510. It overflows before division, even though the goal is 255. All 32,640 failures are byte overflows. The program returns the correct rounded-down average for 32,896 pairs. The first failure occurs at (255, 1). The calculation exceeds the byte range.

[Check data](https://tryrattle.org/api/v1/examples/average-naive.json) · [Cite this example](https://tryrattle.org/experiments/average/#average-naive)

## Average by halving first

Halve each input first. Two odd inputs each leave a half, which together add one whole unit.

```rattle
#[total]
pub fn average(a: u8, b: u8) -> u8
    ensures { result ≡ (a + b) / 2 }
{
    a / 2 + b / 2 + (a % 2 + b % 2) / 2
}
```

65,536 of 65,536 input combinations pass the contract, 0 are excluded and 0 fail. For (255, 255), the function returns 255. The program returns the correct rounded-down average for 65,536 pairs.

[Check data](https://tryrattle.org/api/v1/examples/average-safe.json) · [Cite this example](https://tryrattle.org/experiments/average/#average-safe)

[Next experiment · Tickets](https://tryrattle.org/experiments/counter/)

[Back to the checkout](https://tryrattle.org/)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

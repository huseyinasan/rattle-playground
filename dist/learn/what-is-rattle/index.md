# What is Rattle?

[Original page](https://tryrattle.org/learn/what-is-rattle/)

Rattle is an experimental programming language from Anthropic that lets you state what a function promises and prove that its code keeps that promise.

## How far apart are 90 and 28?

The gap is 62, whichever number comes first. The distance function subtracts the smaller number from the larger one. The contract asks whether adding the gap to one number gives the other. The symbol ⊎ means either equation can hold.

## Absolute difference

Compute the gap between two bytes in either order.

```rattle
#[total]
pub fn distance(a: u8, b: u8) -> u8
    ensures {
        (a + result ≡ b) ⊎ (b + result ≡ a)
    }
{
    if a < b {
        b - a
    } else {
        a - b
    }
}
```

65,536 of 65,536 input combinations pass the contract, 0 are excluded and 0 fail. For (90, 28), the function returns 62.

[Check data](https://tryrattle.org/api/v1/examples/distance.json) · [Cite this example](https://tryrattle.org/playground/#example-distance)

## What can one test miss?

Replace the first subtraction, b - a, with 0. The function still returns 62 for (90, 28). Swap the inputs to (28, 90) and it returns 0. This pair is a counterexample because neither number plus 0 equals the other.

## How does Rattle check a proof?

In a verified build, the Rattle compiler turns contracts into statements that need proofs. AnTT, the project’s proof assistant, checks those proofs. Here, Try Rattle uses a small interpreter to try every pair of whole numbers from 0 to 255. This browser exercise produces no AnTT proof.

## Primary sources

- [Anthropic’s Rattle research preview](https://github.com/anthropics/rattle)
- [Rattle language guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

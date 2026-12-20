# Rattle Playground | Run and check examples

[Original page](https://tryrattle.org/playground/)

Run one small Rattle function with one or two byte inputs. The interpreter enumerates 256 values or 65,536 pairs. It skips inputs outside the precondition and checks each eligible calculation against the postcondition.

## Maximum of two numbers

Choose the larger of two bytes. Equal values are allowed.

```rattle
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ max x y }
{
    if x < y {
        y
    } else {
        x
    }
}
```

65,536 of 65,536 input combinations pass the contract, 0 are excluded and 0 fail. For (42, 180), the function returns 180.

[Check data](https://tryrattle.org/api/v1/examples/max.json) · [Cite this example](https://tryrattle.org/playground/#example-max)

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

## Halve an even number

Halve an even byte. Odd values fall outside the contract.

```rattle
#[total]
pub fn half(even: u8) -> u8
    requires { even % 2 ≡ 0 }
    ensures { result + result ≡ even }
{
    even / 2
}
```

128 of 256 input combinations pass the contract, 128 are excluded and 0 fail. For (86), the function returns 43.

[Check data](https://tryrattle.org/api/v1/examples/half.json) · [Cite this example](https://tryrattle.org/playground/#example-half)

## Broken maximum

See a counterexample when both branches return the first value.

```rattle
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ max x y }
{
    if x < y {
        x
    } else {
        x
    }
}
```

32,896 of 65,536 input combinations pass the contract, 0 are excluded and 32,640 fail. The first failure occurs at (0, 1). Expected 1, got 0.

[Check data](https://tryrattle.org/api/v1/examples/broken.json) · [Cite this example](https://tryrattle.org/playground/#example-broken)

## Overflow error

Find the first byte that overflows when doubled.

```rattle
#[total]
pub fn double(n: u8) -> u8
    ensures { result ≡ n + n }
{
    n + n
}
```

128 of 256 input combinations pass the contract, 0 are excluded and 128 fail. The first failure occurs at (128). The calculation exceeds the byte range.

[Check data](https://tryrattle.org/api/v1/examples/double.json) · [Cite this example](https://tryrattle.org/playground/#example-double)

## Hello world

Print a literal greeting. This example has no numeric contract.

```rattle
#[unconfined]
fn main() {
    println!("Hello, world!");
}
```

The console prints the line “Hello, world!” and performs no numeric contract check.

[Check data](https://tryrattle.org/api/v1/examples/hello.json) · [Cite this example](https://tryrattle.org/playground/#example-hello)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

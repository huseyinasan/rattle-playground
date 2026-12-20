# How do you print Hello, world! in Rattle?

[Original page](https://tryrattle.org/learn/hello-world/)

To print a greeting in Rattle, put println! inside main and mark the function with #[unconfined] to allow output.

## What appears in the console?

The program prints Hello, world! on its own line. Open the example in the playground, change the words inside the quotes to Hello, Rattle! and select Run. The console should show the new greeting without the quotation marks.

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

## Why does main need #[unconfined]?

Printing sends text outside the program. Rattle allows this kind of input and output in an unconfined function. Remove the first line and run the example again. The playground will ask you to restore the attribute before it can display the message.

## What did this run establish?

You observed one message in a browser interpreter that supports plain text greetings. This example has no numeric inputs or promised return value to check. For a function with a testable promise, choose Halve an even number and try 86, then 87.

## Primary sources

- [Rattle language guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md)

Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.

[Official Rattle guide](https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md) · [All pages](https://tryrattle.org/llms.txt)

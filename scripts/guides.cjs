const guide = { label: 'Rattle language guide', url: 'https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md' }
const project = { label: 'Anthropic’s Rattle research preview', url: 'https://github.com/anthropics/rattle' }

module.exports = [
  {
    slug: 'what-is-rattle',
    title: 'What is Rattle?',
    description: 'Learn how Anthropic’s Rattle programming language connects a function to its promise. Swap two numbers to see how a single test can miss a bug.',
    summary: 'Rattle is an experimental programming language from Anthropic that lets you state what a function promises and prove that its code keeps that promise.',
    sections: [
      {
        id: 'distance',
        heading: 'How far apart are 90 and 28?',
        body: 'The gap is 62, whichever number comes first. The distance function subtracts the smaller number from the larger one. The contract asks whether adding the gap to one number gives the other. The symbol ⊎ means either equation can hold.'
      },
      {
        id: 'swap',
        heading: 'What can one test miss?',
        body: 'Replace the first subtraction, b - a, with 0. The function still returns 62 for (90, 28). Swap the inputs to (28, 90) and it returns 0. This pair is a counterexample because neither number plus 0 equals the other.'
      },
      {
        id: 'proof',
        heading: 'How does Rattle check a proof?',
        body: 'In a verified build, the Rattle compiler turns contracts into statements that need proofs. AnTT, the project’s proof assistant, checks those proofs. Here, Try Rattle uses a small interpreter to try every pair of whole numbers from 0 to 255. This browser exercise produces no AnTT proof.'
      }
    ],
    exampleId: 'distance',
    sources: [project, guide]
  },
  require('./rust-comparison.cjs'),
  {
    slug: 'contracts',
    title: 'How do requires and ensures work in Rattle?',
    description: 'Read a Rattle contract for a purchase. See which prices are allowed, how to check the remaining balance and what happens when the price is too high.',
    summary: 'In Rattle, the requires clause states what a caller must establish before a call. The ensures clause states what must be true if the function returns.',
    sections: [
      {
        id: 'requires',
        heading: 'Can you spend 8 from a balance of 5?',
        body: 'That purchase falls outside the rule price ≤ balance. In verified Rattle code, the caller must prove this condition before calling spend. The clause adds no automatic check at runtime. Try Rattle skips the pair (5, 8), so the contract leaves open what should happen to the balance when the purchase fails.'
      },
      {
        id: 'ensures',
        heading: 'Why does a purchase of 30 leave 70?',
        body: 'Start with 100. The spending rule says the remaining balance plus the price must equal the starting balance. In result + price ≡ balance, the symbol ≡ means equality. A result of 70 works because 70 + 30 equals 100.'
      },
      {
        id: 'boundary',
        heading: 'Can you spend the last coin?',
        body: 'Try a balance of 1 and a price of 1. The original contract allows the purchase and the result is 0. Change ≤ to < in requires and run again. Every purchase that would empty the balance now falls outside the contract. Would that match your product rule?'
      }
    ],
    exampleId: 'spend',
    sources: [guide, project]
  },
  {
    slug: 'hello-world',
    title: 'How do you print Hello, world! in Rattle?',
    description: 'Run a small Rattle Hello World program in the browser, change the greeting and see why printing uses the unconfined attribute.',
    summary: 'To print a greeting in Rattle, put println! inside main and mark the function with #[unconfined] to allow output.',
    sections: [
      {
        id: 'greeting',
        heading: 'What appears in the console?',
        body: 'The program prints Hello, world! on its own line. Open the example in the playground, change the words inside the quotes to Hello, Rattle! and select Run. The console should show the new greeting without the quotation marks.'
      },
      {
        id: 'unconfined',
        heading: 'Why does main need #[unconfined]?',
        body: 'Printing sends text outside the program. Rattle allows this kind of input and output in an unconfined function. Remove the first line and run the example again. The playground will ask you to restore the attribute before it can display the message.'
      },
      {
        id: 'output',
        heading: 'What did this run establish?',
        body: 'You observed one message in a browser interpreter that supports plain text greetings. This example has no numeric inputs or promised return value to check. For a function with a testable promise, choose Halve an even number and try 86, then 87.'
      }
    ],
    exampleId: 'hello',
    sources: [guide]
  }
]

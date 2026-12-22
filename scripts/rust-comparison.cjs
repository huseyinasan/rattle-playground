'use strict'

// Source claims and local observations stay separate in both reading formats.
const slug = 'rattle-vs-rust'
const project = {label:'Anthropic’s Rattle README',url:'https://github.com/anthropics/rattle'}
const guide = {label:'Rattle language guide',url:project.url+'/blob/main/rattle/docs/GUIDE.md'}
const trust = {label:'Rattle threat model',url:project.url+'/blob/main/rattle/docs/THREAT_MODEL.md'}
const ownership = {label:'Ownership in Rust',url:'https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html'}
const testing = {label:'Writing Rust tests',url:'https://doc.rust-lang.org/book/ch11-01-writing-tests.html'}
const verus = {label:'Verus for Rust',url:'https://github.com/verus-lang/verus'}

function sections(rows, fmt) {
  const weak = rows.find(r=>r.exampleId==='change-b')
  const exact = rows.find(r=>r.exampleId==='checkout-exact')
  const {candidates,strict,goal} = require('../dist/change.js')
  const limit = candidates[1]
  const [paid,price] = weak.sample.args
  const due = weak.goal.sample.goal
  const returned = weak.sample.result
  const [nextPaid,nextPrice] = require('../dist/experiments/checkout/steps.js').otherPrice([paid,price])
  const nextDue = goal(nextPaid,nextPrice)
  if (weak.source.replace(limit.post,strict.post)!==exact.source ||
      exact.sample.args[0]!==paid || exact.sample.args[1]!==price ||
      weak.sample.kind!=='ok' || exact.sample.kind!=='post' ||
      exact.sample.result!==returned || exact.sample.expected!==due ||
      weak.counts.skipped || exact.counts.skipped || weak.goal.counts.mismatch!==exact.counts.wrong) {
    throw new Error('The comparison needs the same calculation under two different promises.')
  }
  return [
    {
      id:'speed', jump:'The 10× target', heading:'Is Rattle 10× faster than Rust?',
      paragraphs:[
        'Anthropic’s 10× target is for debug builds. If Rust took 10 seconds to compile a development version of a program, Rattle’s goal would be about 1 second for the same work. This example illustrates the target. Runtime speed is a separate measurement.',
        'A separate goal is under 100 milliseconds from an edit to a new executable when an incremental build reuses earlier work. Both figures are targets. Try Rattle has run no speed benchmarks.'
      ],
      refs:[project]
    },
    {
      id:'ai-agents', jump:'AI agents', heading:'Who checks the work of an AI coding agent?',
      paragraphs:[
        'Anthropic designed Rattle for a future in which AI models write much of our software and help construct proofs. A human can specify the behavior in a contract. An agent can propose code and a proof. AnTT, Rattle’s proof assistant, checks the proof against the contract.',
        'Our advice is to agree on the rule before the agent changes the code. If an agent can also weaken the rule, a green check can hide a bug. Imagine asking it to fix a checkout that gives back zero.'
      ],
      refs:[project,guide]
    },
    {
      id:'checkout-exact', jump:'The checkout example', heading:`Where did the $${due} go?`,
      paragraphs:[
        `You pay $${paid} for a $${price} item. The register gives you $${returned}. Change only the rule and watch the very same answer go from a pass to a failure.`
      ],
      receipt:{
        paid,price,returned,due,
        checks:[
          {title:'Upper limit',rule:limit.post,verdict:'Pass',reason:`$${returned} is within the $${paid} limit.`,row:weak},
          {title:'Exact change',rule:strict.post,verdict:'Fail',reason:`You are owed $${due}.`,row:exact}
        ],
        finding:`Try Rattle checked all ${fmt(weak.counts.total)} pairs of whole-dollar amounts from 0 to 255. The upper limit passed every pair, including ${fmt(weak.goal.counts.mismatch)} wrong answers. The exact rule rejected those same ${fmt(exact.counts.wrong)} answers. Neither rule excluded any inputs.`,
        limit:'This is a finite check in our interpreter. It produces no formal proof. The goal is to return the amount above the price, or zero for an exact or short payment. Subtraction in this contract stops at zero.'
      }
    },
    {
      id:'code', heading:'How would you catch this bug in each language?',
      paragraphs:[
        'In Rust, zero is a valid value of the return type u8, a whole number from 0 to 255. Ownership checks cannot tell that a customer is owed money. A test can check the receipt directly.'
      ],
      examples:[
        {language:'rust',title:'Rust · One receipt',
          code:`fn change(_paid: u8, _price: u8) -> u8 {
    ${returned}
}

#[test]
fn returns_change() {
    assert_eq!(change(${paid}, ${price}), ${due});
}`,
          note:`This test would fail because it expects ${due} and gets ${returned}. The Rust snippet is illustrative. This page does not run Rust.`},
        {language:'rattle',title:'Rattle · Every allowed receipt',code:exact.source,
          note:'The ensures clause states the required result for every allowed input. A proof of this claim would have to cover the receipt above. Returning zero fails that obligation.'}
      ],
      refs:[ownership,testing,guide]
    },
    {
      id:'verification', heading:'Why a new language if Rust can verify code?',
      paragraphs:[
        'You can test every pair in this small example in Rust too. You can also use a tool like Verus to prove properties of programs written in a subset of Rust.',
        'Anthropic’s stated aim is to keep the part of the system you must trust small. Rattle puts contracts and proofs into the language and build process. Its design extends verification through the compiler back end to executable bytes. You still have to trust the translation from source code to the compiler’s intermediate form.',
        'Rattle is a research preview. In a verified build the required proofs must check. Skipping proofs removes that guarantee. Anthropic documents known gaps and advises against production use.'
      ],
      refs:[verus,guide,trust,project]
    },
    {
      id:'review', heading:'What should you ask the agent next?',
      paragraphs:[
        `“Keep the current code. Find a receipt that passes the upper limit but leaves the customer short.”`,
        `Suppose the agent makes the register return $${due} every time. It passes that first receipt. Now change the price to $${nextPrice}. You paid $${nextPaid}, so you should get $${nextDue}. The fixed amount leaves you $${nextDue-due} short. The exact rule catches the mistake on the second receipt too.`
      ],
      links:[{label:'Try the checkout experiment',url:'/experiments/checkout/'},{label:'Read about requires and ensures',url:'/learn/contracts/'}]
    }
  ]
}

module.exports = {
  slug, title:'Rattle vs Rust', metaTitle:'Rattle vs Rust | Build speed and AI code verification',
  description:'Compare Rust and Anthropic’s Rattle. Learn what the 10× debug build target means and see how changing one rule exposes a bug in AI-written code.',
  summary:'Safe Rust uses ownership and borrowing to prevent memory errors. Anthropic’s Rattle combines similar rules with proofs about program behavior. When an AI agent writes the code, who decides what it must prove?',
  sources:[project,guide,ownership,testing,verus,trust], sections
}

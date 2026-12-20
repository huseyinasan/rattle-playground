'use strict'

// Local agent interface. One UTF-8 JSON result per invocation, including errors.
const { parseArgs } = require('node:util')
const engine = require('../dist/playground/engine.js')
const examples = require('../dist/playground/examples.js')
const { candidates } = require('../dist/scores.js')
const compareInputs = require('../dist/compare.js')
const average = require('../dist/experiments/average/lesson.js')

const catalog = new Map(examples.map(example => [example.id, example]))
for (const candidate of candidates) {
  catalog.set('score-' + candidate.id.toLowerCase(), {
    code: candidate.code, args: [42, 180], rule: 'Keep the higher score.', goal: Math.max,
    title: `High score fix ${candidate.id} · ${candidate.label}`
  })
}
for (const variant of average.variants) {
  catalog.set(variant.id, {...variant, rule: average.rule, goal: average.goal})
}
const change = require('../dist/change.js')
for (const fix of change.candidates) {
  catalog.set('change-' + fix.id.toLowerCase(), {
    code:fix.code, args:change.args, rule:change.rule, goal:change.goal,
    title:'Change fix ' + fix.id + ' · ' + fix.label, description:fix.reason
  })
}
const counter = require('../dist/experiments/counter/lesson.js')
for (const variant of counter.variants) {
  catalog.set(variant.id, {...variant, rule:counter.rule, goal:counter.goal})
}
const balance = require('../dist/experiments/balance/lesson.js')
for (const variant of balance.variants) {
  catalog.set(variant.id, {...variant, rule:balance.rule, goal:balance.goal})
}
catalog.set('checkout-exact', {
  code:change.strict.code, args:change.args, rule:change.rule, goal:change.goal,
  title:change.strict.label, description:change.strict.reason
})
const ids = Object.freeze([...catalog.keys()])
const {checkSource, InvalidInput, envelope} = require('../dist/playground/report.js')
const usage = "Use --list, --example ID or --stdin. Optionally add --args '[42,180]' to a check."

function options() {
  let parsed
  try {
    parsed = parseArgs({tokens: true, options: {
      list: {type: 'boolean'}, stdin: {type: 'boolean'},
      example: {type: 'string'}, args: {type: 'string'}
    }})
  } catch { throw new InvalidInput(usage) }
  const {values, tokens} = parsed
  const modes = ['list', 'example', 'stdin'].filter(key => Object.hasOwn(values, key))
  if (modes.length !== 1 || tokens.length !== Object.keys(values).length || (values.list && values.args !== undefined)) {
    throw new InvalidInput(usage)
  }
  return values
}

async function readSource() {
  // Bound the stream before decoding. A UTF-16 unit uses at most three UTF-8 bytes.
  const chunks = []
  let bytes = 0
  for await (const chunk of process.stdin) {
    bytes += chunk.length
    if (bytes > 3 * engine.MAX_SOURCE) throw new InvalidInput('Source exceeds the length limit.')
    chunks.push(chunk)
  }
  try { return new TextDecoder('utf-8', {fatal: true}).decode(Buffer.concat(chunks)) }
  catch { throw new InvalidInput('Expected UTF-8 source.') }
}

function readArgs(raw) {
  if (raw === undefined) return
  if (raw.length > 128) throw new InvalidInput('Sample input is too long.')
  try { return JSON.parse(raw) }
  catch { throw new InvalidInput('Use a JSON array of integers.') }
}

async function checkExample(id, args) {
  const example = catalog.get(id)
  if (!example) throw new InvalidInput('Unknown example. Use --list for supported IDs.')
  const report = await checkSource(example.code, args === undefined ? example.args : args, id)
  if (example.goal) {
    const review = compareInputs(example, example.goal)
    const sample = review.inspect(...report.sample.args)
    if (sample.result === undefined) delete sample.result
    report.goal = {rule: example.rule, counts: review.counts, sample}
  }
  return report
}

async function main() {
  const opts = options()
  if (opts.list) return {...envelope, status: 'list', ids}
  const args = readArgs(opts.args)
  return opts.stdin ? checkSource(await readSource(), args) : checkExample(opts.example, args)
}

function write(report) {
  console.log(JSON.stringify(report))
}

module.exports = {checkExample, ids, catalog}
if (require.main === module) main().then(write, err => {
  const diagnostic = Number.isInteger(err.pos) && typeof err.en === 'string'
  process.exitCode = err instanceof InvalidInput || diagnostic ? 2 : 1
  // Parser messages can include untrusted tokens. Return a location instead.
  const error = diagnostic ? 'Unsupported source or interpreter limit.'
    : err instanceof InvalidInput ? err.message : 'Unable to complete the check.'
  write({...envelope, status: 'error', error, position: diagnostic ? err.pos : undefined})
})

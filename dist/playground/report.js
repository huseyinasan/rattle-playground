// The CLI, public build and optional browser tool share one interpretation of a report.
;(function (root) {
  'use strict'
  const engine = typeof module === 'object' ? require('./engine.js') : root.RattleSubset
  const envelope = Object.freeze({version: 1, scope: 'finite-rattle-subset', formalProof: false})
  class InvalidInput extends Error {}

  // Avoid reflecting clauses, traces or source fragments from the interpreter.
  function outcome({kind, result, expected}, args) {
    const item = {args, kind}
    if (result !== undefined) item.result = result
    if (expected !== undefined) item.expected = expected
    return item
  }

  async function checkSource(source, args, exampleId = null, cancel) {
    if (typeof source !== 'string') throw new InvalidInput('Expected a single source string.')
    const program = engine.parse(source)
    const arity = program.names.length
    if (args === undefined) args = Array(arity).fill(0)
    if (!Array.isArray(args) || args.length !== arity || ![...args].every(n => Number.isInteger(n) && n >= 0 && n <= 255)) {
      throw new InvalidInput('Use a JSON array of ' + arity + ' integer values from 0 to 255.')
    }
    args = [...args]
    if (program.output) {
      return {...envelope, exampleId, status: 'output', counts: null, firstFailure: null, sample: {args, output: program.output}}
    }
    const checked = await engine.check(program, cancel)
    if (!checked) throw new InvalidInput('Check cancelled.')
    const {total, passed, failed, skipped, unsafe, wrong, first} = checked
    const status = failed ? 'failed' : skipped === total ? 'no-eligible-inputs'
      : program.post.length ? 'passed' : 'no-postcondition'
    const report = {
      ...envelope, exampleId, status, hasPostcondition: program.post.length > 0,
      counts: {total, passed, failed, skipped, unsafe, wrong},
      firstFailure: first ? outcome(first, first.args) : null,
      sample: outcome(engine.run(program, args), args)
    }
    return report
  }

  const api = {checkSource, InvalidInput, envelope}
  if (typeof module === 'object') module.exports = api
  else root.RattleReport = api
})(globalThis)

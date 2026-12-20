// Compare one or two byte inputs with the lesson's independent goal.
;(function (root) {
  'use strict'
  const engine = typeof module === 'object' ? require('./playground/engine.js') : root.RattleSubset
  function analyze(candidate, expected) {
    const program = engine.parse(candidate.code)
    const arity = program.names.length
    if (arity !== 1 && arity !== 2) throw new RangeError('Expected one or two byte parameters.')
    function inspect(...args) {
      if (args.length !== arity || !args.every(n => Number.isInteger(n) && n >= 0 && n <= 255)) throw new RangeError('Use whole numbers from 0 to 255.')
      const outcome = engine.run(program, args)
      const goal = expected(...args)
      const state = outcome.kind === 'skip' ? 'excluded'
        : outcome.kind !== 'ok' ? 'failure'
        : outcome.result === goal ? 'match' : 'mismatch'
      return {state, goal, result: outcome.result}
    }
    const counts = {match: 0, mismatch: 0, excluded: 0, failure: 0}
    const cells = new Uint8Array(256 ** arity)
    const key = Object.keys(counts)
    for (let i = 0; i < cells.length; i++) {
      // The first parameter changes fastest on a two-dimensional map.
      const {state} = arity === 1 ? inspect(i) : inspect(i % 256, Math.floor(i / 256))
      counts[state]++
      cells[i] = key.indexOf(state)
    }
    return {candidate, counts, inspect, cells, key}
  }
  if (typeof module === 'object') module.exports = analyze
  else root.compareInputs = root.comparePairs = analyze
})(globalThis)

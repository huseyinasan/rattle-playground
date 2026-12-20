const {test} = require('node:test')
const assert = require('node:assert/strict')
const {candidates, analyze} = require('../dist/scores.js')
const engine = require('../dist/playground/engine.js')

for (const [i, expected, example] of [
  [0, [32896, 0, 32640, 0], ['excluded', undefined]],
  [1, [32896, 32640, 0, 0], ['mismatch', 42]],
  [2, [65536, 0, 0, 0], ['match', 180]]
]) {
  const candidate = candidates[i]
  test('Fix ' + candidate.id + ' separates exclusions, goal and contract', async () => {
    const {counts, inspect, cells, key} = analyze(candidate)
    const checked = await engine.check(engine.parse(candidate.code))
    assert.deepEqual(Object.values(counts), expected)
    assert.equal(checked.passed, counts.match + counts.mismatch)
    assert.equal(checked.skipped, counts.excluded)
    assert.equal(checked.failed, counts.failure)
    assert.deepEqual(inspect(42, 180), {state: example[0], result: example[1], goal: 180})
    assert.deepEqual(inspect(255, 255), {state: 'match', result: 255, goal: 255})
    assert.equal(inspect(180, 42).result, 180)
    assert.throws(() => inspect(-1, 42), RangeError)
    for (let b = 0; b < 256; b++) for (let a = 0; a < 256; a++) {
      const state = b > a ? example[0] : 'match'
      assert.equal(key[cells[a + 256 * b]], state)
    }
  })
}
test('A genuine contract violation stays separate from a weak promise', () => {
  const demo = analyze({code: candidates[2].code.replace('if a < b { b } else { a }', 'a')})
  assert.equal(demo.counts.failure, 32640)
  assert.equal(demo.counts.mismatch, 0)
})

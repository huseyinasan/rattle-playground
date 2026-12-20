const { test } = require('node:test')
const assert = require('node:assert/strict')
const {inputs,variants,report,ordered,sameCopies,goal} = require('../dist/experiments/sort/lesson.js')

test('ordering alone accepts all 40 empty outputs, only the empty input is preserved',()=>{
  const [empty,overwrite,preserved] = report()
  assert.equal(inputs.length,40)
  assert.equal(new Set(inputs.map(xs=>JSON.stringify(xs))).size,40)
  assert.deepEqual([0,1,2,3].map(n=>inputs.filter(xs=>xs.length===n).length),[1,3,9,27])
  assert.equal(empty.counts.order,40)
  assert.deepEqual(empty.cases.filter(c=>c.sameCopies).map(c=>c.input),[[]])
  assert.equal(empty.counts.correct,1)
  assert.equal(overwrite.counts.orderAndLength,40)
  assert.equal(overwrite.sample.sameCopies,false)
  assert.equal(preserved.counts.correct,40)
  assert.equal(sameCopies([1,1,2],[1,2,2]),false)
  assert.equal(sameCopies([1,2],[2,1]),true)
  assert.equal(ordered([2,1]),false)
})

test('order and multiplicity together characterize the goal for every possible input and output',()=>{
  for(const input of inputs) {
    for(const output of inputs) {
      const expected = JSON.stringify([...input].sort((a,b)=>a-b))===JSON.stringify(output)
      assert.equal(ordered(output) && sameCopies(input,output),expected)
    }
    for(const {program} of variants) program(Object.freeze([...input]))
    assert.deepEqual(goal(input),[...input].sort((a,b)=>a-b))
  }
})

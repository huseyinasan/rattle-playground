'use strict'
const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {parse,run,check} = require('../dist/playground/engine.js')
const {variants} = require('../dist/experiments/counter/lesson.js')
const {reports,describe,scenes} = require('../dist/experiments/counter/steps.js')
const {checkExample} = require('../scripts/check.cjs')

test('Increment: a precondition excludes 255', async () => {
  const full = parse(variants[0].code)
  assert.equal(run(full, [254]).result, 255)
  assert.equal(run(full, [255]).kind, 'range')
  assert.equal((await check(full)).unsafe, 1)
  const guarded = parse(variants[1].code)
  assert.equal(run(guarded, [255]).kind, 'skip')
  const result = await check(guarded)
  assert.deepEqual([result.passed, result.skipped, result.failed], [255, 1, 0])
})

test('the two counter programs change only the allowed starting counts',async()=>{
  const [full,guarded] = variants
  assert.equal(guarded.code.replace('    requires { n < 255 }\n',''),full.code)
  for (const [i,variant] of variants.entries()) {
    const report = await checkExample(variant.id)
    const review = reports[i]
    assert.equal(review.cells.length,256)
    assert.equal(report.formalProof,false)
    assert.deepEqual(report.goal.counts,review.counts)
    assert.deepEqual(report.counts,{total:256,passed:255,unsafe:1-i,failed:1-i,skipped:i,wrong:0})
    assert.deepEqual(report.firstFailure,i ? null : {args:[255],kind:'range'})
    assert.deepEqual(report.sample,{args:[255],kind:i?'skip':'range'})
    for (let n=0;n<=255;n++) {
      const outcome = review.inspect(n)
      assert.equal(outcome.goal,n+1)
      assert.equal(outcome.result,n===255 ? undefined : n+1)
      assert.equal(outcome.state,n<255?'match':i?'excluded':'failure')
      assert.equal(review.key[review.cells[n]],outcome.state)
    }
    const normal = await checkExample(variant.id,[254])
    assert.equal(normal.sample.result,255)
    assert.equal(normal.goal.sample.state,'match')
    for (const args of [[],[-1],[1.5],[256],[10,11]]) {
      assert.throws(()=>review.inspect(...args),RangeError)
      await assert.rejects(checkExample(variant.id,args))
    }
  }
})

test('the prediction precedes the overflow and the comparison counts skipped inputs separately',()=>{
  const step = (scene,n) => describe(scenes.indexOf(scene),n)
  const start = step('ticket',255)
  assert.equal(start.n,254)
  assert.equal(start.result,255)
  assert.equal(start.explanation,undefined)
  assert.match(start.question,/256/)
  assert.equal(step('overflow',255).state,'failure')
  assert.equal(step('guard',255).state,'excluded')
  for (const n of [0,7,99,254]) {
    for(const scene of ['overflow','guard']) assert.equal(step(scene,n).result,n+1)
  }
  const {before,after}=step('coverage',255)
  assert.equal(before.match,after.match)
  assert.equal(before.failure,1)
  assert.equal(after.excluded,1)
  assert.match(step('returns',255).lead,/days 1 to 29/)
})

test('the counter page, editor links and Markdown distinguish an overflow from an excluded call',()=>{
  const read = ext=>fs.readFileSync(require.resolve('../dist/experiments/counter/index.'+ext),'utf8')
  const page = read('html')
  const md = read('md')
  for (const text of [page,md]) {
    assert.match(text,/Starting at 254, adding one returns 255/)
    assert.match(text,/passes 255 and fails 1/)
    assert.match(text,/passes 255 and skips 1/)
    assert.match(text,/does not run the official Rattle compiler/)
  }
  for (const variant of variants) {
    const section = page.split('<section id="'+variant.id+'">')[1].split('</section>')[0]
    const encoded = section.match(/playground\/#code=([^"]+)/)[1]
    const payload = JSON.parse(Buffer.from(encoded,'base64url'))
    assert.deepEqual(payload,{index:0,code:variant.code,args:[255]})
    assert.ok(md.includes(variant.code))
    assert.ok(md.includes('https://tryrattle.org/experiments/counter/#'+variant.id))
    assert.ok(section.includes('api/v1/examples/'+variant.id+'.json'))
  }
})

// A minimal SVG surface exercises the real frame functions without a browser dependency.
test('all counter diagrams render and scrub back to the same initial frame',()=>{
  const {context,element} = require('./diagram.cjs')('counter/art.js')
  for (const small of [true,false]) for (const n of [99,254,255]) {
    for (const [step,scene] of scenes.entries()) {
      const svg = element('svg')
      const frame = context.drawCounter(svg,describe(step,n),small)
      frame(0)
      const initial = JSON.stringify(svg.children)
      frame(.5)
      frame(1)
      assert.notEqual(JSON.stringify(svg.children),initial,scene)
      if (scene==='coverage') {
        const cells=svg.children.filter(el=>el.tag==='rect')
        assert.equal(cells.filter(el=>el.attrs.fill==='var(--mint)').length,255)
        assert.equal(cells[255].attrs.fill,'var(--gold)')
        frame(0)
        assert.equal(cells[255].attrs.fill,'var(--red)')
      }
      frame(0)
      assert.equal(JSON.stringify(svg.children),initial,scene)
    }
  }
})

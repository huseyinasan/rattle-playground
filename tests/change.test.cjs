const {test} = require('node:test')
const assert = require('node:assert/strict')
const {analyze,candidates} = require('../dist/change.js')
const {checkExample} = require('../scripts/check.cjs')

for (const fix of candidates) test('Change fix ' + fix.id + ' checks the full checkout domain',async()=>{
  const {inspect,counts} = analyze(fix)
  const report = await checkExample('change-' + fix.id.toLowerCase())
  assert.deepEqual(report.goal.counts,counts)
  assert.equal(report.counts.failed,0)
  assert.equal(report.counts.skipped,fix.id==='A'?65280:0)
  assert.equal(counts.mismatch,fix.id==='B'?32640:0)
  assert.equal(report.goal.sample.goal,30)
  for (let paid=0;paid<256;paid++) for(let price=0;price<256;price++) {
    const check = inspect(paid,price)
    assert.equal(check.goal,paid>price?paid-price:0)
    if (fix.id==='A' && paid!==price) {
      assert.equal(check.state,'excluded')
      assert.equal(check.result,undefined)
    } else if (fix.id==='B') assert.equal(check.result,0)
    else assert.equal(check.result,check.goal)
  }
})

test('the first receipt changes only the question before asking for a fix',()=>{
  const {args} = require('../dist/change.js')
  const {parse,run} = require('../dist/playground/engine.js')
  const [,limit,exact] = candidates
  const amended = limit.code.replace(limit.post,exact.post)
  for (const [paid,price,expected] of [[...args,30],[100,60,40],[255,0,255],[70,70,0],[30,70,0]]) {
    const original = run(parse(limit.code),[paid,price])
    const strict = run(parse(amended),[paid,price])
    assert.equal(original.kind,'ok')
    assert.equal(strict.result,original.result)
    assert.equal(strict.kind,expected ? 'post' : 'ok')
    if (expected) assert.equal(strict.expected,expected)
  }
  const page = require('node:fs').readFileSync(require.resolve('../dist/experiments/checkout/index.html'),'utf8')
  const first = page.split('id="fixes"')[0]
  assert.match(first,/Did I get my \$30 back/)
  assert.match(first,/Did I give back \$100 or less/)
  assert.match(first,/Did I give back exactly \$30/)
  assert.match(first,/data-predict="pass"/)
  assert.match(first,/data-predict="fail"/)
  assert.ok(page.indexOf('id="switch-check"') > page.indexOf('data-predict="pass"'))
})

const {scenes, describe, otherPrice, strict} = require('../dist/experiments/checkout/steps.js')
const show = (scene, pair, options) => describe(scenes.indexOf(scene),pair,options)

test('the checkout prediction reveals a weak rule, then tightens only the promise',()=>{
  const args = [100,70]
  const start = show('pay',args)
  assert.equal(start.explanation,undefined)
  assert.match(start.question,/\$100 or less/)
  for (const prediction of ['pass','fail']) {
    const weak = show('limit',args,{prediction})
    const next = show('exact',args)
    assert.equal(weak.kind,'ok')
    assert.equal(next.kind,'post')
    assert.equal(weak.result,next.result)
    assert.equal(next.due,30)
    assert.equal(next.candidate.code,weak.candidate.code.replace(weak.candidate.post,candidates[2].post))
    assert.equal(next.candidate,strict)
  }
  const second = otherPrice(args)
  assert.deepEqual(second,[100,60])
  const change = show('price',second,{original:args})
  assert.equal(change.before,30)
  assert.equal(change.due,40)
  assert.equal(show('delivery',second).candidate,undefined)
})

test('every checkout diagram distinguishes excluded, underpaid and incorrect amounts',()=>{
  for(const args of [[100,60],[70,70],[30,70],[0,0],[255,0],[0,255],[255,255],[1,0]]) {
    const [paid,price] = args
    const goal = Math.max(0,paid-price)
    const [a,b,c] = candidates.map((candidate,fix)=>show('compare',args,{fix}))
    assert.equal(a.kind,paid===price?'ok':'skip')
    assert.equal(a.result,paid===price?0:undefined)
    assert.equal(b.kind,'ok')
    assert.equal(b.result,0)
    assert.equal(show('exact',args).kind,goal?'post':'ok')
    assert.equal(c.kind,'ok')
    assert.equal(c.result,goal)
    assert.equal(c.due,goal)
    const next = otherPrice(args)
    assert.equal(next[0],paid)
    assert.notEqual(next[1],price)
    assert.ok(next[1]>=0 && next[1]<=255)
  }
})

test('both experiments expose the same accessible guide and a script-free path',()=>{
  for(const file of ['experiments/checkout/index.html','experiments/average/index.html']) {
    const html = require('node:fs').readFileSync(require.resolve('../dist/'+file),'utf8')
    for (const id of ['title','progress','scene','play','seek','predict','transfer','previous','restart','inspect','notes']) {
      assert.equal(html.split('id="'+id+'"').length,2,id)
    }
    assert.match(html,/guide\.js/)
    assert.match(html,/guide\.css/)
    assert.match(html,/<details id="notes"[^>]* open>/)
    assert.match(html,/aria-label="Animation position"/)
    assert.match(html,/<noscript>/)
  }
})

test('checkout diagrams preserve their final state when replayed or sought',()=>{
  const {context,element} = require('./diagram.cjs')('checkout/art.js')
  context.ChangeReview = require('../dist/change.js')
  for (const small of [true,false]) for (const [step,scene] of scenes.entries()) {
    const svg = element('svg')
    const pair = step<3 ? [100,70] : [100,60]
    const data = describe(step,pair,{original:[100,70],fix:2})
    const frame = context.drawCheckout(svg,data,small)
    frame(1)
    const end = JSON.stringify(svg.children)
    const labels = svg.children.filter(el=>el.tag==='text' && el.attrs.opacity!=='0').map(el=>el.textContent)
    const expected = ['$30','$0 passes the check','Exactly $30','Change $40','Correct change','90m']
    assert.ok(labels.includes(expected[step]),scene)
    frame(.39)
    assert.notEqual(JSON.stringify(svg.children),end,scene)
    frame(0)
    frame(1)
    assert.equal(JSON.stringify(svg.children),end,scene)
  }
})

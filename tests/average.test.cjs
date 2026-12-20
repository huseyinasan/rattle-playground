'use strict'
const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {parse, run} = require('../dist/playground/engine.js')
const {variants} = require('../dist/experiments/average/lesson.js')
const {checkExample} = require('../scripts/check.cjs')
const [weak,exact,naive,safe] = variants

test('the learner changes the promise first, then changes only the calculation', () => {
  assert.equal(weak.clause, 'result * 2 ≤ a + b')
  assert.equal(exact.clause, 'result ≡ (a + b) / 2')
  assert.equal(weak.code.replace(weak.clause, exact.clause), exact.code)
  assert.equal(exact.code.replace('\n    0\n', '\n    (a + b) / 2\n'), naive.code)
  assert.equal(naive.code.replace('\n    (a + b) / 2\n', '\n    a / 2 + b / 2 + (a % 2 + b % 2) / 2\n'), safe.code)
  assert.deepEqual(weak.args, [10,20])
  assert.deepEqual(exact.args, weak.args)
  assert.deepEqual(naive.args, [255,255])
  assert.deepEqual(safe.args, naive.args)
})

for (const [variant,passed,wrong,unsafe,mismatch] of [
  [weak,65536,0,0,65533],
  [exact,3,65533,0,0],
  [naive,32896,0,32640,0],
  [safe,65536,0,0,0]
]) test(variant.id + ' compares every pair with an independent floor average', async () => {
  const program = parse(variant.code)
  const matches = []
  for (let a=0; a<256; a++) for (let b=0; b<256; b++) {
    const target = Math.floor((a+b)/2)
    const {kind, result} = run(program,[a,b])
    if (variant === naive && a+b>255) {
      assert.equal(kind,'range')
      assert.equal(result,undefined)
    } else if (variant === weak || variant === exact) {
      assert.equal(result,0)
      assert.equal(kind, variant === exact && target !== 0 ? 'post' : 'ok')
      if (result === target) matches.push([a,b])
    } else {
      assert.equal(kind,'ok')
      assert.equal(result,target)
    }
  }
  if (variant === weak || variant === exact) assert.deepEqual(matches,[[0,0],[0,1],[1,0]])
  const report = await checkExample(variant.id)
  assert.equal(report.status, wrong+unsafe ? 'failed' : 'passed')
  assert.equal(report.formalProof,false)
  assert.deepEqual(report.counts,{total:65536,passed,failed:wrong+unsafe,skipped:0,wrong,unsafe})
  assert.deepEqual(report.goal.counts,{match:passed-mismatch,mismatch,excluded:0,failure:wrong+unsafe})
  assert.equal(report.goal.sample.goal,Math.floor((variant.args[0]+variant.args[1])/2))
})

test('a failed postcondition returns a value while overflow stops the computation', async () => {
  const accepted = await checkExample('average-weak')
  assert.equal(accepted.firstFailure,null)
  assert.deepEqual(accepted.goal.sample,{state:'mismatch',goal:15,result:0})
  const rejected = await checkExample('average-exact')
  assert.deepEqual(rejected.firstFailure,{args:[2,0],kind:'post',expected:1,result:0})
  assert.deepEqual(rejected.sample,{args:[10,20],kind:'post',result:0,expected:15})
  const overflow = await checkExample('average-naive')
  assert.deepEqual(overflow.firstFailure,{args:[255,1],kind:'range'})
  assert.deepEqual(overflow.goal.sample,{state:'failure',goal:255})
  assert.equal(run(parse(naive.code),[255,255]).calc,'255 + 255 = 510')
  assert.equal(run(parse(naive.code),[0,255]).result,127)
  await assert.rejects(checkExample('average-safe',[10,256]))
  await assert.rejects(checkExample('average-safe',[10.5,20]))
})

test('halving first preserves two remainders and rounds down a single one', () => {
  const program = parse(safe.code)
  for (const [a,b,expected] of [[1,2,1],[1,1,1],[0,255,127],[255,255,255],[10,20,15]]) {
    const actual = run(program,[a,b])
    assert.equal(actual.kind,'ok')
    assert.equal(actual.result,expected)
  }
})

test('static findings, citations and editor links stay specific to each lesson', () => {
  const read = file => fs.readFileSync(path.join(__dirname,'../dist',file),'utf8')
  const page = read('experiments/average/index.html')
  const md = read('experiments/average/index.md')
  for (const text of [page,md]) {
    assert.match(text,/\(10, 20\).*returns 0.*goal is 15/)
    assert.match(text,/65,533 wrong answers/)
    assert.match(text,/32,640 overflows/)
    assert.match(text,/first failure occurs at \(255, 1\)/)
    assert.match(text,/does not run the official Rattle compiler or produce AnTT proofs/)
    assert.doesNotMatch(text,/game goal|score-[abc]/)
  }
  for (const variant of variants) {
    const section = page.split('<section id="'+variant.id+'">')[1].split('</section>')[0]
    const link = section.match(/href="\.\.\/\.\.\/playground\/#code=([^"]+)"/)[1]
    const state = JSON.parse(Buffer.from(link,'base64url').toString())
    assert.deepEqual(state,{index:0,code:variant.code,args:variant.args})
    assert.ok(md.includes(variant.code))
    assert.ok(md.includes('https://tryrattle.org/experiments/average/#'+variant.id))
    assert.ok(section.includes('api/v1/examples/'+variant.id+'.json'))
    if (variant === weak) assert.match(section,/goal for this pair is 15.*65,533 results pass the check but miss the goal/)
    assert.ok(!read('index.html').includes('id="'+variant.id+'"'))
    assert.ok(!read('playground/index.html').includes('id="example-'+variant.id+'"'))
  }
})

const {scenes, describe} = require('../dist/experiments/average/steps.js')
const view = (name, args, prediction) => describe(scenes.indexOf(name), args, prediction)

test('the guided path predicts before revealing the goal and changes only the rule first', () => {
  const start = view('spend',weak.args)
  assert.equal(start.explanation, undefined)
  assert.doesNotMatch(start.question + start.lead,/\$15/)
  for (const prediction of ['pass','fail']) {
    const share = view('share',weak.args,prediction)
    assert.match(share.lead,/5 dots from Tuesday to Monday/)
    assert.match(share.explanation,/Only \$15 is correct/)
    assert.equal(share.outcome.kind,'ok')
    const strict = view('tighten',weak.args)
    assert.equal(strict.outcome.kind,'post')
    assert.equal(strict.outcome.result,share.outcome.result)
    assert.equal(strict.target,share.target)
    assert.equal(strict.variant.code,exact.code)
  }
  assert.equal(view('discount',safe.args).variant,undefined)
})

test('the illustration follows changes in direction, ties, and rounding to zero', () => {
  assert.match(view('share',[20,10]).lead,/5 dots from Monday to Tuesday/)
  assert.match(view('share',[20,20]).lead,/already have \$20/)
  assert.match(view('share',[1,0]).lead,/\$0.50.*down to \$0/)
  assert.equal(view('tighten',[0,1]).outcome.kind,'ok')
  assert.equal(view('tighten',[1,1]).outcome.kind,'post')
})

test('both addition scenes report actual byte arithmetic for custom values', () => {
  for (const name of ['add','limit']) {
    for (const [a,b] of [[0,0],[127,128],[128,128],[255,1],[255,255]]) {
      const state = view(name,[a,b])
      assert.equal(state.variant.code,naive.code)
      assert.equal(state.outcome.kind, a+b>255 ? 'range' : 'ok')
      assert.equal(state.target,Math.floor((a+b)/2))
      assert.equal(state.explanation.includes('overflow'),a+b>255)
    }
  }
})

test('the two semicircles contribute one only when both inputs are odd', () => {
  for (const [a,b,halves] of [[0,0,0],[10,20,0],[1,0,1],[2,3,1],[1,1,2],[255,255,2]]) {
    const state = view('halves',[a,b])
    assert.equal(state.variant.code,safe.code)
    assert.equal(state.halves,halves)
    assert.equal(state.subtotal + Number(halves === 2),state.outcome.result)
    assert.equal(state.outcome.result,Math.floor((a+b)/2))
  }
})

test('sharing updates both daily amounts while moving, rounding and rewinding',()=>{
  const {context,element} = require('./diagram.cjs')('average/art.js')
  for (const small of [true,false]) for(const pair of [[10,20],[20,10],[4,7],[0,0],[254,255]]) {
    const svg = element('svg')
    const data = view('share',pair)
    const frame = context.drawAverage(svg,data,small)
    const dollars = () => svg.children.filter(el=>el.attrs.class==='math').map(el=>el.textContent)
    frame(0)
    assert.deepEqual(dollars().slice(0,2),pair.map(n=>'$'+n))
    frame(.44)
    if (pair[0]===10) assert.deepEqual(dollars().slice(0,2),['$13','$17'])
    frame(1)
    assert.deepEqual(dollars(),Array(3).fill('$'+data.target))
    const end = JSON.stringify(svg.children)
    frame(.18)
    frame(1)
    assert.equal(JSON.stringify(svg.children),end)
  }
})

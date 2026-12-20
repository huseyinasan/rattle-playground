'use strict'
const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {parse,run,check} = require('../dist/playground/engine.js')
const {variants,args} = require('../dist/experiments/balance/lesson.js')
const {describe,scenes,affordable} = require('../dist/experiments/balance/steps.js')
const {checkExample} = require('../scripts/check.cjs')
const [restricted,weak,exact,safe] = variants

test('the gift card lesson changes the promise before changing the returned balance',async()=>{
  const original = require('../dist/playground/examples.js').find(item=>item.id==='spend')
  assert.equal(restricted.code,original.code)
  assert.deepEqual(args,[5,8])
  assert.equal(run(parse(restricted.code),args).kind,'skip')
  assert.equal(weak.code.replace(/ensures .*/,''),exact.code.replace(/ensures .*/,''))
  assert.equal(exact.code.replace('        0','        balance'),safe.code)
  assert.equal((await check(parse(weak.code))).passed,65536)
  assert.equal(run(parse(weak.code),args).result,0)
  assert.equal(run(parse(exact.code),args).kind,'post')
  assert.equal((await check(parse(exact.code))).wrong,32385)
  assert.equal(run(parse(safe.code),args).result,5)
  assert.equal((await check(parse(safe.code))).passed,65536)
})

for (const [variant,passed,skipped,mismatch,wrong] of [
  [restricted,32896,32640,0,0],
  [weak,65536,0,32385,0],
  [exact,33151,0,0,32385],
  [safe,65536,0,0,0]
]) test(variant.id+' agrees with the independent purchase policy on every reported outcome',async()=>{
  const report = await checkExample(variant.id)
  assert.deepEqual(report.counts,{total:65536,passed,skipped,failed:wrong,unsafe:0,wrong})
  assert.deepEqual(report.goal.counts,{match:passed-mismatch,mismatch,excluded:skipped,failure:wrong})
  assert.equal(report.goal.sample.goal,5)
  assert.equal(report.formalProof,false)
  const program = parse(variant.code)
  for(let b=0;b<=255;b++) for(let p=0;p<=255;p++) {
    const {kind,result} = run(program,[b,p])
    const decline = p>b
    const remaining = decline ? b : b-p
    if (decline && variant===restricted) {
      assert.equal(kind,'skip')
      assert.equal(result,undefined)
    } else {
      const bad = decline && b>0 && (variant===weak || variant===exact)
      assert.equal(kind,bad && variant===exact ? 'post' : 'ok')
      assert.equal(result,bad ? 0 : remaining)
    }
  }
})

test('both predictions reach the same four debuggable states, including zero and exact payment',async()=>{
  assert.equal(describe(0,args).explanation,undefined)
  for(const prediction of ['keep','zero']) {
    const path = [1,2,3,4].map(n=>describe(n,args,prediction))
    assert.deepEqual(path.map(d=>d.kind),['skip','ok','post','ok'])
    assert.deepEqual(path.map(d=>d.result),[undefined,0,0,5])
    assert.deepEqual(path.map(d=>d.variant),variants)
  }
  for(const pair of [affordable,[5,5],[0,255],[255,0],[255,255],[254,255]]) {
    const outcome=describe(4,pair)
    assert.equal(outcome.result,pair[1]>pair[0]?pair[0]:pair[0]-pair[1])
  }
  assert.equal(describe(3,[0,255]).kind,'ok')
  assert.equal(describe(4,affordable).result,2)
  assert.equal(describe(5,args).scene,'booking')
  for(const pair of [[-1,0],[0,256],[1.5,2]]) await assert.rejects(checkExample(safe.id,pair))
})

test('the four balance reports, offline text and editor states keep the same purchase',()=>{
  const read = ext=>fs.readFileSync(require.resolve('../dist/experiments/balance/index.'+ext),'utf8')
  const page=read('html'), md=read('md')
  for (const text of [page,md]) {
    assert.match(text,/skips 32,640 pairs/)
    assert.match(text,/32,385 leave the wrong balance/)
    assert.match(text,/fails 32,385 checks/)
    assert.match(text,/255 declined cases start with an empty card/)
    assert.match(text,/does not run the official Rattle compiler/)
  }
  for(const v of variants) {
    const section = page.split('<section id="'+v.id+'">')[1].split('</section>')[0]
    const encoded = section.match(/playground\/#code=([^"]+)/)[1]
    assert.deepEqual(JSON.parse(Buffer.from(encoded,'base64url')),{index:0,code:v.code,args})
    assert.ok(page.includes('id="stats-'+v.id+'"'))
    assert.ok(md.includes(v.code))
    assert.ok(md.includes('https://tryrattle.org/experiments/balance/#'+v.id))
    assert.ok(section.includes('api/v1/examples/'+v.id+'.json'))
  }
})

test('each gift card animation is reversible, including approval, decline and an empty card',()=>{
  const {context,element} = require('./diagram.cjs')('balance/art.js')
  for (const small of [true,false]) for(const pair of [args,affordable,[0,0],[0,255],[255,0],[254,255]]) {
    for(const [step,scene] of scenes.entries()) {
      const svg = element('svg')
      const frame = context.drawBalance(svg,describe(step,pair),small)
      frame(0)
      const start=JSON.stringify(svg.children)
      frame(.42)
      frame(1)
      assert.notEqual(JSON.stringify(svg.children),start,scene)
      frame(0)
      assert.equal(JSON.stringify(svg.children),start,scene)
    }
  }
})

// A reversible drawing can still omit a column. Inspect what the reader actually sees.
test('review frames keep the right amount and every remaining dollar visible after playback and seek',()=>{
  const {context,element} = require('./diagram.cjs')('balance/art.js')
  for (const small of [true,false]) {
    for (const [step,pair,expected] of [[4,[5,3],2],[4,[5,8],5],[4,[5,5],0],[4,[0,8],0],[4,[255,3],252],[3,[5,8],0],[3,[5,3],2]]) {
      const svg=element('svg')
      const data=describe(step,pair)
      const frame=context.drawBalance(svg,data,small)
      for (const t of [0,.45,1,.2,1]) {
        frame(t)
        if (t!==0 && t!==1) continue
        const right=svg.children.find(el=>el.tag==='text' && el.attrs.class==='math' && el.attrs.x>(small?180:380))
        const amount = t===0 ? (step===4 ? pair[0] : data.target) : expected
        assert.equal(right?.textContent,'$'+amount,`Step ${step+1}, inputs ${pair}`)
        assert.equal(Number(right.attrs.opacity ?? 1),1)
        const kept=svg.children.filter(el=>el.attrs['data-dollar']==='after' && Number(el.attrs.opacity ?? 1)===1)
        assert.equal(kept.length,amount)
      }
    }
  }
})

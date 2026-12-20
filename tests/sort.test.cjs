'use strict'
const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {sample,scope,inputs,report} = require('../dist/experiments/sort/lesson.js')
const {scenes,describe} = require('../dist/experiments/sort/steps.js')
const {sortPath,sortData,origin} = require('../scripts/discovery.cjs')
const read = name=>fs.readFileSync(require.resolve('../dist'+name),'utf8')

test('the sorting guide changes the rule before it repairs the program',()=>{
  const original = describe(0,sample)
  const order = describe(1,sample,'fail')
  assert.deepEqual(original.output,[])
  assert.equal(order.ordered,true)
  assert.equal(order.matches,false)
  assert.equal(describe(1,[]).matches,true)
  assert.match(order.title,/passes/)
  const length = describe(2,sample)
  const copies = describe(3,sample,undefined,'no')
  assert.equal(length.variant,copies.variant)
  assert.equal(length.sameLength,true)
  assert.equal(length.ordered,true)
  assert.deepEqual(copies.output,[1,2,2])
  assert.equal(copies.missing,1)
  assert.equal(copies.extra,2)
  assert.match(copies.lead,/Right/)
  assert.match(describe(3,[1,1,1],undefined,'yes').lead,/Right/)
  assert.deepEqual(describe(4,sample).output,[1,1,2])
  assert.deepEqual(describe(5).reports.map(r=>r.counts.correct),[1,19,40])
  for(const input of inputs){
    for(let step=1;step<=4;step++){
      const data=describe(step,input)
      assert.deepEqual(data.output,data.variant.program(input))
      assert.equal(data.matches,data.ordered && data.sameCopies)
      assert.doesNotMatch([data.lead,data.title,data.explanation].join(' '),/undefined|NaN/)
    }
  }
})

test('the animated price tags keep duplicate destinations distinct and seek in both directions',()=>{
  const {context,element} = require('./diagram.cjs')('sort/art.js')
  for (const small of [true,false]) for (const [step,scene] of scenes.entries()){
    const lists = ['length','copies','sort'].includes(scene) ? inputs : [sample]
    for (const input of lists) {
      const svg = element('svg')
      const data = describe(step,input)
      const frame = context.drawSort(svg,data,small)
      frame(0)
      const start=JSON.stringify(svg.children)
      frame(.4)
      frame(1)
      const end=JSON.stringify(svg.children)
      assert.notEqual(end,start,scene)
      if (scene==='sort') {
        const tags=svg.children.filter(el=>el.attrs['data-price']!==undefined)
        const sorted=tags.sort((a,b)=>a.attrs['data-destination']-b.attrs['data-destination'])
        assert.deepEqual(sorted.map(el=>el.attrs['data-price']),data.expected)
        assert.equal(new Set(tags.map(t=>t.attrs.transform)).size,input.length)
      }
      if (scene==='coverage') {
        const totals=svg.children.filter(el=>el.tag==='text').map(t=>t.textContent)
        for(const n of [1,19,40]) assert.ok(totals.includes(n+'/40'))
      }
      frame(0)
      assert.equal(JSON.stringify(svg.children),start)
      frame(.6)
      frame(1)
      assert.equal(JSON.stringify(svg.children),end)
    }
  }
})

test('script-free sorting evidence, machine results and model source agree outside the Rattle subset',()=>{
  const html=read(sortPath+'index.html')
  const md=read(sortPath+'index.md')
  const data=JSON.parse(read(sortData))
  const catalog=JSON.parse(read('/api/v1/index.json'))
  const spec=JSON.parse(read('/openapi.json'))
  assert.equal(data.scope,'conceptual-javascript')
  assert.equal(data.formalProof,false)
  assert.equal(catalog.models[0].url,origin+sortData)
  assert.equal(catalog.models[0].scope,data.scope)
  assert.deepEqual(Object.keys(spec.paths[sortData]),['get'])
  assert.ok(!catalog.examples.some(e=>e.exampleId.startsWith('sort-')))
  assert.match(read('/experiments/balance/index.html'),/id="next" href="\.\.\/sort\/"/)
  assert.ok(!html.includes('playground/#code='))
  for(const text of [html,md]) {
    assert.ok(text.includes(scope))
    assert.match(text,/all 40 inputs/)
    assert.match(text,/\[2, 1, 1\].*\[1, 1, 2\].*\[1, 2, 2\]/)
    assert.ok(text.includes(sortData))
  }
  for(const [i,row] of report().entries()){
    assert.deepEqual(data.variants[i],{...row,citation:origin+sortPath+'#'+row.id})
    assert.ok(md.includes(row.source))
    assert.ok(md.includes(data.variants[i].citation))
    assert.ok(html.includes('id="'+row.id+'"'))
    assert.equal(row.cases.length,40)
  }
})

const {test}=require('node:test')
const assert=require('node:assert/strict')
const E=require('../dist/playground/engine.js')
const examples=require('../dist/playground/examples.js')
const parse=id=>E.parse(examples.find(e=>e.id===id).code)

for (const [id,passed,failed,skipped,first] of [
 ['max',65536,0,0], ['distance',65536,0,0], ['spend',32896,0,32640],
 ['half',128,0,128],['broken',32896,32640,0,[0,1]],['double',128,128,0,[128]]
]) test(id+' coverage',async()=>{
 const r=await E.check(parse(id))
 assert.deepEqual([r.passed,r.failed,r.skipped,r.first?.args],[passed,failed,skipped,first])
 assert.equal(r.map.filter(x=>x===3).length,failed)
})
test('maximum and distance match independent oracles on the entire domain',()=>{
 const max=parse('max'),diff=parse('distance')
 for(let x=0;x<256;x++)for(let y=0;y<256;y++){
   assert.equal(E.run(max,[x,y]).result,Math.max(x,y))
   assert.equal(E.run(diff,[x,y]).result,Math.abs(x-y))
 }
})
test('hello output',()=>assert.deepEqual(parse('hello').output,['Hello, world!']))
test('never evaluates unreachable branches',()=>{
 const p=E.parse('fn safe(x:u8)->u8 { if x == 0 { 0 } else { 12 / x } }')
 assert.equal(E.run(p,[0]).result,0)
 assert.equal(E.run(p,[5]).result,2)
})
test('fails even if subsequent operations would mask the overflow',()=>{
 assert.equal(E.run(E.parse('fn f(x:u8)->u8 { (x + 1) - 1 }'),[255]).kind,'range')
 assert.equal(E.run(E.parse('fn f(x:u8)->u8 { 0 - x }'),[2]).kind,'range')
 assert.equal(E.run(E.parse('fn f(x:u8)->u8 { 1 % x }'),[0]).kind,'zero')
})
test('vacuous domain is tracked separately',async()=>{
 const r=await E.check(E.parse('fn f(x:u8)->u8 requires { x > 255 } ensures { result ≡ 4 } { x }'))
 assert.equal(r.skipped,256)
 assert.equal(r.passed,0)
})
test('mathematical natural numbers and disjunction',async()=>{
 const r=await E.check(E.parse('fn f(x:u8)->u8 ensures { (result ≡ x - 4) × ((x ≤ 4) ⊎ (result + 4 ≡ x)) } { if x < 4 { 0 } else { x - 4 } }'))
 assert.equal(r.passed,256)
})
test('invalid code, symbols and unsupported features fail closed',()=>{
 for(const expr of ['x();','x == 0','x + 300','y','new Error()','0.5','alert(0)','x /* hidden */','if x { 0 } else { 1 }','x ≡ x'])
   assert.throws(()=>E.parse('fn f(x:u8)->u8 { '+expr+' }'))
 assert.throws(()=>E.parse('fn f(x:u8)->u8 requires { result ≡ x } { x }'))
 assert.throws(()=>E.parse('fn f(x:u8)->u8 { 0 } fn g(y:u8)->u8 { 0 }'))
 assert.throws(()=>E.parse('x'.repeat(8193)))
 assert.throws(()=>E.parse('fn f(x:u8)->u8 {'+'('.repeat(200)+'x'+')'.repeat(200)+'}'))
})
test('cancellation drops obsolete checks',async()=>assert.equal(await E.check(parse('max'),()=>true),null))
test('arithmetic only is distinct from checking postconditions',()=>{
 const p=E.parse('fn f(n:u8)->u8 { 0 }')
 assert.equal(p.post.length,0)
 assert.equal(E.run(p,[220]).result,0)
})
test('counterexample contains expected and observed results',()=>{
 const r=E.run(parse('broken'),[10,120])
 assert.equal(r.result,10)
 assert.equal(r.expected,120)
})
test('explicit precondition fixes overflow',async()=>{
 const p=E.parse('fn double(x:u8)->u8 requires { x < 128 } ensures { result ≡ x + x } { x * 2 }')
 const r=await E.check(p)
 assert.deepEqual([r.passed,r.skipped,r.failed],[128,128,0])
})

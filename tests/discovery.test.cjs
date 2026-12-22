'use strict'
const {test,after,before} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const {promisify} = require('node:util')
const run = promisify(require('node:child_process').execFile)
const {build, pages} = require('../scripts/build.cjs')
const {origin} = require('../scripts/discovery.cjs')
const {ids,checkExample} = require('../scripts/check.cjs')
const server = require('../serve.cjs')
const dist = path.resolve(__dirname,'../dist')
const read = name=>fs.readFileSync(path.join(dist,name),'utf8')
const json = name=>JSON.parse(read(name))
const html = name=>read(name+'index.html')
let base
before(async()=>{
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
  base='http://127.0.0.1:'+server.address().port
})
after(()=>server.close())

test('every generated file matches the current interpreter and guides',async()=>{
  assert.ok(await build(true)>0)
})
test('public pages expose unique titles, summaries, canonical URLs and static evidence',()=>{
  const sitemap=read('sitemap.xml')
  const titles=new Set(),descriptions=new Set()
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),pages.map(p=>origin+p.path))
  for(const p of pages){
    const page=html(p.path)
    assert.equal((page.match(/<h1\b/g)||[]).length,1)
    assert.equal((page.match(/<link rel="canonical"/g)||[]).length,1)
    assert.ok(page.includes(`rel="canonical" href="${origin+p.path}"`))
    assert.ok(page.includes(`type="text/markdown" href="${origin+p.path}index.md"`))
    assert.ok(read('llms.txt').includes(origin+p.path+'index.md'))
    const graph=JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
    assert.equal(graph['@graph'][1].url,origin+p.path)
    titles.add(page.match(/<title>(.+?)<\/title>/)[1])
    descriptions.add(page.match(/<meta name="description" content="(.+?)"/)[1])
    assert.doesNotMatch(page,/tryrattle\.dev|noindex|CODEX_HANDOFF|localhost|127\.0\.0\.1/i)
  }
  assert.equal(titles.size,pages.length)
  assert.equal(descriptions.size,pages.length)
  assert.match(html('/'),/passes all 65,536 pairs of byte values but misses 32,640 new records/)
  assert.match(html('/learn/contracts/'),/skips the pair \(5, 8\)/)
  assert.match(html('/learn/contracts/'),/32,640 are excluded/)
  assert.match(html('/playground/'),/The first failure occurs at \(128\)/)
})
test('the home page states the purpose, preserves the founding question and links to the checkout',()=>{
  const page=html('/')
  const question='If AI can write code and prove it correct, who checks that it’s proving the right thing?'
  const line=page.match(/<p id="why">(.+?)<\/p>/)[1].replace(/<\/?em>/g,'')
  assert.equal(line,question)
  assert.match(page,/<h1>Try Rattle<\/h1>/)
  assert.match(page,/<a class="go" href="\.\/experiments\/checkout\/">Get Started<\/a>/)
  assert.match(page,/<nav aria-label="Main">.*href="\.\/learn\/".*href="\.\/playground\/"/)
  assert.ok(page.indexOf('<h1>Try Rattle') < page.indexOf('id="experiments"'))
  assert.ok(read('index.md').includes(question))
  assert.match(html('/experiments/checkout/'),/<h1 id="title"[^>]*>Where’s my \$30 in change\?<\/h1>/)
})

test('every header and tab use the shared SVG, including the playground with its own theme',async()=>{
  const logo='/playground/logo.svg'
  const response=await fetch(base+logo)
  assert.equal(response.status,200)
  assert.match(response.headers.get('content-type'),/^image\/svg\+xml/)
  const svg=await response.text()
  assert.match(svg,/prefers-color-scheme:\s*dark/)
  for(const theme of ['light','dark']) assert.ok(svg.includes('id="'+theme+'"'))
  for(const {path} of pages){
    const page=html(path)
    const icon=page.match(/<link rel="icon" href="([^"]+)"/)[1]
    const brand=page.match(/class="brand"[^>]*>((?:<img [^>]*>)+)/)[1]
    const marks=[...brand.matchAll(/<img src="([^"]+)"[^>]*alt=""/g)].map(m=>new URL(m[1],base+path).href)
    assert.equal(new URL(icon,base+path).href,base+logo,path)
    const themes=path==='/playground/' ? ['#light','#dark'] : ['/', '/learn/'].includes(path) ? ['#light'] : ['']
    assert.deepEqual(marks,themes.map(theme=>base+logo+theme),path)
  }
})
test('a GET-only client can reach all articles, code and evidence from the home page',async()=>{
  const queue=['/'],seen=new Set()
  while(queue.length) {
    const name=queue.shift()
    if(seen.has(name))continue
    seen.add(name)
    const page=html(name)
    for(const [,link] of page.matchAll(/\b(?:href|src)="([^"]+)"/g)){
      const u=new URL(link,origin+name)
      if(u.origin!==origin)continue
      assert.ok(!u.pathname.endsWith('/index.html'),'link should use canonical path')
      const res=await fetch(base+u.pathname,{redirect:'manual'})
      assert.equal(res.status,200,link)
      const body=await res.text()
      if(u.pathname.endsWith('/')) {
        queue.push(u.pathname)
        if(u.hash.startsWith('#code=')){
          const item=JSON.parse(Buffer.from(u.hash.slice(6),'base64url').toString())
          assert.ok(ids.some(id=>json(`api/v1/examples/${id}.json`).source===item.code))
        }else if(u.hash)assert.ok(body.includes('id="'+u.hash.slice(1)+'"'),link)
      }
    }
  }
  assert.deepEqual(seen,new Set(pages.map(p=>p.path)))
})
test('the agent catalog leads to reproducible examples and real citation targets',async()=>{
  const catalog = json('.well-known/api-catalog')
  const indexUrl=new URL(catalog.linkset[0].item[0].href)
  const entries=(await (await fetch(base+indexUrl.pathname)).json()).examples
  const spec=json('openapi.json')
  assert.deepEqual(entries.map(r=>r.exampleId),ids)
  assert.deepEqual(spec.paths['/api/v1/examples/{id}.json'].get.parameters[0].schema.enum,ids)
  for(const entry of entries) {
    const response=await fetch(base+new URL(entry.url).pathname)
    assert.match(response.headers.get('content-type'),/application\/json/)
    assert.equal(response.headers.get('access-control-allow-origin'),'*')
    const report=await response.json()
    assert.equal(report.formalProof,false)
    assert.equal(report.exampleId,entry.exampleId)
    const reproduced=await checkExample(entry.exampleId)
    for(const field of Object.keys(reproduced)) assert.deepEqual(report[field],reproduced[field])
    const cite = new URL(report.citation)
    assert.ok(html(cite.pathname).includes(`id="${cite.hash.slice(1)}"`))
  }
  assert.equal((await fetch(base+'/api/v1/examples/no-such-id.json')).status,404)
  assert.equal((await fetch(base+'/api/v1/index.json',{method:'POST'})).status,404)
})
test('local launch audit passes with the preview server',async()=>{
  const {stdout}=await run(process.execPath,[path.resolve(__dirname,'../scripts/audit.cjs'),base])
  // One HTML and Markdown file per page, all examples and eleven fixed checks.
  const expected=pages.length*2+ids.length+11
  assert.ok(stdout.startsWith(expected+'/'+expected+' routes passed'),stdout)
})

// Exercise public tool callbacks with a stub registration interface.
function toolFor(page) {
  const tools=[]
  const document={modelContext:{registerTool:t=>tools.push(t)}}
  const context = vm.createContext({document,navigator:{},setTimeout})
  if(page==='home') {
    const model = require('../dist/scores.js')
    context.ScoreReview=model
    context.ChangeReview=require('../dist/change.js')
    context.reviews=context.ChangeReview.candidates.map(context.ChangeReview.analyze)
  } else {
    context.RattleSubset=require('../dist/playground/engine.js')
    context.RattleReport=require('../dist/playground/report.js')
  }
  vm.runInContext(read('playground/agent.js'),context)
  if(page==='home') {
    assert.equal(tools.length,2)
    return tools
  }
  assert.equal(tools.length,1)
  assert.equal(tools[0].annotations.readOnlyHint,true)
  return tools[0]
}
test('WebMCP tools run on explicit inputs and agree with the catalog',async()=>{
  const [cash,compare]=toolFor('home')
  assert.equal(cash.name,'compare_rattle_change')
  const receipt=await cash.execute({paid:100,price:70})
  assert.deepEqual(Array.from(receipt.fixes,f=>f.state),['excluded','mismatch','match'])
  assert.equal(receipt.fixes[2].result,30)
  await assert.rejects(cash.execute({paid:-1,price:100}))
  assert.equal(compare.name,'compare_rattle_scores')
  const out=await compare.execute({previous:42,incoming:180})
  assert.equal(out.formalProof,false)
  assert.deepEqual(Array.from(out.fixes,f=>f.state),['excluded','mismatch','match'])
  assert.equal(out.fixes[1].result,42)
  await assert.rejects(compare.execute({previous:-1,incoming:0}))
  const check=toolFor('editor')
  assert.equal(check.name,'check_rattle_source')
  const spent=await check.execute({source:json('api/v1/examples/spend.json').source,args:[5,8]})
  assert.equal(spent.sample.kind,'skip')
  const broken=json('api/v1/examples/broken.json')
  const report=await check.execute({source:broken.source,args:[0,1]})
  assert.equal(report.formalProof,false)
  assert.deepEqual(report.counts,broken.counts)
  assert.equal(report.sample.kind,'post')
  assert.equal((await check.execute({source:broken.source,args:[0,300]})).status,'error')
  assert.equal((await check.execute({source:'x'.repeat(8193)})).status,'error')
  assert.equal((await check.execute({source:'fn f(a:u8)->u8 { a }'})).status,'no-postcondition')
  assert.equal((await check.execute({source:'fn f(a:u8)->u8 requires { a > 255 } { a }'})).status,'no-eligible-inputs')
  const reply=await check.execute({source:'<private snippet>'})
  assert.equal(reply.status,'error')
  assert.doesNotMatch(JSON.stringify(reply),/private snippet/)
  vm.runInNewContext(read('playground/agent.js'),{document:{},navigator:{}})
})

test('standalone checker is downloadable and matches the published example reports',async()=>{
  const response=await fetch(base+'/downloads/tryrattle-check.cjs')
  assert.equal(response.status,200)
  assert.match(response.headers.get('content-disposition'),/attachment/)
  assert.equal(await response.text(),read('downloads/tryrattle-check.cjs'))
  const file=path.join(dist,'downloads/tryrattle-check.cjs')
  const tool=require(file)
  for (const id of ids) assert.deepEqual(await tool.checkExample(id),await checkExample(id))
  const {stdout}=await run(process.execPath,[file,'--example','score-b'])
  assert.equal(JSON.parse(stdout).goal.counts.mismatch,32640)
})

test('Cloudflare public header rules cover the downloads and alternate formats',()=>{
  const headers=read('_headers')
  for (const rule of headers.trim().split(/\n\n+/)) {
    const [route,...fields]=rule.split('\n')
    assert.ok(route.startsWith('/'))
    assert.ok(fields.length > 0)
    for(const field of fields) assert.match(field,/^  [A-Za-z-]+: .+$/)
  }
  assert.match(headers,/\/downloads\/tryrattle-check\.cjs\n  Content-Disposition: attachment/)
  for(const p of pages) assert.ok(headers.includes(p.path+'index.md\n  Content-Type: text/markdown; charset=utf-8\n  Link: <'+origin+p.path+'>; rel="canonical"'))
})

test('the Rust comparison separates a build goal from runtime and links evidence in both formats',()=>{
  assert.match(html('/'),/<footer[^>]*>[\s\S]*?<a[^>]+href="\.\/learn\/rattle-vs-rust\/"/)
  const route = '/learn/rattle-vs-rust/'
  const page = html(route)
  const md = read(route+'index.md')
  const data = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'][1]
  assert.equal(data['@type'],'TechArticle')
  assert.equal(data.headline,'Rattle vs Rust')
  for (const section of data.hasPart) {
    const id = new URL(section.url).hash.slice(1)
    assert.ok(page.includes('<section id="'+id+'"><h2>'+section.name))
    assert.ok(md.includes('## '+section.name) && md.includes(section.url))
  }
  for (const link of data.citation) {
    assert.ok(page.includes('href="'+link+'"'))
    assert.ok(md.includes(']('+link+')'))
  }
  for (const text of [page,md]) {
    assert.match(text,/10× target is for debug builds/)
    assert.match(text,/Runtime speed is a separate measurement/)
    assert.match(text,/AI models.*proofs/)
    assert.match(text,/Verus.*subset of Rust/)
    assert.match(text,/research preview/)
    assert.match(text,/no formal proof/)
    assert.match(text,/This page does not run Rust/)
  }
  for (const path of ['/','/agents/','/learn/what-is-rattle/','/learn/contracts/','/playground/']) {
    assert.ok(html(path).includes('learn/rattle-vs-rust/'),path)
  }
})

test('one checkout body gives identical results and different verdicts in the two linked programs',async()=>{
  const page = html('/learn/rattle-vs-rust/')
  const md = read('/learn/rattle-vs-rust/index.md')
  const programs = [...page.matchAll(/href="[^"]*playground\/#code=([^"]+)"/g)]
  assert.equal(programs.length,2)
  const states = programs.map(([,payload])=>JSON.parse(Buffer.from(payload,'base64url')))
  const [weak,exact] = await Promise.all([checkExample('change-b'),checkExample('checkout-exact')])
  assert.equal(states[0].code.replace('result ≤ paid','result ≡ paid - price'),states[1].code)
  assert.equal(weak.counts.passed,65536)
  assert.equal(weak.goal.counts.mismatch,32640)
  assert.equal(exact.counts.wrong,weak.goal.counts.mismatch)
  assert.equal(weak.sample.kind,'ok')
  assert.equal(exact.sample.kind,'post')
  for(const [i,report] of [weak,exact].entries()) {
    const row=json('api/v1/examples/'+report.exampleId+'.json')
    assert.deepEqual(states[i],{index:0,code:row.source,args:[100,70]})
    assert.equal(report.sample.result,0)
    assert.equal(report.goal.sample.goal,30)
    assert.equal(report.counts.skipped,0)
    assert.equal(report.formalProof,false)
    assert.ok(md.includes(programs[i][1]) && md.includes(row.url))
  }
  for(const text of [page,md]) assert.match(text,/65,536 pairs.*32,640 wrong answers.*32,640 answers/)
})

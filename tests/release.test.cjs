'use strict'
const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {inspect,checkNames} = require('../scripts/release.cjs')
const {pages} = require('../scripts/build.cjs')
const read = file=>fs.readFileSync(path.resolve(__dirname,'../dist',file),'utf8')

test('independence, privacy and licensing information is reachable without scripting',()=>{
  for (const page of pages) {
    const html = read(page.path.slice(1)+'index.html')
    assert.match(html,/independent/i)
    if (page.path!=='/about/') assert.match(html,/href="(\.\.?\/)+about\/"/)
  }
  const about = read('about/index.html')
  assert.match(about,/Anyone with that link can read them/)
  assert.match(about,/local browser storage/)
  assert.match(about,/href="..\/LICENSE.txt"/)
  assert.match(about,/href="..\/playground\/editor-licenses.txt"/)
  assert.equal(read('LICENSE.txt'),read('../LICENSE'))
  for(const library of ['@codemirror/view','@codemirror/state','@lezer/common','@codemirror/commands']) {
    assert.ok(read('playground/editor-licenses.txt').includes(library))
  }
})
test('candidate rejects missing files, extra drafts and private references',()=>{
  const expected = new Set(['index.html','LICENSE.txt'])
  assert.doesNotThrow(()=>checkNames([...expected],expected))
  assert.throws(()=>checkNames(['index.html'],expected),/Missing/)
  assert.throws(()=>checkNames([...expected,'notes.txt'],expected),/Unexpected/)
  for (const text of ['.private/notes','CODEX_HANDOFF.md','http://127.0.0.1/','/Users/example']) {
    assert.throws(()=>inspect('app.js',Buffer.from(text)),/Private or local/)
  }
  for (const prefix of ['CLOUDFLARE_API_TOKEN=', 'ghp_', 'github_pat_']) {
    const dummy = prefix+'x'.repeat(64)
    assert.throws(()=>inspect('notes.md',Buffer.from(dummy)),error=>
      error.message.includes('Private or local') && !error.message.includes(dummy))
  }
  assert.throws(()=>inspect('index.html',Buffer.from('<script src="https://example.org/metrics.js"></script>')),/External/)
  assert.throws(()=>inspect('site.css',Buffer.from('a {background:url(//example.org/icon)}')),/External/)
  assert.throws(()=>inspect('site.css',Buffer.from('@import "https://example.org/site.css"')),/External/)
  assert.throws(()=>inspect('index.html',Buffer.from('<button onclick="start()">Start</button>')),/Inline/)
  assert.doesNotThrow(()=>inspect('index.html',Buffer.from('<a href="https://example.org/">Source</a>')))
})
test('input map has a keyboard description and the share dialog has a title',()=>{
  const page = read('playground/index.html')
  assert.match(page,/aria-labelledby="modalTitle"/)
  assert.match(page,/id="editorKeys"[^>]*>Tab indents/)
  const app = read('playground/app.js')
  assert.match(app,/aria-describedby="tileHelp"/)
  assert.match(app,/canvas.onkeydown/)
  assert.match(app,/Anyone with the link can read them/)
})

test('contact is consistent and names only the public alias',()=>{
  const address = 'hello@tryrattle.org'
  for (const {path:route} of pages) {
    const html = read(route.slice(1)+'index.html')
    assert.ok(html.includes('href="mailto:'+address+'"'),route)
    assert.ok(html.includes('href="https://github.com/huseyinasan/rattle-playground"'),route)
    assert.doesNotMatch(html,/@gmail\.com/i)
  }
  const about = read('about/index.html')
  assert.match(about,/id="contact"/)
  const graph = JSON.parse(about.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1])['@graph']
  assert.equal(graph.find(x=>x['@type']==='WebSite').publisher.email,address)
  assert.ok(read('about/index.md').includes('mailto:'+address))
})

test('a missing page offers working paths back from any depth and stays out of search',async t=>{
  const preview = require('../serve.cjs')
  await new Promise(resolve=>preview.listen(0,'127.0.0.1',resolve))
  t.after(()=>preview.close())
  const base = 'http://127.0.0.1:'+preview.address().port
  const res = await fetch(base+'/experiments/missing/deeper/')
  assert.equal(res.status,404)
  assert.match(res.headers.get('content-type'),/^text\/html/)
  const body = await res.text()
  assert.equal(body,read('404.html'))
  assert.match(body,/<meta name="robots" content="noindex">/)
  for (const route of ['/','/playground/','/review.css','/playground/logo.svg']) {
    assert.ok(body.includes('"'+route+'"'))
    assert.equal((await fetch(base+route,{method:'HEAD'})).status,200)
  }
  assert.ok(!read('sitemap.xml').includes('/404'))
})

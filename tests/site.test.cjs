'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const {spawnSync} = require('node:child_process')
const {pages} = require('../scripts/build.cjs')
const dist = path.resolve(__dirname,'../dist')
const read = file => fs.readFileSync(path.join(dist,file),'utf8')
const base = 'https://tryrattle.org'
const links = (html,route) => Array.from(html.matchAll(/<a [^>]*href="([^"]+)"/g), m => new URL(m[1],base+route).href)

test('the local preview rejects invalid port and host arguments before listening',()=>{
  for(const args of [['--port'],['--port','65536'],['--port','wrong'],['--host','4174']]) {
    const run=spawnSync(process.execPath,[path.join(__dirname,'../serve.cjs'),...args],
      {encoding:'utf8',timeout:3000})
    assert.equal(run.status,1)
    assert.match(run.stderr,/Usage: npm run dev/)
  }
})

test('the main menu on every reading and lesson page points to the same destinations',()=>{
  const destinations = ['/learn/','/playground/','/#experiments','/learn/rattle-vs-rust/','/agents/',
    'https://github.com/huseyinasan/rattle-playground','/about/'].map(url=>new URL(url,base).href)
  for(const {path:route} of pages) {
    if (route==='/playground/') continue // The editor has its own compact toolbar.
    const html=read(route+'index.html')
    const main=html.match(/<nav aria-label="Main">([\s\S]*?)<\/nav>/)
    assert.ok(main,route)
    assert.deepEqual(links(main[1],route),destinations,route)
    assert.ok(html.includes('class="site-end"'),route)
  }
})

test('the illustrated choices include one working link per guided lesson without scripts',()=>{
  const choices=read('index.html').match(/id="experiments">([\s\S]*?)<\/section>/)[1]
  const routes=pages.filter(p=>p.path.startsWith('/experiments/')).map(p=>base+p.path)
  assert.equal(routes.length,5)
  assert.deepEqual(links(choices,'/').sort(),routes.sort())
  assert.equal((choices.match(/<svg [^>]*aria-hidden="true"/g)||[]).length,routes.length)
})

test('the four font faces are local WOFF2 assets with published license notices',()=>{
  const faces=Array.from(read('site.css').matchAll(/url\("(fonts\/[^"]+\.woff2)"\)/g),m=>m[1])
  assert.equal(new Set(faces).size,4)
  for (const face of faces) {
    const data=fs.readFileSync(path.join(dist,face))
    assert.equal(data.subarray(0,4).toString(),'wOF2')
    assert.equal(data.readUInt32BE(8),data.length)
  }
  assert.match(read('fonts/LICENSE.txt'),/SIL OPEN FONT LICENSE/)
  assert.match(read('about/index.html'),/href="..\/fonts\/LICENSE.txt"/)
})

test('offline links, older checkout links and nested evidence anchors still work',()=>{
  const link={href:'file:///example/learn/#guides'}
  const notes={tagName:'DETAILS',contains:target=>target===row}
  const archive={tagName:'DETAILS',parentElement:notes}
  const row={tagName:'SECTION',parentElement:archive,scrollIntoView(){this.visible=true}}
  const document={
    links:[link],querySelector:()=>true,
    getElementById:id=>new Map([['notes',notes],['score-b',row]]).get(id)
  }
  const moves=[]
  const location={protocol:'file:',hash:'#score-b',replace:path=>moves.push(path)}
  let update
  vm.runInNewContext(read('local-links.js'),{
    URL,document,location,addEventListener:(name,callback)=>{if(name==='hashchange')update=callback}
  })
  assert.equal(link.href,'file:///example/learn/index.html#guides')
  assert.ok(notes.open && archive.open && row.visible)
  location.hash='#fixes'
  update()
  location.protocol='https:'
  update()
  location.hash='#unrelated'
  update()
  assert.deepEqual(moves,['./experiments/checkout/index.html#fixes','./experiments/checkout/#fixes'])
})

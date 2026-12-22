'use strict'
const {test} = require('node:test')
const assert = require('node:assert/strict')
const {discovery} = require('../scripts/discovery.cjs')
const securityHeaders = require('../scripts/headers.cjs')
const server = require('../serve.cjs')

test('the policy permits local editor assets without enabling inline JavaScript or network calls',()=>{
  const directives = Object.fromEntries(securityHeaders['Content-Security-Policy'].split('; ').map(rule=>{
    const [key,...values] = rule.split(' ')
    return [key,values]
  }))
  for (const key of ['default-src','base-uri','frame-ancestors','form-action','script-src-attr','worker-src','connect-src']) {
    assert.deepEqual(directives[key],["'none'"],key)
  }
  for (const key of ['script-src','font-src']) assert.deepEqual(directives[key],["'self'"],key)
  assert.deepEqual(directives['img-src'],["'self'",'data:'])
  assert.deepEqual(directives['style-src'],["'self'","'unsafe-inline'"])
  assert.equal(securityHeaders['Referrer-Policy'],'no-referrer')
  assert.equal(securityHeaders['X-Content-Type-Options'],'nosniff')
  assert.equal(securityHeaders['X-Frame-Options'],'DENY')
  assert.equal(securityHeaders['Cross-Origin-Opener-Policy'],'same-origin')
  assert.equal(securityHeaders['Permissions-Policy'],'camera=(), microphone=(), geolocation=()')
})

test('the static asset configuration applies each security header once to all responses',()=>{
  const out = new Map()
  discovery(out,[{path:'/'}],[])
  const [all,...specific] = out.get('/_headers').trim().split('\n\n')
  assert.ok(all.startsWith('/*\n'))
  for (const [key,value] of Object.entries(securityHeaders)) {
    assert.ok(all.split('\n').includes('  '+key+': '+value),key)
    assert.ok(specific.every(rule=>!rule.includes('  '+key+':')),key)
  }
  assert.ok(!all.includes('Access-Control-Allow-Origin'))
})

test('the preview sends the same policy on pages, assets, catalog requests and errors',async t=>{
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const base = 'http://127.0.0.1:'+server.address().port
  for (const [route,type,status=200,method='GET',publicRead=false] of [
    ['/','text/html'],
    ['/playground/','text/html'],
    ['/playground/editor.js','text/javascript',200,'HEAD'],
    ['/playground/logo.svg','image/svg+xml'],
    ['/api/v1/index.json','application/json',200,'GET',true],
    ['/index.md','text/markdown',200,'GET',true],
    ['/downloads/tryrattle-check.cjs','text/plain'],
    ['/nonexistent-page/','text/html',404],
    ['/playground/','text/html',404,'POST']
  ]) {
    const res = await fetch(base+route,{method})
    assert.equal(res.status,status,route)
    assert.equal(res.headers.get('content-type').split(';')[0],type,route)
    for (const [key,value] of Object.entries(securityHeaders)) {
      assert.equal(res.headers.get(key),value,route+' '+key)
    }
    assert.equal(res.headers.get('access-control-allow-origin'),publicRead?'*':null,route)
    await res.arrayBuffer()
  }
})

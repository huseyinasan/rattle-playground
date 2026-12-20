'use strict'

// Read only these routes. Never follow redirects or requests to URLs found in content.
const {origin, sortPath, sortData, sortReport, comparisonPath, averagePath, counterPath, balancePath} = require('./discovery.cjs')
const {isDeepStrictEqual} = require('node:util')
const {checkExample, ids} = require('./check.cjs')
const pages = require('./build.cjs').pages.map(p=>p.path)
const lessons = new Map([
  [averagePath, require('../dist/experiments/average/lesson.js').variants],
  [counterPath, require('../dist/experiments/counter/lesson.js').variants],
  [balancePath, require('../dist/experiments/balance/lesson.js').variants]
])
const reports = new Map()
for (const [page,variants] of lessons) {
  for (const v of variants) reports.set('/api/v1/examples/'+v.id+'.json',{v,page})
}
const exact = '/api/v1/examples/checkout-exact.json'
const change = '/api/v1/examples/change-b.json'
const score = '/api/v1/examples/score-b.json'
const checker = '/downloads/tryrattle-check.cjs'
const missing = '/__tryrattle_missing_audit_page__/'
const routes = new Map([
  ...pages.map(path => [path, ['text/html']]),
  ['/robots.txt', ['text/plain']],
  ['/sitemap.xml', ['application/xml', 'text/xml']],
  ['/llms.txt', ['text/plain', 'text/markdown']],
  ...pages.map(path => [path+'index.md', ['text/markdown']]),
  [sortData,['application/json']],
  ['/LICENSE.txt', ['text/plain']],
  ['/playground/editor-licenses.txt', ['text/plain']],
  ['/api/v1/index.json', ['application/json']],
  ...ids.map(id=>['/api/v1/examples/'+id+'.json',['application/json']]),
  ['/openapi.json', ['application/json', 'application/vnd.oai.openapi+json']],
  ['/.well-known/api-catalog', ['application/linkset+json']],
  [checker, ['text/plain']],
  [missing, ['text/plain', 'text/html']]
])
const agents = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User',
  'Claude-SearchBot', 'Claude-User', 'Claude-Agent', 'PerplexityBot', 'Perplexity-User']

function checkRobots(text) {
  // Merge repeated groups for an agent, falling back to * only if no named group applies.
  const groups = new Map()
  let names = []
  let hasRules = false
  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(line)
    if (!match) continue
    const key = match[1].toLowerCase()
    const value = match[2].trim()
    if (key === 'user-agent') {
      if (hasRules) names = []
      hasRules = false
      const name = value.toLowerCase()
      names.push(name)
      if (!groups.has(name)) groups.set(name, [])
    } else {
      hasRules = true
      if (value) for (const name of names) groups.get(name).push({key, value})
    }
  }
  if (!groups.size) throw Error('No crawler policies found')
  const blocked = []
  const review = []
  for (const agent of agents) {
    const rules = groups.get(agent.toLowerCase()) ?? groups.get('*') ?? []
    if (rules.some(r => !r.value.startsWith('/') || /[*$%]/.test(r.value))) {
      review.push(agent)
      continue
    }
    const denied = [...routes.keys()].filter(path => {
      if (path === missing) return false
      const matches = rules.filter(r => path.startsWith(r.value))
      matches.sort((a, b) => b.value.length - a.value.length || a.key.localeCompare(b.key))
      return matches[0]?.key === 'disallow'
    })
    if (denied.length) blocked.push(agent + ' on ' + denied[0])
  }
  if (review.length) console.warn('Review complex robots patterns manually for ' + review.join(', '))
  if (blocked.length) throw Error('Blocked by robots.txt for ' + blocked.join(', '))
}

function attribute(tag, name) {
  for (const [, key, double, single, bare] of tag.matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    if (key.toLowerCase() === name) return double ?? single ?? bare
  }
  return ''
}

function checkPage(path, text, headers) {
  const links = text.match(/<link\b[^>]*>/gi) || []
  const canonical = links.filter(tag => /\bcanonical\b/i.test(attribute(tag, 'rel')))
  if (canonical.length !== 1 || attribute(canonical[0], 'href') !== origin + path) {
    throw Error('Expected one canonical link to ' + origin + path)
  }
  const controls = [headers.get('x-robots-tag') || '']
  for (const meta of text.match(/<meta\b[^>]*>/gi) || []) {
    if (/^(robots|googlebot|bingbot)$/i.test(attribute(meta, 'name'))) controls.push(attribute(meta, 'content'))
  }
  if (controls.some(value => /\b(noindex|none|nosnippet)\b|max-snippet\s*:\s*0\b/i.test(value))) {
    throw Error('Indexing or snippets restricted by robots directives')
  }
}

async function inspect(base, path, types) {
  const response = await fetch(new URL(path, base), {redirect: 'manual', signal: AbortSignal.timeout(10000)})
  const {headers, status} = response
  const text = await response.text()
  if (headers.get('cf-mitigated') === 'challenge' || /<title>\s*Just a moment|window\._cf_chl_opt/i.test(text)) {
    throw Error('Cloudflare challenge page')
  }
  const expected = path === missing ? 404 : 200
  if (status !== expected) throw Error('Expected HTTP ' + expected + ', received ' + status)
  const type = (headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  if (!types.includes(type)) throw Error('Expected ' + types.join(' or ') + ', received ' + (type || 'no media type'))
  if (path === missing) return
  if (!text.trim()) throw Error('Empty response')
  if (path === '/LICENSE.txt' || path === '/playground/editor-licenses.txt') {
    const original = path === '/LICENSE.txt' ? '../LICENSE' : '../dist'+path
    const file = require('node:path').resolve(__dirname,original)
    if (text !== require('node:fs').readFileSync(file,'utf8')) throw Error('License copy differs from the reviewed file')
  }
  if (path === checker) {
    if (!/^attachment/i.test(headers.get('content-disposition') || '')) throw Error('Expected a downloadable checker')
    if (text !== require('./standalone.cjs')()) throw Error('This checker differs from the current build')
  }
  if (pages.includes(path)) checkPage(path, text, headers)
  for (const [page,variants] of lessons) {
    if (path !== page && path !== page+'index.md') continue
    for (const v of variants) {
      const target = path === page ? 'id="'+v.id+'"' : origin+page+'#'+v.id
      if (!text.includes(target)) throw Error('Missing experiment citation for '+v.id)
    }
  }
  if (path === comparisonPath || path === comparisonPath+'index.md') {
    for(const id of ['speed','ai-agents','checkout-exact']) {
      const target = path === comparisonPath ? 'id="'+id+'"' : origin+comparisonPath+'#'+id
      if (!text.includes(target)) throw Error('Missing comparison section '+id)
    }
  }
  if (path === sortPath || path === sortPath+'index.md') {
    const model = sortReport()
    if (!text.includes(model.limits)) throw Error('Sorting model scope missing')
    for (const v of model.variants) {
      const target = path === sortPath ? 'id="'+v.id+'"' : v.citation
      if (!text.includes(target)) throw Error('Missing sorting example '+v.id)
    }
  }
  if (path === '/robots.txt') checkRobots(text)
  if (path === '/sitemap.xml') {
    const urls = new Set([...text.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map(match => match[1]))
    const absent = pages.filter(page => !urls.has(origin + page))
    if (absent.length) throw Error('Sitemap missing ' + absent.join(', '))
  }
  if (type.endsWith('json')) {
    let report
    try { report = JSON.parse(text) } catch { throw Error('Invalid JSON') }
    if (path === '/api/v1/index.json' && !isDeepStrictEqual(report.examples.map(e=>e.exampleId),ids)) {
      throw Error('Example catalog differs from the current build')
    }
    if (path.startsWith('/api/v1/examples/')) {
      const id = path.split('/').pop().slice(0,-5)
      const expected = require('../dist/api/v1/examples/'+id+'.json')
      if (!isDeepStrictEqual(report,expected)) throw Error('Example differs from the current local build')
    }
    if (reports.has(path)) {
      const {v,page} = reports.get(path)
      const expected = await checkExample(v.id)
      if (report.source !== v.code || report.citation !== origin+page+'#'+v.id ||
          Object.keys(expected).some(key=>!isDeepStrictEqual(report[key],expected[key]))) {
        throw Error('Experiment source, citation or result differs from the local interpreter')
      }
    }
    if (path===sortData && !isDeepStrictEqual(report,sortReport())) throw Error('Sorting model data differs from the local checks')
    if (path === exact) {
      const expected = await checkExample('checkout-exact')
      if (report.citation!==origin+comparisonPath+'#checkout-exact' ||
          report.source!==require('../dist/change.js').strict.code ||
          Object.keys(expected).some(key=>!isDeepStrictEqual(report[key],expected[key]))) {
        throw Error('Exact change report differs from the guide or interpreter')
      }
    }
    if (path === change && (report.counts.passed !== 65536 || report.goal.counts.mismatch !== 32640 ||
        report.sample.result !== 0 || report.goal.sample.goal !== 30 || report.formalProof !== false)) {
      throw Error('Unexpected change report')
    }
    if (path === score && (report?.counts?.passed !== 65536 ||
        report?.goal?.counts?.mismatch !== 32640 || report?.formalProof !== false)) {
      throw Error('Expected 65,536 contract passes, 32,640 goal mismatches and formalProof=false')
    }
  }
}

async function main() {
  const base = process.argv[2]
  if (process.argv.length !== 3 || !/^(?:https:\/\/tryrattle\.org|http:\/\/(?:127\.0\.0\.1|localhost):[1-9]\d{0,4})\/?$/.test(base) || !URL.canParse(base)) {
    console.error('Pass a loopback HTTP origin with a port or https://tryrattle.org/ to node scripts/audit.cjs')
    process.exitCode = 2
    return
  }
  let failed = 0
  for (const [path, types] of routes) {
    try { await inspect(base, path, types) }
    catch (error) {
      failed++
      console.error('FAIL ' + path + ' — ' + error.message)
    }
  }
  console.log((routes.size - failed) + '/' + routes.size + ' routes passed at ' + base + ' including checks for ' +
    pages.length + ' HTML pages, crawler rules, static reports and a missing route.')
  console.log('Ordinary GET requests cannot confirm verified crawler access, indexing or citations.')
  if (failed) process.exitCode = 1
}

main()

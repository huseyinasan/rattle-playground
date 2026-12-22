'use strict'
const securityHeaders = require('./headers.cjs')
const {ids, catalog, checkExample} = require('./check.cjs')
const origin = 'https://tryrattle.org'
const comparisonPath = '/learn/'+require('./rust-comparison.cjs').slug+'/'
const balancePath = '/experiments/balance/'
const counterPath = '/experiments/counter/'
const averagePath = '/experiments/average/'
const api = '/api/v1/'
const sortPath = '/experiments/sort/'
const sortData = api+'models/sort.json'
const sorting = require('../dist/experiments/sort/lesson.js')
function sortReport() {
  return {
    version:1,scope:'conceptual-javascript',formalProof:false,
    limits:sorting.scope,domain:sorting.domain,goal:'Order from low to high and keep every copy of each input value.',
    citation:origin+sortPath+'#findings',checks:sorting.checks,
    variants:sorting.report().map(row=>({...row,citation:origin+sortPath+'#'+row.id}))
  }
}
const source = 'https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md'
const scope = 'Try Rattle uses an independent, finite browser interpreter. It does not run the official Rattle compiler or produce AnTT proofs.'
const linkset = 'application/linkset+json'
const notes = {
  'score-a':'The program promises the higher score only when the old record is at least as high as the incoming score. It always returns the old record.',
  'score-b':'The program only promises never to lower the record. It ignores every new high score.',
  'score-c':'The program promises the higher score for every pair and selects it by comparison.',
  max:'Choose the larger of two bytes. Equal values are allowed.',
  spend:'Subtract a price only when it does not exceed the balance.',
  distance:'Compute the gap between two bytes in either order.',
  half:'Halve an even byte. Odd values fall outside the contract.',
  broken:'See a counterexample when both branches return the first value.',
  double:'Find the first byte that overflows when doubled.',
  hello:'Print a literal greeting. This example has no numeric contract.'
}
async function records() {
  return Promise.all(ids.map(async id => {
    const {title, description, code} = catalog.get(id)
    const result = await checkExample(id)
    const page = /^(score|change)-/.test(id) ? '/#' + id
      : id==='checkout-exact' ? comparisonPath+'#'+id
      : id.startsWith('average-') ? averagePath + '#' + id
      : id.startsWith('counter-') ? counterPath + '#' + id
      : id.startsWith('balance-') ? balancePath + '#' + id : '/playground/#example-' + id
    return {
      ...result, title, description: description || notes[id],
      url: origin + api + 'examples/' + id + '.json',
      citation: origin + page,
      source: code,
      parameters: require('../dist/playground/engine.js').parse(code).names,
      limits: scope, languageGuide: source
    }
  }))
}
function schema() {
  const str = {type:'string'}
  const count = {type:'integer',minimum:0}
  const uri = {type:'string',format:'uri'}
  const obj = (properties, required=Object.keys(properties)) => ({type:'object',required,properties})
  const numbers = names => obj(Object.fromEntries(names.map(name => [name,count])))
  const entry = {exampleId:{type:'string',enum:ids},title:str,description:str,url:uri,citation:uri}
  const envelope = {version:{type:'integer',const:1},scope:{type:'string',const:'finite-rattle-subset'},formalProof:{type:'boolean',const:false}}
  const sample = obj({
    args:{type:'array',items:{type:'integer',minimum:0,maximum:255},maxItems:2},
    kind:str,result:count,expected:count,output:{type:'array',items:str}
  },['args'])
  const model = {id:{type:'string',const:'sort'},url:uri,citation:uri,scope:{type:'string',const:'conceptual-javascript'}}
  const list = {type:'array',items:{type:'integer',enum:sorting.values},maxItems:sorting.maxLength}
  const flag = {type:'boolean'}
  const outcome = obj({input:list,output:list,expected:list,ordered:flag,sameLength:flag,sameCopies:flag,matches:flag})
  const response = name => ({description:'Published educational data',content:{'application/json':{schema:{$ref:'#/components/schemas/'+name}}}})
  return {
    openapi:'3.1.0',info:{title:'Try Rattle examples',version:'1.0.0',description:scope},
    servers:[{url:origin}],
    paths:{
      [sortData]:{get:{operationId:'getSortModel',summary:'Inspect all 40 lists in a conceptual JavaScript sorting model',responses:{200:response('SortModel')}}},
      [api+'index.json']:{get:{operationId:'listRattleExamples',summary:'List public examples and links to the lessons and guides that cite them',responses:{200:response('Catalog')}}},
      [api+'examples/{id}.json']:{get:{
        operationId:'getRattleExample',summary:'Read source, a sample and precomputed finite checks for a published example',
        parameters:[{name:'id',in:'path',required:true,schema:entry.exampleId}],
        responses:{200:response('Example'),404:{description:'Unknown example ID'}}
      }}
    },
    components:{schemas:{
      Catalog:obj({...envelope,documentation:uri,examples:{type:'array',items:obj(entry)},models:{type:'array',items:obj(model)}},
        [...Object.keys(envelope),'documentation','examples']),
      SortModel:obj({...envelope,scope:model.scope,limits:str,domain:str,goal:str,citation:uri,checks:str,
        variants:{type:'array',items:obj({id:str,title:str,source:str,citation:uri,sample:outcome,
          counts:numbers(['total','order','orderAndLength','orderAndCopies','correct']),cases:{type:'array',items:outcome}})}}),
      Example:obj({...entry,...envelope,
        source:str,parameters:{type:'array',items:str},limits:str,languageGuide:uri,
        status:{type:'string',enum:['output','passed','failed','no-postcondition','no-eligible-inputs']},hasPostcondition:{type:'boolean'},
        counts:{oneOf:[numbers(['total','passed','failed','skipped','unsafe','wrong']),{type:'null'}]},
        sample,firstFailure:{oneOf:[sample,{type:'null'}]},
        goal:{...obj({rule:str,counts:numbers(['match','mismatch','excluded','failure']),sample:obj({state:str,goal:count,result:count},['state','goal'])}),
          description:'Independent change, high-score, ticket count, card balance or rounded-down average goal. Mismatch counts only passing results. Failure includes arithmetic errors and failed postconditions.'}
      },[...Object.keys(entry), ...Object.keys(envelope),'source','parameters','limits','languageGuide','status','counts','sample','firstFailure'])
    }}
  }
}
function discovery(outputs, pages, rows) {
  const json = (path,data) => outputs.set(path,JSON.stringify(data,null,2)+'\n')
  const index = origin + api + 'index.json'
  const docs = origin + '/agents/'
  const catalogUrl = origin + '/.well-known/api-catalog'
  const descriptionUrl = origin + '/openapi.json'
  const catalog = rows.map(({exampleId,title,description,url,citation})=>({exampleId,title,description,url,citation}))
  const report = sortReport()
  json(sortData,report)
  json(api+'index.json',{version:1,scope:'finite-rattle-subset',formalProof:false,documentation:docs,examples:catalog,
    models:[{id:'sort',url:origin+sortData,citation:report.citation,scope:report.scope}]})
  for (const record of rows) json(api+'examples/'+record.exampleId+'.json',record)
  json('/openapi.json',schema())
  json('/.well-known/api-catalog',{linkset:[
    {anchor:catalogUrl,item:[{href:index,type:'application/json'}]},
    {anchor:index,'service-desc':[{href:descriptionUrl,type:'application/json'}],'service-doc':[{href:docs,type:'text/html'}]}
  ]})
  outputs.set('/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p=>'  <url><loc>'+origin+p.path+'</loc></url>').join('\n')}
</urlset>
`)
  outputs.set('/robots.txt',`User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`)
  outputs.set('/llms.txt',`# Try Rattle

> An independent English playground for learning Rattle contracts, reviewing program behavior and finding counterexamples.

${scope} A skipped input lies outside the contract. A result can satisfy the contract and still miss the goal. Cite the original HTML page or section linked in each record.

## Pages

${pages.map(p=>`- [${p.title}](${origin+p.path}index.md): ${p.description}`).join('\n')}

## Published examples

- [Example catalog](${index}): ${catalog.length} examples with public IDs and citation URLs.
- [Same register, exact contract](${origin}/api/v1/examples/checkout-exact.json): Compare this with change-b. Both return zero. Only the promised amount changes.
- [Missing change](${origin}/api/v1/examples/change-b.json): A cashier can pass every check and still owe you $30.
- [A weak contract](${origin}/api/v1/examples/score-b.json): Compare the written promise with the independent high-score rule.
- [A declined purchase](${origin}/api/v1/examples/balance-exact.json): See why a failed purchase must leave the card balance unchanged.
- [A skipped ticket count](${origin}/api/v1/examples/counter-guarded.json): Inspect the excluded input at 255.
- [A broken average](${origin}/api/v1/examples/average-weak.json): Compare an upper bound with the rounded-down average.
- [Sorting model](${origin+sortData}): A separate conceptual JavaScript model for all 40 lists, outside the Rattle subset.
- [OpenAPI description](${descriptionUrl}): Three read-only operations. The server accepts no source code.

## Optional

- [Official Rattle guide](${source}): Language reference from Anthropic.
- [Upstream threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md): Assumptions and limitations.
`)
  const machineHeaders = '  Access-Control-Allow-Origin: *'
  const globalHeaders = Object.entries(securityHeaders).map(([key,value])=>'  '+key+': '+value).join('\n')
  outputs.set('/_headers',`/*
${globalHeaders}
  Link: </.well-known/api-catalog>; rel="api-catalog", </llms.txt>; rel="describedby"

/.well-known/api-catalog
  Content-Type: ${linkset}; profile="https://www.rfc-editor.org/info/rfc9727"
${machineHeaders}

/api/v1/*
  Content-Type: application/json; charset=utf-8
${machineHeaders}

/openapi.json
  Content-Type: application/json; charset=utf-8
${machineHeaders}

/llms.txt
  Content-Type: text/plain; charset=utf-8
${machineHeaders}

/downloads/tryrattle-check.cjs
  Content-Disposition: attachment; filename="tryrattle-check.cjs"
  Content-Type: text/plain; charset=utf-8

/sitemap.xml
  Content-Type: application/xml; charset=utf-8

${pages.map(p=>`${p.path}index.md
  Content-Type: text/markdown; charset=utf-8
  Link: <${origin+p.path}>; rel="canonical"
${machineHeaders}`).join('\n\n')}
`)
}
module.exports={origin,api,sortPath,sortReport,sortData,source,scope,records,discovery,comparisonPath,averagePath,counterPath,balancePath}

'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const read=name=>fs.readFileSync(require.resolve('../dist/playground/'+name+'.js'),'utf8')
const examples=require('../dist/playground/examples.js')
const engine=require('../dist/playground/engine.js')
const link=state=>'#code='+Buffer.from(JSON.stringify(state)).toString('base64url')
const saved={index:6,args:[],code:'#[unconfined] fn main() { println!("local draft"); }'}
const sample={index:0,args:[],code:'#[unconfined] fn main() { println!("<sample> & text"); }'}

// Exercise the shipped import handlers with only local, in-memory browser adapters.
function editor(hash='',offline=false){
  const elements=new Map(),events={},writes=[]
  const noop=()=>{}
  const element=key=>{
    if(!elements.has(key))elements.set(key,{setAttribute:noop,querySelectorAll:()=>[],click:noop})
    return elements.get(key)
  }
  const document={documentElement:{dataset:{}},getElementById:()=>null,addEventListener:noop,
    querySelector:element,createElement:element,querySelectorAll:()=>[]}
  let doc=''
  class EditorView {
    static contentAttributes={of:noop}
    static updateListener={of:noop}
    constructor({state}){this.setState(state)}
    setState(state){this.state=state;doc=state.doc.toString()}
  }
  const EditorState={tabSize:{of:noop},transactionFilter:{of:noop},
    create:({doc})=>({doc:{toString:()=>doc,lineAt:()=>({number:1,from:0,text:doc}),length:doc.length},selection:{main:{head:0}}})}
  const CM={EditorView,EditorState,StreamLanguage:{define:noop},HighlightStyle:{define:noop},
    tags:{special:noop,definition:noop},syntaxHighlighting:noop,keymap:{of:noop},defaultKeymap:[],historyKeymap:[],
    lineNumbers:noop,history:noop,highlightActiveLine:noop,highlightActiveLineGutter:noop,bracketMatching:noop,highlightSpecialChars:noop}
  const location={hash,protocol:offline?'file:':'https:'}
  const localStorage={getItem:key=>key==='rp.v1.last'?JSON.stringify(saved):null,setItem:key=>writes.push(key)}
  const window={addEventListener:(type,fn)=>{events[type]=fn},scrollTo:noop}
  vm.runInNewContext(read('app'),{document,window,localStorage,location,CM,examples,navigator:{platform:'Mac'},
    matchMedia:()=>({matches:true}),setTimeout:noop,clearTimeout:noop,atob,TextDecoder,performance,
    // Stop numeric runs at the checker boundary. The engine suite tests enumeration.
    RattleSubset:{...engine,check:()=>new Promise(noop)}})
  return {element,writes,source:()=>doc,visit:fragment=>{location.hash=fragment;events.hashchange()}}
}

test('shared text stays literal and reading another section keeps the imported work isolated',()=>{
  const page=editor(link(sample))
  assert.equal(page.source(),sample.code)
  assert.equal(page.element('#output').textContent,'<sample> & text')
  assert.equal(page.element('#output').innerHTML,undefined)
  page.visit('#example-max')
  page.visit('#code=invalid')
  assert.equal(page.source(),sample.code)
  assert.deepEqual(page.writes,[])
  assert.equal(editor().source(),saved.code)
})

test('a malformed link cannot restore or replace a local draft',()=>{
  for(const hash of ['#code='+('A'.repeat(70000)),link({...sample,index:-1}),link({...sample,args:[null]}),
    link({...sample,args:[256]}),link({...sample,args:[2.5]}),link({...sample,code:'x'.repeat(engine.MAX_SOURCE+1)})]){
    const page=editor(hash)
    assert.match(page.element('#toast').textContent,/Invalid code link/)
    assert.equal(page.source(),examples[0].code)
    assert.deepEqual(page.writes,[])
  }
  const max=editor(link({index:0,args:[0,255],code:examples[0].code}))
  assert.equal(max.source(),examples[0].code)
  assert.equal(max.element('#toast').textContent,undefined)
  assert.deepEqual(max.writes,[])
})

test('local file import requires UTF-8 and leaves the existing draft intact',async()=>{
  const page=editor('',true)
  const writes=[...page.writes]
  page.element('#share').onclick()
  const picker=page.element('input')
  picker.files=[new Blob([Uint8Array.of(255)])]
  await picker.onchange()
  assert.match(page.element('#toast').textContent,/UTF-8/)
  assert.equal(page.source(),saved.code)
  picker.files=[new Blob([sample.code])]
  await picker.onchange()
  assert.equal(page.source(),sample.code)
  assert.deepEqual(page.writes,writes)
})

test('comparison tools validate explicit byte pairs without reading the checkout UI',async()=>{
  const tools={}
  vm.runInNewContext(read('agent'),{
    document:{modelContext:{registerTool:tool=>{tools[tool.name]=tool}}},
    ChangeReview:require('../dist/change.js'),ScoreReview:require('../dist/scores.js')
  })
  const compare=tools.compare_rattle_change.execute
  assert.equal((await compare({paid:100,price:70})).fixes[2].result,30)
  for(const invalid of [null,{}, {paid:100,price:70,unknown:1}, {paid:1.5,price:2}, {paid:256,price:0}]){
    await assert.rejects(compare(invalid))
  }
  await assert.rejects(tools.compare_rattle_scores.execute({previous:0,incoming:'1'}))
})

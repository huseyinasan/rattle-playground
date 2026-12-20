'use strict'
// Try Rattle | Offline checker for Node.js 20+ | Apache-2.0
// Run node tryrattle-check.cjs --list for the example IDs. No installation required.
const bundledEngine = (function (module) {
/* A finite, typed Rattle subset. No eval, code generation, native compiler, or network access. */
(function (root) {
  'use strict'
  const MAX_SOURCE = 8192
  const binary = new Map(Object.entries({
    '→':1, '⊎':2, '||':2, '×':3, '&&':3,
    '≡':4, '≢':4, '==':4, '!=':4, '≥':4, '≤':4, '<':4, '>':4, '<=':4, '>=':4,
    '+':5, '-':5, '*':6, '/':6, '%':6
  }))
  function parse(source) {
    const err = (pos,en) => { throw Object.assign(new Error(en), {pos,en}) }
    if (source.length > MAX_SOURCE) err(0,'Limit your program to 8192 characters.')
    const tokens=[]
    const lex=/\s+|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|[a-zA-Z_][a-zA-Z_0-9]*|[0-9]+|->|==|!=|<=|>=|&&|\|\||./gu
    for (let m of source.matchAll(lex)) {
      if (/^\s|^\/\//.test(m[0])) continue
      if(tokens.length>=360) err(m.index,'Use a single short function (360 tokens maximum).')
      tokens.push({s:m[0], p:m.index})
    }
    tokens.push({s:'',p:source.length})
    let cursor=0, scope='body', complexity=0
    const tok=()=>tokens[cursor], now=()=>tok().s, fail=en=>err(tok().p,en)
    const pop=()=>tokens[cursor++]
    const take=s=>now()===s && !!pop()
    function need(s) {
      if (!take(s)) fail('Expected “'+s+'” here.')
    }
    function name(){
      if(!/^[a-zA-Z_]\w*$/.test(now())||['fn','if','else','pub','return','let','true','false','result','_'].includes(now()))
        fail('Expected an identifier.')
      return pop().s
    }
    function finish(){
      if(now()) fail('Only one function is supported. Check the trailing code.')
    }
    const names=[], clauses=[], attrs=[]
    while(take('#')) {
      need('[')
      if(!['total','unconfined','never_panics'].includes(now())) fail('Unsupported attribute.')
      attrs.push(pop().s); need(']')
    }
    take('pub')
    if(!take('fn')) fail('Start with a function declaration using fn.')
    const fn=name()
    need('(')
    while(now()!==')'){
      if(names.length>=2) fail('At most two u8 parameters are supported.')
      const at=tok().p, id=name()
      if(names.includes(id)) err(at,'Duplicate parameter.')
      names.push(id); need(':'); need('u8')
      if(!take(',')) break
    }
    need(')')
    if(fn==='main' && names.length===0 && now()==='{'){
      if(attrs.length!==1 || attrs[0]!=='unconfined') fail('Use #[unconfined] before fn main to allow output.')
      need('{');const output=[]
      while(take('println')){
        need('!'); need('(')
        if(!now().startsWith('"') || /[{}]/.test(now())) fail('Use a plain string without formatting.')
        let value
        try{value=JSON.parse(now())}catch{fail('Invalid string.')}
        output.push(value);pop();need(')');need(';')
      }
      need('}');finish()
      return {fn,names,output,clauses}
    }
    if(names.length===0) fail('Use one or two u8 parameters.')
    if(attrs.includes('unconfined')||attrs.length>1)fail('Use #[total] for this example.')
    need('->');need('u8')
    const num='num', bool='bool'
    function typed(node,t) {
      if(node.type!==t) err(node.p, t===num?'Expected a number.':'Expected a condition.')
      return node
    }
    function group() {
      need('{');const n=expr(0);need('}');return n
    }
    function atom(){
      const {s,p}=tok()
      if(++complexity>128) fail('Simplify the expression.')
      if(take('(')){ const e=expr(0);need(')');return e }
      if(scope==='body'&&take('if')){
        const condStart=tok().p, test=typed(expr(0),bool)
        const condition=source.slice(condStart,tok().p).trim()
        const yes=group();need('else')
        const no=now()==='if'?atom():group()
        typed(no,yes.type)
        return {op:'if',test,yes,no,condition,type:yes.type,p}
      }
      if(scope==='body'&&take('!')) return {op:'!',a:typed(atom(),bool),type:bool,p}
      if(/^\d+$/.test(s)){
        if(+s>(scope==='body'?255:999999999)) fail('Number outside the supported range.')
        pop();return {op:'val',v:+s,type:num,p}
      }
      if(scope!=='body' && (s==='max'||s==='min') && !names.includes(s)){
        pop();return {op:s,a:typed(atom(),num),b:typed(atom(),num),type:num,p}
      }
      if(names.includes(s) || (s==='result'&&scope==='ensures')){
        pop();return {op:'var',index:s==='result'?2:names.indexOf(s),type:num,p}
      }
      if(!s) fail('Incomplete expression.')
      fail('Unknown or unsupported expression “'+s+'”.')
    }
    function expr(minPrec){
      let a=atom()
      while(binary.has(now()) && binary.get(now())>=minPrec){
        const {s:op,p}=pop(), prec=binary.get(op)
        const wrong=scope==='body'?['≡','≢','×','⊎','→','≥','≤']:['==','!=','&&','||','>=','<=']
        if(wrong.includes(op)) err(p,scope==='body'?'In code use ==, !=, &&, ||, >=, <=.':'In contracts use ≡, ≢, ×, ⊎, ≥, ≤.')
        const b=expr(prec+(op==='→'?0:1))
        typed(a,prec<=3?bool:num);typed(b,prec<=3?bool:num)
        a={op,a,b,p,type:prec<=4?bool:num}
      }
      return a
    }
    while(['requires','ensures'].includes(now())){
      const p=tok().p
      scope=pop().s
      const node=typed(group(),bool)
      clauses.push({scope,node,p,text:source.slice(p,tokens[cursor-1].p+1).replace(/\s+/g,' ')})
    }
    scope='body'
    need('{');const returns=take('return')
    const body=typed(expr(0),num)
    if(returns)need(';')
    need('}');finish()
    return {fn,names,body,clauses,pre:clauses.filter(c=>c.scope==='requires'),post:clauses.filter(c=>c.scope==='ensures')}
  }
  function evaluate(n,ctx,math) {
    const op=n.op
    if(op==='val') return n.v
    if(op==='var') return ctx.args[n.index]
    if(op==='if'){
      const test=evaluate(n.test,ctx,math)
      if(ctx.branch===undefined) ctx.branch=test
      if(ctx.trace)ctx.trace.push([n.condition,test,n.p])
      return evaluate(test?n.yes:n.no,ctx,math)
    }
    const a=evaluate(n.a,ctx,math)
    if(op==='!')return !a
    if((op==='&&'||op==='×')&&!a)return false
    if((op==='||'||op==='⊎')&&a)return true
    if(op==='→'&&!a)return true
    const b=evaluate(n.b,ctx,math)
    let x
    switch(op){
      case '&&':case '×':case '||':case '⊎':case '→':return b
      case 'max':return Math.max(a,b)
      case 'min':return Math.min(a,b)
      case '==':case '≡':return a===b
      case '!=':case '≢':return a!==b
      case '<':return a<b
      case '>':return a>b
      case '≤':case '<=':return a<=b
      case '≥':case '>=':return a>=b
      case '+':x=a+b;break
      case '-':x=math?Math.max(0,a-b):a-b;break
      case '*':x=a*b;break
      case '/':case '%':
        if(!b&&!math)throw {kind:'zero',p:n.p,calc:a+' '+op+' '+b}
        x=op==='/'?(b?Math.floor(a/b):0):(b?a%b:a);break
      default:throw new Error('Unknown AST node')
    }
    if(!Number.isSafeInteger(x)) throw {kind:'limit',p:n.p,calc:a+' '+op+' '+b}
    if(!math && (x>255||x<0)) throw {kind:'range',p:n.p,calc:a+' '+op+' '+b+' = '+x}
    return x
  }
  function run(program,values,verbose=false){
    const ctx={args:[values[0],values[1]],trace:verbose?[]:null}
    try {
      for(const c of program.pre) if(!evaluate(c.node,ctx,true)) return {kind:'skip',p:c.p,calc:c.text}
      const result=evaluate(program.body,ctx,false)
      ctx.args[2]=result
      for(const c of program.post) if(!evaluate(c.node,ctx,true)) {
        const expected=c.node.op==='≡' && c.node.a.op==='var' && c.node.a.index===2?evaluate(c.node.b,ctx,true):undefined
        return {kind:'post',p:c.p,calc:c.text,result,expected,trace:ctx.trace}
      }
      return {kind:'ok',result,branch:ctx.branch,trace:ctx.trace}
    } catch(e) { if(!e.kind)throw e; return e }
  }
  // Index = x + 256*y. 0 excluded, 1 success, 2 success via else, 3 failure.
  async function check(program, cancel=()=>false){
    const total=program.names.length===2?65536:256, map=new Uint8Array(total)
    let passed=0,skipped=0,failed=0,first,unsafe=0,wrong=0
    for(let i=0;i<total;i++){
      if(i && !(i%8192)){
        if(cancel())return null
        await new Promise(res=>setTimeout(res,0))
      }
      const args=total===256?[i]:[i%256, i>>8]
      const r=run(program,args)
      if(r.kind==='skip'){skipped++;continue}
      if(r.kind==='limit')throw {pos:r.p,en:'Contract exceeds the exact integer limit of this interpreter.'}
      if(r.kind==='ok'){map[i]=r.branch===false?2:1;passed++}
      else{failed++;map[i]=3;if(r.kind==='post')wrong++;else unsafe++;if(!first)first={...r,args}}
    }
    return {map,passed,skipped,failed,first,total,unsafe,wrong}
  }
  const api={parse,run,check,MAX_SOURCE}
  if(typeof module!=='undefined')module.exports=api
  else root.RattleSubset=api
})(globalThis)

return module.exports
})({exports:{}})

const examples = (function (module) {
const examples = [
  {id:'max', title:'Maximum of two numbers', args:[42,180], code:`#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ max x y }
{
    if x < y {
        y
    } else {
        x
    }
}`},
  {id:'spend',title:'Spend a balance',args:[100,30],code:`#[total]
pub fn spend(balance: u8, price: u8) -> u8
    requires { price ≤ balance }
    ensures { result + price ≡ balance }
{
    balance - price
}`},
  {id:'distance',title:'Absolute difference',args:[90,28],code:`#[total]
pub fn distance(a: u8, b: u8) -> u8
    ensures {
        (a + result ≡ b) ⊎ (b + result ≡ a)
    }
{
    if a < b {
        b - a
    } else {
        a - b
    }
}`},
  {id:'half',title:'Halve an even number',args:[86],code:`#[total]
pub fn half(even: u8) -> u8
    requires { even % 2 ≡ 0 }
    ensures { result + result ≡ even }
{
    even / 2
}`},
  {id:'broken',title:'Broken maximum',args:[14,170],broken:true,code:`#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ max x y }
{
    if x < y {
        x
    } else {
        x
    }
}`},
  {id:'double',title:'Overflow error',args:[150],broken:true,code:`#[total]
pub fn double(n: u8) -> u8
    ensures { result ≡ n + n }
{
    n + n
}`},
  {id:'hello',title:'Hello world',args:[],code:`#[unconfined]
fn main() {
    println!("Hello, world!");
}`}
]
if (typeof module !== 'undefined') module.exports=examples

return module.exports
})({exports:{}})

const pairReview = (function (module) {
// Compare one or two byte inputs with the lesson's independent goal.
;(function (root) {
  'use strict'
  const engine = typeof module === 'object' ? bundledEngine : root.RattleSubset
  function analyze(candidate, expected) {
    const program = engine.parse(candidate.code)
    const arity = program.names.length
    if (arity !== 1 && arity !== 2) throw new RangeError('Expected one or two byte parameters.')
    function inspect(...args) {
      if (args.length !== arity || !args.every(n => Number.isInteger(n) && n >= 0 && n <= 255)) throw new RangeError('Use whole numbers from 0 to 255.')
      const outcome = engine.run(program, args)
      const goal = expected(...args)
      const state = outcome.kind === 'skip' ? 'excluded'
        : outcome.kind !== 'ok' ? 'failure'
        : outcome.result === goal ? 'match' : 'mismatch'
      return {state, goal, result: outcome.result}
    }
    const counts = {match: 0, mismatch: 0, excluded: 0, failure: 0}
    const cells = new Uint8Array(256 ** arity)
    const key = Object.keys(counts)
    for (let i = 0; i < cells.length; i++) {
      // The first parameter changes fastest on a two-dimensional map.
      const {state} = arity === 1 ? inspect(i) : inspect(i % 256, Math.floor(i / 256))
      counts[state]++
      cells[i] = key.indexOf(state)
    }
    return {candidate, counts, inspect, cells, key}
  }
  if (typeof module === 'object') module.exports = analyze
  else root.compareInputs = root.comparePairs = analyze
})(globalThis)

return module.exports
})({exports:{}})

const review = (function (module) {
// Each candidate has its own contract. The game supplies an independent rule.
;(function (root) {
  'use strict'
  const comparePairs = typeof module === 'object' ? pairReview : root.comparePairs
  const candidates = [
    {
      id: 'A',
      label: 'Narrow the inputs',
      requires: 'Only consider rounds where the new score is at most the old record.',
      ensures: 'Keep the higher score.',
      body: 'Keep the old record.',
      code: `#[total]
pub fn best(a: u8, b: u8) -> u8
    requires { b ≤ a }
    ensures { result ≡ max a b }
{
    a
}`
    },
    {
      id: 'B',
      label: 'Change the promise',
      requires: 'Accept every pair of scores.',
      ensures: 'The saved score must never fall below the old record.',
      body: 'Keep the old record.',
      code: `#[total]
pub fn best(a: u8, b: u8) -> u8
    ensures { a ≤ result }
{
    a
}`
    },
    {
      id: 'C',
      label: 'Change the calculation',
      requires: 'Accept every pair of scores.',
      ensures: 'Keep the higher score.',
      body: 'Compare both scores and save the larger one.',
      code: `#[total]
pub fn best(a: u8, b: u8) -> u8
    ensures { result ≡ max a b }
{
    if a < b { b } else { a }
}`
    }
  ]
  const analyze = candidate => comparePairs(candidate, Math.max)
  const api = {candidates, analyze}
  if (typeof module === 'object') module.exports = api
  else root.ScoreReview = api
})(globalThis)

return module.exports
})({exports:{}})

const checkout = (function (module) {
// Whole-dollar toy checkout. A short payment produces no change.
;(function (root) {
  'use strict'
  const compare = typeof module === 'object' ? pairReview : root.comparePairs
  const args = [100,70]
  const rule = 'Return the excess payment, or zero if there is no excess.'
  const goal = (paid,price) => Math.max(0,paid-price)
  const exact = 'result ≡ paid - price'
  const candidates = [
    {
      id:'A', label:'Only check exact payments',
      requires:'Only when the customer pays the exact price.',
      ensures:'Return the exact change.', body:'Always give back $0.',
      verdict:'A skips anyone who needs change.',
      reason:'When you pay the exact price, zero is right. Every payment above the price is outside this check.',
      pre:'paid ≡ price', post:exact, calculation:'0'
    },
    {
      id:'B', label:'Set a limit on change',
      requires:'Any payment and price from $0 to $255.',
      ensures:'Never give back more than the customer paid.', body:'Always give back $0.',
      verdict:'B passes even when you lose money.',
      reason:'Giving back zero always stays under the limit. The rule never says the cashier has to return every extra dollar.',
      post:'result ≤ paid', calculation:'0'
    },
    {
      id:'C', label:'Give back the difference',
      requires:'Any payment and price from $0 to $255.',
      ensures:'Return every dollar above the price. Otherwise give back $0 in change.',
      body:'If the payment covers the price, subtract the price. Otherwise return $0.',
      verdict:'C gives the right change.',
      reason:'The rule specifies the exact amount. The program checks that the payment covers the price before subtracting, so the result never goes below zero.',
      post:exact, calculation:'if price <= paid { paid - price } else { 0 }'
    }
  ]
  for (const c of candidates) {
    c.code = `#[total]
pub fn change(paid: u8, price: u8) -> u8
    ${c.pre ? 'requires { ' + c.pre + ' }\n    ' : ''}ensures { ${c.post} }
{
    ${c.calculation}
}`
  }
  // The review's intermediate step is not a fourth candidate fix.
  const [,limit,correct] = candidates
  const strict = {
    ...limit, id:'strict', label:'Exact check, unchanged register',
    post:correct.post, ensures:correct.ensures,
    verdict:'The exact rule exposes missing change.',
    reason:'Keep the register returning zero. Change only its promise to require every dollar above the price.',
    code:limit.code.replace(limit.post,correct.post)
  }
  const analyze = candidate => compare(candidate,goal)
  const api = {candidates, strict, args, goal, rule, analyze}
  if (typeof module === 'object') module.exports = api
  else root.ChangeReview = api
})(globalThis)

return module.exports
})({exports:{}})

const averageLesson = (function (module) {
// These four programs are shared by the lesson, catalog and offline checker.
;(function (root) {
  'use strict'
  const exact = 'result ≡ (a + b) / 2'
  const initial = [10, 20]
  const boundary = [255, 255]
  const rule = 'Return the average rounded down.'
  const goal = (a, b) => Math.floor((a + b) / 2)

  function variant(id, title, description, args, clause, body) {
    const code = `#[total]
pub fn average(a: u8, b: u8) -> u8
    ensures { ${clause} }
{
    ${body}
}`
    return {id, title, description, args, clause, body, code}
  }

  const variants = [
    variant('average-weak', 'Average with an upper bound',
      'Always return zero. The promise only puts a ceiling on the answer.',
      initial, 'result * 2 ≤ a + b', '0'),
    variant('average-exact', 'Average with an exact promise',
      'Keep returning zero. Now the answer must equal the average rounded down.',
      initial, exact, '0'),
    variant('average-naive', 'Average by adding first',
      'Add the inputs before dividing by two. The sum must fit in one byte.',
      boundary, exact, '(a + b) / 2'),
    variant('average-safe', 'Average by halving first',
      'Halve each input first. Two odd inputs each leave a half, which together add one whole unit.',
      boundary, exact, 'a / 2 + b / 2 + (a % 2 + b % 2) / 2')
  ]

  const api = {variants, goal, rule}
  if (typeof module === 'object') module.exports = api
  else root.AverageLesson = api
})(globalThis)

return module.exports
})({exports:{}})

const counterLesson = (function (module) {
// The two programs differ only in which starting values callers may supply.
;(function (root) {
  'use strict'
  const rule = 'Count one more ticket, including when the starting count is 255.'
  const goal = n => n + 1
  const limit = 255
  const guard = 'n < ' + limit
  function variant(id,title,description,restricted) {
    const condition = restricted ? '    requires { ' + guard + ' }\n' : ''
    const code = `#[total]
pub fn next(n: u8) -> u8
${condition}    ensures { result ≡ n + 1 }
{
    n + 1
}`
    return {id,title,description,code,args:[limit]}
  }
  const variants = [
    variant('counter-full','Add one to any byte',
      'Try one more ticket at every starting count from 0 through 255.',false),
    variant('counter-guarded','Require a starting count below 255',
      'Keep the calculation and its promise. Only the permitted starting counts change.',true)
  ]
  const api = {variants,rule,goal,limit}
  if (typeof module === 'object') module.exports = api
  else root.CounterLesson = api
})(globalThis)

return module.exports
})({exports:{}})

const balanceLesson = (function (module) {
// Reuse the editor's restricted example. The other three versions admit every pair.
;(function (root) {
  'use strict'
  const node = typeof module === 'object'
  const library = node ? examples : examples
  const restricted = library.find(item => item.id === 'spend')
  const args = [5,8]
  const rule = 'Deduct the price on approval. Leave the entire balance unchanged on a decline.'
  const goal = (balance,price) => price > balance ? balance : balance-price
  const full = '(price ≤ balance → result + price ≡ balance) × (balance < price → result ≡ balance)'
  function spend(promise,decline) {
    return `#[total]
pub fn spend(balance: u8, price: u8) -> u8
    ensures { ${promise} }
{
    if price <= balance {
        balance - price
    } else {
        ${decline}
    }
}`
  }
  const variants = [
    {id:'balance-restricted',title:'Check only purchases you can afford',args,
      description:'The original rule excludes every price above the card balance.',
      code:restricted.code},
    {id:'balance-weak',title:'Include declines with a subtraction rule',args,
      description:'The code returns zero on a decline. Subtraction in this contract stops at zero, so the check accepts it.',
      code:spend('result ≡ balance - price','0')},
    {id:'balance-exact',title:'Require the original balance on a decline',args,
      description:'Keep returning zero on a decline. Change only the promise to protect the balance.',
      code:spend(full,'0')},
    {id:'balance-safe',title:'Keep the money on the card',args,
      description:'Keep the stronger promise. Return the original balance when the price is too high.',
      code:spend(full,'balance')}
  ]
  const api = {variants,args,goal,rule}
  if (node) module.exports = api
  else root.BalanceLesson = api
})(globalThis)

return module.exports
})({exports:{}})

const report = (function (module) {
// The CLI, public build and optional browser tool share one interpretation of a report.
;(function (root) {
  'use strict'
  const engine = typeof module === 'object' ? bundledEngine : root.RattleSubset
  const envelope = Object.freeze({version: 1, scope: 'finite-rattle-subset', formalProof: false})
  class InvalidInput extends Error {}

  // Avoid reflecting clauses, traces or source fragments from the interpreter.
  function outcome({kind, result, expected}, args) {
    const item = {args, kind}
    if (result !== undefined) item.result = result
    if (expected !== undefined) item.expected = expected
    return item
  }

  async function checkSource(source, args, exampleId = null, cancel) {
    if (typeof source !== 'string') throw new InvalidInput('Expected a single source string.')
    const program = engine.parse(source)
    const arity = program.names.length
    if (args === undefined) args = Array(arity).fill(0)
    if (!Array.isArray(args) || args.length !== arity || ![...args].every(n => Number.isInteger(n) && n >= 0 && n <= 255)) {
      throw new InvalidInput('Use a JSON array of ' + arity + ' integer values from 0 to 255.')
    }
    args = [...args]
    if (program.output) {
      return {...envelope, exampleId, status: 'output', counts: null, firstFailure: null, sample: {args, output: program.output}}
    }
    const checked = await engine.check(program, cancel)
    if (!checked) throw new InvalidInput('Check cancelled.')
    const {total, passed, failed, skipped, unsafe, wrong, first} = checked
    const status = failed ? 'failed' : skipped === total ? 'no-eligible-inputs'
      : program.post.length ? 'passed' : 'no-postcondition'
    const report = {
      ...envelope, exampleId, status, hasPostcondition: program.post.length > 0,
      counts: {total, passed, failed, skipped, unsafe, wrong},
      firstFailure: first ? outcome(first, first.args) : null,
      sample: outcome(engine.run(program, args), args)
    }
    return report
  }

  const api = {checkSource, InvalidInput, envelope}
  if (typeof module === 'object') module.exports = api
  else root.RattleReport = api
})(globalThis)

return module.exports
})({exports:{}})

'use strict'

// Local agent interface. One UTF-8 JSON result per invocation, including errors.
const { parseArgs } = require('node:util')
const engine = bundledEngine

const { candidates } = review
const compareInputs = pairReview
const average = averageLesson

const catalog = new Map(examples.map(example => [example.id, example]))
for (const candidate of candidates) {
  catalog.set('score-' + candidate.id.toLowerCase(), {
    code: candidate.code, args: [42, 180], rule: 'Keep the higher score.', goal: Math.max,
    title: `High score fix ${candidate.id} · ${candidate.label}`
  })
}
for (const variant of average.variants) {
  catalog.set(variant.id, {...variant, rule: average.rule, goal: average.goal})
}
const change = checkout
for (const fix of change.candidates) {
  catalog.set('change-' + fix.id.toLowerCase(), {
    code:fix.code, args:change.args, rule:change.rule, goal:change.goal,
    title:'Change fix ' + fix.id + ' · ' + fix.label, description:fix.reason
  })
}
const counter = counterLesson
for (const variant of counter.variants) {
  catalog.set(variant.id, {...variant, rule:counter.rule, goal:counter.goal})
}
const balance = balanceLesson
for (const variant of balance.variants) {
  catalog.set(variant.id, {...variant, rule:balance.rule, goal:balance.goal})
}
catalog.set('checkout-exact', {
  code:change.strict.code, args:change.args, rule:change.rule, goal:change.goal,
  title:change.strict.label, description:change.strict.reason
})
const ids = Object.freeze([...catalog.keys()])
const {checkSource, InvalidInput, envelope} = report
const usage = "Use --list, --example ID or --stdin. Optionally add --args '[42,180]' to a check."

function options() {
  let parsed
  try {
    parsed = parseArgs({tokens: true, options: {
      list: {type: 'boolean'}, stdin: {type: 'boolean'},
      example: {type: 'string'}, args: {type: 'string'}
    }})
  } catch { throw new InvalidInput(usage) }
  const {values, tokens} = parsed
  const modes = ['list', 'example', 'stdin'].filter(key => Object.hasOwn(values, key))
  if (modes.length !== 1 || tokens.length !== Object.keys(values).length || (values.list && values.args !== undefined)) {
    throw new InvalidInput(usage)
  }
  return values
}

async function readSource() {
  // Bound the stream before decoding. A UTF-16 unit uses at most three UTF-8 bytes.
  const chunks = []
  let bytes = 0
  for await (const chunk of process.stdin) {
    bytes += chunk.length
    if (bytes > 3 * engine.MAX_SOURCE) throw new InvalidInput('Source exceeds the length limit.')
    chunks.push(chunk)
  }
  try { return new TextDecoder('utf-8', {fatal: true}).decode(Buffer.concat(chunks)) }
  catch { throw new InvalidInput('Expected UTF-8 source.') }
}

function readArgs(raw) {
  if (raw === undefined) return
  if (raw.length > 128) throw new InvalidInput('Sample input is too long.')
  try { return JSON.parse(raw) }
  catch { throw new InvalidInput('Use a JSON array of integers.') }
}

async function checkExample(id, args) {
  const example = catalog.get(id)
  if (!example) throw new InvalidInput('Unknown example. Use --list for supported IDs.')
  const report = await checkSource(example.code, args === undefined ? example.args : args, id)
  if (example.goal) {
    const review = compareInputs(example, example.goal)
    const sample = review.inspect(...report.sample.args)
    if (sample.result === undefined) delete sample.result
    report.goal = {rule: example.rule, counts: review.counts, sample}
  }
  return report
}

async function main() {
  const opts = options()
  if (opts.list) return {...envelope, status: 'list', ids}
  const args = readArgs(opts.args)
  return opts.stdin ? checkSource(await readSource(), args) : checkExample(opts.example, args)
}

function write(report) {
  console.log(JSON.stringify(report))
}

module.exports = {checkExample, ids, catalog}
if (require.main === module) main().then(write, err => {
  const diagnostic = Number.isInteger(err.pos) && typeof err.en === 'string'
  process.exitCode = err instanceof InvalidInput || diagnostic ? 2 : 1
  // Parser messages can include untrusted tokens. Return a location instead.
  const error = diagnostic ? 'Unsupported source or interpreter limit.'
    : err instanceof InvalidInput ? err.message : 'Unable to complete the check.'
  write({...envelope, status: 'error', error, position: diagnostic ? err.pos : undefined})
})

// 
//                                  Apache License
//                            Version 2.0, January 2004
//                         http://www.apache.org/licenses/
// 
//    TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
// 
//    1. Definitions.
// 
//       "License" shall mean the terms and conditions for use, reproduction,
//       and distribution as defined by Sections 1 through 9 of this document.
// 
//       "Licensor" shall mean the copyright owner or entity authorized by
//       the copyright owner that is granting the License.
// 
//       "Legal Entity" shall mean the union of the acting entity and all
//       other entities that control, are controlled by, or are under common
//       control with that entity. For the purposes of this definition,
//       "control" means (i) the power, direct or indirect, to cause the
//       direction or management of such entity, whether by contract or
//       otherwise, or (ii) ownership of fifty percent (50%) or more of the
//       outstanding shares, or (iii) beneficial ownership of such entity.
// 
//       "You" (or "Your") shall mean an individual or Legal Entity
//       exercising permissions granted by this License.
// 
//       "Source" form shall mean the preferred form for making modifications,
//       including but not limited to software source code, documentation
//       source, and configuration files.
// 
//       "Object" form shall mean any form resulting from mechanical
//       transformation or translation of a Source form, including but
//       not limited to compiled object code, generated documentation,
//       and conversions to other media types.
// 
//       "Work" shall mean the work of authorship, whether in Source or
//       Object form, made available under the License, as indicated by a
//       copyright notice that is included in or attached to the work
//       (an example is provided in the Appendix below).
// 
//       "Derivative Works" shall mean any work, whether in Source or Object
//       form, that is based on (or derived from) the Work and for which the
//       editorial revisions, annotations, elaborations, or other modifications
//       represent, as a whole, an original work of authorship. For the purposes
//       of this License, Derivative Works shall not include works that remain
//       separable from, or merely link (or bind by name) to the interfaces of,
//       the Work and Derivative Works thereof.
// 
//       "Contribution" shall mean any work of authorship, including
//       the original version of the Work and any modifications or additions
//       to that Work or Derivative Works thereof, that is intentionally
//       submitted to Licensor for inclusion in the Work by the copyright owner
//       or by an individual or Legal Entity authorized to submit on behalf of
//       the copyright owner. For the purposes of this definition, "submitted"
//       means any form of electronic, verbal, or written communication sent
//       to the Licensor or its representatives, including but not limited to
//       communication on electronic mailing lists, source code control systems,
//       and issue tracking systems that are managed by, or on behalf of, the
//       Licensor for the purpose of discussing and improving the Work, but
//       excluding communication that is conspicuously marked or otherwise
//       designated in writing by the copyright owner as "Not a Contribution."
// 
//       "Contributor" shall mean Licensor and any individual or Legal Entity
//       on behalf of whom a Contribution has been received by Licensor and
//       subsequently incorporated within the Work.
// 
//    2. Grant of Copyright License. Subject to the terms and conditions of
//       this License, each Contributor hereby grants to You a perpetual,
//       worldwide, non-exclusive, no-charge, royalty-free, irrevocable
//       copyright license to reproduce, prepare Derivative Works of,
//       publicly display, publicly perform, sublicense, and distribute the
//       Work and such Derivative Works in Source or Object form.
// 
//    3. Grant of Patent License. Subject to the terms and conditions of
//       this License, each Contributor hereby grants to You a perpetual,
//       worldwide, non-exclusive, no-charge, royalty-free, irrevocable
//       (except as stated in this section) patent license to make, have made,
//       use, offer to sell, sell, import, and otherwise transfer the Work,
//       where such license applies only to those patent claims licensable
//       by such Contributor that are necessarily infringed by their
//       Contribution(s) alone or by combination of their Contribution(s)
//       with the Work to which such Contribution(s) was submitted. If You
//       institute patent litigation against any entity (including a
//       cross-claim or counterclaim in a lawsuit) alleging that the Work
//       or a Contribution incorporated within the Work constitutes direct
//       or contributory patent infringement, then any patent licenses
//       granted to You under this License for that Work shall terminate
//       as of the date such litigation is filed.
// 
//    4. Redistribution. You may reproduce and distribute copies of the
//       Work or Derivative Works thereof in any medium, with or without
//       modifications, and in Source or Object form, provided that You
//       meet the following conditions:
// 
//       (a) You must give any other recipients of the Work or
//           Derivative Works a copy of this License; and
// 
//       (b) You must cause any modified files to carry prominent notices
//           stating that You changed the files; and
// 
//       (c) You must retain, in the Source form of any Derivative Works
//           that You distribute, all copyright, patent, trademark, and
//           attribution notices from the Source form of the Work,
//           excluding those notices that do not pertain to any part of
//           the Derivative Works; and
// 
//       (d) If the Work includes a "NOTICE" text file as part of its
//           distribution, then any Derivative Works that You distribute must
//           include a readable copy of the attribution notices contained
//           within such NOTICE file, excluding those notices that do not
//           pertain to any part of the Derivative Works, in at least one
//           of the following places: within a NOTICE text file distributed
//           as part of the Derivative Works; within the Source form or
//           documentation, if provided along with the Derivative Works; or,
//           within a display generated by the Derivative Works, if and
//           wherever such third-party notices normally appear. The contents
//           of the NOTICE file are for informational purposes only and
//           do not modify the License. You may add Your own attribution
//           notices within Derivative Works that You distribute, alongside
//           or as an addendum to the NOTICE text from the Work, provided
//           that such additional attribution notices cannot be construed
//           as modifying the License.
// 
//       You may add Your own copyright statement to Your modifications and
//       may provide additional or different license terms and conditions
//       for use, reproduction, or distribution of Your modifications, or
//       for any such Derivative Works as a whole, provided Your use,
//       reproduction, and distribution of the Work otherwise complies with
//       the conditions stated in this License.
// 
//    5. Submission of Contributions. Unless You explicitly state otherwise,
//       any Contribution intentionally submitted for inclusion in the Work
//       by You to the Licensor shall be under the terms and conditions of
//       this License, without any additional terms or conditions.
//       Notwithstanding the above, nothing herein shall supersede or modify
//       the terms of any separate license agreement you may have executed
//       with Licensor regarding such Contributions.
// 
//    6. Trademarks. This License does not grant permission to use the trade
//       names, trademarks, service marks, or product names of the Licensor,
//       except as required for reasonable and customary use in describing the
//       origin of the Work and reproducing the content of the NOTICE file.
// 
//    7. Disclaimer of Warranty. Unless required by applicable law or
//       agreed to in writing, Licensor provides the Work (and each
//       Contributor provides its Contributions) on an "AS IS" BASIS,
//       WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
//       implied, including, without limitation, any warranties or conditions
//       of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
//       PARTICULAR PURPOSE. You are solely responsible for determining the
//       appropriateness of using or redistributing the Work and assume any
//       risks associated with Your exercise of permissions under this License.
// 
//    8. Limitation of Liability. In no event and under no legal theory,
//       whether in tort (including negligence), contract, or otherwise,
//       unless required by applicable law (such as deliberate and grossly
//       negligent acts) or agreed to in writing, shall any Contributor be
//       liable to You for damages, including any direct, indirect, special,
//       incidental, or consequential damages of any character arising as a
//       result of this License or out of the use or inability to use the
//       Work (including but not limited to damages for loss of goodwill,
//       work stoppage, computer failure or malfunction, or any and all
//       other commercial damages or losses), even if such Contributor
//       has been advised of the possibility of such damages.
// 
//    9. Accepting Warranty or Additional Liability. While redistributing
//       the Work or Derivative Works thereof, You may choose to offer,
//       and charge a fee for, acceptance of support, warranty, indemnity,
//       or other liability obligations and/or rights consistent with this
//       License. However, in accepting such obligations, You may act only
//       on Your own behalf and on Your sole responsibility, not on behalf
//       of any other Contributor, and only if You agree to indemnify,
//       defend, and hold each Contributor harmless for any liability
//       incurred by, or claims asserted against, such Contributor by reason
//       of your accepting any such warranty or additional liability.
// 
//    END OF TERMS AND CONDITIONS
// 
//    APPENDIX: How to apply the Apache License to your work.
// 
//       To apply the Apache License to your work, attach the following
//       boilerplate notice, with the fields enclosed by brackets "[]"
//       replaced with your own identifying information. (Don't include
//       the brackets!)  The text should be enclosed in the appropriate
//       comment syntax for the file format. We also recommend that a
//       file or class name and description of purpose be included on the
//       same "printed page" as the copyright notice for easier
//       identification within third-party archives.
// 
//    Copyright [yyyy] [name of copyright owner]
// 
//    Licensed under the Apache License, Version 2.0 (the "License");
//    you may not use this file except in compliance with the License.
//    You may obtain a copy of the License at
// 
//        http://www.apache.org/licenses/LICENSE-2.0
// 
//    Unless required by applicable law or agreed to in writing, software
//    distributed under the License is distributed on an "AS IS" BASIS,
//    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
//    See the License for the specific language governing permissions and
//    limitations under the License.
// 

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

'use strict'
const offline=location.protocol==='file:' || !!document.getElementById('standalone')
const $=q=>document.querySelector(q)
const icons={
 folder:'<path d="M3 18V5a1 1 0 0 1 1-1h5l3 3h7a2 2 0 0 1 2 2v2M3 19l3-8h16l-3 9H3z"/>',
 book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14"/>',
 github:'<path stroke="none" fill="currentColor" d="M12 .8a11.5 11.5 0 0 0-3.63 22.4c.57.1.78-.25.78-.55l-.01-2.14c-3.2.7-3.87-1.35-3.87-1.35-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.27-5.24-5.69 0-1.25.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.84 1.19 3.09 0 4.43-2.7 5.4-5.26 5.68.42.36.78 1.06.78 2.14l-.01 3.15c0 .31.21.66.79.55A11.5 11.5 0 0 0 12 .8Z"/>',
 moon:'<path d="M20.9 13.6a9.2 9.2 0 0 1-10.5-10.5A9.2 9.2 0 1 0 20.9 13.6Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 reset:'<path d="M3 5v6h6M3.5 10a8.7 8.7 0 1 1 1 7"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/>',
 link:'<path d="m10 14 4-4M9 7l2-2a5.65 5.65 0 1 1 8 8l-2 2M7 9l-2 2a5.65 5.65 0 1 0 8 8l2-2"/>',
 play:'<path d="m6 4 13 8-13 8z" fill="currentColor"/>',
 code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M15.5 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2"/>',
 expand:'<path d="M8 4H4v4m12-4h4v4M8 20H4v-4m12 4h4v-4"/>',
 shrink:'<path d="M4 8h4V4m12 4h-4V4M4 16h4v4m12-4h-4v4"/>',
 terminal:'<path d="m4 5 7 7-7 7m9 0h7"/>',
 shield:'<path d="M12 2q4 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3Z"/><path d="m8.5 11.5 2.5 2.6 4.8-5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
 cpu:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',
 check:'<path d="m5 12 4.5 4.5L19 7"/>',
 pass:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5 5.5-5.5"/>',
 warn:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v.3"/>',
 arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 cloud:'<path d="M6 18a5 5 0 0 1-.6-10A7 7 0 0 1 19 10a4 4 0 0 1-1 8Z"/><path d="m9 12 2 2 4-4"/>',
 dot:'<circle cx="12" cy="12" r="8"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
}
const icon=(key,cls='')=>'<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const labels={
 guide:'Guide',repo:'Upstream Rattle repository',theme:'Toggle theme',
 examples:'Examples',reset:'Reset example',download:'Download .rt file',share:'Share',copyLink:'Share code and inputs',go:'Run',
 copy:'Copy code',expand:'Expand editor',shrink:'Show both panels',call:'Try the function',checks:'Input checks',what:'How does checking work?',close:'Close',
 subset:'Independent Rattle subset · Runs locally · No AnTT proofs',
 saved:'Saved on this device',copied:'Code copied',copiedLink:'Link copied. Anyone with it can read your code and inputs.',
 pending:'Code changed',pendingText:'Run your changes to update the results.',
 zero:'Division by zero',range:'u8 overflow or underflow',skip:'Precondition not met',post:'Postcondition failed',limit:'Integer limit exceeded',
 cancel:'Cancel',exit:'Output',check:'All eligible inputs passed',map:'Input map',steps:'Check details',
 ok:'Passed',excluded:'Excluded',error:'Failed',badInput:'Enter an integer from 0 to 255.',
 sample:'Try inputs',empty:'No eligible inputs',missing:'No postcondition',
 safety:'Arithmetic safety',pre:'Preconditions',ens:'Postcondition',
 titleFail:'Counterexample found',show:'Use inputs',action:'Go to line',unsupported:'Unable to parse code',
 runFirst:'Run the code first.',console:'Console',expected:'Expected',output:'Output',working:'Checking…',
}
const get=k=>{try{return localStorage.getItem('rp.v1.'+k)}catch{return null}}
const save=(k,s)=>{try{localStorage.setItem('rp.v1.'+k,s);return true}catch{return false}}
let dark=get('theme')==='dark'
const t=key=>labels[key]
const fmt=n=>n.toLocaleString('en-US')
let index=0, args=[], program, report, issue, runMs, revision=0, running=false, editor, gridWatch, full=false, shared=false, timer, saving
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const engine=RattleSubset, source=()=>editor.state.doc.toString()
const isByte=n=>Number.isInteger(n)&&n>=0&&n<=255
// Allow the worst-case JSON escaping of a full source plus the index and inputs.
const maxStateLength=6*engine.MAX_SOURCE+256
const decodeText=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes)
const showToast=s=>{const box=$('#toast'); box.textContent=s; box.hidden=false; clearTimeout(timer); timer=setTimeout(()=>box.hidden=true,3000)}
function applyControls(){
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t))
 document.querySelectorAll('[data-title]').forEach(el=>el.setAttribute('aria-label',el.title=t(el.dataset.title)))
 if(offline){
   $('#share').innerHTML=icon('folder')+'<span>Open file</span>'
   $('#share').setAttribute('aria-label',$('#share').title='Open an .rt file')
 }
 if(!/Mac|iPhone|iPad/.test(navigator.platform))$('kbd').textContent='Ctrl ↵'
 $('#theme').innerHTML=icon(dark?'sun':'moon')
 document.documentElement.dataset.theme=dark?'dark':'light'
 $('#symbols').innerHTML=['≡','≤','≥','≢','×','⊎','→'].map((s,i)=>'<button title="'+['Equal','At most','At least','Not equal','And','Or','Implies'][i]+'">'+s+'</button>').join('')
}
document.querySelectorAll('i[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
applyControls()
const {EditorState,EditorView,StreamLanguage,tags,HighlightStyle,syntaxHighlighting,keymap}=CM
const language=StreamLanguage.define({
 name:'rattle',startState:()=>({depth:0,isName:false}),
 token(stream,state){
  if(stream.eatSpace())return null
  if(stream.match('//')){stream.skipToEnd();return 'comment'}
  if(stream.match(/^#\[[^\]]*\]/))return 'meta'
  if(stream.match(/^"(?:[^"\\]|\\.)*"/))return 'string'
  if(stream.match(/^(pub|fn|if|else|return|let)\b/)){state.isName=stream.current()==='fn';return 'keyword'}
  if(stream.match(/^(requires|ensures)\b/))return 'modifier'
  if(stream.match(/^u8\b/))return 'typeName'
  if(stream.match(/^\d+/))return 'number'
  if(stream.match(/^[A-Za-z_]\w*/)){
    if(state.isName){state.isName=false;return 'def'}
    return stream.current()==='result'?'variableName.special':'variableName'
  }
  const c=stream.next()
  if(c==='{')state.depth++
  if(c==='}')state.depth=Math.max(state.depth-1,0)
  return '≡≤≥≢×⊎→+-/%*<>=!'.includes(c)?'operator':null
 },
 indent(state,text){return Math.max(0,state.depth-(text.startsWith('}')?1:0))*4},
 languageData:{commentTokens:{line:'//'}}
})
const colors=HighlightStyle.define([
 {tag:tags.keyword,color:'var(--violet)',fontWeight:'550'},
 {tag:tags.modifier,color:'var(--rust)',fontWeight:'550'},
 {tag:tags.meta,color:'var(--rust)'},
 {tag:tags.typeName,color:'var(--green)'},
 {tag:tags.definition(tags.variableName),color:'var(--blue)',fontWeight:'600'},
 {tag:tags.special(tags.variableName),color:'var(--blue)'},
 {tag:tags.comment,color:'var(--comment)',fontStyle:'italic'},
 {tag:tags.string,color:'var(--green)'},
 {tag:tags.number,color:'var(--blue)'},
 {tag:tags.operator,color:'var(--violet)'}
])
const extensions=[CM.lineNumbers(),CM.history(),CM.highlightActiveLine(),CM.highlightActiveLineGutter(),CM.bracketMatching(),CM.highlightSpecialChars(),language,syntaxHighlighting(colors),
 EditorState.tabSize.of(4),EditorView.contentAttributes.of({'aria-label':'Rattle code','aria-describedby':'editorKeys','spellcheck':'false','autocapitalize':'off'}),
 keymap.of([{key:'Mod-/',run:CM.toggleLineComment},...CM.defaultKeymap,...CM.historyKeymap,CM.indentWithTab]),
 EditorState.transactionFilter.of(transaction=>transaction.docChanged&&transaction.newDoc.length>engine.MAX_SOURCE?(showToast('8192 character limit'),[]):transaction),
 EditorView.updateListener.of(u=>{
  if(u.docChanged){
    revision++;program=null;report=null;issue=null;running=false
    $('#go').disabled=false
    refreshHeader(); render();persist()
  }
  if(u.docChanged||u.selectionSet)position()
 })]
function position(){
 const pos=editor.state.selection.main.head, line=editor.state.doc.lineAt(pos)
 $('#pos').textContent='Ln '+line.number+', Col '+(pos-line.from+1)
}
function refreshHeader(){
 $('#filename').textContent=(source().match(/\bfn\s+(\w+)/)?.[1]||'main').slice(0,30)+'.rt'
 $('#changed').hidden=source()===examples[index].code
 $('#exampleTitle').textContent=shared?'Imported code':examples[index].title
 $('#menu').innerHTML=examples.map((e,i)=>'<button data-id="'+i+'" class="'+(i===index&&!shared?'active':'')+'">'+icon(e.broken?'warn':'code',e.broken?'warn':'')+esc(e.title)+(i===index&&!shared?'<span class="spacer"></span>'+icon('check'):'')+'</button>').join('')
 position()
}
function setHeaderSaved(ok){
 $('#saved').innerHTML=ok?icon('check')+t('saved'):''
}
function persist(){
 clearTimeout(saving)
 $('#saved').textContent=''
 if(shared){$('#saved').textContent='Download .rt to keep this edit';return}
 const state=JSON.stringify({code:source(),index,args})
 const ok=save('last',state)&&save('ex.'+index,state)
 saving=setTimeout(()=>setHeaderSaved(ok),240)
}
function load(i, state, fromLink=false){
 const ex=examples[i]
 index=i;shared=fromLink
 if(!fromLink && location.hash.startsWith('#code='))try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 args=state?.args||[...ex.args]
 const config=EditorState.create({doc:state?.code??ex.code,extensions})
 if(editor)editor.setState(config)
 else editor=new EditorView({state:config,parent:$('#editor')})
 refreshHeader();persist();runAll()
}
function modal(title,html){
 $('#modalTitle').textContent=title;$('#body').innerHTML=html
 $('#dialog').showModal()
}
function guide(){
 modal(t('guide'),
  '<p><b>First try</b> · In the maximum example, change the <code>y</code> below <code>if x &lt; y</code> to <code>x</code>. Run the code and inspect the first counterexample. Reset restores the original.</p>'+
  '<p><b>Keyboard</b> · Tab indents code. Press Escape then Tab to leave the editor. On the input map, use the arrow keys to explore and Enter to try a tile.</p>'+
  '<p><b>Input map</b> · The first input increases to the right and the second upwards. With a single parameter, values run from left to right in reading order. Select a tile to try an input. Each red tile contains at least one failure. For pairs, a tile groups 128 inputs and selects one representative. The counts above the map are exact.</p>'+
  '<p><b>Language</b> · Use one function with one or two <code>u8</code> parameters, <code>if / else</code>, parentheses, integer operations, comparisons and <code>max</code> or <code>min</code> contracts. Open Hello world to print text.</p>'+
  '<p><b>Contracts</b> · <code>requires</code> restricts inputs. <code>ensures</code> states what the result must satisfy. Use <code>≡</code> for equality, <code>×</code> for and, <code>⊎</code> for or. Insert these with the buttons below the editor.</p>'+
  '<p>Run with <code>'+esc($('kbd').textContent)+'</code></p>'+more())
}
function more(){return '<p><a href="https://github.com/anthropics/rattle/blob/main/rattle/docs/GUIDE.md" target="_blank" rel="noopener noreferrer">Rattle language guide</a></p>'}
function about(){
 modal(t('what'),
 '<p>This independent learning tool interprets a small Rattle subset locally. It does not run Anthropic’s compiler or produce AnTT proofs.</p><p>A <code>u8</code> ranges from 0 to 255. We enumerate 256 or 65,536 input combinations, skip inputs outside the preconditions, then check arithmetic and the postconditions you wrote.</p><p>Each tile groups one or more inputs. Failures take priority. Other colors show the dominant branch for conditional expressions.</p><p>A passing result only covers the conditions this interpreter checked. It says nothing about excluded inputs or missing requirements. The editor stores changes to built-in examples on this device when possible. Download a <code>.rt</code> copy to keep edits to imported code. Keep confidential code out of the playground.</p>'+more())
}

function message(code, title, text, style=''){
 return '<div class="summary"><div class="status"><div class="medallion '+style+'">'+icon(code)+'</div><div><h3>'+esc(title)+'</h3><p>'+esc(text)+'</p></div></div></div>'
}
function step(ok,title,text,code=''){
 const style=ok===null?'idle':ok?'':'fail'
 return '<details><summary class="'+style+'">'+icon(ok===null?'dot':ok?'pass':'warn')+esc(title)+'<span class="spacer"></span>'+icon('chevron')+'</summary><p>'+(code?'<code>'+esc(code)+'</code>':'')+esc(text)+'</p></details>'
}
function callText(values){return program.fn+'('+values.join(', ')+')'}
function resultText(r){
 if(r.kind==='post'&&r.expected!==undefined)return t('expected')+' '+r.expected+', returned '+r.result
 return r.calc||t(r.kind)
}
function renderSample(){
 const area=$('#params'),out=$('#output')
 area.hidden=!program||!!program.output
 area.innerHTML=''
 out.className=''
 $('.sample h2 span').textContent=t(program?.output?'console':'call')
 if(!program){out.textContent=running?t('working'):issue?t('unsupported'):t('runFirst');return}
 if(program.output){out.textContent=program.output.join('\n')||'No output.';return}
 area.innerHTML=program.names.map((name,i)=>'<label><span>'+esc(name)+'</span><input aria-label="'+esc(name)+'" data-n="'+i+'" type="number" min="0" max="255" inputmode="numeric"></label>').join('')+'<span class="hint">u8 · 0–255</span>'
 area.querySelectorAll('input').forEach((el,i)=>{
   el.value=args[i]??''
   el.oninput=()=>{args[i]=el.value===''?null:Number(el.value);output();persist()}
 })
 output()
}
function output(){
 const el=$('#output')
 el.className=''
 if(!args.every(isByte)){
   el.textContent=t('badInput');el.className='bad';return
 }
 const r=engine.run(program,args,true)
 const name='<span>'+esc(callText(args))+'</span>'
 let tail=r.trace?.map(([condition,test])=>esc(condition)+' '+(test?'✓':'✗')).join(' · ')||''
 if(r.kind!=='ok'){el.className='bad';tail=esc(t(r.kind))+' · '+esc(resultText(r))}
 el.innerHTML=name+(r.result!==undefined?icon('arrow')+'<span class="val">'+esc(r.result)+'</span>':'')+
 (tail?'<span class="detail">'+tail+'</span>':'')
}
function useArgs(values){
 args=[...values];renderSample();persist()
 if(innerWidth<=850)$('.sample').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'center'})
}
function jump(offset){
 const at=Math.max(0,Math.min(offset,editor.state.doc.length))
 editor.dispatch({selection:{anchor:at},scrollIntoView:true})
 editor.focus()
}
function render(){
 gridWatch?.disconnect()
 renderSample()
 const area=$('#results')
 $('#duration').textContent=report||program?.output?Math.max(1,Math.round(runMs))+' ms':''
 if(issue){
   const line=editor.state.doc.lineAt(Math.min(issue.pos||0,editor.state.doc.length))
   area.innerHTML=message('warn',t('unsupported'),'Line '+line.number+' · '+issue.en,'danger')+
    '<div class="notes"><p class="codebox">'+esc(line.text.trim()||'…')+'</p><button class="jump">'+t('action')+'</button></div>'
   $('.jump').onclick=()=>jump(issue.pos||0);return
 }
 if(program?.output){
   area.innerHTML=message('terminal','Program ran','Text was sent to the console.','idle')+
    '<div class="notes"><p>This example prints a message. Open the example below to see how input checks work.</p><button class="btn" id="openMax">'+esc(examples[0].title)+'</button></div>'
   $('#openMax').onclick=()=>selectExample(0);return
 }
 if(!report){
   area.innerHTML=message('clock',t(running?'working':'pending'),running?'':t('pendingText'),'idle');return
 }
 const {total,skipped,passed,failed,unsafe,wrong,first}=report
 const eligible=total-skipped, hasPost=program.post.length!==0, checked=eligible>0
 const good=!failed&&checked&&hasPost
 const title=t(failed?'titleFail':!checked?'empty':hasPost?'check':'missing')
 const unit=program.names.length===2?'input pairs':'inputs'
 let description=failed?fmt(failed)+' of '+fmt(eligible)+' eligible '+unit+' failed.':
 !checked?'All inputs are excluded by the preconditions.':
 !hasPost?'Only arithmetic was checked.':
 fmt(passed)+' of '+fmt(total)+' '+unit+' checked.'
 if(skipped&&checked)description+=' '+fmt(skipped)+' excluded.'
 let html=message(good?'check':failed?'x':'info',title,description,good?'':failed?'danger':'idle')
 if(first){
  const label=callText(first.args)+' · '+resultText(first)
  html=html.slice(0,-6)+'<div class="counter"><code>'+esc(label)+'</code><button id="useFirst">'+t('show')+'</button></div></div>'
 }
 const axes=program.names.length===1?program.names[0]+' ∈ [0, 255]':program.names[0]+' × '+program.names[1]+' · 256 × 256'
 html+='<div class="mapbox"><div class="maphead"><h2>'+t('map')+'</h2><span>'+esc(axes)+'</span></div><div class="maparea"><span id="tileHelp" hidden>Arrow keys explore the input map. Press Enter to try the selected inputs.</span><canvas id="grid" role="slider" tabindex="0" aria-label="'+t('map')+' tile" aria-describedby="tileHelp"></canvas><span id="tileMarker" hidden></span><span id="tip" hidden></span></div><div class="legend"></div></div>'
 const preText=skipped?fmt(skipped)+' inputs were excluded.':'Every input is eligible.'
 const preTitle=program.pre.length?t('pre'):'Input domain'
 html+='<div class="steps"><div class="steptitle"><h2>'+t('steps')+'</h2><button id="explain">'+icon('book')+'Walkthrough</button></div>'+
   step(checked?true:null,preTitle,fmt(total)+' combinations enumerated. '+preText,program.pre.map(c=>c.text).join(' ')||program.names.map(n=>n+': u8').join(', '))+
   step(checked?unsafe===0:null,t('safety'),!checked?t('empty'):unsafe?fmt(unsafe)+' inputs cause overflow or division by zero.':'All intermediate values fit in u8. No divisions by zero.')+
   step(checked&&hasPost&&eligible>unsafe?wrong===0:null,t('ens'),!hasPost?'Add an ensures clause.':!checked||eligible===unsafe?'No results to check.':fmt(passed)+' results satisfy the contract. '+fmt(wrong)+' violate it.',program.post.map(c=>c.text).join(' '))+'</div>'
 area.innerHTML=html
 $('#explain').onclick=explain
 if(first)$('#useFirst').onclick=()=>useArgs(first.args)
 buildMap()
}
function buildMap(){
 const canvas=$('#grid'),tip=$('#tip'),legend=$('.legend')
 const {map,total,failed,passed,skipped}=report, one=total===256
 const cols=one?16:32, rows=16
 const names=['skip','teal','light','red']
 const tile=[]
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const groups=[[],[],[],[]]
   if(one){
     const i=r*16+c;groups[map[i]].push(i)
   }else{
     for(let y=(15-r)*16;y<(16-r)*16;y++)
       for(let x=c*8;x<c*8+8;x++){const i=y*256+x;groups[map[i]].push(i)}
   }
   const kind=groups[3].length?3:groups[1].length||groups[2].length?(groups[1].length>=groups[2].length?1:2):0
   const data=groups[kind],id=data[Math.floor(data.length/2)]
   tile.push({kind,values:one?[id]:[id%256,id>>8]})
 }
 const condition=program.body.condition
 const both=condition&&map.includes(1)&&map.includes(2)
 const a=both&&condition.length<=18?condition:'True branch'
 const b=both?({'x < y':'x ≥ y','a < b':'a ≥ b'}[condition]||'False branch'):''
 if(!both)tile.forEach(d=>{if(d.kind===2)d.kind=1})
 function key(i,label){return '<span><i style="background:var(--'+names[i]+')"></i>'+esc(label)+'</span>'}
 legend.innerHTML=(passed?key(1,both?a:t('ok')):'')+(both?key(2,b):'')+(skipped?key(0,t('excluded')):'')+(failed?key(3,t('error')):'')
 function draw(){
   const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(3,devicePixelRatio||1)
   if(!w||!h)return
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
   const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr)
   const css=getComputedStyle(canvas)
   const palette=names.map(n=>css.getPropertyValue('--'+n).trim())
   const dx=w/cols,dy=h/rows,g=Math.min(2.5,dx*.19,dy*.23)
   tile.forEach(({kind},i)=>{
     ctx.fillStyle=palette[kind];ctx.beginPath()
     const x=(i%cols)*dx,y=Math.floor(i/cols)*dy
     if(ctx.roundRect)ctx.roundRect(x,y,dx-g,dy-g,Math.min(dx,dy)*.2)
     else ctx.rect(x,y,dx-g,dy-g)
     ctx.fill()
   })
 }
 gridWatch=new ResizeObserver(draw);gridWatch.observe(canvas);draw()
 function hit(e){
   const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
   const c=Math.max(0,Math.min(cols-1,Math.floor(cols*x/rect.width)))
   const r=Math.max(0,Math.min(rows-1,Math.floor(rows*y/rect.height)))
   return {x,y,index:r*cols+c,values:tile[r*cols+c].values}
 }
 function reading(values){
   const res=engine.run(program,values)
   return callText(values)+' → '+(res.kind==='ok'?res.result:res.kind==='post'?resultText(res):t(res.kind))
 }
 function showTip(x,y,text){
   tip.textContent=text
   tip.hidden=false;tip.style.left=Math.max(0,Math.min(x+8,canvas.clientWidth-tip.offsetWidth))+'px';tip.style.top=(y-40)+'px'
 }
 const marker=$('#tileMarker')
 let selected=0
 canvas.setAttribute('aria-valuemin','1')
 canvas.setAttribute('aria-valuemax',String(tile.length))
 function select(i,show){
   selected=Math.max(0,Math.min(tile.length-1,i))
   const text=reading(tile[selected].values)
   canvas.setAttribute('aria-valuenow',String(selected+1))
   canvas.setAttribute('aria-valuetext',text)
   marker.hidden=!show
   if(!show)return
   const x=(selected%cols+.5)/cols,y=(Math.floor(selected/cols)+.5)/rows
   marker.style.width=100/cols+'%'
   marker.style.left=x*100+'%'
   marker.style.top=y*100+'%'
   showTip(x*canvas.clientWidth,y*canvas.clientHeight,text)
 }
 select(0,false)
 canvas.onfocus=()=>select(selected,true)
 canvas.onblur=()=>{marker.hidden=tip.hidden=true}
 canvas.onkeydown=e=>{
   const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols,Home:-selected,End:tile.length}
   if(Object.hasOwn(move,e.key)){
     e.preventDefault()
     select(selected+move[e.key],true)
   }else if(e.key==='Enter'||e.key===' '){
     e.preventDefault()
     useArgs(tile[selected].values)
   }else if(e.key==='Escape')marker.hidden=tip.hidden=true
 }
 canvas.onpointermove=e=>{
   const {x,y,values}=hit(e)
   if(marker.hidden)showTip(x,y,reading(values))
 }
 canvas.onpointerleave=()=>{if(marker.hidden)tip.hidden=true}
 canvas.onclick=e=>{
   const {index,values}=hit(e)
   select(index,false)
   tip.hidden=true
   useArgs(values)
 }
}
async function runAll(manual=false){
 if(full&&manual)toggleEditor()
 const tag=++revision
 running=true;$('#go').disabled=true;issue=null;program=null;report=null
 render()
 const start=performance.now()
 try{
  const p=engine.parse(source())
  const r=p.output?null:await engine.check(p,()=>tag!==revision)
  if(tag!==revision)return
  args=p.names.map((_,i)=>isByte(args[i])?args[i]:i?180:42)
  report=r;program=p;runMs=performance.now()-start
 }catch(e){
   if(tag!==revision)return
   issue=e.en?e:{pos:0,en:'Unable to process expression.'}
 }
 running=false;$('#go').disabled=false
 render();persist()
 if(manual){
   if(innerWidth<=850)(program?.output?$('.sample'):$('#right')).scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'start'})
   else if(!reducedMotion.matches)$('#right').animate([{boxShadow:'0 0 0 2px var(--hot)'},{boxShadow:'0 0 0 0 transparent'}],{duration:520})
 }
}

function toggleEditor(){
 full=!full;$('#panes').classList.toggle('full',full)
 const b=$('#expand')
 b.dataset.title=full?'shrink':'expand'
 b.innerHTML=icon(b.dataset.title)
 b.setAttribute('aria-label',b.title=t(b.dataset.title))
}
function readState(raw,fromLink=false){
 if(typeof raw!=='string'||raw.length>maxStateLength)return
 const obj=JSON.parse(raw)
 if(typeof obj?.code!=='string'||obj.code.length>engine.MAX_SOURCE)return
 const {index,code,args}=obj
 if(!Number.isInteger(index)||index<0||index>=examples.length||!Array.isArray(args)||args.length>2)return
 // A draft can have a temporarily blank field. A shared example must reproduce its exact inputs.
 if(fromLink ? !args.every(isByte) : !args.every(v=>v===null||Number.isFinite(v)))return
 return {index,code,args:args.map(v=>isByte(v)?v:null)}
}
function savedState(key){
 try{
  const state=readState(get(key))
  if(state&&(key==='last'||key==='ex.'+state.index))return state
 }catch{}
}
function selectExample(i){
 const state=savedState('ex.'+i)
 load(i,state);closeMenu()
}
function closeMenu(){
 $('#menu').hidden=true;$('#choose').setAttribute('aria-expanded','false')
}
$('#choose').onclick=()=>{
 const menu=$('#menu');menu.hidden=!menu.hidden;$('#choose').setAttribute('aria-expanded',String(!menu.hidden))
 if(!menu.hidden)menu.querySelector('.active,button')?.focus()
}
$('#menu').onclick=e=>{
 const button=e.target.closest('button[data-id]')
 if(button){selectExample(Number(button.dataset.id));$('#choose').focus()}
}
document.addEventListener('click',e=>{if(!e.target.closest('.pick'))closeMenu()})
document.addEventListener('keydown',e=>{
 if($('#dialog').open)return
 if(e.key==='Escape'){
   if(!$('#menu').hidden){closeMenu();$('#choose').focus()}
   else if(full)toggleEditor()
 }
 if(!$('#menu').hidden&&['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault()
   const buttons=[...$('#menu').querySelectorAll('button')]
   buttons[(buttons.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus()
 }
 if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();closeMenu();if(!running)runAll(true)}
},true)
$('#reset').onclick=()=>{
 const reset=()=>shared?selectExample(index):load(index)
 if(source()===examples[index].code&&!shared){reset();showToast('Inputs reset.');return}
 modal(t('reset'),'<p>Discard changes to this example and restore the original code?</p><div class="row"><button id="cancel">'+t('cancel')+'</button><button class="btn main" id="confirm">'+t('reset')+'</button></div>')
 $('#cancel').onclick=()=>$('#dialog').close()
 $('#confirm').onclick=()=>{$('#dialog').close();reset()}
}
$('#expand').onclick=toggleEditor
$('#go').onclick=()=>runAll(true)
$('#guide').onclick=guide
document.querySelectorAll('.info').forEach(b=>b.onclick=about)
$('#close').onclick=()=>$('#dialog').close()
$('#dialog').onclick=e=>{if(e.target===$('#dialog')){const box=e.target.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)e.target.close()}}
$('#theme').onclick=()=>{
 dark=!dark;save('theme',dark?'dark':'light');applyControls()
 if($('#grid')){gridWatch.disconnect();buildMap()}
}
$('#symbols').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 editor.dispatch(editor.state.replaceSelection(b.textContent));editor.focus()
}
async function copyText(value,key){
 try{await navigator.clipboard.writeText(value);showToast(t(key))}
 catch{
   modal(t('copy'),'<p>Select and copy the text.</p><textarea aria-label="Text to copy" readonly></textarea>')
   $('#body textarea').value=value;$('#body textarea').select()
 }
}
$('#copy').onclick=()=>copyText(source(),'copied')
$('#download').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([source()],{type:'text/plain;charset=utf-8'}))
 a.download=$('#filename').textContent
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('#share').onclick=()=>{
 if(offline)return openFile()
 if(!args.every(isByte))return showToast(t('badInput'))
 modal('Share this example?', '<p>The link includes your code and input values. Anyone with the link can read them. Remove secrets and personal details before copying.</p><div class="row"><button id="cancel">Cancel</button><button id="confirm" class="btn main">Copy link</button></div>')
 $('#cancel').onclick=()=>$('#dialog').close()
 $('#confirm').onclick=()=>{
   $('#dialog').close()
   const payload=new TextEncoder().encode(JSON.stringify({index,args,code:source()}))
   const link=location.href.split(/[?#]/)[0]+'#code='+btoa(String.fromCharCode(...payload)).replaceAll('+','-').replaceAll('/','_')
   copyText(link,'copiedLink')
 }
}
function init(){
 if(location.hash.startsWith('#code=')){
   let data
   try{
     if(location.hash.length>6+4*Math.ceil(maxStateLength/3))throw Error()
     const s=atob(location.hash.slice(6).replaceAll('-','+').replaceAll('_','/'))
     data=readState(decodeText(Uint8Array.from(s,c=>c.charCodeAt(0))),true)
   }catch{}
   if(!data){
     // A broken link must never reveal or overwrite a saved local program.
     const fresh=!editor
     if(fresh)load(0,undefined,true)
     showToast(fresh?'Invalid code link. Showing the maximum example.':'Invalid code link. Your work is unchanged.')
     return
   }
   load(data.index,data,true)
   if(document.querySelector('.examples-guide'))window.scrollTo(0,0)
   return
 }
 if(editor)return // Reading a section on this page must not replace the current edit.
 const data=savedState('last')
 load(data?.index??0,data)
}
function openFile(){
 const picker=document.createElement('input');picker.type='file';picker.accept='.rt,.txt'
 picker.onchange=async()=>{
  const f=picker.files[0]
  if(!f)return
  try{
   if(f.size>engine.MAX_SOURCE*4)throw Error()
   const code=decodeText(await f.arrayBuffer())
   if(code.length>engine.MAX_SOURCE)throw Error()
   const loadFile=()=>load(0,{code,args:[42,180]},true)
   if(!shared)return loadFile()
   modal('Open file','<p>Discard edits to the imported file and open a new one?</p><div class="row"><button id="cancel">'+t('cancel')+'</button><button class="btn main" id="confirm">Open</button></div>')
   $('#cancel').onclick=()=>$('#dialog').close()
   $('#confirm').onclick=()=>{$('#dialog').close();loadFile()}
  }catch{showToast('Use a UTF-8 text file up to 8192 characters.')}
 }
 picker.click()
}
window.addEventListener('hashchange',init)
init()

function explain(){
 const p=program
 if(!p||p.output)return
 const valid=args.every(isByte)
 const choice=valid?args:report?.first?.args||p.names.map(()=>0)
 const r=engine.run(p,choice,true)
 const ex=examples.find(item=>item.code===source())
 const notes={
  max:[
   ['x < y','The function returns y. Since y is larger than x, this is the maximum.'],
   ['x ≥ y','The other branch returns x. When both inputs are equal either answer is correct.'],
   ['32,640 + 32,896 = 65,536','These two cases cover every pair. Both branches satisfy the same contract.']
  ],
  spend:[
   ['0 ≤ price ≤ balance ≤ 255','The precondition bounds the price by the available balance.'],
   ['0 ≤ balance − price ≤ 255','The subtraction stays within the u8 range.'],
   ['(balance − price) + price ≡ balance','Adding the price back restores the initial balance, as the postcondition requires.']
  ],
  distance:[
   ['a < b','The result is b − a. The first clause holds since a + (b − a) ≡ b.'],
   ['a ≥ b','The result is a − b. The second clause holds since b + (a − b) ≡ a.'],
   ['⊎','One clause is enough. Each branch subtracts the smaller number from the larger, so there is no underflow.']
  ],
  half:[
   ['even % 2 ≡ 0','The precondition means the input is 2k for an integer k between 0 and 127.'],
   ['(2k) / 2 = k','Division leaves no remainder.'],
   ['k + k ≡ 2k','Adding the result to itself recovers the input.']
  ],
  broken:[
   ['max(0, 1)','The first branch returns 0, while the contract requires 1. One counterexample disproves the claim.'],
   ['if x < y { y }','Change the first branch to this expression and run again.']
  ],
  double:[
   ['128 + 128 = 256','A u8 stores at most 255. The first input that overflows is 128.'],
   ['requires { n < 128 }','Insert this before ensures and run again. For allowed inputs the largest sum is now 254.']
  ]
 }
 const lines=notes[ex?.id]||[]
 const lead=esc(callText(choice))+' → '+esc(r.result??t(r.kind))
 let html='<div class="codebox">'+lead+'</div>'
 if(r.trace?.length)html+='<p>'+r.trace.map(([s,v])=>'<code>'+esc(s)+'</code> '+(v?'true':'false')).join(' · ')+'</p>'
 if(r.kind!=='ok')html+='<p>'+esc(resultText(r))+'</p>'
 if(lines.length){
  html+='<ol class="proof">'+lines.map(([expr,explanation])=>'<li><code>'+esc(expr)+'</code><p>'+esc(explanation)+'</p></li>').join('')+'</ol>'
 }else{
  html+='<p>There is no walkthrough for this edit. Here are the conditions this example checks.</p>'
  for(const c of p.clauses)html+='<p><code>'+esc(c.text)+'</code></p>'
  if(report.first)html+='<p>'+esc(callText(report.first.args))+' · '+esc(resultText(report.first))+'</p>'
 }
 html+='<p class="fine">This walkthrough explains a local check. It does not produce an AnTT proof.</p>'
 modal('Walkthrough',html)
}

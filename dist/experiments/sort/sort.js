'use strict'

const {sample,values,maxLength,scope,inputs} = SortLesson
const {scenes,describe,reports} = SortSteps
const get = id => document.getElementById(id)
const show = diagramPlayer(drawSort)
const prices = Array.from(document.querySelectorAll('.price'))
const last = scenes.length-1
let step = 0
let prediction, choice, answer

for (let n=0;n<=maxLength;n++) get('length').add(new Option(n,n))
for (const price of prices) for (const n of values) price.add(new Option('$'+n,n))
get('limits').textContent = scope

function select(list) {
  get('length').value = list.length
  prices.forEach((field,i)=>field.value=list[i] ?? sample[i])
}
function input() {
  return prices.slice(0,Number(get('length').value)).map(field=>Number(field.value))
}
function remember() {
  try { history.replaceState({scene:scenes[step],list:input(),prediction,choice,answer},'') } catch {}
}

function feedback() {
  for (const id of ['yes','no']) {
    if (step===last) get(id).setAttribute('aria-pressed',String(id===answer))
    else get(id).removeAttribute('aria-pressed')
  }
  get('feedback').textContent = step!==last || !answer ? ''
    : answer==='no' ? 'Right. The receipt has two coffees and one tea. Check the count of each drink as well as the order.'
    : 'Look at the teas. You ordered two, but the receipt only has one. A correct receipt must keep both.'
}

function inspect(data) {
  const row = reports.find(r=>r.id===data.variant.id)
  const {order,orderAndLength,orderAndCopies,total,correct} = row.counts
  const conditions = [
    ['In order',data.ordered,order],
    ['In order and same length',data.ordered && data.sameLength,orderAndLength],
    ['In order with every copy',data.ordered && data.sameCopies,orderAndCopies]
  ]
  const [name,passed,accepted] = conditions[Math.min(step-1,2)]
  get('rule').textContent = name+' · '+(passed?'Check passed':'Check failed')
  get('source').textContent = row.source
  const totals = get('totals')
  totals.replaceChildren()
  for (const [label,n] of [['Pass this check',accepted],['Meet the goal',correct]]) {
    const group = document.createElement('div')
    group.className = 'measure'
    const title = document.createElement('span')
    title.textContent = label
    const number = document.createElement('strong')
    number.textContent = n+' / '+total
    const meter = document.createElement('meter')
    meter.max = total
    meter.value = n
    meter.setAttribute('aria-label',label)
    group.append(title,number,meter)
    totals.append(group)
  }
  const missed = document.createElement('p')
  missed.textContent = (accepted-correct)+' pass but miss the goal · No lists excluded'
  totals.append(missed)
}

function render() {
  const data = describe(step,input(),prediction,choice)
  const first = step===0
  const quiz = Boolean(data.question)
  showStep(step,scenes.length)
  get('title').textContent = data.title
  get('lead').textContent = data.lead
  get('predict').hidden = !quiz
  get('review').hidden = quiz
  get('question').textContent = data.question || ''
  get('yes').textContent = first?'Yes, it passes':'Yes'
  get('no').textContent = first?'No, it fails':'No'
  get('advance').textContent = data.action || ''
  get('explanation').textContent = data.explanation || ''
  get('previous').hidden = get('restart').hidden = first
  get('balance').hidden = !first
  get('tools').hidden = first || !data.variant
  get('inspect').hidden = quiz
  prices.forEach((field,i)=>field.parentElement.hidden=i>=Number(get('length').value))
  if (!quiz && data.variant) inspect(data)
  feedback()
  show(data)
  remember()
}
function move(n) {
  step=n
  if (!step) {
    prediction = choice = undefined
    select(sample)
  }
  answer = undefined
  get('custom').open = get('inspect').open = false
  render()
  focusStep()
}
function change() {
  prediction = choice = undefined
  render()
}

for (const id of ['yes','no']) get(id).onclick=()=>{
  if (step===last) {
    answer=id
    feedback()
    remember()
  } else {
    if (step===0) prediction=id==='yes'?'pass':'fail'
    if (step===2) choice=id
    move(step+1)
  }
}
for (const el of [get('length'),...prices]) el.onchange=change
for (const [id,list] of [['original',sample],['empty',[]],['equal',[1,1,1]]]) {
  get(id).onclick=()=>{
    select(list)
    change()
    focusStep()
  }
}
get('previous').onclick=()=>move(step-1)
get('advance').onclick=()=>move(step+1)
get('restart').onclick=()=>move(0)
const saved = history.state
const known = inputs.find(xs=>Array.isArray(saved?.list) && xs.length===saved.list.length &&
  xs.every((n,i)=>n===saved.list[i]))
if (known && scenes.includes(saved.scene)) {
  step = scenes.indexOf(saved.scene)
  prediction=saved.prediction
  choice=saved.choice
  answer=saved.answer
}
select(step ? known : sample)
render()
get('lab').hidden = get('progress').hidden = false
guideNotes()

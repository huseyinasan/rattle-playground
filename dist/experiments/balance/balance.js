'use strict'
const {scenes,describe,affordable} = BalanceSteps
const {args:sample} = BalanceLesson
const get = id => document.getElementById(id)
const inputs = [get('balance'),get('price')]
const answers = document.querySelectorAll('[data-answer]')
const showDiagram = diagramPlayer(drawBalance)
let step = 0
let prediction, answer, original

function setPair(pair) {
  inputs.forEach((field,i) => field.value = pair[i])
}

function remember() {
  try {
    history.replaceState({scene:scenes[step],values:inputs.map(field=>field.value),prediction,answer,original},'')
  } catch {}
}

function feedback() {
  answers.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.answer===answer)))
  get('feedback').textContent = !answer ? '' : answer==='no'
    ? 'Right. The failed booking gets skipped. Add a rule that keeps all 3 credits when a booking fails.'
    : 'The class was full. Would a check limited to successful bookings ever look at this one?'
}

function inspect(data) {
  const {variant,balance,price,result,kind,target} = data
  const status = kind==='skip' ? 'Skipped. No result was checked.'
    : 'Returned $'+result+' · '+(kind==='ok'?'Check passed.':'Check failed.')
  get('rule').textContent = status + ' Expected balance $'+target+'.'
  get('source').textContent = variant.code
  get('edit').href = editorLink('../../',variant,[balance,price])
  get('totals').replaceChildren(get('stats-'+variant.id).content.cloneNode(true))
}

function render() {
  const first = step===0
  const last = step===scenes.length-1
  const valid = inputs.every(field=>field.validity.valid)
  showStep(step,scenes.length)
  get('previous').hidden = get('restart').hidden = first
  get('counter').hidden = !first
  get('next').hidden = !last
  get('predict').hidden = !first
  get('review').hidden = first || last || !valid
  get('transfer').hidden = !last
  get('tools').hidden = first || last
  get('inspect').hidden = !valid
  get('invalid').hidden = valid
  inputs.forEach(field=>field.setAttribute('aria-invalid',String(!field.validity.valid)))
  get('edit').removeAttribute('href')
  remember()
  if (!valid) {
    showDiagram(null)
    get('title').textContent = 'Check the amounts.'
    get('lead').textContent = 'Enter a card balance and a book price to continue.'
    get('custom').open = true
    return
  }
  const data = describe(step,inputs.map(field=>field.valueAsNumber),prediction)
  get('title').textContent = data.title
  get('lead').textContent = data.lead
  get('question').textContent = data.question || ''
  get('explanation').textContent = data.explanation || ''
  get('advance').textContent = data.action || ''
  get('contrast').hidden = data.scene!=='fixed'
  get('contrast').textContent = original ? 'Back to my purchase' : data.approved ? 'Try $5 with an $8 book' : 'Try $5 with a $3 book'
  showDiagram(data)
  if (data.variant) inspect(data)
  if (last) feedback()
}

function move(to) {
  if (original && scenes[to]!=='fixed') {
    setPair(original)
    original = undefined
  }
  step = to
  if (!step || !inputs.every(field=>field.validity.valid)) {
    setPair(sample)
    prediction = undefined
  }
  answer = undefined
  get('custom').open = get('inspect').open = false
  render()
  focusStep()
}

document.querySelectorAll('[data-predict]').forEach(button=>button.onclick=()=>{
  prediction = button.dataset.predict
  move(1)
})
function changeInputs() {
  prediction = original = undefined
  render()
}
inputs.forEach(field=>field.oninput=changeInputs)
for (const [id,pair] of [['declined',sample],['approved',affordable]]) {
  get(id).onclick=()=>{
    setPair(pair)
    changeInputs()
    get('story').scrollIntoView()
  }
}
get('contrast').onclick=()=>{
  if (original) {
    setPair(original)
    original = undefined
  } else {
    original = inputs.map(field=>field.valueAsNumber)
    setPair(original[1]<=original[0] ? sample : affordable)
  }
  render()
  focusStep()
}
get('advance').onclick=()=>move(step+1)
get('previous').onclick=()=>move(step-1)
get('restart').onclick=()=>move(0)
answers.forEach(button=>button.onclick=()=>{
  answer = button.dataset.answer
  feedback()
  remember()
})
const saved = history.state
if (scenes.includes(saved?.scene) && saved.values?.length===2) {
  step = scenes.indexOf(saved.scene)
  prediction = saved.prediction
  answer = saved.answer
  original = saved.original
  setPair(saved.values)
} else setPair(sample)
render()
get('lab').hidden = get('progress').hidden = false
guideNotes()

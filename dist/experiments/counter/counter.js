'use strict'
const {scenes,describe} = CounterSteps
const {limit} = CounterLesson
const get = id => document.getElementById(id)
const input = get('n')
const answers = document.querySelectorAll('[data-answer]')
const showDiagram = diagramPlayer(drawCounter)
let step = 0
let prediction, answer

function remember() {
  try {
    history.replaceState({scene:scenes[step],value:input.value,prediction,answer},'')
  } catch {}
}

function inspect(data) {
  const {report,n,result,state} = data
  const {candidate,counts,cells} = report
  const guarded = data.scene === 'guard'
  const rule = guarded ? 'Only starting counts below 255 are allowed.' : 'Every starting count is allowed.'
  const outcome = state === 'excluded' ? 'Skipped. The addition was never checked.'
    : state === 'failure' ? 'Overflow. The sum does not fit in a byte.'
    : 'The check passed. The counter returned '+result+'.'
  get('rule').textContent = rule + ' ' + outcome
  get('source').textContent = candidate.code
  get('edit').href = editorLink('../../',candidate,[n])
  const heading = document.createElement('div')
  heading.className = 'cap'
  heading.textContent = 'All ' + cells.length + ' starting counts'
  get('totals').replaceChildren(heading)
  for (const [label,count] of [['Passed',counts.match+counts.mismatch],['Overflow',counts.failure],['Skipped',counts.excluded]]) {
    const caption = document.createElement('span')
    caption.textContent = label
    const value = document.createElement('strong')
    value.textContent = count
    if (label==='Overflow' && count) value.className = 'failed'
    get('totals').append(caption,value)
  }
}

function feedback() {
  answers.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.answer===answer)))
  get('feedback').textContent = !answer ? '' : answer==='no'
    ? 'Correct. A shop could refuse returns on day 30 and still pass every test. Add day 30 to the checks.'
    : 'The shop tested only the first 29 days. Would refusing a return on day 30 make any of those tests fail?'
}

function render() {
  const first = step === 0
  const last = step === scenes.length-1
  const editable = ['overflow','guard'].includes(scenes[step])
  const valid = !editable || input.validity.valid
  showStep(step,scenes.length)
  get('previous').hidden = get('restart').hidden = first
  get('average').hidden = !first
  get('next').hidden = !first && !last
  get('predict').hidden = !first
  get('review').hidden = first || last || !valid
  get('transfer').hidden = !last
  get('tools').hidden = !editable
  get('inspect').hidden = !valid
  get('invalid').hidden = valid
  input.setAttribute('aria-invalid',String(!valid))
  get('edit').removeAttribute('href')
  remember()
  if (!valid) {
    showDiagram(null)
    get('title').textContent = 'Check the starting count.'
    get('lead').textContent = 'Enter the number of tickets already sold.'
    get('custom').open = true
    return
  }
  const data = describe(step,input.valueAsNumber,prediction)
  get('title').textContent = data.title
  get('lead').textContent = data.lead
  get('question').textContent = data.question || ''
  get('explanation').textContent = data.explanation || ''
  get('advance').textContent = data.action || ''
  showDiagram(data)
  if (editable) inspect(data)
  if (last) feedback()
}

function move(to) {
  step = to
  if (!step || !input.validity.valid) {
    input.value = limit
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
input.oninput = () => {
  prediction = undefined
  render()
}
document.querySelectorAll('[data-n]').forEach(button=>button.onclick=()=>{
  input.value = button.dataset.n
  input.oninput()
  get('story').scrollIntoView()
})
get('advance').onclick = () => move(step+1)
get('previous').onclick = () => move(step-1)
get('restart').onclick = () => move(0)
answers.forEach(button=>button.onclick=()=>{
  answer = button.dataset.answer
  feedback()
  remember()
})
const saved = history.state
if (scenes.includes(saved?.scene)) {
  step = scenes.indexOf(saved.scene)
  input.value = saved.value
  prediction = saved.prediction
  answer = saved.answer
} else input.value = limit
render()
get('lab').hidden = get('progress').hidden = false
guideNotes()

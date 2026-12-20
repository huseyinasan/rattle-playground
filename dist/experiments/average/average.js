'use strict'
const {variants} = AverageLesson
const {scenes, describe} = AverageSteps
const get = id => document.getElementById(id)
const inputs = [get('a'), get('b')]
const predictions = document.querySelectorAll('[data-predict]')
const answers = document.querySelectorAll('[data-answer]')
const showDiagram = diagramPlayer(drawAverage)
let step = 0
let prediction, answer, earlier
let data

function setPair(args) {
  inputs.forEach((field, i) => { field.value = args[i] })
}

function remember() {
  // Keep the reader's place when returning from the editor, without local storage.
  try {
    history.replaceState({scene:scenes[step], prediction, answer, earlier, values:inputs.map(field => field.value)}, '')
  } catch {}
}

function showAnswer() {
  answers.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.answer === answer)))
  get('feedback').textContent = !answer ? '' : answer === 'no'
    ? 'Right. The checkout accepts 0% because it is below 20%. The customer was promised exactly 20%.'
    : 'The check accepts 0%. But the customer pays full price. Did they get the promised 20% off?'
}

function inspect(args) {
  const {variant,scene} = data
  get('rule').textContent = variant === variants[0]
    ? 'The rule sets an upper limit on the result.'
    : 'The rule requires the average rounded down.' +
      (scene === 'halves' ? ' The % operator gives the remainder. Two odd inputs leave 1 each, so (1 + 1) / 2 adds one back.' : '')
  const {outcome,target} = data
  const run = outcome.kind === 'range' ? 'Overflow before division'
    : 'Returned ' + outcome.result + (outcome.kind === 'ok' ? ' · Check passed' : ' · Check failed')
  if (step > 0) get('rule').textContent += ' ' + run + ' · Goal ' + target + '.'
  get('source').textContent = variant.code
  get('edit').href = editorLink('../../',variant,args)
  get('totals').replaceChildren(get('stats-' + variant.id).content.cloneNode(true))
}

function render() {
  const args = inputs.map(field => field.valueAsNumber)
  const valid = inputs.every(field => field.validity.valid)
  const first = step === 0
  const last = step === scenes.length-1
  inputs.forEach(field => field.setAttribute('aria-invalid', String(!field.validity.valid)))
  showStep(step,scenes.length)
  get('predict').hidden = !first || !valid
  get('review').hidden = first || last || !valid
  get('transfer').hidden = !last
  get('previous').hidden = get('restart').hidden = first && valid
  get('checkout').hidden = !first
  get('next').hidden = !last && !first
  get('tools').hidden = last
  get('inspect').hidden = !valid
  get('invalid').hidden = valid
  remember()
  if (!valid) {
    data = null
    showDiagram(null)
    get('title').textContent = 'Check the amounts.'
    get('lead').textContent = 'Set both days to continue.'
    get('edit').removeAttribute('href')
    get('custom').open = true
    get('previous').hidden = first
    return
  }
  data = describe(step,args,prediction)
  get('title').textContent = data.title
  get('lead').textContent = data.lead
  get('question').textContent = data.question || ''
  get('explanation').textContent = data.explanation || ''
  get('advance').textContent = data.action || ''
  if (!last) inspect(args)
  else showAnswer()
  showDiagram(data)
}

function move(to) {
  if (scenes[to] === 'limit' && to > step) {
    earlier = inputs.map(field => field.value)
    setPair(variants[2].args)
  } else if (scenes[to] === 'add' && to < step) {
    setPair(earlier || variants[0].args)
  } else if (!inputs.every(field => field.validity.valid)) {
    setPair(variants[0].args)
  }
  step = to
  if (!step) prediction = undefined
  if (scenes[step] !== 'discount') answer = undefined
  get('custom').open = get('inspect').open = false
  render()
  focusStep()
}

predictions.forEach(button => button.onclick = () => {
  prediction = button.dataset.predict
  move(1)
})
inputs.forEach(field => field.oninput = () => {
  prediction = undefined
  render()
})
for (const [id,variant] of [['small',variants[0]], ['large',variants[2]]]) {
  const button = get(id)
  button.textContent = 'Try ' + variant.args.join(' and ')
  button.onclick = () => {
    prediction = undefined
    setPair(variant.args)
    render()
    get('story').scrollIntoView()
  }
}
get('advance').onclick = () => {
  // If custom inputs already overflowed, compare with a small sum before the boundary case.
  if (data.scene === 'add' && data.outcome.kind === 'range') {
    setPair(variants[0].args)
    move(step)
  } else move(step + 1)
}
get('previous').onclick = () => move(step - 1)
get('restart').onclick = () => {
  earlier = undefined
  setPair(variants[0].args)
  move(0)
}
answers.forEach(button => button.onclick = () => {
  answer = button.dataset.answer
  showAnswer()
  remember()
})
const saved = history.state
if (scenes.includes(saved?.scene) && Array.isArray(saved.values) && saved.values.length === 2) {
  step = scenes.indexOf(saved.scene)
  prediction = saved.prediction
  answer = saved.answer
  earlier = saved.earlier
  setPair(saved.values)
} else setPair(variants[0].args)
render()
get('lab').hidden = get('progress').hidden = false

guideNotes()

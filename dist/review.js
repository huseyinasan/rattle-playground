'use strict'
const {scenes, describe, otherPrice} = CheckoutSteps
const get = id => document.getElementById(id)
const inputs = [get('paid'),get('price')]
const choices = document.querySelectorAll('[data-fix]')
const answers = document.querySelectorAll('[data-answer]')
const showDiagram = diagramPlayer(drawCheckout)
const map = get('map')
// The public comparison tool reads these same three reports.
const reviews = ChangeReview.candidates.map(ChangeReview.analyze)
let strictReport
const number = n => n.toLocaleString('en-US')
let step = 0
let original = ChangeReview.args
let fix = 1
let data, prediction, answer

function setPair(args) {
  inputs.forEach((field,i) => field.value = args[i])
}

function remember() {
  try {
    history.replaceState({scene:scenes[step],values:inputs.map(field=>field.value),original,fix,prediction,answer},'')
  } catch {}
}

function paint({cells,key}) {
  const style = getComputedStyle(document.documentElement)
  const colors = key.map(state => {
    return style.getPropertyValue('--' + state).trim().slice(1).match(/../g).map(x => parseInt(x, 16))
  })
  const ctx = map.getContext('2d')
  const image = ctx.createImageData(256, 256)
  for (let i = 0; i < cells.length; i++) {
    const pixel = (i % 256 + (255 - (i >> 8)) * 256) * 4
    image.data.set(colors[cells[i]], pixel)
    image.data[pixel + 3] = 255
  }
  ctx.putImageData(image, 0, 0)
}

function report() {
  if (!data?.candidate || !get('inspect').open || get('tools').hidden) return
  const {candidate,kind,result,paid,price,due} = data
  const review = candidate === CheckoutSteps.strict
    ? (strictReport ??= ChangeReview.analyze(candidate))
    : reviews.find(r => r.candidate === candidate)
  const {counts} = review
  get('rule').textContent = candidate.requires + ' ' + candidate.ensures
  get('source').textContent = candidate.code
  get('edit').href = editorLink('../../',candidate,[paid,price])
  get('actual').textContent = kind === 'skip' ? 'Skipped · No result' : 'Returned $'+result
  get('due').textContent = 'Change due $' + due
  get('reading').textContent = kind === 'skip' ? 'Outside the rule. No check ran.'
    : kind === 'post' ? 'The exact change check failed.'
      : result === due ? 'The check passed. The change is correct.' : 'The check passed. You’re short $'+(due-result)+'.'
  get('dot').style.left = (paid+.5)/2.56 + '%'
  get('dot').style.top = (255.5-price)/2.56 + '%'
  get('legend').replaceChildren()
  function stat(count, state, text) {
    const row = document.createElement('div')
    row.className = 'stat'
    row.style.setProperty('--swatch','var(--' + state + ')')
    const n = document.createElement('strong')
    n.textContent = number(count)
    row.append(n, text)
    get('legend').append(row)
  }
  stat(counts.match,'match','Correct change')
  stat(counts.mismatch,'mismatch','Passed but wrong')
  stat(counts.excluded,'excluded','Excluded')
  if (counts.failure) stat(counts.failure,'failure','Failed the contract')
  paint(review)
}

function showAnswer() {
  answers.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.answer===answer)))
  get('feedback').textContent = !answer ? '' : answer === 'yes'
    ? 'Right. Ninety minutes is at least one minute. To catch late deliveries, the check must also enforce the 30-minute deadline.'
    : 'The delivery is late. Look at the check again. Does it say anything about the latest arrival time?'
}

function render() {
  const scene = scenes[step]
  const valid = inputs.every(field => field.validity.valid)
  const first = scene === 'pay'
  const last = scene === 'delivery'
  const choosing = scene === 'price'
  const comparing = scene === 'compare'
  showStep(step,scenes.length)
  inputs.forEach(field => field.setAttribute('aria-invalid',String(!field.validity.valid)))
  get('previous').hidden = first
  get('restart').hidden = first && valid
  get('next').hidden = (!first && !last) || !valid
  get('transfer').hidden = !last
  get('tools').hidden = choosing || last
  get('predict').hidden = !valid || !first
  get('review').hidden = first || last || !valid
  get('fixes').hidden = !choosing && !comparing
  get('switch-check').hidden = choosing
  get('invalid').hidden = valid
  get('inspect').hidden = !valid
  get('edit').removeAttribute('href')
  remember()
  if (!valid) {
    data = null
    showDiagram(null)
    get('title').textContent = 'Check the amounts.'
    get('lead').textContent = 'Enter a payment and a price to continue.'
    get('custom').open = true
    return
  }
  data = describe(step,inputs.map(field=>field.valueAsNumber),{original,fix,prediction})
  get('title').textContent = data.title
  get('lead').textContent = data.lead
  get('question').textContent = first ? data.question : ''
  get('explanation').textContent = data.explanation || ''
  get('switch-check').textContent = data.action || ''
  if (choosing || comparing) {
    get('choose').textContent = choosing ? data.question : 'Compare the fixes'
    choices.forEach((button,i) => {
      if (choosing) button.removeAttribute('aria-pressed')
      else button.setAttribute('aria-pressed',String(fix===i))
    })
  }
  showDiagram(data)
  if (last) showAnswer()
  else report()
}

function move(to) {
  if (!inputs.every(field => field.validity.valid)) setPair(ChangeReview.args)
  if (scenes[to] === 'price') {
    if (to > step) original = inputs.map(field=>field.valueAsNumber)
    setPair(otherPrice(original))
  } else if (scenes[to] === 'exact' && to < step) setPair(original)
  step = to
  if (!step) prediction = undefined
  if (scenes[step] !== 'delivery') answer = undefined
  get('custom').open = get('inspect').open = false
  render()
  focusStep()
}

document.querySelectorAll('[data-predict]').forEach(button => button.onclick = () => {
  prediction = button.dataset.predict
  move(1)
})
get('switch-check').onclick = () => move(step+1)
get('previous').onclick = () => move(step-1)
get('restart').onclick = () => {
  fix = 1
  original = ChangeReview.args
  setPair(original)
  move(0)
}
choices.forEach((button,i) => button.onclick = () => {
  fix = i
  move(scenes.indexOf('compare'))
})
answers.forEach(button => button.onclick = () => {
  answer = button.dataset.answer
  showAnswer()
  remember()
})
inputs.forEach(field => field.oninput = () => {
  prediction = undefined
  render()
})
for (const [id,values] of [['sample',ChangeReview.args],['equal',[70,70]]]) {
  get(id).onclick = () => {
    prediction = undefined
    setPair(values)
    render()
    get('story').scrollIntoView()
  }
}
get('inspect').addEventListener('toggle',report)
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',report)
map.addEventListener('click', event => {
  const box = map.getBoundingClientRect()
  const cell = part => Math.min(255, Math.max(0, Math.floor(part * 256)))
  inputs[0].value = cell((event.clientX - box.left) / box.width)
  inputs[1].value = 255 - cell((event.clientY - box.top) / box.height)
  prediction = undefined
  render()
})

const saved = history.state
if (scenes.includes(saved?.scene) && saved.values?.length===2) {
  step = scenes.indexOf(saved.scene)
  original = saved.original
  fix = saved.fix
  prediction = saved.prediction
  answer = saved.answer
  setPair(saved.values)
} else setPair(original)
render()
get('lab').hidden = get('progress').hidden = false
guideNotes()

function jumpToFixes() {
  if (location.hash === '#fixes' && scenes[step] !== 'compare') move(scenes.indexOf('price'))
}
jumpToFixes()
window.addEventListener('hashchange',jumpToFixes)

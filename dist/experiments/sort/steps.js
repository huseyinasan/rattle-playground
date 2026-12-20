;(function(root) {
  'use strict'
  const model = typeof module==='object' ? require('./lesson.js') : root.SortLesson
  const {sample,variants,inspect,count,values} = model
  const scenes = ['vanish','neighbors','length','copies','sort','coverage','cafe']
  const reports = model.report()
  const prices = xs => xs.length ? xs.map(n=>'$'+n).join(', ') : 'an empty list'
  function describe(step,input=sample,prediction,choice) {
    const scene = scenes[step]
    const base = {scene,seconds:[4,4,5,5,5,6,4][step]}
    if (scene==='coverage') {
      const [empty,copy,sorted] = reports.map(r=>r.counts)
      return {...base,reports,
        title:'All three pass. Which one sorts?',
        lead:`We tried all ${empty.total} lists of up to three prices using $0, $1 and $2. Every program passed every order check.`,
        explanation:`When we also count each price, returning nothing passes only ${empty.orderAndCopies} check. Copying a price passes ${copy.orderAndCopies}. Moving the original prices passes all ${sorted.orderAndCopies}.`,
        action:'Try a new example →'}
    }
    if (scene==='cafe') return {...base,
      title:'Did the café get your order right?',
      lead:'You ordered two teas and one coffee. The receipt lists coffee, coffee, tea. Three drinks, all in alphabetical order.',
      question:'Can you approve this receipt?'
    }
    const variant = variants[[0,0,1,1,2][step]]
    const run = inspect(step===0 ? sample : input,variant.program)
    const {output,sameCopies:kept} = run
    const data = {...base,...run,variant}
    const missing = values.find(n=>count(input,n)>count(output,n))
    const extra = values.find(n=>count(input,n)<count(output,n))
    const recap = 'You gave the app '+prices(input)+'. It returned '+prices(output)+'.'
    const rule = 'Keep every price as many times as it appeared, and put the prices in order.'
    switch (scene) {
      case 'vanish':
        return {...data,
          title:'Where did my prices go?',
          lead:'You ask a shopping app to sort '+prices(sample)+' from low to high. It returns an empty list.',
          question:'The check only looks for a price lower than the one before it. Does the empty list pass?'}
      case 'neighbors':
        return {...data,
          title:prediction==='fail'?'Surprisingly, it passes.':'The empty list passes.',
          lead:'A drop from $2 to $1 would break the rule. An empty list has no neighbors to compare.',
          explanation:input.length
            ? 'The app dropped every price in '+prices(input)+'. The check never asked how many prices came back.'
            : 'You started with an empty list. This is the one input where returning nothing is correct.',
          action:'Check the length too →'}
      case 'length':
        return {...data,
          title:input.length ? 'Same length. Same prices?' : 'Both lists are empty.',
          lead:recap,
          question:'The prices are in order and the length matches. Did the app keep every copy?'}
      case 'copies': {
        const right = choice ? (choice==='yes')===kept : null
        const reply = right===null ? '' : right?'Right. ':'Look again. '
        const tally = list => count(list,missing)
        return {...data,missing,extra,
          title:kept?'Every copy survived.':'One $'+missing+' price is missing.',
          lead:reply+(kept ? recap : 'The app replaced a $'+missing+' with another $'+extra+'. The length stayed the same.'),
          explanation:kept ? 'This input happens to work. Try $2, $1, $1 to see how copying the highest price can hide a mistake.'
            : 'Count the $'+missing+' prices. You started with '+tally(input)+' and got '+tally(output)+' back. The stronger rule catches the missing copy.',
          action:'Sort without replacing anything →'}
      }
      case 'sort':
        return {...data,
          title:'Move the prices. Keep every copy.',
          lead:rule,
          explanation:input.length ? recap+' Each price appears just as often as before.'
            : 'No prices in, no prices out. An empty list is the right answer here.',
          action:'Check all 40 lists →'}
    }
  }
  const api = {scenes,describe,reports}
  if (typeof module==='object') module.exports=api
  else root.SortSteps=api
})(globalThis)

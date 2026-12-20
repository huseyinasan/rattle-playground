;(function (root) {
  'use strict'
  const node = typeof module === 'object'
  const {variants,args,goal} = node ? require('./lesson.js') : root.BalanceLesson
  const engine = node ? require('../../playground/engine.js') : root.RattleSubset
  const programs = variants.map(v => engine.parse(v.code))
  const scenes = ['card','excluded','weak','exact','fixed','booking']
  const times = [4,4,5,4,5,4]
  const affordable = [args[0],3]

  function describe(step, pair, prediction) {
    const scene = scenes[step]
    const base = {scene,seconds:times[step]}
    if (scene === 'booking') return {...base,
      title:'The class is full.',
      lead:'You have 3 gym credits. Your booking fails, but the app takes a credit anyway.'
    }
    const [balance,price] = step === 0 ? args : pair
    const target = goal(balance,price)
    if (scene === 'card') return {...base,balance,price,
      title:'Your card was declined. Now what?',
      lead:`You have $${balance} on a gift card. You try to buy a book for $${price}. The store declines the purchase.`,
      question:'How much should be left on the card?'
    }
    const variant = variants[step-1]
    const {kind,result} = engine.run(programs[step-1],[balance,price])
    const approved = price<=balance
    const data = {...base,balance,price,approved,variant,target,result,kind}
    const summary = `You have $${balance}. The book costs $${price}.`
    const paid = `The purchase goes through. $${balance} − $${price} leaves $${target} on the card.`
    const missing = 'Try a price higher than the balance to see what happens on a decline.'
    const promise = 'If the sale goes through, subtract the price. If it fails, keep the full balance.'
    switch (scene) {
      case 'excluded': {
        const reply = prediction === 'keep' ? 'Right. ' : prediction === 'zero' ? 'No money changed hands. ' : ''
        return {...data,
          title:kind==='skip' ? 'This purchase gets skipped.' : 'This purchase gets checked.',
          lead:kind==='skip' ? reply+`You should still have $${target}. The check covers only purchases you can afford.` : summary,
          explanation:kind==='skip'
            ? `The price ($${price}) is above the balance ($${balance}). The checker skips this case, so we have no result to compare.`
            : paid+' '+missing,
          action:'Include declined purchases →'
        }
      }
      case 'weak':
        return {...data,
          title:result!==target ? `The check passes. You lose $${balance}.` : 'The check passes for this card.',
          lead:approved ? summary : `The app now sets the balance to $${result} when a purchase is declined.`,
          explanation:approved ? paid+' '+missing : balance===0
            ? 'Zero happens to be right on an empty card. Try a card with money on it.'
            : `The rule subtracts the price and stops at zero. It accepts $${result}, even though you bought nothing and should still have $${target}.`,
          action:'Protect the balance on a decline →'
        }
      case 'exact':
        return {...data,
          title:kind==='post' ? `Now the same $${result} fails.` : 'This balance meets the new rule.',
          lead:promise,
          explanation:kind==='post'
            ? `We changed only the check. The app still returns $${result}. The new rule catches the missing $${target}.`
            : approved ? paid+' '+missing : 'The balance started at $0, so returning $0 is correct here. Try a card with $5.',
          action:'Fix what the app returns →'
        }
      case 'fixed':
        return {...data,
          title:approved ? 'The card pays for the book.' : `Your $${result} stays on the card.`,
          lead:summary+' '+(approved ? 'The payment is approved.' : 'The payment is declined.'),
          explanation:approved ? paid : `The app returns the original balance of $${result}. A failed purchase costs you nothing.`,
          action:'Try a new example →'
        }
    }
  }
  const api = {scenes,describe,affordable}
  if (node) module.exports = api
  else root.BalanceSteps = api
})(globalThis)

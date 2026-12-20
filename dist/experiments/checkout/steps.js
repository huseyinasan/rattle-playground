// The contract changes before the register's implementation changes.
;(function (root) {
  'use strict'
  const node = typeof module === 'object'
  const lesson = node ? require('../../change.js') : root.ChangeReview
  const engine = node ? require('../../playground/engine.js') : root.RattleSubset
  const [exactOnly,limit,correct] = lesson.candidates
  const {strict} = lesson
  const programs = new Map([exactOnly,limit,correct,strict].map(c => [c,engine.parse(c.code)]))
  const scenes = ['pay','limit','exact','price','compare','delivery']
  const times = [4,4,4,5,4,4]

  function otherPrice([paid,price]) {
    const next = price >= 10 ? price-10 : price+10
    // Give an underpayment a contrasting receipt whenever the payment allows it.
    return [paid,paid > 0 && price >= paid ? Math.max(0,paid-10) : next]
  }

  function describe(step, args, {prediction, fix=1, original=args}={}) {
    const scene = scenes[step]
    const base = {scene,seconds:times[step]}
    if (scene === 'delivery') return {...base,
      title:'A delivery takes 90 minutes.',
      lead:'The shop promises delivery within 30 minutes. Its only check asks whether the trip took at least one minute.'
    }

    const [paid,price] = args
    const candidate = scene === 'compare' ? lesson.candidates[fix] : step < 2 ? limit : strict
    const {kind,result} = engine.run(programs.get(candidate),args)
    const due = lesson.goal(paid,price)
    const data = {...base,paid,price,due,candidate,kind,result}
    const reason = paid < price ? `You paid $${paid} toward a $${price} item. No change is due.`
      : paid === price ? `You paid the exact price of $${price}. No change is due.`
      : `You paid $${paid} for a $${price} item. You’re owed $${due}.`
    switch (scene) {
      case 'pay':
        return {...data,
          title:due ? `Where’s my $${due} in change?` : 'Is any change due?',
          lead:`You pay $${paid} for a $${price} item. The register gives you $${result} back.`,
          question:`The register only asks “Did I give back $${paid} or less?” Does $${result} pass?`
        }
      case 'limit':
        return {...data,
          title:(prediction === 'fail' ? 'Surprisingly, ' : 'Yes, ') + `$${result} passes the check.`,
          lead:`The check accepts any amount from $0 to $${paid}. It never looks at the price.`,
          explanation:reason + (due ? ` You got $${result}.` : ' On this receipt, the register is right.'),
          action:`Check for exactly $${due} →`
        }
      case 'exact':
        return {...data,
          title:kind === 'post' ? 'Now the check catches the mistake.' : 'This payment passes both checks.',
          lead:`Same receipt. Same $${result} back. This time the register asks “Did I give back exactly $${due}?”`,
          explanation:kind === 'post'
            ? `The new check spots the missing $${due}. The register still needs a way to calculate your change.`
            : reason + ' What if the price changes?',
          action:`Change the price to $${otherPrice(args)[1]} →`
        }
      case 'price': {
        const before = lesson.goal(...original)
        return {...data, before, previousPrice:original[1],
          title:'What if the price changes?',
          lead:`You still pay $${paid}. The price changes from $${original[1]} to $${price}.`,
          question:'Which fix would give the right change on every receipt?',
          explanation:before === due ? 'Neither payment has any excess. Both times, the change is $0.'
            : `The change goes from $${before} to $${due}. One fixed amount can’t cover both receipts.`
        }
      }
      case 'compare': {
        const skipped = kind === 'skip'
        const ok = result === due
        const title = skipped ? 'Fix A skips this receipt.'
          : ok ? `Fix ${candidate.id} gets this receipt right.` : `Fix ${candidate.id} leaves you $${due-result} short.`
        const explanation = [
          'A checks exact payments only. It skips every customer who needs change.',
          'B always gives back $0. That passes its limit, even when the customer is owed money.',
          'C returns the amount above the price. If you pay the exact price or less, you get $0 in change.'
        ][fix]
        return {...data,title,lead:reason,explanation,action:'Try a new example →'}
      }
    }
  }
  const api = {scenes, describe, otherPrice, strict}
  if (node) module.exports = api
  else root.CheckoutSteps = api
})(globalThis)

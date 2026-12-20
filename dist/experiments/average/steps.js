// One prompt per scene. Always use the interpreter for the program's actual result.
;(function (root) {
  'use strict'
  const node = typeof module === 'object'
  const {variants, goal} = node ? require('./lesson.js') : root.AverageLesson
  const {parse, run} = node ? require('../../playground/engine.js') : root.RattleSubset
  const programs = variants.map(v => parse(v.code))
  const scenes = ['spend', 'share', 'tighten', 'add', 'limit', 'halves', 'discount']
  const programIndex = [0, 0, 1, 2, 2, 3]
  const duration = [3, 5, 4, 5, 5, 6, 3]

  function describe(step, [a,b], prediction) {
    const scene = scenes[step]
    const base = {scene, seconds:duration[step]}
    if (scene === 'discount') return {
      ...base,
      title:'A shop promises 20% off.',
      lead:'At checkout, you get 0% off. The only rule is “never give more than 20% off.”'
    }

    const i = programIndex[step]
    const variant = variants[i]
    const outcome = run(programs[i], [a,b])
    const target = goal(a,b)
    const sum = a + b
    const data = {...base, variant, a, b, outcome, target}
    switch (scene) {
      case 'spend':
        return {...data,
          title:'Can a broken average pass every check?',
          lead:`You spent $${a} on Monday and $${b} on Tuesday. Your ad dashboard always reports $${outcome.result} a day.`,
          question:`The check allows any amount at or below the average. Does $${outcome.result} pass?`
        }
      case 'share': {
        const reply = prediction === 'fail' ? 'Surprisingly, ' : 'Yes, '
        const count = Math.abs(a-b)/2
        const from = a>b ? 'Monday to Tuesday' : 'Tuesday to Monday'
        const share = sum % 2
          ? `Split $${sum} equally and you get $${target}.50 a day. We round down to $${target}.`
          : count ? `Each dot is $1. Move ${count} ${count === 1 ? 'dot' : 'dots'} from ${from} to get $${target} per day.`
            : `Both days already have $${target}. That’s also the average.`
        return {...data,
          title:reply + `$${outcome.result} passes the check.`,
          lead:share,
          explanation:target === 0
            ? 'This time $0 is also the correct answer. Try $10 and $20 to see what the check misses.'
            : `The check accepts anything from $0 to $${target}. Only $${target} is correct.`,
          action:'Require the exact average →'
        }
      }
      case 'tighten':
        return {...data,
          title:outcome.kind === 'ok' ? 'Zero is right for these two days.' : 'Now the check catches the mistake.',
          lead:`Tighten the rule. Instead of allowing up to $${target}, require exactly $${target}.`,
          explanation:outcome.kind === 'ok'
            ? 'Both rules accept this result. The dashboard still returns $0 for every pair.'
            : `The dashboard still returns $${outcome.result}. It fails because the rule now accepts only $${target}.`,
          action:'Add first, then divide →'
        }
      case 'add':
      case 'limit': {
        const overflow = outcome.kind === 'range'
        const boundary = scene === 'limit'
        return {...data,
          title:overflow ? 'The sum is too big.' : boundary ? 'This sum still fits.' : 'Let’s fix the calculation.',
          lead:overflow || boundary
            ? 'This program uses one byte for each calculation. A byte can only hold whole numbers from 0 to 255.'
            : `Add $${a} and $${b}, then divide the total by two. Keep only whole dollars.`,
          explanation:overflow
            ? `The average is ${target}, which fits. But the sum reaches ${sum}. The program stops before it can divide. That’s called overflow.`
            : `$${sum} ÷ 2 = $${sum/2}.${sum % 2 ? ' Round down to $' + outcome.result + '.' : ''} The result passes.` +
              (boundary ? ' What if we never had to store the sum?' : ' What happens with bigger numbers?'),
          action:boundary ? 'Divide each number first →' : 'Try ' + variants[overflow ? 0 : 2].args.join(' and ') + ' →'
        }
      }
      case 'halves': {
        const halves = a%2 + b%2
        const subtotal = Math.floor(a/2) + Math.floor(b/2)
        return {...data, halves, subtotal,
          title:['Both numbers split evenly.', 'One half is left over.', 'Two halves make a whole.'][halves],
          lead:`Halve ${a} and ${b} separately. The whole parts add up to ${subtotal}.`,
          explanation:[
            `Nothing is left over. The result is ${outcome.result}. Try two odd numbers to see why halves matter.`,
            `A single half rounds down. The result stays at ${outcome.result}.`,
            `Dropping both halves would leave us one short. Together they add 1, giving us ${outcome.result}.`
          ][halves] + ' It works for all 65,536 pairs from 0 to 255.',
          action:'Try a new example →'
        }
      }
    }
  }
  const api = {scenes, describe}
  if (node) module.exports = api
  else root.AverageSteps = api
})(globalThis)

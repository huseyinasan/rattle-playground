;(function (root) {
  'use strict'
  const node = typeof module === 'object'
  const {variants,goal,limit} = node ? require('./lesson.js') : root.CounterLesson
  const analyze = node ? require('../../compare.js') : root.compareInputs
  const reports = variants.map(v => analyze(v,goal))
  const scenes = ['ticket','overflow','guard','coverage','returns']
  const times = [4,4,4,5,4]
  function describe(step, value, prediction) {
    const scene = scenes[step]
    const base = {scene,seconds:times[step]}
    if (scene === 'returns') return {...base,
      title:'Can you return it on day 30?',
      lead:'A shop promises returns through day 30. Its tests cover days 1 to 29. Every test passes.'
    }
    if (scene === 'coverage') {
      const [before,after] = reports.map(r => r.counts)
      return {...base, reports, before, after,
        title:'What happened to the error?',
        lead:`Each square is a starting count. Watch the bottom right square as the check stops covering ${limit}.`,
        explanation:`Both versions pass ${after.match} checks. The one error became a skipped input. The app still needs to stop sales at the limit or use a larger counter.`,
        action:'Try a new example →'
      }
    }
    const n = scene === 'ticket' ? limit-1 : value
    const report = reports[scene === 'guard' ? 1 : 0]
    const run = report.inspect(n)
    const data = {...base,n,report,...run}
    if (scene === 'ticket') return {...data,
      title:'What happens after ticket 255?',
      lead:`Your ticket counter can show numbers from 0 to ${limit}. One sale takes it from ${n} to ${run.result}.`,
      question:`Another ticket sells. Can this counter show ${goal(run.result)}?`
    }
    const fits = run.state === 'match'
    if (scene === 'overflow') {
      const reply = prediction === 'no' ? 'You’re right. ' : ''
      return {...data,
        title:fits ? 'This ticket fits.' : `${reply}${run.goal} won’t fit.`,
        lead:'This counter uses one byte. It has 256 possible values. Counting from zero makes 255 the last one.',
        explanation:fits
          ? `${n} + 1 = ${run.result}. Try starting at ${limit} to find the first number that won’t fit.`
          : `${n} + 1 = ${run.goal}. The program stops without returning a number. This is called overflow.`,
        action:'Check only counts below 255 →'
      }
    }
    return {...data,
      title:fits ? 'This count is still allowed.' : 'The checker skips 255.',
      lead:'We told the checker to look only at starting counts below 255. The calculation still adds one.',
      explanation:fits
        ? `${n} is below 255, so the check runs and returns ${run.result}. The rule applies to the starting count. The result can still reach 255.`
        : 'The check stops before adding one. It tells us nothing about the next sale at 255.',
      action:'Compare all 256 starting counts →'
    }
  }
  const api = {scenes,describe,reports}
  if (node) module.exports = api
  else root.CounterSteps = api
})(globalThis)

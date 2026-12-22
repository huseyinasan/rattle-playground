// Optional WebMCP. These tools never read the editor, storage, address bar or network.
;(function () {
  'use strict'
  const context = document.modelContext || navigator.modelContext
  if (typeof context?.registerTool !== 'function') return
  const byte = {type:'integer',minimum:0,maximum:255}
  function pair(a,b) {
    if (![a,b].every(n=>Number.isInteger(n)&&n>=0&&n<=255)) throw new RangeError('Use two bytes.')
    return [a,b]
  }
  function expose(name, description, properties, required, run) {
    const tool = {
      name, description,
      annotations:{readOnlyHint:true,consequentialHint:false,untrustedContentHint:true},
      inputSchema:{type:'object',properties,required,additionalProperties:false},
      async execute(input, options) {
        if (!input || typeof input!=='object' || Array.isArray(input) ||
            !required.every(key=>Object.hasOwn(input,key)) ||
            Object.keys(input).some(key=>!Object.hasOwn(properties,key))) {
          throw new TypeError('Supply only the fields listed for this tool.')
        }
        return run(input,options)
      }
    }
    // An unavailable experimental API must never break the lesson.
    try { Promise.resolve(context.registerTool(tool)).catch(() => {}) } catch {}
  }
  const scope = {version:1,scope:'finite-rattle-subset',formalProof:false}
  if (globalThis.ChangeReview) {
    let checkout
    expose('compare_rattle_change', 'Compare the three checkout fixes on whole-dollar amounts.',
      {paid:byte, price:byte}, ['paid','price'], async ({paid,price}) => {
        const args = pair(paid,price)
        // The landing page can expose this tool without initializing the interactive checkout.
        checkout ??= typeof reviews!=='undefined' && Array.isArray(reviews)
          ? reviews : ChangeReview.candidates.map(ChangeReview.analyze)
        const fixes = checkout.map(({candidate,inspect})=>({id:candidate.id,...inspect(...args)}))
        return {...scope,args,fixes}
      })
  }
  if (globalThis.ScoreReview) {
    let scores
    expose('compare_rattle_scores',
      'Compare the three high score fixes on two bytes. Each outcome separates a contract check from the game goal.',
      {previous:byte, incoming:byte}, ['previous','incoming'], async ({previous,incoming}) => {
        const args = pair(previous,incoming)
        scores ??= ScoreReview.candidates.map(ScoreReview.analyze)
        const fixes = scores.map(({candidate,inspect}) => ({
          id: candidate.id, ...inspect(...args)
        }))
        return {...scope,args,fixes}
      })
  }
  if (globalThis.RattleReport) {
    let running = false
    expose('check_rattle_source',
      'Check one supplied Rattle subset function locally. Enumerates eligible byte inputs or returns literal console output. Use only source you are authorized to share.',
      {source:{type:'string',minLength:1,maxLength:RattleSubset.MAX_SOURCE},
        args:{type:'array',items:byte,maxItems:2,description:'Optional sample, one byte per parameter.'}},
      ['source'], async ({source,args}, {signal} = {}) => {
        if (running || signal?.aborted) throw new Error('Check unavailable or cancelled.')
        running = true
        try {
          return await RattleReport.checkSource(source,args,null,()=>signal?.aborted)
        } catch (err) {
          return {...scope,status:'error',position:Number.isInteger(err.pos)?err.pos:undefined,
            error:err instanceof RattleReport.InvalidInput?err.message:'Unsupported source or interpreter limit.'}
        } finally { running = false }
      })
  }
})()

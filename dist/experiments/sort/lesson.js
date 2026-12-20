// A conceptual JavaScript model. List operations are outside the Rattle interpreter.
;(function (root) {
  'use strict'
  const values = [0,1,2]
  const maxLength = 3
  const sample = [2,1,1]
  const scope = 'This is a conceptual JavaScript model. The Try Rattle interpreter does not support lists. These finite checks produce no formal proof.'
  const domain = 'All lists of length 0 through 3 made from 0, 1 and 2. Repeats are allowed.'
  function lists(prefix=[]) {
    if (prefix.length===maxLength) return [prefix]
    return [prefix,...values.flatMap(n=>lists([...prefix,n]))]
  }
  const inputs = lists()

  // Three proposed implementations. The middle one keeps the length but
  // overwrites the next-to-last price with another copy of the largest.
  function discard() {
    return []
  }
  function overwrite(input) {
    const out = [...input].sort((a,b)=>a-b)
    if (out.length>1) out[out.length-2] = out[out.length-1]
    return out
  }
  function sortPrices(input) {
    return [...input].sort((a,b)=>a-b)
  }

  function ordered(output) {
    return output.every((n,i)=>i===0 || output[i-1]<=n)
  }
  function count(list,n) {
    return list.filter(value=>value===n).length
  }
  function sameCopies(input,output) {
    return input.length===output.length &&
      input.every(n=>count(input,n)===count(output,n))
  }
  // Independent goal: rebuild a low-to-high list from each price's original copies.
  function goal(input) {
    return values.flatMap(n=>input.filter(price=>price===n))
  }
  function inspect(input,program) {
    const output = program(input)
    const expected = goal(input)
    const matches = output.length===expected.length && expected.every((n,i)=>output[i]===n)
    return {input,output,expected,ordered:ordered(output),sameLength:input.length===output.length,
      sameCopies:sameCopies(input,output),matches}
  }

  const variants = [
    {id:'sort-empty',title:'Return an empty list',program:discard},
    {id:'sort-overwrite',title:'Copy the highest price over its neighbor',program:overwrite},
    {id:'sort-preserve',title:'Reorder the original prices',program:sortPrices}
  ]
  function report() {
    return variants.map(({id,title,program})=>{
      const cases = inputs.map(input=>inspect(input,program))
      const total = cases.length
      const order = cases.filter(c=>c.ordered).length
      const orderAndLength = cases.filter(c=>c.ordered && c.sameLength).length
      const orderAndCopies = cases.filter(c=>c.ordered && c.sameCopies).length
      const correct = cases.filter(c=>c.matches).length
      return {id,title,source:program.toString(),sample:inspect(sample,program),
        counts:{total,order,orderAndLength,orderAndCopies,correct},cases}
    })
  }
  const checks = [ordered,count,sameCopies].map(fn=>fn.toString()).join('\n\n')
  const api = {sample,values,maxLength,scope,domain,inputs,variants,checks,report,inspect,ordered,count,sameCopies,goal}
  if (typeof module==='object') module.exports=api
  else root.SortLesson=api
})(globalThis)

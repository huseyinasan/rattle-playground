// The two programs differ only in which starting values callers may supply.
;(function (root) {
  'use strict'
  const rule = 'Count one more ticket, including when the starting count is 255.'
  const goal = n => n + 1
  const limit = 255
  const guard = 'n < ' + limit
  function variant(id,title,description,restricted) {
    const condition = restricted ? '    requires { ' + guard + ' }\n' : ''
    const code = `#[total]
pub fn next(n: u8) -> u8
${condition}    ensures { result ≡ n + 1 }
{
    n + 1
}`
    return {id,title,description,code,args:[limit]}
  }
  const variants = [
    variant('counter-full','Add one to any byte',
      'Try one more ticket at every starting count from 0 through 255.',false),
    variant('counter-guarded','Require a starting count below 255',
      'Keep the calculation and its promise. Only the permitted starting counts change.',true)
  ]
  const api = {variants,rule,goal,limit}
  if (typeof module === 'object') module.exports = api
  else root.CounterLesson = api
})(globalThis)

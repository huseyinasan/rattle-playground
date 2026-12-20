// Reuse the editor's restricted example. The other three versions admit every pair.
;(function (root) {
  'use strict'
  const node = typeof module === 'object'
  const library = node ? require('../../playground/examples.js') : examples
  const restricted = library.find(item => item.id === 'spend')
  const args = [5,8]
  const rule = 'Deduct the price on approval. Leave the entire balance unchanged on a decline.'
  const goal = (balance,price) => price > balance ? balance : balance-price
  const full = '(price ≤ balance → result + price ≡ balance) × (balance < price → result ≡ balance)'
  function spend(promise,decline) {
    return `#[total]
pub fn spend(balance: u8, price: u8) -> u8
    ensures { ${promise} }
{
    if price <= balance {
        balance - price
    } else {
        ${decline}
    }
}`
  }
  const variants = [
    {id:'balance-restricted',title:'Check only purchases you can afford',args,
      description:'The original rule excludes every price above the card balance.',
      code:restricted.code},
    {id:'balance-weak',title:'Include declines with a subtraction rule',args,
      description:'The code returns zero on a decline. Subtraction in this contract stops at zero, so the check accepts it.',
      code:spend('result ≡ balance - price','0')},
    {id:'balance-exact',title:'Require the original balance on a decline',args,
      description:'Keep returning zero on a decline. Change only the promise to protect the balance.',
      code:spend(full,'0')},
    {id:'balance-safe',title:'Keep the money on the card',args,
      description:'Keep the stronger promise. Return the original balance when the price is too high.',
      code:spend(full,'balance')}
  ]
  const api = {variants,args,goal,rule}
  if (node) module.exports = api
  else root.BalanceLesson = api
})(globalThis)

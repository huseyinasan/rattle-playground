// Whole-dollar toy checkout. A short payment produces no change.
;(function (root) {
  'use strict'
  const compare = typeof module === 'object' ? require('./compare.js') : root.comparePairs
  const args = [100,70]
  const rule = 'Return the excess payment, or zero if there is no excess.'
  const goal = (paid,price) => Math.max(0,paid-price)
  const exact = 'result ≡ paid - price'
  const candidates = [
    {
      id:'A', label:'Only check exact payments',
      requires:'Only when the customer pays the exact price.',
      ensures:'Return the exact change.', body:'Always give back $0.',
      verdict:'A skips anyone who needs change.',
      reason:'When you pay the exact price, zero is right. Every payment above the price is outside this check.',
      pre:'paid ≡ price', post:exact, calculation:'0'
    },
    {
      id:'B', label:'Set a limit on change',
      requires:'Any payment and price from $0 to $255.',
      ensures:'Never give back more than the customer paid.', body:'Always give back $0.',
      verdict:'B passes even when you lose money.',
      reason:'Giving back zero always stays under the limit. The rule never says the cashier has to return every extra dollar.',
      post:'result ≤ paid', calculation:'0'
    },
    {
      id:'C', label:'Give back the difference',
      requires:'Any payment and price from $0 to $255.',
      ensures:'Return every dollar above the price. Otherwise give back $0 in change.',
      body:'If the payment covers the price, subtract the price. Otherwise return $0.',
      verdict:'C gives the right change.',
      reason:'The rule specifies the exact amount. The program checks that the payment covers the price before subtracting, so the result never goes below zero.',
      post:exact, calculation:'if price <= paid { paid - price } else { 0 }'
    }
  ]
  for (const c of candidates) {
    c.code = `#[total]
pub fn change(paid: u8, price: u8) -> u8
    ${c.pre ? 'requires { ' + c.pre + ' }\n    ' : ''}ensures { ${c.post} }
{
    ${c.calculation}
}`
  }
  // The review's intermediate step is not a fourth candidate fix.
  const [,limit,correct] = candidates
  const strict = {
    ...limit, id:'strict', label:'Exact check, unchanged register',
    post:correct.post, ensures:correct.ensures,
    verdict:'The exact rule exposes missing change.',
    reason:'Keep the register returning zero. Change only its promise to require every dollar above the price.',
    code:limit.code.replace(limit.post,correct.post)
  }
  const analyze = candidate => compare(candidate,goal)
  const api = {candidates, strict, args, goal, rule, analyze}
  if (typeof module === 'object') module.exports = api
  else root.ChangeReview = api
})(globalThis)

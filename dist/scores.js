// Each candidate has its own contract. The game supplies an independent rule.
;(function (root) {
  'use strict'
  const comparePairs = typeof module === 'object' ? require('./compare.js') : root.comparePairs
  const candidates = [
    {
      id: 'A',
      label: 'Narrow the inputs',
      requires: 'Only consider rounds where the new score is at most the old record.',
      ensures: 'Keep the higher score.',
      body: 'Keep the old record.',
      code: `#[total]
pub fn best(a: u8, b: u8) -> u8
    requires { b ≤ a }
    ensures { result ≡ max a b }
{
    a
}`
    },
    {
      id: 'B',
      label: 'Change the promise',
      requires: 'Accept every pair of scores.',
      ensures: 'The saved score must never fall below the old record.',
      body: 'Keep the old record.',
      code: `#[total]
pub fn best(a: u8, b: u8) -> u8
    ensures { a ≤ result }
{
    a
}`
    },
    {
      id: 'C',
      label: 'Change the calculation',
      requires: 'Accept every pair of scores.',
      ensures: 'Keep the higher score.',
      body: 'Compare both scores and save the larger one.',
      code: `#[total]
pub fn best(a: u8, b: u8) -> u8
    ensures { result ≡ max a b }
{
    if a < b { b } else { a }
}`
    }
  ]
  const analyze = candidate => comparePairs(candidate, Math.max)
  const api = {candidates, analyze}
  if (typeof module === 'object') module.exports = api
  else root.ScoreReview = api
})(globalThis)

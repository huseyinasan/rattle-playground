// These four programs are shared by the lesson, catalog and offline checker.
;(function (root) {
  'use strict'
  const exact = 'result ≡ (a + b) / 2'
  const initial = [10, 20]
  const boundary = [255, 255]
  const rule = 'Return the average rounded down.'
  const goal = (a, b) => Math.floor((a + b) / 2)

  function variant(id, title, description, args, clause, body) {
    const code = `#[total]
pub fn average(a: u8, b: u8) -> u8
    ensures { ${clause} }
{
    ${body}
}`
    return {id, title, description, args, clause, body, code}
  }

  const variants = [
    variant('average-weak', 'Average with an upper bound',
      'Always return zero. The promise only puts a ceiling on the answer.',
      initial, 'result * 2 ≤ a + b', '0'),
    variant('average-exact', 'Average with an exact promise',
      'Keep returning zero. Now the answer must equal the average rounded down.',
      initial, exact, '0'),
    variant('average-naive', 'Average by adding first',
      'Add the inputs before dividing by two. The sum must fit in one byte.',
      boundary, exact, '(a + b) / 2'),
    variant('average-safe', 'Average by halving first',
      'Halve each input first. Two odd inputs each leave a half, which together add one whole unit.',
      boundary, exact, 'a / 2 + b / 2 + (a % 2 + b % 2) / 2')
  ]

  const api = {variants, goal, rule}
  if (typeof module === 'object') module.exports = api
  else root.AverageLesson = api
})(globalThis)

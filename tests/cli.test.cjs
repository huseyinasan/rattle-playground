const {test} = require('node:test')
const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')
const cli = require.resolve('../scripts/check.cjs')
const {ids, checkExample} = require(cli)

function check(args, input = '', expectedExit = 0) {
  const run = spawnSync(process.execPath, [cli, ...args], {input, encoding: 'utf8', timeout: 8000})
  assert.equal(run.error, undefined)
  assert.equal(run.status, expectedExit, run.stdout + run.stderr)
  assert.equal(run.stderr, '')
  assert.equal(run.stdout.trim().split('\n').length, 1)
  const result = JSON.parse(run.stdout)
  assert.equal(result.version, 1)
  assert.equal(result.formalProof, false)
  assert.equal(result.scope, 'finite-rattle-subset')
  if (expectedExit !== 0) assert.equal(result.status, 'error')
  return result
}

test('agent CLI lists the public catalog and uses the same reports as the build', async () => {
  assert.deepEqual(check(['--list']).ids, ids)
  assert.deepEqual(ids, ['max','spend','distance','half','broken','double','hello',
    'score-a','score-b','score-c','average-weak','average-exact','average-naive','average-safe','change-a','change-b','change-c',
    'counter-full','counter-guarded',
    'balance-restricted','balance-weak','balance-exact','balance-safe','checkout-exact'])
  const report = check(['--example', 'max', '--args', '[0,255]'])
  assert.deepEqual(report, await checkExample('max', [0,255]))
  assert.equal(report.sample.result, 255)
  assert.equal(report.counts.passed, 65536)
  assert.equal(report.status, 'passed')
})

test('contract checks preserve first counterexamples and distinguish arithmetic failure', () => {
  const broken = check(['--example', 'broken'])
  assert.equal(broken.status, 'failed')
  assert.equal(broken.counts.wrong, 32640)
  assert.deepEqual(broken.firstFailure, {args: [0,1], kind: 'post', result: 0, expected: 1})
  const twice = check(['--example', 'double', '--args', '[127]'])
  assert.equal(twice.sample.result, 254)
  assert.equal(twice.counts.unsafe, 128)
  assert.deepEqual(twice.firstFailure, {args: [128], kind: 'range'})
})

test('passing a weak contract can miss the goal and exclusions have no result', () => {
  const weak = check(['--example', 'score-b'])
  assert.equal(weak.status, 'passed')
  assert.equal(weak.counts.passed, 65536)
  assert.equal(weak.goal.counts.mismatch, 32640)
  assert.deepEqual(weak.goal.sample, {state: 'mismatch', goal: 180, result: 42})
  const narrow = check(['--example', 'score-a'])
  assert.equal(narrow.counts.skipped, 32640)
  assert.equal(narrow.goal.sample.state, 'excluded')
  assert.deepEqual(narrow.sample, {args: [42,180], kind: 'skip'})
})

test('literal output and inconclusive checks never return passed status', () => {
  const hello = check(['--example', 'hello', '--args', '[]'])
  assert.equal(hello.status, 'output')
  assert.equal(hello.counts, null)
  assert.deepEqual(hello.sample, {args: [], output: ['Hello, world!']})
  const plain = check(['--stdin'], 'fn f(x:u8)->u8 { x }')
  assert.equal(plain.status, 'no-postcondition')
  assert.deepEqual(plain.sample.args, [0])
  const empty = check(['--stdin'], 'fn f(x:u8)->u8 requires { x > 255 } ensures { result ≡ 0 } { x }')
  assert.equal(empty.status, 'no-eligible-inputs')
  assert.equal(empty.counts.skipped, 256)
  assert.equal(empty.firstFailure, null)
})

test('stdin accepts UTF-8 and does not reflect comments or unsupported tokens', () => {
  const code = 'fn f(x:u8)->u8 ensures { result ≡ x // PRIVATE_TOKEN\n } { 0 }'
  const custom = check(['--stdin', '--args', '[7]'], code)
  assert.equal(custom.exampleId, null)
  assert.equal(custom.sample.expected, 7)
  assert.equal(custom.counts.failed, 255)
  assert.doesNotMatch(JSON.stringify(custom), /PRIVATE_TOKEN/)
  for (const bad of ['fn f(x:u8)->u8 { PRIVATE_TOKEN }', Buffer.from([0xff]), ' '.repeat(8193), 'x'.repeat(32768)]) {
    assert.doesNotMatch(JSON.stringify(check(['--stdin'], bad, 2)), /PRIVATE_TOKEN/)
  }
})

test('the agent interface rejects ambiguous modes, invalid IDs and invalid argument values', async () => {
  for (const flags of [[], ['--example', 'unknown'], ['--stdin', '--example', 'max'], ['--list', '--list'],
    ['--example', 'max', '--args', '[0,256]'], ['--example', 'max', '--args', '[2]'],
    ['--example', 'max', '--args', 'null'], ['--example', 'max', '--args', 'wrong']]) check(flags, '', 2)
  await assert.rejects(checkExample('max', [0, 0.5]))
})

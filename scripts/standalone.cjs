'use strict'
const fs = require('node:fs')
const path = require('node:path')
const read = name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8')
// Wrap only the project's own trusted modules at build time. No dynamic code loading.
module.exports = function standalone() {
  const modules = [
    ['bundledEngine','playground/engine.js'],
    ['examples','playground/examples.js'],
    ['pairReview','compare.js'],
    ['review','scores.js'],
    ['checkout','change.js'],
    ['averageLesson','experiments/average/lesson.js'],
    ['counterLesson','experiments/counter/lesson.js'],
    ['balanceLesson','experiments/balance/lesson.js'],
    ['report','playground/report.js']
  ]
  const bundled = modules.map(([name,filename])=>{
    const js = read('dist/'+filename)
      .replaceAll("require('./playground/engine.js')","bundledEngine")
      .replaceAll("require('./engine.js')","bundledEngine")
      .replaceAll("require('./compare.js')","pairReview")
      .replaceAll("require('../../playground/examples.js')","examples")
    return `const ${name} = (function (module) {\n${js}\nreturn module.exports\n})({exports:{}})\n`
  })
  const cli = read('scripts/check.cjs')
    .replace("const engine = require('../dist/playground/engine.js')","const engine = bundledEngine")
    .replace("const examples = require('../dist/playground/examples.js')",'')
    .replace("require('../dist/scores.js')",'review')
    .replace("require('../dist/change.js')",'checkout')
    .replace("require('../dist/compare.js')",'pairReview')
    .replace("require('../dist/experiments/average/lesson.js')",'averageLesson')
    .replace("require('../dist/experiments/counter/lesson.js')",'counterLesson')
    .replace("require('../dist/experiments/balance/lesson.js')",'balanceLesson')
    .replace("require('../dist/playground/report.js')",'report')
  const body = ["'use strict'",'// Try Rattle | Offline checker for Node.js 20+ | Apache-2.0',
    '// Run node tryrattle-check.cjs --list for the example IDs. No installation required.',
    ...bundled,cli,read('LICENSE').split('\n').map(line=>'// '+line).join('\n')].join('\n')
  if (/require\(['"]\./.test(body)) throw Error('Unbundled local dependency in offline checker')
  return body+'\n'
}

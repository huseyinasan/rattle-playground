'use strict'
// Local only. Snapshot the exact approved site files outside dist, never a repository tree.
const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const {render} = require('./build.cjs')
const root = path.resolve(__dirname,'..')
const sha = data => createHash('sha256').update(data).digest('hex')
const authored = [
  'site.css','experiments/illustrations.svg','fonts/LICENSE.txt',
  ...['AlfaSlabOne-Regular','FiraSans-Regular','FiraSans-SemiBold','FiraSans-ExtraBold'].map(f=>'fonts/'+f+'.latin.woff2'),
  '404.html','change.js','compare.js','local-links.js','review.css','review.js','scores.js',
  'experiments/guide.js','experiments/guide.css',
  'experiments/checkout/art.js','experiments/checkout/checkout.css','experiments/checkout/steps.js',
  ...['agent.js','app.js','editor-licenses.txt','editor.js','engine.js','examples.js','logo.svg','report.js','style.css']
    .map(file=>'playground/'+file),
  ...['average','balance','counter','sort'].flatMap(dir=>
    ['art.js','lesson.js','steps.js',dir+'.css',dir+'.js'].map(file=>'experiments/'+dir+'/'+file))
]

function checkNames(names,expected) {
  const found = new Set(names)
  for (const file of found) if (!expected.has(file)) throw Error('Unexpected release file: '+file)
  for (const file of expected) if (!found.has(file)) throw Error('Missing release file: '+file)
}
function filesIn(dir,prefix='') {
  if (fs.lstatSync(dir).isSymbolicLink()) throw Error('Directory link in site')
  const names = []
  for (const item of fs.readdirSync(dir,{withFileTypes:true})) {
    const name = prefix + item.name
    if (item.isDirectory()) names.push(...filesIn(path.join(dir,item.name),name+'/'))
    else if (item.isFile()) names.push(name)
    else throw Error('Non-regular entry in release: '+name)
  }
  return names.sort()
}
function inspect(name,data) {
  if (!data.length) throw Error('Empty file: '+name)
  const text = data.toString()
  const credential = /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b|\b(?:CLOUDFLARE_API_TOKEN|CLOUDFLARE_API_KEY|GITHUB_TOKEN|GH_TOKEN)\b["']?\s*[:=]\s*["']?[A-Za-z0-9_-]{20,}/
  if (/CODEX_HANDOFF|\.private\/|\/Users\/|127\.0\.0\.1|localhost|BEGIN [A-Z ]*PRIVATE KEY/.test(text) || credential.test(text)) {
    throw Error('Private or local reference in '+name)
  }
  if (name.endsWith('.html') && /<(?:script|iframe|img|link\s+rel="stylesheet")\b[^>]*(?:src|href)=["'](?:https?:)?\/\//i.test(text)) {
    throw Error('External page dependency in '+name)
  }
  if (name.endsWith('.css') && /@import\b|url\(\s*["']?(?:https?:)?\/\//i.test(text)) {
    throw Error('External stylesheet dependency or import in '+name)
  }
  if (name.endsWith('.html') && /<[^>]+\son[a-z]+\s*=/i.test(text)) {
    throw Error('Inline event handler in '+name)
  }
}
function manifest(dir,generated) {
  const names = filesIn(dir)
  checkNames(names,new Set([...authored,...Array.from(generated.keys(),s=>s.slice(1))]))
  const files = names.map(file=>{
    const data = fs.readFileSync(path.join(dir,file))
    inspect(file,data)
    if (generated.has('/'+file) && data.toString()!==generated.get('/'+file)) throw Error('Stale asset: '+file)
    return {file,bytes:data.length,sha256:sha(data)}
  })
  return {id:sha(JSON.stringify(files)),files}
}
function snapshot(source,destination,generated,release) {
  const dir = path.join(destination,release.id.slice(0,16))
  const copy = path.join(dir,'dist')
  const index = path.join(dir,'manifest.json')
  const expected = JSON.stringify(release,null,2)+'\n'
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir,{recursive:true})
    for (const {file} of release.files) {
      const target = path.join(copy,file)
      fs.mkdirSync(path.dirname(target),{recursive:true})
      fs.copyFileSync(path.join(source,file),target,fs.constants.COPYFILE_EXCL)
    }
    fs.writeFileSync(index,expected,{flag:'wx'})
  }
  if (manifest(copy,generated).id!==release.id || fs.readFileSync(index,'utf8')!==expected) {
    throw Error('Snapshot differs from the reviewed build. Existing files left untouched.')
  }
  return dir
}
async function main() {
  if (process.argv.length>3 || (process.argv[2] && process.argv[2]!=='--prepare')) throw Error('Only --prepare is supported.')
  const generated = await render()
  const dir = path.join(root,'dist')
  const release = manifest(dir,generated)
  console.log(release.files.length+' checked files · '+release.files.reduce((n,f)=>n+f.bytes,0)+' bytes')
  console.log('Manifest SHA-256 '+release.id)
  if (process.argv[2]==='--prepare') {
    const dest = snapshot(dir,path.join(root,'.private','mission-06'),generated,release)
    console.log('Local candidate verified at '+path.relative(root,dest)+'/dist/')
  }
}
module.exports = {checkNames,inspect,manifest,snapshot}
if (require.main===module) main().catch(e=>{console.error(e.message);process.exitCode=1})

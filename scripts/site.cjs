'use strict'
// Shared, static navigation. All routes are relative so a local copy also works.
const repository = 'https://github.com/huseyinasan/rattle-playground'
const contact = 'hello@tryrattle.org'
const checkoutPath = '/experiments/checkout/'
const lessons = [
  ['checkout','Checkout','Can you get no change and still pass the check?', 'Find the missing $30'],
  ['average','Average','How can two valid numbers overflow when you add them?', 'Fix the average'],
  ['counter','Tickets','What happens when the counter tries to go past 255?', 'Take a ticket'],
  ['balance','Gift card','Should a declined purchase ever change your balance?', 'Check the balance'],
  ['sort','Sorting','Can a sorted list lose a price? Try a small JavaScript model.', 'Sort the prices']
]
const navigation = [
  ['Learn','learn/'], ['Playground','playground/'], ['Experiments','#experiments'],
  ['Rattle vs Rust','learn/rattle-vs-rust/'], ['For Agents','agents/'], ['GitHub',repository], ['About','about/']
]
function rel(p) { return '../'.repeat(p.path.split('/').filter(Boolean).length) || './' }
function nav(p) {
  const base=rel(p)
  const logoTheme=p.path==='/' || p.path==='/learn/' ? '#light' : ''
  const links=navigation.map(([label,url])=>{
    const current=url==='#experiments' ? p.path.startsWith('/experiments/') :
      url==='learn/' ? p.path.startsWith('/learn/') && !p.path.endsWith('/rattle-vs-rust/') : p.path==='/'+url
    const href=url===repository ? url : url.startsWith('#') && p.path==='/' ? url : base+url
    return `<a href="${href}"${current?' aria-current="location"':''}>${label}</a>`
  }).join('')
  return `<header class="mast">
<a class="brand" href="${base}" aria-label="Try Rattle home"><img src="${base}playground/logo.svg${logoTheme}" alt="" width="59" height="59">${p.path==='/'?'':'Try Rattle'}</a>
<nav aria-label="Main">${links}</nav>
</header>`
}
function footer(p) {
  const base=rel(p)
  return `<footer class="site-end"><div class="measure">
  <div class="columns">
    <div><h2>Learn Rattle</h2>
    <a href="${base}learn/">Learning guide</a>
    <a href="${base}#experiments">All experiments</a>
    <a href="${base}playground/">Playground</a>
    <a href="${base}learn/rattle-vs-rust/">Rattle vs Rust</a></div>
    <div><h2>For agents</h2><a href="${base}agents/">Agent guide</a>
    <a href="index.md">This page in Markdown</a>
    <a href="${base}llms.txt">LLM index</a>
    <a href="${base}api/v1/index.json">Example data</a></div>
    <div><h2>Project</h2><a href="${base}about/">About, privacy &amp; licenses</a>
    <a href="${repository}">Try Rattle on GitHub</a>
    <a href="${repository}/issues">Report an issue</a>
    <a href="mailto:${contact}">${contact}</a></div>
  </div>
  <p>Try Rattle is an independent open-source project. Unaffiliated with Anthropic.</p>
</div></footer>`
}
function landing(p,head,body) {
  const base = rel(p)
  const tools = p.path==='/' ? ['playground/engine','compare','change','scores','playground/agent'] : []
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head(p)}
<link rel="icon" href="${base}playground/logo.svg">
<link rel="stylesheet" href="${base}review.css">
<link rel="stylesheet" href="${base}site.css">
${[...tools,'local-links'].map(file=>`<script defer src="${base}${file}.js"></script>`).join('\n')}
</head>
<body class="landing">
${nav(p)}
<main>${body}</main>
${footer(p)}
</body>
</html>
`
}

function row(items) {
  return '<div class="columns">'+items.map(([heading,summary,label,url])=>
    `<div><h3>${heading}</h3><p>${summary}</p>${url?`<a class="go" href="${url}">${label}</a>`:''}</div>`
  ).join('\n')+'</div>'
}
const benefits=[
  ['Clarity','Write down what a program must do. At a checkout, the rule can say exactly how much change a customer should get.'],
  ['Verification','Rattle lets you prove that code follows a written rule. Here, you can test small examples in your browser and see which inputs break a rule.'],
  ['Judgment','Even a perfect proof can miss your goal. Change the rule, keep the code the same and see how a passing check can hide a mistake.']
]
const paths=[
  ['Read the guide','Meet Rattle through a small example. See how one line states what a function promises.','Learn Rattle','learn/'],
  ['Use an AI agent','Give your agent an example to review. Compare its answer with the source and the results for every input.','For agents','agents/'],
  ['Contribute','Improve an explanation, add a test or suggest a better example. Small contributions are welcome.','View on GitHub',repository]
]
function home({p,head,question,premise,sprite,evidence}) {
  const items=lessons.map(([id,title,description,label])=>{
    // Inline the artwork to keep local file copies and script-free readers working.
    const drawing = sprite.match(new RegExp('<symbol[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</symbol>'))
    if (!drawing) throw Error('Missing artwork for '+id)
    return `<div><svg viewBox="0 0 128 108" aria-hidden="true" focusable="false">${drawing[1]}</svg>
    <h3>${title}</h3><p>${description}</p><a class="go" href="./experiments/${id}/">${label}</a></div>`
  }).join('\n')
  return landing(p,head,`<div class="measure hero">
  <div><h1>Try Rattle</h1><p>Learn Rattle by testing the rules<br class="wide-break"> behind AI-written code.</p></div>
  <div class="start"><a class="go" href="./experiments/checkout/">Get Started</a><a href="./learn/what-is-rattle/">What is Rattle?</a></div>
</div>
<section class="band green"><div class="measure">
  <h2>Why Rattle?</h2>${row(benefits)}
</div></section>
<section class="band violet" id="experiments"><div class="measure">
  <h2>Try an experiment</h2>
  <p>Start with the checkout or pick a question. Make a prediction, watch what happens and change the rule. No coding experience required.</p>
  <div class="columns illustrated">${items}</div>
</div></section>
<section class="band white"><div class="measure">
  <h2>Reviewing AI-written code</h2>
  <p id="why">${premise} <em>${question}</em></p>
  <a class="textlink" href="./learn/rattle-vs-rust/">Explore Rattle vs Rust →</a>
</div></section>
<section class="band red" id="learn"><div class="measure"><h2>Get involved</h2>${row(paths)}</div></section>
<section class="band white evidence"><div class="measure"><h2>Check our work</h2>
  <p>Our playground checks a limited set of inputs locally. It does not run the official Rattle compiler or produce formal proofs.</p>
  <details id="notes"><summary>See checkout results and the high-score example</summary>${evidence}</details>
</div></section>`)
}

const studyPaths=[
  ['Start with the basics','What is Rattle? Learn how a function can promise to find the distance between two numbers.','What is Rattle?','what-is-rattle/'],
  ['Learn by doing','Pay $100 for a $70 item. Decide if a register that gives you nothing back can still pass its check.','Try the checkout','../experiments/checkout/'],
  ['Write your first program','Print a greeting, then edit a real example in the browser. There is nothing to install.','Hello, world!','hello-world/']
]
const deeper=[
  ['Contracts','Read what a caller must supply and what the function owes in return.','Requires and ensures','contracts/'],
  ['Rattle vs Rust','Compare two approaches to reviewing the same checkout. Find out what the speed claim means.','Compare the languages','rattle-vs-rust/'],
  ['Agent tools','Inspect the same examples as source code, Markdown and machine-readable results.','Read the agent guide','../agents/']
]
function learning(p,head){
  return landing(p,head,`<div class="measure learning"><h1>Learn Rattle</h1></div>
<section class="band green"><div class="measure"><h2>Get started with Rattle</h2>${row(studyPaths)}</div></section>
<section class="band violet"><div class="measure"><h2>Explore the guides</h2>${row(deeper)}</div></section>
<section class="band white"><div class="measure"><h2>Try it yourself</h2>
<p>Pick a guided example or test your own rule in the <a href="../playground/">playground</a>.</p>
<ol class="lesson-list">${lessons.map(([id,title,summary])=>`<li><a href="../experiments/${id}/">${title}</a> ${summary}</li>`).join('')}</ol>
</div></section>`)
}
function readingLinks(origin,items){
  return items.map(([title,copy,label,url])=>url?
    `- [${label}](${new URL(url,origin).href}) — ${copy}`:`- **${title}** — ${copy}`).join('\n')
}
module.exports={rel,nav,footer,home,learning,lessons,checkoutPath,repository,contact,readingLinks,benefits,paths,studyPaths,deeper}

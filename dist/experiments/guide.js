'use strict'

// Shared playback and drawing tools. Each lesson owns its examples and its sequence.
function diagram(svg, small) {
  const w = small ? 360 : 760
  const h = small ? 220 : 246
  svg.replaceChildren()
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
  const frames = []
  const mix = (x,y,t) => x + (y-x)*t
  function ease(t,start,end) {
    const u = Math.max(0,Math.min(1,(t-start)/(end-start)))
    return u*u*(3-2*u)
  }
  const color = key => 'var(--' + key + ')'
  function element(tag, attrs, parent=svg) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v)
    parent.append(el)
    return el
  }
  function text(x,y,content,fill='chalk',size=small?14:18,style='caption') {
    const el = element('text',{x,y,fill:color(fill),'text-anchor':'middle','font-size':size,class:style})
    el.textContent = content
    return el
  }
  function line(x1,y1,x2,y2,fill='guide',width=1,dash='none') {
    return element('line',{x1,y1,x2,y2,stroke:color(fill),'stroke-width':width,'stroke-dasharray':dash,'stroke-linecap':'round'})
  }
  function box(x,y,width,height,fill,rx=4) {
    return element('rect',{x,y,width,height,rx,fill:color(fill)})
  }
  function dot(x,y,r,fill) {
    return element('circle',{cx:x,cy:y,r,fill:color(fill)})
  }
  const fade = (el,alpha) => el.setAttribute('opacity',alpha)
  const move = (el,x,y) => el.setAttribute('transform',`translate(${x} ${y})`)
  const reveal = (el,start,end) => frames.push(t => fade(el,ease(t,start,end)))
  const math = (x,y,label,fill='chalk',size=small?28:40) => text(x,y,label,fill,size,'math')
  // Shared materials for the illustrations. A page has one active scene.
  const defs = element('defs',{})
  const finishes = {
    mint: ['#b6f6d9','#73dec1','#43b69f'],
    gold: ['#ffdf98','#ffbf69','#e78a48'],
    red: ['#ffb894','#ff9278','#ef695e'],
    slate: ['#435855','#2b3b39','#1d2c2b']
  }
  function enamel(el,ink) {
    const id = 'paint-'+ink
    if (!finishes[ink]) throw Error('Unsupported finish '+ink)
    if (!paints.has(ink)) {
      const gradient = element('linearGradient',{id,x1:'15%',y1:'0%',x2:'85%',y2:'100%'},defs)
      finishes[ink].forEach((c,i)=>element('stop',{offset:i/2,'stop-color':c},gradient))
      paints.add(ink)
    }
    el.setAttribute('fill','url(#'+id+')')
    return el
  }
  const paints = new Set()

  function rim(el,ink='chalk',alpha=.5,width=1) {
    el.setAttribute('stroke',color(ink))
    el.setAttribute('stroke-opacity',alpha)
    el.setAttribute('stroke-width',width)
    return el
  }
  // Draw the path in timeline time so scrubbing backward also erases the stroke.
  function trace(d,ink,width,start,end,parent=svg) {
    const p = element('path',{d,fill:'none',stroke:color(ink),'stroke-width':width,
      'stroke-linecap':'round','stroke-linejoin':'round',pathLength:1,'stroke-dasharray':'1 1'},parent)
    frames.push(t=>{
      const progress = ease(t,start,end)
      fade(p,progress>0?1:0)
      p.setAttribute('stroke-dashoffset',1-progress)
    })
    return p
  }
  function pulse(x,y,r,ink,start,end) {
    const ring = rim(element('circle',{cx:x,cy:y,fill:'none'}),ink,1,2)
    frames.push(t=>{
      const p = ease(t,start,end)
      ring.setAttribute('r',r*(.75+.85*p))
      fade(ring,.74*Math.sin(p*Math.PI))
    })
  }
  // One unit, drawn at the right level of detail for its screen size.
  function token(x,y,r,ink,dollar=false) {
    const g = element('g',{})
    g.append(r<=4 ? dot(x,y,r,ink) : enamel(dot(x,y,r,ink),ink))
    if (r>6) {
      const edge = element('circle',{cx:x,cy:y,r:r*.8,fill:'none'},g)
      rim(edge,'board',.28,r*.064)
      element('path',{d:`M${x-r*.86} ${y} a${r*.86} ${r*.86} 0 0 1 ${r*.86} ${-r*.86}`,
        fill:'none',stroke:color('chalk'),'stroke-width':r*.07,opacity:.8},g)
    }
    if (dollar && r>9) {
      const sign = text(x,y+r*.36,'$','board',r*1.08,'')
      sign.setAttribute('font-weight',600)
      g.append(sign)
    }
    return g
  }
  return {w,h,frames,mix,ease,color,element,text,line,box,dot,fade,move,reveal,math,
    enamel,rim,trace,pulse,token}
}

function diagramPlayer(draw) {
  const get = id => document.getElementById(id)
  const compact = matchMedia('(max-width:600px)')
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  const seek = get('seek')
  const play = get('play')
  const scene = get('scene')
  const player = play.parentElement
  let data, frame, request, started, position

  function paint(value) {
    position = Math.min(1,Math.max(0,value))
    frame(position)
    seek.value = Math.round(1000*position)
    seek.style.setProperty('--position',position*100 + '%')
    const elapsed = Math.floor(position*data.seconds)
    const stamp = '0:0' + elapsed + ' / 0:0' + data.seconds
    if (get('time').textContent !== stamp) {
      get('time').textContent = stamp
      seek.setAttribute('aria-valuetext',elapsed + ' of ' + data.seconds + ' seconds')
    }
  }

  function controls() {
    const name = request ? 'Pause' : position === 1 ? 'Replay' : 'Play'
    get('play-label').textContent = name
    get('symbol').setAttribute('d',{
      Pause:'M4 3h4v14H4zM12 3h4v14h-4z',
      Play:'M5 2L18 10L5 18Z',
      Replay:'M3 2v7h7L7 6a5 5 0 1 1-2 6H2a8 8 0 1 0 3-8Z'
    }[name])
  }

  function pause() {
    cancelAnimationFrame(request)
    request = undefined
    controls()
  }

  function tick(now) {
    paint((now-started)/(data.seconds*1000))
    if (position < 1) request = requestAnimationFrame(tick)
    else pause()
  }

  function resume() {
    if (position === 1) paint(0)
    started = performance.now() - position*data.seconds*1000
    request = requestAnimationFrame(tick)
    controls()
  }

  play.onclick = () => request ? pause() : resume()
  seek.onpointerdown = pause
  seek.oninput = () => {
    paint(Number(seek.value)/1000)
    pause()
  }
  compact.addEventListener('change', () => {
    if (!data) return
    frame = draw(scene,data,compact.matches)
    paint(position)
  })
  reduced.addEventListener('change', () => {
    if (data && reduced.matches) {
      paint(1)
      pause()
    }
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })

  return function show(next) {
    pause()
    data = next
    scene.style.display = data ? '' : 'none'
    player.hidden = !data
    if (!data) {
      scene.replaceChildren()
      return
    }
    frame = draw(scene,data,compact.matches)
    paint(reduced.matches ? 1 : 0)
    if (reduced.matches) controls()
    else resume()
  }
}

function editorLink(base, variant, args) {
  const payload = new TextEncoder().encode(JSON.stringify({index:0, args, code:variant.code}))
  const fragment = btoa(String.fromCharCode(...payload)).replaceAll('+','-').replaceAll('/','_')
  return base + 'playground/' + (location.protocol === 'file:' ? 'index.html' : '') + '#code=' + fragment
}

function showStep(step, total) {
  const segments = document.getElementById('segments')
  if (segments.childElementCount !== total) {
    segments.replaceChildren(...Array.from({length:total}, () => document.createElement('i')))
  }
  document.getElementById('stage').textContent = `Step ${step+1} of ${total}`
  Array.from(segments.children).forEach((el,i) => el.classList.toggle('past',i<=step))
}

function focusStep() {
  document.getElementById('title').focus({preventScroll:true})
  const story = document.getElementById('story')
  if (story.getBoundingClientRect().top < 0) story.scrollIntoView()
}

// Keep citations and the reading list reachable, including nested archive links.
function guideNotes() {
  const notes = document.getElementById('notes')
  function openTarget() {
    const target = document.getElementById(location.hash.slice(1))
    if (!target || !notes.contains(target)) return false
    for (let el=target; el; el=el.parentElement) {
      if (el.tagName === 'DETAILS') el.open = true
    }
    target.scrollIntoView()
    return true
  }
  if (!openTarget()) notes.open = false
  window.addEventListener('hashchange',openTarget)
}

// All motion is a function of playback position, including each repeated price.
function drawSort(svg,data,small) {
  'use strict'
  const {w,h,frames,mix,ease,color,element,text,line,box,dot,fade,move,reveal,math,
    enamel,rim,trace} = diagram(svg,small)
  const {scene,input,output} = data
  const mid = w/2
  const k = small?1:1.22
  const label = small?14:18
  const first = h*.23
  const second = h*.62
  const start = w*.25
  const pitch = w*.222
  const place = (i,n) => w*.61+(i-(n-1)/2)*pitch
  const caption = (title,ink='chalk',a=.58,b=.79) =>
    reveal(text(mid,h-16,title,ink,label+2),a,b)

  function tag(price) {
    const group = element('g',{'data-price':price})
    const tint = ['red','mint','gold'][price]
    const face = 'M-23 -18 L-12 -28 H12 L23 -18 V22 Q23 27 18 27 H-18 Q-23 27 -23 22Z'
    element('path',{d:face,fill:'#081312',transform:'translate(0 3)',opacity:.6},group)
    const paper = enamel(element('path',{d:face},group),tint)
    rim(paper,'chalk',.46)
    const hole = dot(0,-19,3,'board')
    const seam = line(-17,17,17,17,'board',1,'2 3')
    fade(seam,.46)
    group.append(hole,seam)
    element('path',{d:'M0 -19 C-12 -37 14 -38 3 -24',fill:'none',stroke:color('soft'),'stroke-width':1.45},group)
    group.append(math(0,9,'$'+price,'board',22))
    return group
  }
  function position(el,x,y,scale=k,angle=0) {
    el.setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${scale})`)
  }
  function empty(x,y,width) {
    const group = element('g',{})
    const shape = element('rect',{x:x-width/2,y:y-23*k,width,height:46*k,rx:8,fill:'none','stroke-dasharray':'4 5'},group)
    rim(shape,'soft',.55)
    group.append(text(x,y+label*.35,'[  ]   Empty list','soft',label,''))
    return group
  }
  function labels(a,b) {
    text(start/2,first+4,a,'soft',label)
    text(start/2,second+4,b,'soft',label)
    line(start*.97,first-28*k,start*.97,second+27*k,'guide',1,'4 5')
  }

  function vanish() {
    labels('Original','Returned')
    const target = empty(w*.61,second,pitch*2.7)
    reveal(target,.58,.82)
    input.forEach((price,i)=>{
      const x = place(i,input.length)
      position(tag(price),x,first)
      const copy = tag(price)
      frames.push(t=>{
        const p = ease(t,.15+i*.1,.45+i*.1)
        position(copy,x,second+p*35,k*(1-p*.35),12*p)
        fade(copy,1-p)
      })
    })
    caption(input.length+' prices in · 0 returned','chalk',.7,.87)
  }

  function neighbors() {
    const y = h*.45
    const left = w*.25
    const right = w*.75
    const gap = small?42:70
    text(left,30,'Example pair','soft')
    text(right,30,'App output','soft')
    line(mid,20,mid,h*.78,'guide',1,'4 5')
    position(tag(2),left-gap,y-9*k,k*.92)
    position(tag(1),left+gap,y+9*k,k*.92)
    trace(`M${left-gap+25*k} ${y-7*k} L${left+gap-25*k} ${y+7*k} l-6 -9 m6 9 l-11 2`,'red',2.2,.06,.32)
    reveal(text(left,h*.74,'Price drops','red',label+1),.25,.4)
    empty(right,y,w*.39)
    const lens = element('g',{})
    const glass = element('circle',{cx:0,cy:0,r:14*k,fill:'none'},lens)
    rim(glass,'mint',1,2)
    lens.append(line(10*k,10*k,22*k,22*k,'mint',3))
    frames.push(t=>{
      const p = ease(t,.35,.73)
      move(lens,mix(right-w*.14,right+w*.14,p),y)
      fade(lens,Math.sin(Math.PI*p))
    })
    reveal(text(right,h*.74,'0 pairs to check','mint',label+1),.58,.73)
    caption('Order check passed','mint',.72,.88)
  }

  function compare() {
    labels('Original','Returned')
    const tally = scene==='copies'
    const missing = input.lastIndexOf(data.missing)
    const added = output.lastIndexOf(data.extra)
    if (!input.length) {
      empty(w*.61,first,pitch*2.7)
      reveal(empty(w*.61,second,pitch*2.7),.08,.48)
    }
    for(const [row,prices] of [input,output].entries()) {
      const y = row?second:first
      prices.forEach((price,i)=>{
        const x = place(i,prices.length)
        const item = tag(price)
        const marked = tally && !data.sameCopies && i===(row?added:missing)
        if (marked) {
          const halo = element('rect',{x:x-29*k,y:y-34*k,width:58*k,height:68*k,rx:9,fill:'none'})
          rim(halo,row?'gold':'red',1,2)
          reveal(halo,row ? .44 : .12,row ? .67 : .35)
        }
        frames.push(t=>{
          const appear = row && !tally ? ease(t,.08+.1*i,.41+.1*i) : 1
          const highlight = tally && !data.sameCopies ? ease(t,.12,.4) : 0
          position(item,x,y-18*(1-appear),k,6*(1-appear))
          fade(item,appear*(marked?1:1-.56*highlight))
        })
      })
    }
    if (!tally) caption('Length   '+input.length+' = '+output.length+'   ·   In order','mint')
    else caption(data.sameCopies?'Every price count matches':'One fewer $'+data.missing+' · One extra $'+data.extra,
      data.sameCopies?'mint':'red')
  }

  function sort() {
    const y = h*.49
    const stride = small?92:145
    const x = i => mid+(i-(input.length-1)/2)*stride
    const size = k*1.12
    const original = input.length ? input.map(n=>'$'+n).join('   ·   ') : '[  ]'
    text(mid,28,'Original    '+original,'soft',label,'')
    if (!input.length) reveal(empty(mid,y,w*.64),.12,.55)
    // Match each input to one distinct output slot, including duplicates.
    const unused = output.map((value,index)=>({value,index}))
    input.forEach((price,i)=>{
      const pos = unused.findIndex(slot=>slot.value===price)
      const dest = unused.splice(pos,1)[0].index
      const item = tag(price)
      item.setAttribute('data-destination',dest)
      const side = Math.sign(i-dest)
      const delay = .1+.04*i
      const arc = side*(small?37:39)
      frames.push(t=>{
        const p = ease(t,delay,.7)
        const lift = side ? Math.sin(Math.PI*p)*arc : -7*Math.sin(Math.PI*p)
        position(item,mix(x(i),x(dest),p),y+lift,size,side*11*Math.sin(Math.PI*p))
      })
    })
    if (input.length) {
      const edge = stride*(input.length-1)/2+27*size
      trace(`M${mid-edge} ${y+36*size} v6 h${2*edge} v-6`,'mint',1.8,.66,.84)
    }
    caption('In order · Every copy kept','mint',.74,.9)
  }

  // Each column position represents the same list in every row. A failed
  // check leaves an outline in place so that no input vanishes from the count.
  function coverage() {
    const heading = text(mid,30,'','chalk',label+2)
    const dx = w*.47/20
    const r = dx*.36
    const titles = ['Return nothing','Copy a price','Reorder only']
    frames.push(t=>{
      heading.textContent = t<.3 ? 'Check the order' : 'Check the order and every copy'
    })
    data.reports.forEach(({cases},row)=>{
      const y = h*(.305+.202*row)
      const name = text(w*.04,y+5,titles[row],'soft',label)
      name.setAttribute('text-anchor','start')
      const number = text(w*.96,y+6,'','mint',label+1,'')
      number.setAttribute('text-anchor','end')
      const marks = cases.map((c,i)=>{
        const x = w*.368+(i%20)*dx
        const cy = y+(i<20?-.5:.5)*dx
        return rim(dot(x,cy,r,'mint'),'mint',1,1)
      })
      frames.push(t=>{
        let passed = 0
        cases.forEach((c,i)=>{
          const changed = t>=.3+.43*i/(cases.length-1)
          const pass = c.ordered && (!changed || c.sameCopies)
          if (pass) passed++
          marks[i].setAttribute('fill',pass?color('mint'):'none')
          marks[i].setAttribute('stroke',color(pass?'mint':'red'))
        })
        number.textContent = passed+'/'+cases.length
        number.setAttribute('fill',color(passed===cases.length?'mint':'red'))
      })
    })
    text(mid,h-18,'● Pass    ○ Fail    ·    One dot per list','soft',label)
  }

  function drink(name) {
    const group = element('g',{})
    const ink = name==='Tea'?'mint':'gold'
    const handle = element('path',{d:'M16 -12 C36 -14 34 6 16 5',fill:'none'},group)
    rim(handle,ink,1,4)
    const cup = element('path',{d:'M-20 -18 H20 L17 5 Q16 16 0 16 Q-16 16 -17 5 Z'},group)
    enamel(cup,ink)
    element('ellipse',{cx:0,cy:-18,rx:19,ry:3.4,fill:'#593726',stroke:color(ink),'stroke-width':2},group)
    if (name==='Tea') {
      group.append(line(-8,-17,-8,-5,'board',1.25),box(-12,-6,8,9,'board',1.2))
    } else {
      element('ellipse',{cx:0,cy:-3,rx:4.6,ry:7,fill:color('board'),transform:'rotate(30)'},group)
      group.append(line(2,-10,-2,4,ink,1.2))
    }
    group.append(text(0,33,name,'chalk',14))
    return group
  }
  function cafe() {
    labels('Ordered','Receipt')
    for (const [row,drinks] of [['Tea','Coffee','Tea'],['Coffee','Coffee','Tea']].entries()) {
      drinks.forEach((name,i)=>{
        const group = drink(name)
        frames.push(t=>{
          const p = row?ease(t,.14+i*.12,.48+i*.12):1
          fade(group,p)
          position(group,place(i,3),(row?second:first)-16*(1-p))
        })
      })
    }
    caption('3 drinks · Alphabetical','soft',.68,.85)
  }
  if (scene==='vanish') vanish()
  else if (scene==='neighbors') neighbors()
  else if (scene==='sort') sort()
  else if (scene==='coverage') coverage()
  else if (scene==='cafe') cafe()
  else compare()
  return t=>{ for(const frame of frames) frame(t) }
}

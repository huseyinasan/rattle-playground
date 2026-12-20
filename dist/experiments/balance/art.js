// Each frame is a function of the timeline position, including the money in motion.
function drawBalance(svg,data,small) {
  'use strict'
  const {w,h,frames,mix,ease,color,element,text,line,box,dot,fade,move,reveal,math,enamel,rim,trace,pulse,token} = diagram(svg,small)
  const {balance,price,approved,target,result} = data
  const center = w/2
  const amount = small?29:41
  const label = small?14:18

  // Use one book in both the prediction and the actual payment.
  function bookCover(cx,cy,bw,priceLabel) {
    const book = element('g',{})
    const bh = bw*1.28
    const cover = enamel(box(-bw/2,-bh/2,bw,bh,'gold',bw*.065),'gold')
    book.append(rim(cover,'chalk',.33))
    const spine = box(-bw*.48,-bh*.49,bw*.105,bh*.9,'board',bw*.02)
    fade(spine,.2)
    book.append(spine)
    book.append(box(-bw*.46,bh*.365,bw*.96,bh*.1,'chalk',bw*.04))
    book.append(line(-bw*.38,bh*.415,bw*.49,bh*.415,'guide',bw*.009))
    const trim = box(-bw*.3,-bh*.405,bw*.73,bh*.68,'board',bw*.02)
    trim.setAttribute('fill','none')
    book.append(rim(trim,'board',.43,bw*.012))
    if (priceLabel) book.append(math(bw*.06,bh*.023,priceLabel,'board',bw*.35))
    else book.append(text(bw*.06,bh*.019,'✦','board',bw*.34))
    book.append(line(-bw*.12,bh*.12,bw*.24,bh*.12,'board',bw*.016))
    element('path',{d:'M21 35v22l4 -4 4 4V35Z',transform:`scale(${bw/100})`,fill:'#a94732'},book)
    move(book,cx,cy)
    return book
  }

  function card() {
    const x = w*.26
    const y = h*.45
    const cw = small?143:232
    const ch = cw*.61
    const gift = element('g',{})
    gift.append(rim(enamel(box(-cw/2,-ch/2,cw,ch,'mint',cw*.055),'mint'),'chalk'))
    for(let i=0;i<6;i++) {
      const sweep = element('path',{d:`M${-cw*.07+i*cw*.031} ${ch*.49} Q${cw*.07} 0 ${cw*.49} ${-ch*.08+i*ch*.058}`,fill:'none'},gift)
      rim(sweep,'chalk',.38,cw*.006)
    }
    const ribbon = cw*.25
    gift.append(box(ribbon-5,-ch/2,10,ch,'gold',0))
    gift.append(box(-cw/2,-ch*.23,cw,ch*.095,'gold',0))
    for (const side of [-1,1]) {
      const loop = element('ellipse',{cx:ribbon+side*cw*.066,cy:-ch*.24,rx:cw*.055,ry:ch*.066,
        fill:'none',stroke:color('board'),'stroke-width':2.4})
      gift.append(loop)
    }
    gift.append(dot(ribbon,-ch*.2,4,'board'))
    const name = text(-cw*.165,-ch*.29,'GIFT CARD','board',small?11:17,'')
    name.setAttribute('font-weight',600)
    gift.append(name,math(-cw*.19,ch*.31,'$'+balance,'board',cw*.23))
    const book = bookCover(w*.77,y,cw*.51,'$'+price)
    const cross = text(w*.55,y+9,'×','red',small?33:46,'')
    reveal(cross,.42,.54)
    reveal(text(center,h-24,'Payment declined','red',label+3),.48,.69)
    frames.push(t=>{
      const reach = ease(t,.13,.42) - ease(t,.48,.75)
      gift.setAttribute('transform',`translate(${x+reach*w*.042} ${y}) rotate(${-4*reach})`)
      fade(book,ease(t,0,.18))
      fade(gift,.75+.25*ease(t,0,.18))
    })
  }

  function eligibility() {
    const left = w*.1
    const size = w*.8
    const scale = size/Math.max(1,balance,price)
    const height = small?20:24
    for (const [i,value] of [balance,price].entries()) {
      const y = h*(i ? .6 : .27)
      const ink = i?'gold':'mint'
      const name = text(left,y-12,i?'Book price':'Card balance','soft')
      name.setAttribute('text-anchor','start')
      const number = text(w-left,y-12,'$'+value,ink,label+2,'')
      number.setAttribute('text-anchor','end')
      fade(box(left,y,size,height,'guide',4),.42)
      const fill = enamel(box(left,y,0,height,ink),ink)
      const divisions = Math.max(balance,price)
      if (divisions<24) for (let d=1;d<value;d++) {
        const x = left+d*scale
        reveal(line(x,y,x,y+height,'board',2),.1+i*.15+.38*d/value,.25+i*.15+.38*d/value)
      }
      frames.push(t=>fill.setAttribute('width',value*scale*ease(t,.08+i*.15,.48+i*.15)))
    }
    if (!approved) {
      const end = left+balance*scale
      reveal(line(end,h*.27-3,end,h*.6+height+6,'chalk',1.5,'4 5'),.53,.71)
    }
    const caption = approved ? 'Covered by the check' : `$${price-balance} short · Check skipped`
    reveal(text(center,h-21,caption,approved?'mint':'gold',label+2),.64,.81)
  }

  // The subtraction in the promise cannot go below zero. Keep that limit visible.
  function subtraction() {
    const y = h*.52
    const left = w*.14
    const right = w*.86
    const x = n => mix(left,right,n/Math.max(1,balance))
    const ink = approved ? 'mint' : 'gold'
    text(center,34,`Subtract $${price} from $${balance}`,'chalk',label+3)
    line(left,y,right,y,'guide',4)
    line(left-9,y-15,left-9,y+20,'gold',3)
    const tick = Math.max(1,Math.ceil(balance/12))
    for(let i=0;i<=balance;i+=tick) line(x(i),y-8,x(i),y+8,'soft',1)
    const track = line(left,y,x(balance),y,'mint',5)
    text(left,y+42,'$0 limit','gold')
    if (balance) text(right,y+42,'$'+balance+' start','soft')
    pulse(x(result),y,13,ink,.56,.78)
    const point = rim(enamel(dot(x(balance),y,10,ink),ink),'chalk',.85,1.5)
    const value = math(x(balance),y-28,'$'+balance,ink,amount*.84)
    const detail = result===target ? 'Correct balance' : `$${target-result} missing`
    reveal(text(center,h-19,'Check passed · '+detail,ink,label+2),.69,.85)
    frames.push(t=>{
      const p = ease(t,.1,.63)
      const current = mix(balance,result,p)
      const position = x(current)
      point.setAttribute('cx',position)
      track.setAttribute('x2',position)
      value.setAttribute('x',position)
      value.textContent = '$'+Math.round(current)
    })
  }

  // Keep the baseline still. Move actual dollars from the second column to
  // the book, and count them only once they leave the balance.
  function review() {
    const correct = result===target
    const passed = data.kind==='ok'
    const fixed = data.scene==='fixed'
    const start = fixed ? balance : target
    const lost = start-result
    const x = w*.235
    const z = w-x
    const y = h*.60
    const ink = correct?'mint':'red'
    const cols = Math.max(5,Math.ceil(Math.sqrt(start*2.1)))
    const pitch = Math.min(w*.36/cols,(h*.34)/Math.max(1,Math.ceil(start/cols)),41)
    const r = pitch*.42
    function slot(i,count) {
      const row = Math.floor(i/cols)
      const length = Math.min(cols,count-row*cols)
      return [(i%cols-(length-1)/2)*pitch,y+(row-(Math.ceil(count/cols)-1)/2)*pitch]
    }
    text(x,h*.16,fixed?'Before':'Should keep','soft')
    text(z,h*.16,fixed?'After':'App returns','soft')
    math(x,h*.365,'$'+start,'mint',amount)
    const figure = math(z,h*.365,'$'+start,ink,amount)

    const k = small?1:1.28
    const cy = h*.43
    if (fixed && approved) {
      bookCover(center,cy,38*k)
      reveal(text(center,cy+46*k,price?'−$'+price:'Free','gold',label+1,''),.12,.31)
      pulse(center,cy,22*k,'gold',.57,.8)
    } else if (correct) {
      const shield = element('g',{transform:`translate(${center} ${cy}) scale(${k})`})
      const outline = 'M0 -22 Q9 -16 19 -15 V-3 Q19 14 0 23 Q-19 14 -19 -3 V-15 Q-9 -16 0 -22Z'
      element('path',{d:outline,fill:color('mint'),opacity:.11},shield)
      trace(outline,'mint',1.8,.04,.37,shield)
      trace('M-9 0 L-2 7 L10 -7','mint',3,.36,.57,shield)
      reveal(text(center,cy+46*k,'Kept','mint',label),.43,.61)
    } else {
      trace(`M${center-13*k} ${cy-5}h${26*k} M${center-13*k} ${cy+5}h${26*k}`,'red',3,.27,.45)
      trace(`M${center+9*k} ${cy-16*k}l${-18*k} ${32*k}`,'red',3,.19,.36)
    }
    if (!start) {
      for (const cx of [x,z]) line(cx-20,y,cx+20,y,'guide',2,'3 4')
    }
    const depart = i => .1+.36*i/Math.max(1,lost-1)
    frames.push(t=>{
      let removed = 0
      while (removed<lost && t>=depart(removed)+.105) removed++
      figure.textContent = '$'+(start-removed)
    })
    for(let i=0;i<start;i++) {
      const [dx,dy] = slot(i,start)
      token(x+dx,dy,r,'mint',true)
      const coin = token(0,0,r,'mint',true)
      coin.setAttribute('data-dollar','after')
      if (i<lost) {
        const delay = depart(i)
        if (!correct || !result) {
          const ring = element('circle',{cx:z+dx,cy:dy,r,fill:'none','stroke-dasharray':'3 3'})
          rim(ring,correct?'guide':'red',.65,Math.min(1.4,r*.26))
          reveal(ring,delay+.07,delay+.18)
        }
        frames.push(t=>{
          const p = ease(t,delay,delay+.21)
          const endX = correct ? center : z+dx
          const endY = correct ? cy : dy+pitch*.8
          const sx = mix(z+dx,endX,p)
          const sy = mix(dy,endY,p)-Math.sin(p*Math.PI)*(correct?25:5)
          coin.setAttribute('transform',`translate(${sx} ${sy}) scale(${1-.76*p})`)
          fade(coin,1-ease(p,.56,1))
        })
      } else {
        const [tx,ty] = slot(i-lost,result)
        const delay = .13+.36*i/start
        frames.push(t=>{
          const p = ease(t,.48,.71)
          const lift = lost ? 0 : Math.sin(Math.PI*ease(t,delay,delay+.24))*r*.42
          move(coin,z+mix(dx,tx,p),mix(dy,ty,p)-lift)
        })
      }
    }
    const verdict = passed?'Check passed':'Check failed'
    const detail = correct ? (approved?'Price deducted':'Balance kept') : `$${target-result} missing`
    trace(`M${z-w*.055} ${h*.405} q${w*.055} -4 ${w*.11} 0`,ink,2,.67,.82)
    reveal(text(center,h-20,verdict+' · '+detail,passed && correct?'mint':passed?'gold':'red',label+2),.73,.88)
  }

  function booking() {
    const r = small?20:28
    const gap = small?50:78
    const y = h*.49
    text(center,36,'Gym credits','soft',label+2)
    for(let i=-1;i<2;i++) {
      const x = center+i*gap
      const group = element('g',{})
      group.append(token(x,y,r,'mint'))
      group.append(line(x-r*.4,y,x+r*.4,y,'board',3))
      for(const side of [-1,1]) {
        group.append(line(x+side*r*.35,y-r*.28,x+side*r*.35,y+r*.28,'board',4))
        group.append(line(x+side*r*.55,y-r*.16,x+side*r*.55,y+r*.16,'board',3))
      }
      if (i===1) {
        const ring = dot(x,y,r,'red')
        ring.setAttribute('fill','none')
        ring.setAttribute('stroke',color('red'))
        ring.setAttribute('stroke-dasharray','4 4')
        reveal(ring,.46,.7)
        frames.push(t=>{
          const p = ease(t,.23,.65)
          group.setAttribute('transform',`translate(0 ${35*p}) rotate(${28*p} ${x} ${y})`)
          fade(group,1-p)
        })
      }
    }
    reveal(text(center,h-39,'Booking failed · 1 credit lost','red',label+2),.55,.74)
  }

  if (data.scene==='card') card()
  else if (data.scene==='excluded') eligibility()
  else if (data.scene==='weak') subtraction()
  else if (data.scene==='booking') booking()
  else review()
  return t=>{for(const frame of frames)frame(t)}
}

function drawCheckout(svg, data, small) {
  'use strict'
  const {w,h,frames,mix,ease,color,element,text,line,box,dot,fade,move,reveal,math,enamel,rim,trace,pulse} = diagram(svg,small)
  const {scene,paid,price,due,result} = data
  const margin = w*.095
  const span = w-2*margin
  const center = w/2
  const labelSize = small?14:18
  const numberSize = small?26:37

  // Split a single payment. Show separate bills only when both parts divide evenly.
  function payment() {
    const kept = paid-due
    const y = h*.34
    const height = small?47:66
    math(center,44,`You paid $${paid}`,'chalk',numberSize)
    const unit = [1,2,5,10,20,25,50,100].find(n => paid/n<=10 && paid%n===0 && due%n===0)
    const pieces = unit ? Array(paid/unit).fill(unit) : [kept,due].filter(Boolean)
    const cut = margin + span*kept/(paid||1)
    let subtotal = 0
    if (!paid) line(margin,y+height/2,w-margin,y+height/2,'guide',2,'5 6')
    for (const amount of pieces) {
      const change = subtotal >= kept
      const tint = change?'mint':'gold'
      const width = span*amount/paid
      const x = margin + span*subtotal/paid
      const group = element('g',{})
      const gap = Math.min(width*.09,3)
      const bill = enamel(box(x+gap,y,width-2*gap,height,tint,Math.min(4,width/4)),tint)
      group.append(bill)
      let stamp
      if (width>23) {
        const r = Math.min(width*.32,height*.32)
        const ring = dot(x+width/2,y+height/2,r,'chalk')
        fade(ring,.26)
        const border = box(x+gap+2.5,y+3,width-2*gap-5,height-6,'board',3)
        border.setAttribute('fill','none')
        group.append(rim(border,'board',.33,.85))
        const size = Math.min(r*1.19,(width-2*gap-3)/(.64*String(amount).length+.64))
        stamp = text(x+width/2,y+height/2+size*.36,'$'+amount,'board',size,'')
        group.append(ring,stamp)
        for (const k of [7,height-7]) {
          for (const side of [-1,1]) {
            const mark = dot(x+width/2+side*(width/2-gap-6),y+k,1.55,'board')
            fade(mark,.46)
            group.append(mark)
          }
          const stroke = line(x+width*.4,y+k,x+width*.6,y+k,'board',1)
          fade(stroke,.32)
          group.append(stroke)
        }
      }
      const start = subtotal/paid*.25
      frames.push(t => {
        const appear = ease(t,start,start+.24)
        const split = ease(t,.43,.74)
        // Keep the stack opaque so denominations never show through another bill.
        if (stamp) fade(stamp,ease(appear,.69,.99))
        const dx = (center-x-width/2)*(1-appear)+(change?1:-1)*split*w*.032
        const dy = (1-appear)*8 - Math.sin(Math.PI*split)*(change?11:3)
        const tilt = (x/center-1)*11*(1-appear)
        group.setAttribute('transform',`translate(${dx} ${dy}) rotate(${tilt} ${x+width/2} ${y+height/2})`)
      })
      subtotal += amount
    }
    if (due && kept) {
      trace(`M${cut} ${y-8}v${height+16}`,'soft',1,.42,.68)
      if (cut-margin>45 && w-margin-cut>45) {
        const left = margin-w*.032
        const right = w-margin+w*.032
        trace(`M${cut-w*.032-5} ${y+height+7}v5 H${left+5}v-5`,'gold',1.5,.58,.8)
        trace(`M${cut+w*.032+5} ${y+height+7}v5 H${right-5}v-5`,'mint',1.5,.58,.8)
      }
    }
    for (const [index,amount] of [kept,due].entries()) {
      const mid = !kept || !due ? w*(index ? .75 : .25) : index ? (cut+w-margin)/2 + w*.032 : (cut+margin)/2 - w*.032
      const x = Math.max(w*(index ? .64 : .19),Math.min(w*(index ? .81 : .36),mid))
      const caption = index ? 'Change due' : paid < price ? 'Paid toward item' : 'Item price'
      reveal(text(x,h-57,caption,'soft'),.47,.71)
      reveal(math(x,h-20,'$'+amount,index?'mint':'gold',numberSize),.56,.83)
    }
  }

  // The accepted interval contracts to a single amount. The output stays at zero.
  function rule() {
    const exact = scene==='exact'
    const y = h*.5
    const right = paid ? w-margin : margin
    const point = margin + span*due/(paid||1)
    const heading = text(center,37,'','mint',small?18:23)
    line(margin,y,w-margin,y,'guide',2)
    const step = Math.max(1,Math.ceil(paid/12))
    for (let n=step;n<paid;n+=step) {
      const x = margin+span*n/paid
      line(x,y-9,x,y+9,'guide',1.25)
    }
    const accepted = line(margin,y,right,y,'mint',8)
    const leftEnd = dot(margin,y,6,'mint')
    const rightEnd = dot(right,y,6,'mint')
    const goal = rim(enamel(dot(point,y,9,'mint'),'mint'),'chalk',.82,1.6)
    pulse(exact?point:margin,y,13,'mint',.58,.86)
    const marker = text(center,h-25,'','chalk',small?17:23)
    const output = text(margin,y+38,'$'+result,'chalk',labelSize,'')
    if (paid) text(right,y+38,'$'+paid,'soft',labelSize,'')
    const required = text(point,y-25,'$'+due,'mint',labelSize,'')
    const x1 = line(margin-6,y-6,margin+6,y+6,'red',4)
    const x2 = line(margin+6,y-6,margin-6,y+6,'red',4)
    const origin = dot(margin,y,6,'chalk')
    frames.push(t => {
      const p = ease(t,.14,.69)
      const low = exact?mix(margin,point,p):margin
      const high = exact?mix(right,point,p):mix(margin,right,p)
      leftEnd.setAttribute('cx',low)
      rightEnd.setAttribute('cx',high)
      accepted.setAttribute('x1',low)
      accepted.setAttribute('x2',high)
      const now = exact && t>.42
      heading.textContent = now ? `Exactly $${due}` : `At most $${paid}`
      fade(goal,exact?p:0)
      fade(required,exact?p:0)
      const fail = data.kind==='post'
      for (const stroke of [x1,x2]) fade(stroke,fail?ease(t,.6,.76):0)
      fade(origin,fail?1-ease(t,.55,.66):1)
      output.setAttribute('fill',color(fail&&t>.65?'red':'chalk'))
      marker.textContent = `$${result} ` + (fail?'fails':'passes') + ' the check'
      marker.setAttribute('fill',color(fail?'red':'mint'))
      fade(marker,ease(t,.71,.88))
    })
  }

  function prices() {
    const {previousPrice, before} = data
    text(center,31,`Both times you pay $${paid}`,'soft',small?16:21)
    function receipt(y,price,due) {
      const left = text(margin,y,'Price $'+price,'gold',small?15:20)
      const right = text(w-margin,y,'Change $'+due,'mint',small?15:20)
      left.setAttribute('text-anchor','start')
      right.setAttribute('text-anchor','end')
      const height = small?19:25
      const cost = enamel(box(margin,y+11,0,height,'gold',3),'gold')
      const change = enamel(box(margin,y+11,0,height,'mint',3),'mint')
      const split = line(0,y+8,0,y+height+14,'board',3)
      if (!paid) line(margin,y+20,w-margin,y+20,'guide',2,'4 4')
      return (value,price) => {
        const extra = span*value/(paid||1)
        cost.setAttribute('width',paid ? span-extra : 0)
        change.setAttribute('x',w-margin-extra)
        change.setAttribute('width',extra)
        move(split,w-margin-extra,0)
        fade(split,value>0 && value<paid?1:0)
        left.textContent = 'Price $'+price
        right.textContent = 'Change $'+value
      }
    }
    receipt(h*.33,previousPrice,before)(before,previousPrice)
    if (before!==due) {
      const x = margin+span*(paid-before)/paid
      const end = margin+span*(paid-due)/paid
      const y = h*.33+(small?30:36)
      const direction = Math.sign(end-x)
      const guide = line(x,y,x,h*.72+10,'soft',1,'3 5')
      reveal(guide,.06,.22)
      trace(`M${x} ${y+17} H${end} l${-direction*5} -4 m${direction*5} 4 l${-direction*5} 4`,'chalk',1.6,.2,.79)
    }
    const update = receipt(h*.72,price,due)
    frames.push(t => {
      const current = Math.round(mix(previousPrice,price,ease(t,.2,.8)))
      update(ChangeReview.goal(paid,current),current)
    })
  }

  function compare() {
    const skipped = data.kind === 'skip'
    const right = result === due
    const x = w*.29
    const y = h*.53
    const sign = skipped ? '?' : right ? '=' : '≠'
    const glyph = text(center,y+7,sign,skipped?'gold':right?'mint':'red',small?24:33,'')
    reveal(glyph,.53,.69)
    for (const side of [-1,1]) {
      const offset = side*(small?24:32)
      trace(`M${center} ${y+offset}v${side*(h*.27)}`,'guide',1,.5,.76)
    }
    text(x,y-51,'Change due','soft')
    text(w-x,y-51,'Fix '+data.candidate.id+' returns','soft')
    math(x,y+10,'$'+due,'mint',small?36:53)
    const shade = skipped?'gold':right?'mint':'red'
    const value = math(w-x,y+10,skipped?'Skipped':'$'+result,shade,skipped?numberSize:small?36:53)
    const status = skipped ? 'Outside the rule' : right ? 'Correct change' : `Short by $${due-result}`
    const base = w-x
    trace(`M${base-w*.09} ${y+24} q${w*.085} -6 ${w*.18} -3`,shade,2,.53,.77)
    reveal(text(w-x,y+58,status,shade),.62,.82)
    reveal(text(x,y+58,'On this receipt','soft'),.17,.35)
    frames.push(t => {
      const p = ease(t,.22,.6)
      fade(value,p)
      move(value,0,18*(1-p))
    })
  }

  function delivery() {
    const y = h*.53
    const end = w-margin
    const promised = margin+span/3
    text(center,36,'Promised within 30 min','gold',small?16:20)
    line(margin,y,end,y,'guide',3)
    line(margin,y,promised,y,'gold',7)
    line(promised,y-38,promised,y+21,'gold',2,'5 4')
    for (const n of [0,30,60,90]) text(margin+span*n/90,y+46,n+'m','soft',labelSize,'')
    // The clock rides with the van. The original deadline never moves.
    const route = line(promised,y,end,y,'red',4)
    const van = element('g',{})
    const scale = small ? .82 : 1.1
    van.append(enamel(box(-32,-37,39,29,'gold',3),'gold'))
    van.append(box(-32,-12,64,6,'soft',2))
    element('path',{d:'M9 -30 H21 L31 -18 V-10 H9 Z',fill:color('mint')},van)
    element('path',{d:'M13 -26 H20 L26 -18 H13 Z',fill:color('board')},van)
    van.append(line(-25,-23,-1,-23,'board',2))
    van.append(line(-8,-29,-1,-23,'board',2),line(-8,-17,-1,-23,'board',2))
    const wheels = [-20,20].map(x=>{
      van.append(rim(dot(x,-7,6.3,'board'),'chalk',.8,1.4))
      const hub = line(x-3,-7,x+3,-7,'soft',2)
      van.append(hub)
      return {x,hub}
    })
    const clock = text(margin,y-48*scale,'','chalk',labelSize,'')
    pulse(promised,y,12,'gold',.31,.48)
    frames.push(t => {
      const p = ease(t,.08,.85)
      const x = margin+span*p
      move(clock,span*p,0)
      van.setAttribute('transform',`translate(${x} ${y}) scale(${scale})`)
      for(const wheel of wheels) wheel.hub.setAttribute('transform',`rotate(${p*span*180/(Math.PI*6.3*scale)} ${wheel.x} -7)`)
      route.setAttribute('x2',Math.max(x,promised))
      fade(route,p>1/3?1:0)
      clock.textContent = Math.round(p*90)+'m'
      clock.setAttribute('fill',color(p>1/3?'red':'chalk'))
    })
  }

  switch (scene) {
    case 'pay': payment(); break
    case 'limit':
    case 'exact': rule(); break
    case 'price': prices(); break
    case 'compare': compare(); break
    case 'delivery': delivery(); break
  }
  return t => { for (const frame of frames) frame(t) }
}

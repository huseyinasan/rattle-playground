// Each scene is built once. Its frame function can be played or scrubbed in either direction.
function drawAverage(svg, data, small) {
  'use strict'
  const {w,h,frames,mix,ease,color,element,text,line,box,dot,fade,move,reveal,math,enamel,rim,trace,pulse,token} = diagram(svg, small)
  const {a,b,target,outcome} = data
  // A dollar never changes color when it moves to the other day.
  function spend(sharing) {
    const centers = [w*.17,w*.494]
    const donor = a>b ? 0 : 1
    const amounts = [a,b]
    const extra = Math.max(a,b)-target
    const odd = (a+b)%2
    const max = Math.max(20,a,b)
    const cols = Math.ceil(Math.sqrt(max*1.18))
    const rows = Math.ceil(max/cols)
    const pitch = Math.min(w*.264/cols,(h-116)/rows)
    const bottom = h-56-pitch/2
    function position(day,i) {
      return [centers[day]+(i%cols-(cols-1)/2)*pitch,bottom-Math.floor(i/cols)*pitch]
    }
    line(w*.662,32,w*.662,h-32,'guide',1,'4 5')
    const colors = ['mint','gold']
    // Count whole dollars as they land. The last odd dollar is rounded away.
    const transfers = extra-odd
    const at = order => .06+.36*order/Math.max(1,transfers-1)
    for (const [day,count] of amounts.entries()) {
      const x = centers[day]
      const value = math(x,44,'$'+count,colors[day])
      const label = text(x,h-25,day ? 'Tuesday':'Monday','soft')
      if (sharing) {
        const split = text(x,h-25,'Equal share','soft')
        frames.push(t => {
          const p = ease(t,.65,.8)
          let moved = 0
          while (moved<transfers && t>=at(moved)+.2) moved++
          const delta = day===donor ? -moved-(t>=.65?odd:0) : moved
          value.textContent = '$'+(count+delta)
          value.setAttribute('fill',color(p>.6?'chalk':colors[day]))
          fade(label,1-p)
          fade(split,p)
        })
      }
      const edge = centers[day]-cols*pitch*.5
      const shelf = h-51
      trace(`M${edge} ${shelf}h${pitch*cols}`,colors[day],1.6,0,.21)
      for (let i=0; i<count; i++) {
        const [x,y] = position(day,i)
        const coin = token(x,y,pitch*.423,colors[day])
        if (!sharing) {
          const delay = .04 + .42*i/count + day*.1
          frames.push(t => {
            const p = ease(t,delay,delay+.22)
            fade(coin,p)
            move(coin,0,(p-1)*pitch + 2*Math.sin(Math.PI*p))
          })
        } else if (day === donor && i>=target) {
          if (odd && i === target) {
            frames.push(t => fade(coin,1-ease(t,.5,.68)))
            continue
          }
          // Lead with the nearest coin and fill the far side first. Adjacent
          // coins can follow the same arc without crossing on the way.
          const order = day ? i-target-odd : count-1-i
          const slotIndex = day ? order : transfers-1-order
          const delay = at(order)
          const [xx,yy] = position(1-day,amounts[1-day]+slotIndex)
          // Leave the receiving slot visible until the traveling unit settles.
          if (pitch>10) {
            const slot = element('circle',{cx:xx,cy:yy,r:pitch*.42,fill:'none','stroke-dasharray':'2 3'})
            rim(slot,colors[day],.55)
            frames.push(t=>fade(slot,1-ease(t,delay+.17,delay+.225)))
          }
          frames.push(t => {
            const p = ease(t,delay,delay+.225)
            const lift = Math.min(38,Math.min(y,yy)-54)
            const arc = Math.sin(Math.PI*ease(t,delay-.018,delay+.24))
            move(coin,(xx-x)*p,(yy-y)*p-lift*arc)
          })
        }
      }
    }
    const x = w*.83
    const y = h/2
    const ink = sharing || target===outcome.result ? 'mint' : 'red'
    text(x,y-48,sharing ? 'Average' : 'Dashboard','soft')
    const reported = math(x,y+13,'$'+(sharing ? target : outcome.result),ink,small?39:60)
    const stroke = element('path',{
      d:`M ${x-w*.087} ${y+28} q ${w*.08} -7 ${w*.176} -4`,
      stroke:color(ink),fill:'none','stroke-width':2,'stroke-linecap':'round',pathLength:1,'stroke-dasharray':1
    })
    text(x,y+58,'per day','soft')
    reveal(reported,sharing ? .7 : .55, sharing ? .84 : .73)
    frames.push(t => stroke.setAttribute('stroke-dashoffset',1-ease(t,.76,.95)))
  }

  function tighten() {
    const left = w*.145
    const right = w*.9
    const goal = target ? left+(right-left)*.78 : left
    const y = h*.53
    const badge = text(w/2,40,'','mint',small?17:22)
    line(left-20,y,right+8,y,'guide',2)
    if (target) {
      const unit = (goal-left)/target
      const tick = unit * Math.ceil(12/unit)
      for (let x=left;x<right;x+=tick) line(x,y-5,x,y+5)
    }
    const band = line(left,y,goal,y,'mint',9)
    const edge = dot(left,y,7,'mint')
    rim(enamel(dot(goal,y,9,'mint'),'mint'),'chalk',.8,1.5)
    pulse(goal,y,14,'mint',.6,.86)
    text(goal,y+38,'$'+target,'mint',small?17:22,'')
    if (target) {
      text(left,y+38,'$0','chalk',small?17:22,'')
      line(left,y-31,left,y-12,'red',2)
      text(left+5,y-40,'Returned','red')
      reveal(line(left-6,y-6,left+6,y+6,'red',4),.33,.5)
      reveal(line(left+6,y-6,left-6,y+6,'red',4),.33,.5)
    }
    const result = text(w/2,h-22,target ? '$0 fails' : '$0 passes',target?'red':'mint',small?17:21)
    reveal(result,.73,.86)
    frames.push(t => {
      const pos = mix(left,goal,ease(t,.2,.72))
      band.setAttribute('x1',pos)
      edge.setAttribute('cx',pos)
      badge.textContent = (t<.45 ? 'At most $' : 'Exactly $') + target
    })
  }

  function add() {
    const sum = a+b
    const overflow = outcome.kind === 'range'
    const x = w*.09
    const y = h*.49
    const scale = w*.82/Math.max(1,overflow ? 510 : data.scene === 'limit' ? 255 : sum)
    const total = x+sum*scale
    const pair = math(w/2,40,`${a} + ${b} = ${sum}`,'chalk',small?26:36)
    const height = small?24:32
    const join = x+a*scale
    enamel(box(x,y,a*scale,height,'mint',3),'mint')
    const second = enamel(box(join,y,b*scale,height,'gold',3),'gold')
    const labelA = a*scale>42 ? text((x+join)/2,y+height*.72,a,'board',small?14:19,'') : null
    const labelB = b*scale>42 ? text((join+total)/2,y+height*.72,b,'board',small?14:19,'') : null
    frames.push(t => {
      const dx = (x-join)*(1-ease(t,.05,.31))
      const dy = (height+10)*(1-ease(t,.29,.45))
      move(second,dx,dy)
      if (labelB) move(labelB,dx,dy)
      if (labelA) fade(labelA,1-ease(t,.41,.51))
      if (labelB) fade(labelB,1-ease(t,.41,.51))
      fade(pair,ease(t,.31,.47))
    })
    if (overflow) {
      const edge = x + 255*scale
      const excess = element('g',{})
      excess.append(enamel(box(edge,y,total-edge,height,'red',0),'red'))
      reveal(excess,.45,.57)
      pulse(edge,y+height/2,18,'red',.41,.65)
      for (let k=edge+5;k<total;k+=9) {
        const length = Math.min(height*.44,total-k)
        const stripe = line(k,y+height,k+length,y+height-length/.44,'board',1.6)
        excess.append(stripe)
        fade(stripe,.45)
      }
      line(edge,y-26,edge,y+height+24,'red',2.5,'5 5')
      text(edge,y-35,'255 limit','red')
      reveal(text(w/2,h-24,'Overflow · division never runs','red',small?16:22),.62,.8)
    } else {
      const half = (x+total)/2
      reveal(line(half,y-14,half,y+height+20,'chalk',2.5,'4 4'),.48,.62)
      reveal(line(half,y,half,y+height,'board',2.5,'4 4'),.48,.62)
      if (total-x>20) {
        for (const [start,end] of [[x,half],[half,total]]) {
          trace(`M${start+3} ${y+height+12} v7 H${end-3} v-7`,'soft',1.4,.54,.74)
        }
      }
      const rounded = sum%2 ? ` → ${outcome.result}` : ''
      reveal(math(w/2,h-22,`${sum} ÷ 2 = ${sum/2}${rounded}`,'mint',small?25:35),.7,.86)
    }
  }

  function halves() {
    const x = w/2
    const y = h*.5
    const r = small?27:35
    const parts = [Math.floor(a/2), Math.floor(b/2)]
    const two = data.halves === 2
    for (const [i,n] of [a,b].entries()) {
      const side = i ? 1 : -1
      const tint = i ? 'gold':'mint'
      const center = x+side*w*.275
      math(center,42,n+' ÷ 2',tint,small?24:34)
      const partX = center + (n%2 ? side*r*.7 : 0)
      reveal(math(partX,y+10,parts[i],'chalk',small?28:38),.05,.2)
      if (!(n%2)) continue
      const plus = text(partX-side*r*1.33,y+6,'+','soft')
      const half = element('path',{d:`M 0 ${-r} A ${r} ${r} 0 0 ${i} 0 ${r} Z`,fill:color(tint)})
      enamel(half,tint)
      const label = math(side*r*.42,7,'½','board',small?17:22)
      // Keep the fraction and its semicircle together until the two straight edges meet.
      const group = element('g',{})
      group.append(half,label)
      const inner = r*.85
      const arc = element('path',{d:`M 0 ${-inner} A ${inner} ${inner} 0 0 ${i} 0 ${inner}`,fill:'none'},group)
      rim(arc,'board',.28,1.3)
      const start = partX-side*r*2.84
      frames.push(t => {
        const p = ease(t,.35,.71)
        // Opposite arcs meet at the same center with both cut edges vertical.
        const sweep = Math.sin(Math.PI*p)
        const cy = two ? y+side*4*p*(1-p)*r*.63 : y+p*26
        group.setAttribute('transform',`translate(${mix(start,x,p)} ${cy}) rotate(${-sweep*16})`)
        fade(plus,ease(t,.12,.24)*(1-p))
        fade(group,ease(t,.12,.26)*(two?1:1-p))
        fade(label,1-ease(t,.63,.7))
      })
    }
    if (two) {
      pulse(x,y,r,'mint',.67,.86)
      reveal(math(x,y+11,'1','board',small?30:36),.71,.78)
      for (const side of [-1,1]) reveal(math(x+side*w*.18,y+8,'+','soft'),.7,.8)
    } else {
      reveal(math(x,y+8,'+','soft'),.7,.8)
    }
    const addend = two ? ' + 1' : ''
    const expression = `${parts[0]} + ${parts[1]}${addend} = ${outcome.result}`
    reveal(math(x,h-24,expression,'chalk',small?26:36),.74,.9)
  }

  function discount() {
    const x = w*.1
    const dx = w*.08
    const size = dx*.87
    for (const [i,label] of ['Advertised price · 20% off','Checkout price · 0% off'].entries()) {
      const y = (i+.12)*h*.5
      text(w/2,y+23,label,i?'gold':'mint',small?16:20)
      for (let j=0;j<10;j++) {
        const ink = i?'gold':'mint'
        const left = x+dx*j
        const height = h*.155
        if (!i && j>7) {
          const hole = element('rect',{x:left,y:y+36,width:size,height,rx:4,fill:'none','stroke-dasharray':'4 4'})
          rim(hole,'mint',.65,1.4)
        }
        const piece = enamel(box(left,y+36,size,height,ink),ink)
        const delay = .04*j
        frames.push(t=>{
          if (i) {
            const p = ease(t,.18+delay,.38+delay)
            move(piece,0,8*(1-p))
            fade(piece,p)
          } else if (j>7) {
            const p = ease(t,delay-.1,delay+.25)
            move(piece,0,-22*p)
            fade(piece,1-p)
          }
        })
      }
    }
  }
  switch (data.scene) {
    case 'spend': spend(false); break
    case 'share': spend(true); break
    case 'tighten': tighten(); break
    case 'add':
    case 'limit': add(); break
    case 'halves': halves(); break
    case 'discount': discount(); break
  }
  return progress => { for (const frame of frames) frame(progress) }
}

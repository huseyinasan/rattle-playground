// Scrubbing repositions the same ticket, wheels and cells. No timers inside scenes.
function drawCounter(svg,data,small) {
  'use strict'
  const {w,h,frames,mix,ease,color,element,text,line,box,dot,fade,move,reveal,math,enamel,rim,trace,pulse} = diagram(svg,small)
  const mid = w/2
  const subtitle = small?14:18

  function ticket() {
    const x = w*.19
    text(x,36,'One sale','soft')
    const y = h*.5
    const width = small?88:148
    const height = width*.61
    const stub = width*.49
    const group = element('g',{})
    group.append(rim(enamel(box(-width/2,-height/2,width,height,'gold',6),'gold'),'chalk',.4))
    const border = box(-width*.455,-height*.414,width*.61,height*.83,'board',4)
    border.setAttribute('fill','none')
    group.append(rim(border,'board',.38))
    for(const sign of [-1,1]) {
      const yy = sign*height*.32
      group.append(line(-width*.35,yy,width*.065,yy,'board',1.1))
      group.append(dot(-width*.39,yy,1.35,'board'),dot(width*.106,yy,1.35,'board'))
    }
    const cut = -width/2+stub*1.45
    for (const edge of [-1,1]) group.append(dot(cut,edge*height/2,width*.056,'board'))
    group.append(line(cut,-height*.36,cut,height*.36,'board',1.3,'3 3'))
    const num = text(-width*.14,width*.09,'+1','board',width*.27,'')
    num.setAttribute('font-weight',600)
    group.append(num)
    for (let j=0;j<9;j++) {
      const yy = (j-4)*height*.082
      group.append(line(width*.29,yy,width*.43,yy,'board',j%3===0?2:1))
    }
    frames.push(t => {
      const p = ease(t,.06,.45)
      const dx = Math.sin(Math.PI*ease(t,.16,.65))*width*.27
      group.setAttribute('transform',`translate(${x+dx} ${y+(1-p)*16}) rotate(${-9+9*p})`)
    })
  }

  function wheels(x,y,n,result) {
    const width = small?46:78
    const height = width*1.28
    const start = String(n).padStart(3,'0')
    const end = String(result ?? n).padStart(3,'0')
    const defs = element('defs',{})
    const shell = box(x-width*1.5-13,y-height/2-7,width*3+26,height+14,'board',10)
    shell.setAttribute('fill','#101918')
    rim(shell,'guide',.9,1.5)
    for (let i=0;i<3;i++) {
      const cx = x+(i-1)*(width+6)
      const left = cx-width/2
      const top = y-height/2
      const plate = enamel(box(left,top,width,height,'guide',6),'slate')
      rim(plate,'soft',.18)
      for(const side of [-1,1]) {
        const yy = y+side*(height/2-4)
        fade(line(left+6,yy,left+width-6,yy,side<0?'soft':'board',1.4),.38)
      }
      const clip = element('clipPath',{id:'wheel-'+i},defs)
      element('rect',{x:left,y:top,width,height},clip)
      const reel = element('g',{'clip-path':'url(#wheel-'+i+')'})
      const label = char => text(cx,y+width*.29,char,'chalk',width*.88,'')
      const previous = label(start[i])
      reel.append(previous)
      fade(line(left+1,y,left+width-1,y,'board',1.65),.68)
      for(const side of [-1,1]) {
        const sx = cx+side*(width/2-2)
        box(sx-2,y-4,4,8,'guide',1)
      }
      if (start[i] === end[i]) continue
      const next = label(end[i])
      next.setAttribute('fill',color('mint'))
      reel.append(next)
      frames.push(t=>{
        // The units wheel turns first and carries into the next wheel.
        const lag = (2-i)*.053
        const shift = ease(t,.32+lag,.6+lag)
        plate.setAttribute('stroke-opacity',.18+.64*shift)
        plate.setAttribute('stroke',color(shift>.5?'mint':'soft'))
        move(previous,0,-height*shift)
        move(next,0,height*(1-shift))
      })
    }
  }

  function sale() {
    ticket()
    const y = h*.5
    const counter = w*.69
    const fits = data.state === 'match'
    const ink = fits?'mint':'red'
    const arrowX = w*.4
    text(counter,36,fits?'Tickets sold':'Starting count','soft')
    wheels(counter,y,data.n,data.result)
    const arrow = text(arrowX,y+8,'→','soft',small?22:35,'')
    if (!fits) pulse(arrowX,y,small?13:21,'red',.45,.72)
    const status = fits ? `${data.n} + 1 = ${data.result}` : `${data.goal} exceeds 255`
    reveal(math(mid,h-23,status,ink,small?24:33),.59,.8)
    frames.push(t => {
      const p = ease(t,.28,.6)
      arrow.textContent = !fits && p>.6 ? '×' : '→'
      arrow.setAttribute('fill',color(p>.6?ink:'soft'))
      fade(arrow,Math.abs(1-2*p))
    })
  }

  function guard() {
    const fits = data.state === 'match'
    const x = w*.23
    const y = h*.52
    const gate = mid
    const ink = fits?'mint':'gold'
    text(mid,37,'Start below 255','soft',subtitle+2)
    line(w*.085,y,w*.705,y,'guide',1.4,'4 6')
    for (const side of [-1,1]) {
      const yy = y+side*51
      rim(enamel(box(gate-13,yy-4,26,8,'guide',3),'slate'),'soft',.35)
    }
    const top = line(gate,y-47,gate,y,'gold',6)
    const bottom = line(gate,y,gate,y+47,'gold',6)
    const beacon = rim(dot(gate,y,8,'gold'),'board',1,2)
    if (!fits) pulse(gate,y,14,'gold',.28,.51)
    const badge = element('g',{})
    const width = small?76:114
    const card = rim(enamel(box(-width/2,-width*.32,width,width*.64,'mint',7),'mint'),'chalk',.6)
    badge.append(card)
    // Both finishes must be ready before the timeline can be scrubbed.
    if (!fits) enamel(card,'gold')
    const edge = box(-width/2+4,-width*.32+4,width-8,width*.64-8,'board',4)
    edge.setAttribute('fill','none')
    badge.append(rim(edge,'board',.32))
    badge.append(text(0,width*.11,String(data.n),'board',width*.34,''))
    const label = text(w*.77,y+7,'+1','soft',small?23:33,'')
    const result = fits ? `${data.n} + 1 = ${data.result}` : `${data.n} skipped · No result`
    reveal(text(mid,h-22,result,ink,small?17:23),.67,.84)
    frames.push(t => {
      const approach = ease(t,.05,.32)
      const travel = ease(t,.39,.75)
      const stop = gate-width*.5-10
      const center = mix(x,stop,approach)
      move(badge,mix(center,fits?w*.77:x,travel),y)
      const gap = fits ? 47*ease(t,.24,.45) : 0
      move(beacon,0,-gap)
      beacon.setAttribute('fill',color(gap?'mint':'gold'))
      top.setAttribute('y2',y-gap)
      bottom.setAttribute('y1',y+gap)
      fade(label,fits ? 1-ease(t,.4,.56) : 1-.48*travel)
      enamel(card,!fits && approach===1?'gold':'mint')
      badge.lastChild.textContent = fits && travel>.86 ? data.result : data.n
    })
  }

  function coverage() {
    const size = small?8.35:11.2
    const left = small?19:86
    const top = (h-16*size)/2-3
    const col = small?260:514
    const last = data.reports[0].cells.length-1
    const colors = {match:'mint',excluded:'gold',failure:'red'}
    const grid = data.reports[0].cells
    for (let i=0;i<grid.length;i++) {
      const x = left+i%16*size
      const y = top+Math.floor(i/16)*size
      const cell = box(x,y,size-1.65,size-1.65,colors[data.reports[0].key[grid[i]]],1.2)
      if (i!==last) {
        // Every passing cell stays in place as attention shifts to start 255.
        const delay = (i%16+Math.floor(i/16))*.011
        frames.push(t=>fade(cell,.34+.66*ease(t,delay,delay+.19)))
        continue
      }
      const outline = box(x-2.5,y-2.5,size+3.35,size+3.35,'board',2)
      outline.setAttribute('fill','none')
      outline.setAttribute('stroke',color('chalk'))
      const after = data.reports[1]
      const cx = x+size*.4
      const cy = y+size*.4
      const pin = small?17:26
      const px = cx+(small?18:49)
      const py = cy+(small?26:1)
      const badge = element('g',{})
      const sx = cx+(small?4:7)
      const sy = cy+(small?5:0)
      badge.append(line(px,py,sx,sy,'board',4),line(px,py,sx,sy,'chalk',1.4))
      const fill = rim(dot(px,py,pin,'red'),'board',1,2.5)
      badge.append(fill,text(px,py+pin*.26,last,'board',pin*.8,''))
      pulse(cx,cy,pin*.47,'gold',.55,.8)
      frames.push(t=>{
        fill.setAttribute('fill',color(t<.62?'red':'gold'))
        const p = ease(t,.32,.5)
        fade(badge,p)
        move(badge,0,-pin*.3*(1-p))
      })
      frames.push(t=>{
        cell.setAttribute('fill',color(t<.62?'red':colors[after.key[after.cells[i]]]))
        outline.setAttribute('stroke-width',1.4+1.8*Math.sin(Math.PI*ease(t,.25,.8)))
      })
    }
    text(left+size*8,top+size*16+24,'Starts 0 to 255','soft',small?13:16)
    text(col,h*.19,'All starting counts','soft')
    text(col,h*.33,data.before.match+' pass · '+data.before.failure+' error','red',small?16:24)
    line(col-w*.2,h*.45,col+w*.2,h*.45)
    reveal(text(col,h*.6,'Only counts below 255','soft'),.35,.54)
    reveal(text(col,h*.74,data.after.match+' pass · '+data.after.excluded+' skipped','gold',small?15:24),.55,.76)
    reveal(text(col,h*.9,'No extra passes','mint'),.78,.92)
  }

  function returns() {
    const dx = small?31:50
    const dy = small?39:46
    text(mid,35,'Return window · 30 days','chalk',subtitle+2)
    for (let i=0;i<30;i++) {
      const x = mid + (i%10-4.5)*dx
      const y = h*.57 + (Math.floor(i/10)-1)*dy
      const day = box(x-dx*.45,y-dy*.4,dx*.9,dy*.8,'guide',4)
      if(i===29) {
        day.setAttribute('fill','none')
        day.setAttribute('stroke-dasharray','4 3')
        rim(day,'gold',.96,1.6)
        pulse(x,y,dx*.55,'gold',.65,.86)
      }
      const name = text(x,y+5,i+1,'chalk',small?14:18,'')
      if (i===29) continue
      frames.push(t=>{
        const p = ease(t,.03+i*.022,.115+i*.022)
        const shift = -4*Math.sin(Math.PI*p)
        move(day,0,shift)
        move(name,0,shift)
        day.setAttribute('fill',color(p>.5?'mint':'guide'))
        name.setAttribute('fill',color(p>.5?'board':'chalk'))
      })
    }
    reveal(text(mid,h-14,'29 tested · 1 untested','soft'),.7,.86)
  }
  if (data.scene==='coverage') coverage()
  else if (data.scene==='returns') returns()
  else if (data.scene==='guard') guard()
  else sale()
  return t => { for (const frame of frames) frame(t) }
}

'use strict'

const canvas = document.querySelector('#world')
const ctx = canvas.getContext('2d')
const ink = '#090c20'
const cyan = '#48faff'
const yellow = '#ffdb45'
const pink = '#ff477a'
const lime = '#b7ff63'

function box(x,y,w,h,color) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x),Math.round(y),w,h)
}

function poly(color,...points) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(points[0],points[1])
  for (let i=2; i<points.length; i+=2) ctx.lineTo(points[i],points[i+1])
  ctx.closePath()
  ctx.fill()
}

function circle(x,y,r,color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fill()
}

function glow(x,y,r,color) {
  const gradient = ctx.createRadialGradient(x,y,0,x,y,r)
  gradient.addColorStop(0,color)
  gradient.addColorStop(1,color.slice(0,7)+'00')
  circle(x,y,r,gradient)
}

function sky() {
  const gradient = ctx.createLinearGradient(0,0,0,212)
  gradient.addColorStop(0,'#110e31')
  gradient.addColorStop(.45,'#543099')
  gradient.addColorStop(.75,'#e04e89')
  gradient.addColorStop(1,'#ffb35d')
  box(0,0,480,270,gradient)
  for (let i=0; i<150; i++) box(Math.random()*480,Math.random()*120,1,1,'#cbcaff88')
  glow(334,118,120,'#ff602da8')
  circle(334,118,77,'#ffbd57')
  for (let y=83; y<177; y+=7) {
    const w = Math.sqrt(77**2-(y-118)**2)
    box(334-w,y,Math.round(w*2),1+(y>113?2:0),'#f96565')
  }
  for (let layer=0; layer<3; layer++) {
    for (let x=0; x<480;) {
      const w = 12+Math.floor(Math.random()*26)
      const y = 66+layer*39+Math.floor(Math.random()*95)
      const shade = ['#713575','#392464','#161331'][layer]
      box(x,y,w,270-y,shade)
      box(x+4,y-5,w-10,6,shade)
      box(x+7,y-23,1,21,shade)
      box(x+7,y-23,1,2,pink)
      for (let j=3; j<w-2; j+=4) {
        for (let k=y+5; k<230; k+=6) {
          if (Math.random()<.28) box(x+j,k,2,3,layer===2?'#6752ac':'#ff8386')
        }
      }
      if (layer===2) {
        const color = Math.random()<.5 ? pink : cyan
        box(x+w-3,y+1,1,43,color)
        glow(x+w-3,y+9,12,color+'55')
      }
      x+=w+3
    }
  }
  box(0,216,480,54,'#100e25')
  for (let i=0;i<80;i++) {
    box(Math.random()*480,218+Math.random()*50,Math.random()*28,1,i%3?'#342254':'#ae3970')
  }
}

function robot(x,y,scale,dir,accent,step=0,flash=false,divine=false) {
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(scale*dir,scale)
  const metal = divine ? '#ffb235' : flash ? '#fff' : '#9bb7dc'
  const light = flash ? '#fff' : '#e5f6ff'
  const dark = '#35456a'
  const gun = '#1a2446'
  for (const side of [-1,1]) {
    ctx.save()
    ctx.translate(side*5,side*step)
    box(-4,-13,8,13,ink)
    box(-3,-12,6,4,dark)
    box(-3,-7,6,4,metal)
    box(-3,-7,2,4,light)
    box(-4,-3,9,3,ink)
    box(-3,-2,6,1,dark)
    ctx.restore()
  }
  box(-11,-25,20,14,ink)
  box(-10,-24,5,10,dark)
  box(-10,-23,2,5,accent)
  box(-7,-25,14,8,metal)
  box(-4,-17,9,5,dark)
  box(-4,-13,9,1,accent)
  box(-2,-23,5,4,ink)
  box(-1,-22,3,2,accent)
  box(-10,-24,7,7,ink)
  box(-9,-23,5,4,light)
  box(-9,-20,5,2,metal)
  box(-8,-18,2,3,accent)
  // Helmet, antenna and visor
  box(-7,-38,1,9,ink)
  box(-7,-38,1,2,accent)
  poly(ink,-8,-32,-4,-36,5,-36,9,-32,9,-25,4,-22,-5,-22,-8,-25)
  box(-5,-34,10,10,metal)
  box(-3,-35,7,3,light)
  box(-3,-35,2,3,accent)
  box(0,-35,1,3,dark)
  box(-7,-32,3,6,dark)
  box(-6,-30,2,2,accent)
  box(-3,-31,12,5,ink)
  box(-2,-30,10,2,accent)
  box(0,-30,7,1,'#ffffff')
  box(1,-25,4,2,dark)
  glow(4,-29,8,accent+'59')
  // Rail rifle
  box(1,-18,7,5,ink)
  box(3,-17,4,2,metal)
  box(-3,-21,19,6,ink)
  box(-2,-20,16,4,gun)
  box(5,-21,6,1,metal)
  box(6,-19,8,1,accent)
  box(16,-19,4,2,ink)
  box(19,-19,1,2,accent)
  ctx.restore()
}

function zombie(x,y,scale,dir,step=0,flash=false) {
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(scale*dir,scale)
  const skin = flash ? '#fff' : '#739780'
  const shade = '#385264'
  box(-6,-11,12,6,ink)
  box(-7,-6,4,6,ink)
  box(3,-6,5,6,ink)
  box(-6,-6,2,4,shade)
  box(4,-6,3,4,skin)
  poly(ink,-8,-20,0,-24,7,-19,6,-9,-7,-8)
  box(-6,-20,10,9,'#4d3258')
  box(-5,-17,6,5,shade)
  box(-6,-10,3,2,'#4d3258')
  box(-8,-18,5,9,ink)
  box(-7,-17,3,6,skin)
  box(-7,-12,2,2,lime)
  box(3,-19,11,4,ink)
  box(5,-18,8,2,skin)
  box(12,-20,2,2,skin)
  box(14,-17,2,1,skin)
  box(5,-15,6,3,ink)
  box(6,-14,5,1,skin)
  box(-3,-30+step,12,11,ink)
  box(-2,-29+step,9,9,skin)
  box(-2,-28+step,3,6,shade)
  box(1,-26+step,8,3,ink)
  box(2,-25+step,2,1,lime)
  box(6,-25+step,3,1,lime)
  box(4,-22+step,5,2,ink)
  box(5,-22+step,1,1,'#fdffcd')
  glow(6,-25+step,6,'#beff6644')
  ctx.restore()
}

function monster(x,y,scale,dir,flash=false) {
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(scale*dir,scale)
  const hide = flash ? '#fff' : '#693264'
  const rim = '#e45075'
  for (const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    box(4,-18,13,18,ink)
    box(5,-17,10,12,hide)
    box(7,-8,13,8,ink)
    box(11,-7,6,3,hide)
    poly(ink,9,-40,17,-57,22,-44,25,-51,29,-30,23,-11,14,-11,12,-24)
    poly(hide,13,-37,17,-50,20,-38,25,-42,27,-29,22,-20,15,-24)
    poly(rim,17,-50,20,-38,16,-41)
    box(16,-24,9,10,hide)
    for (let i=0;i<3;i++) poly(pink,16+i*3,-15,18+i*3,-15,16+i*3,-8)
    poly(ink,3,-44,16,-65,14,-47,9,-35)
    poly(rim,5,-45,15,-62,10,-46)
    ctx.restore()
  }
  poly(ink,-17,-37,-8,-47,10,-47,18,-34,9,-11,-8,-11)
  poly(hide,-15,-35,-8,-43,11,-43,15,-33,8,-15,-8,-15)
  box(-8,-39,17,13,ink)
  poly(pink,-8,-38,-1,-34,-2,-32,-7,-34)
  poly(pink,10,-38,3,-34,4,-32,9,-34)
  box(-6,-30,14,4,ink)
  for (let i=0;i<4;i++) poly('#ffeaba',-5+i*3,-30,-3+i*3,-30,-4+i*3,-27)
  glow(1,-34,14,'#ff004d59')
  poly(pink,-4,-22,0,-25,5,-22,0,-16)
  box(-1,-22,3,3,'#fff1c5')
  ctx.restore()
}

function cover() {
  sky()
  monster(410,219,2.45,-1)
  zombie(462,229,1.9,-1)
  zombie(360,225,1.5,-1)
  robot(234,218,2.6,1,yellow)
  robot(345,222,2.6,1,'#f89367')
  robot(289,252,3.9,1,cyan)
  const shade = ctx.createLinearGradient(0,0,285,0)
  shade.addColorStop(0,'#08091ff5')
  shade.addColorStop(.68,'#090b21b8')
  shade.addColorStop(1,'#090b2100')
  box(0,0,480,270,shade)
  for (let i=0; i<80; i++) {
    const x = 215+Math.random()*265
    box(x,Math.random()*270,Math.random()*4+1,1,i%2?'#ff8841':'#ffd363')
  }
}

function wings(x,y,t) {
  ctx.save()
  ctx.translate(x,y-24)
  glow(0,0,84,'#ffbe4399')
  for (const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    ctx.rotate(Math.sin(t*7)*.08)
    for (let i=0;i<5;i++) {
      const tip = 62-i*6
      const height = -43+i*13
      poly('#ffb020',4,6,22,-12,tip,height,tip-13,height+17,12,13)
      poly('#fffaca',5,6,22,-10,tip,height,tip-22,height+18,12,9)
    }
    ctx.restore()
  }
  ctx.beginPath()
  ctx.ellipse(0,-24,14,4,0,0,Math.PI*2)
  ctx.lineWidth = 2
  ctx.strokeStyle = '#ffeb88'
  ctx.stroke()
  ctx.restore()
}

function finaleScene(t) {
  const dawn = Math.min(1,t/4)
  const sky = ctx.createLinearGradient(0,0,0,295)
  sky.addColorStop(0,'#0e1536')
  sky.addColorStop(.5,'#6d5196')
  sky.addColorStop(1,'#ff9962')
  box(0,0,640,360,sky)
  const sunY = 272-42*dawn
  glow(320,sunY,180,'#ff9844dd')
  circle(320,sunY,39,'#fff4c1')
  for (let i=0;i<40;i++) {
    const x = i*17
    const h = 36+Math.sin(i*77)*20+Math.abs(x-320)*.38
    box(x,285-h,16,h,'#252344')
    box(x+5,268-h,1,18,'#252344')
    for (let j=0;j<6;j++) {
      if (t>j*.55) box(x+4,291-h+j*6,7,1,'#ffb552')
    }
  }
  // A distant signal appears above the skyline.
  if (t>2) {
    const x = 430+(t-2)*13
    const y = 110-(t-2)*5
    glow(x,y,10,'#73ffffb3')
    box(x,y,3,1,'white')
  }
  box(0,276,640,84,ink)
  const scale = 2.1-dawn*.92
  robot(320-39*scale,282,scale*.8,1,yellow)
  robot(320+39*scale,282,scale*.8,-1,'#ff9956')
  robot(320,287,scale,1,cyan)
  const border = Math.min(56,Math.max(0,(t-1)*24))
  box(0,0,640,border,'#02030a')
  box(0,360-border,640,border,'#02030a')
}

function arena() {
  box(0,0,640,360,'#111326')
  for (let x=0; x<640; x+=28) {
    const height = 10+Math.floor(Math.random()*28)
    box(x,0,24,height,'#282649')
    box(x+1,height-3,21,2,x%3?'#715bc4':'#df3869')
    for (let k=0;k<4;k++) box(x+3+k*5,4,2,3,'#554a8c')
  }
  box(0,38,640,322,'#202845')
  for (let x=0;x<640;x+=40) {
    for (let y=40;y<360;y+=32) {
      box(x,y,39,31,Math.random()<.5?'#242e4e':'#283151')
      box(x+2,y+2,2,2,'#414b6e')
    }
  }
  for (const y of [53,346]) {
    box(0,y-3,640,7,ink)
    for (let x=0; x<640; x+=32) {
      box(x,y,24,1,'#6588be')
      if (x%96===0) {
        box(x,y-1,12,3,cyan)
        glow(x+6,y,16,'#34edff66')
      }
    }
  }
  for (let x=0;x<640;x+=46) {
    box(x,191,22,2,'#536282')
    box(x,196,22,2,'#536282')
  }
  for (const x of [30,580]) {
    for (let y=82;y<320;y+=22) {
      poly('#595176',x,y,x+28,y,x+24,y+6,x-4,y+6)
    }
  }
  ctx.font='bold 74px sans-serif'
  ctx.fillStyle='#ffffff09'
  ctx.fillText('07',280,176)
}

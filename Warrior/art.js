'use strict'

const canvas = document.querySelector('#world')
const ctx = canvas.getContext('2d')
const cyan = '#5cf7ff'
const yellow = '#ffce5a'
const pink = '#ff4d63'
const lime = '#b7ff63'
const ink = '#090e1b'
const art = {}
const ready = Promise.all(['city','arena','robot','infected','beast'].map(name=>{
  const image = new Image()
  art[name] = image
  image.src = name+'.svg'
  return image.decode()
}))

function fitCanvas() {
  const ratio = Math.min(3,window.devicePixelRatio || 1)
  const bounds = canvas.parentElement.getBoundingClientRect()
  if (!bounds.width || !bounds.height) return
  const width = Math.round(bounds.width*ratio)
  const height = Math.round(bounds.height*ratio)
  if (canvas.width===width && canvas.height===height) return
  canvas.width = width
  canvas.height = height
  ctx.setTransform(canvas.width/640,0,0,canvas.height/360,0,0)
  ctx.imageSmoothingQuality = 'high'
}

function box(x,y,w,h,color) {
  ctx.fillStyle = color
  ctx.fillRect(x,y,w,h)
}

function poly(color,...points) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(points[0],points[1])
  for (let i=2;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1])
  ctx.closePath()
  ctx.fill()
}

function glow(x,y,r,color) {
  const gradient = ctx.createRadialGradient(x,y,0,x,y,r)
  gradient.addColorStop(0,color)
  gradient.addColorStop(1,color.slice(0,7)+'00')
  box(x-r,y-r,r*2,r*2,gradient)
}

function shadow(x,y,r) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(1,.27)
  glow(0,0,r,'#030814ee')
  ctx.restore()
}

function robot(x,y,scale,dir,accent,step=0,flash=false,divine=false) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(dir*scale,scale)
  const color = divine ? yellow : accent
  glow(0,-24,33,color+'29')
  if (flash) ctx.filter = 'brightness(1.65)'
  else if (divine) ctx.filter = 'sepia(.85) saturate(1.9) brightness(1.25)'
  else if (accent!==cyan) ctx.filter = 'hue-rotate(218deg) saturate(1.45) brightness(.82)'
  const image = art.robot
  // The upper body and the legs move independently during a stride.
  const stride = step*.8
  ctx.drawImage(image,0,0,900,552,-20,-54+stride,50,30.67)
  ctx.drawImage(image,0,552,900,408,-20,-23.33+stride,50,23.33-stride)
  ctx.restore()
}

function zombie(x,y,scale,dir,step=0,flash=false) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(scale*dir,scale)
  ctx.rotate(step*.035)
  if (flash) ctx.filter = 'brightness(1.9)'
  ctx.drawImage(art.infected,-16,-46,39,46)
  ctx.restore()
}

function monster(x,y,scale,dir,flash=false) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(scale*dir,scale)
  glow(0,-43,44,'#ff401638')
  if (flash) ctx.filter = 'brightness(1.55)'
  ctx.drawImage(art.beast,-42,-82,87,82)
  ctx.restore()
}

function cover() {
  ctx.drawImage(art.city,0,0,640,360)
  shadow(517,311,120)
  monster(553,307,2.85,-1)
  zombie(614,330,2.05,-1)
  shadow(358,317,63)
  robot(352,308,2.58,1,yellow)
  shadow(476,321,57)
  robot(481,314,2.62,1,'#ff9956')
  shadow(406,345,110)
  robot(402,342,4.25,1,cyan)
  const shade = ctx.createLinearGradient(0,0,409,0)
  shade.addColorStop(0,'#050c19fa')
  shade.addColorStop(.53,'#050e1de8')
  shade.addColorStop(.85,'#09152767')
  shade.addColorStop(1,'#090e1b00')
  box(0,0,640,360,shade)
}

function wings(x,y,t,color) {
  ctx.save()
  ctx.translate(x,y-32)
  glow(0,0,94,color+'66')
  for (const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    ctx.rotate(Math.sin(t*7)*.08)
    for (let i=0;i<7;i++) {
      const tip = 78-i*6
      const height = -45+i*10
      poly(color,5,8,26,-18,tip,height,tip-12,height+15,16,15)
      poly('#fffaca',6,6,22,-10,tip,height,tip-24,height+17,12,10)
    }
    ctx.restore()
  }
  ctx.beginPath()
  ctx.ellipse(0,-29,14,4,0,0,Math.PI*2)
  ctx.lineWidth = 1.8
  ctx.strokeStyle = color
  ctx.stroke()
  ctx.restore()
}

function electricArc(x,y,tx,ty,color) {
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x,y)
  const steps = Math.ceil(Math.hypot(tx-x,ty-y)/12)
  for (let i=1;i<steps;i++) {
    const jitter = Math.sin(i*13.1+game.time*32)*7
    ctx.lineTo(x+(tx-x)*i/steps+jitter,y+(ty-y)*i/steps+jitter*.5)
  }
  ctx.lineTo(tx,ty)
  ctx.strokeStyle = color
  ctx.lineWidth = 6
  ctx.shadowColor = color
  ctx.shadowBlur = 12
  ctx.stroke()
  ctx.lineWidth = 2
  ctx.strokeStyle = '#f5ffff'
  ctx.stroke()
  ctx.restore()
}

function drawHazard(h) {
  const lightning = h.kind==='lightning'
  const color = lightning ? '#58eeff' : '#ff6545'
  ctx.save()
  ctx.translate(h.x,h.y)
  const progress = 1-Math.max(0,h.time/h.delay)
  ctx.globalAlpha = h.time>0 ? 1 : 1+h.time/.3
  glow(0,0,h.radius*1.5,color+'77')
  ctx.beginPath()
  ctx.arc(0,0,h.radius,0,Math.PI*2)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.5
  ctx.fillStyle = color+'33'
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0,0,h.radius*progress,0,Math.PI*2)
  ctx.strokeStyle = '#fff'
  ctx.stroke()
  if (lightning) {
    poly('#eaffff',3,-16,-10,2,-2,2,-5,15,10,-4,2,-4)
  } else {
    for (let i=0;i<6;i++) {
      ctx.rotate(Math.PI/3)
      poly('#20101a',0,0,3,12,0,27,-3,13)
    }
    poly('#ffb576',-8,4,0,-9,8,4)
  }
  ctx.restore()
}

function specialEnemy(enemy) {
  const {x,y,dir,burrow,flash} = enemy
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(dir,1)
  const shell = flash>0?'#fff':burrow?'#9d4531':'#45658b'
  const edge = burrow?'#ff955a':'#a8e6ff'
  if (burrow) {
    const step = Math.sin(game.time*18)*4
    for (const side of [-1,1]) {
      ctx.save()
      ctx.scale(side,1)
      poly(ink,0,-21,18,-30,31,-16+step,23,0,19,-13,6,-6)
      poly(shell,2,-20,18,-27,26,-15+step,19,-18,6,-10)
      poly(edge,7,-23,17,-34,17,-24)
      ctx.restore()
    }
    poly(ink,-14,-12,-10,-30,0,-37,12,-26,14,-10,0,-2)
    poly(shell,-10,-17,-7,-28,0,-31,8,-25,10,-13,0,-7)
    poly('#fff5ae',-7,-18,9,-22,4,-16)
  } else {
    zombie(0,0,1.22,1,0,flash>0)
    poly(ink,-20,-39,-10,-49,14,-46,23,-29,18,-9,-8,-7,-20,-19)
    poly(shell,-18,-37,-9,-45,13,-41,19,-28,13,-13,-7,-11,-18,-22)
    box(-13,-31,26,5,ink)
    box(-8,-30,16,2,edge)
    poly(edge,-12,-44,-18,-55,-5,-46)
    poly(edge,10,-44,23,-53,18,-39)
  }
  box(-16,-60,32,4,ink)
  box(-15,-59,30*enemy.hp/enemy.maxHp,2,edge)
  ctx.restore()
}

function drawPower(x,y,arrival) {
  const color = powerColor()
  ctx.save()
  if (game.form==='atom' && arrival>0) {
    const radius = 650*(1-arrival)
    glow(x,y,120+radius,'#ffe69ac9')
    ctx.beginPath()
    ctx.arc(x,y,radius,0,Math.PI*2)
    ctx.strokeStyle = '#fff8ed'
    ctx.lineWidth = 17
    ctx.stroke()
    box(0,0,640,360,'rgba(255,245,210,'+arrival*.65+')')
  } else if (game.form==='demon' || game.form==='lucifer') {
    ctx.translate(x,y-27)
    for (const side of [-1,1]) {
      ctx.save()
      ctx.scale(side,1)
      poly(color,12,-13,22,-44,12,-61,34,-44,24,-13)
      ctx.restore()
    }
    if (game.form==='demon') {
      ctx.beginPath()
      ctx.arc(0,27,160,0,Math.PI*2)
      ctx.lineWidth = 3
      ctx.strokeStyle = color
      ctx.stroke()
    }
  } else if (game.form==='storm') {
    for (let i=0;i<6;i++) {
      const angle = i*Math.PI/3+game.time*4
      electricArc(x,y-20,x+Math.cos(angle)*75,y+Math.sin(angle)*65,color)
    }
  }
  ctx.restore()
}

function finaleScene(t) {
  const dawn = Math.min(1,t/4)
  ctx.drawImage(art.city,0,0,640,360)
  box(0,0,640,360,'#0e1c38a6')
  glow(360,188,240,'#ff905355')
  const x = 416+Math.max(0,t-2)*13
  const y = 110-Math.max(0,t-2)*5
  if (t>2) {
    glow(x,y,10,'#73ffffb3')
    box(x,y,3,1,'white')
  }
  const scale = 2.1-dawn*.93
  robot(320-42*scale,286,scale*.82,1,yellow)
  robot(320+42*scale,286,scale*.82,-1,'#ff9956')
  robot(320,293,scale,1,cyan)
  const border = Math.min(54,Math.max(0,(t-1)*24))
  box(0,0,640,border,'#02030a')
  box(0,360-border,640,border,'#02030a')
}

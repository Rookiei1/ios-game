'use strict'

const canvas = document.querySelector('#world')
const ctx = canvas.getContext('2d')
const cyan = '#5cf7ff'
const yellow = '#ffce5a'
const pink = '#ff4d63'
const lime = '#b7ff63'
const ink = '#090e1b'
const art = {}
const sheets = ['east','pilgrimage','spirits','greek','north','novels','legends','wild','titans']
const rows = [[362,709],[362,724],[360,721],[339,701],[356,714],[358,711],[360,721],[362,696],[584]]
const frames = []
const groundTiles = {}
const ready = Promise.all([...sheets,'ground','cover','effects','props','forest','ruins','gate','player','wolf','spitter','demon','walker','crawler','dragon'].map(name=>{
  const image = new Image()
  art[name] = image
  return new Promise((resolve,reject)=>{
    image.onload = resolve
    image.onerror = ()=>reject(new Error(name))
    image.src = 'Bestiary/'+name+'.png'
  })
})).then(()=>{
  for (let id=0;id<100;id++) frames.push(creatureFrame(id))
  for (const name of ['ground','forest','ruins']) groundTiles[name] = prepareGround(art[name])
})

// Each atlas cell maps to one complete character. Draw the original texture directly.
function cell(name,index,cols=4,rows=3) {
  const image = art[name]
  const w = image.width/cols
  const h = image.height/rows
  const x = (index%cols)*w
  const y = Math.floor(index/cols)*h
  return {image,x,y,w,h}
}

function paint(frame,x,y,width,height) {
  ctx.drawImage(frame.image,frame.x,frame.y,frame.w,frame.h,x,y,width,height)
}

function creatureFrame(id) {
  const sheet = id<96 ? Math.floor(id/12) : 8
  const image = art[sheets[sheet]]
  const columns = sheet===8 ? 2 : 4
  const slot = id<96 ? id%12 : id-96
  const column = slot%columns
  const row = Math.floor(slot/columns)
  const lines = [0,...rows[sheet],image.height]
  let left = column*image.width/columns
  let right = (column+1)*image.width/columns
  if (sheet===8) {
    const division = row===0?626:681
    left = column===0?0:division
    right = column===0?division:image.width
  }
  const inset = 4
  return {image,x:left+inset,y:lines[row]+inset,
    w:right-left-2*inset,h:lines[row+1]-lines[row]-2*inset}
}

function spriteFor(id) {
  return id===100 ? cell('gate',3,2,2) : frames[id]
}

function vfx(index,x,y,size,opacity=1,angle=0,stretch=1) {
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  ctx.globalAlpha *= Math.max(0,Math.min(1,opacity))
  paint(cell('effects',index),-size/2,-size*stretch/2,size,size*stretch)
  ctx.restore()
}

// Blend opposite edges once for a continuous road as the camera crosses tile boundaries.
function prepareGround(src) {
  const side = 768, edge = 84
  const tile = document.createElement('canvas')
  tile.width = tile.height = side
  const paint = tile.getContext('2d')
  const scale = src.width/(side+edge)
  paint.drawImage(src,0,0,side*scale,side*scale,0,0,side,side)
  for (let i=0;i<edge;i++) {
    paint.globalAlpha = (1-i/edge)**2
    paint.drawImage(src,(side+i)*scale,0,scale,side*scale,i,0,1,side)
  }
  const strip = document.createElement('canvas')
  strip.width = side
  strip.height = edge
  const blend = strip.getContext('2d')
  blend.drawImage(src,0,side*scale,side*scale,edge*scale,0,0,side,edge)
  for (let i=0;i<edge;i++) {
    blend.globalAlpha = (1-i/edge)**2
    blend.drawImage(src,(side+i)*scale,side*scale,scale,edge*scale,i,0,1,edge)
  }
  for (let i=0;i<edge;i++) {
    paint.globalAlpha = (1-i/edge)**2
    paint.drawImage(strip,0,i,side,1,0,i,side,1)
  }
  return tile
}

function prop(index,x,y,size) {
  shadow(x,y,size*.45)
  paint(cell('props',index),x-size*.5,y-size,size,size)
}

function cover() {
  ctx.drawImage(art.cover,0,0,640,360)
  const shade = ctx.createLinearGradient(0,0,390,0)
  shade.addColorStop(0,'#020511dd')
  shade.addColorStop(.65,'#02051188')
  shade.addColorStop(1,'#02051100')
  box(0,0,640,360,shade)
}

function robot(x,y,scale,dir,accent,step=0,flash=false,divine=false,unit) {
  const size = 67*scale
  const moving = unit===game.player ? Math.hypot(game.velocityX,game.velocityY)>5 : Math.abs(step)>.15
  let phase = moving ? 4+Math.floor(game.time*12)%4 : 0
  if (unit.muzzle>0 && !moving) phase = 2
  else if (unit.reload>0 && !moving) phase = 1
  if (unit===game.player && divine && game.divine>powerDuration-.55) phase = 9
  if (unit.impact>0) phase = 8
  if (unit===game.player && game.hp<=0) phase = game.defeatTime<.3?10:11
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(dir,1)
  if (flash) ctx.filter = 'brightness(1.8)'
  else if (divine) ctx.filter = 'sepia(.65) brightness(1.35)'
  else if (accent!==cyan) ctx.filter = 'hue-rotate(185deg) brightness(.92)'
  const recoil = unit.muzzle>0 ? 2.5*unit.muzzle/.08 : 0
  paint(cell('player',phase),-size*.5-recoil,-size,size,size)
  ctx.restore()
  if (phase>=10) return
  glow(x+dir*5,y-size*.84,11,accent+'67')
  if (accent===cyan) glow(x+dir*4,y-size*.82,16,'#55dbff70')
}

function wings(x,y,t,color) {
  ctx.save()
  ctx.translate(x,y-35)
  glow(0,0,87,color+'77')
  for (const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    ctx.rotate(Math.sin(t*6)*.07)
    for (let i=0;i<6;i++) {
      const tip = 68-i*6
      const height = -43+i*12
      poly(color,5,7,24,-17,tip,height,tip-12,height+15,16,15)
      poly('#fff9df',6,6,22,-10,tip,height,tip-24,height+17,12,10)
    }
    ctx.restore()
  }
  ctx.restore()
}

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
    box(x-320,y-180,640,360,'rgba(255,245,210,'+arrival*.65+')')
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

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

function wings(x,y,t) {
  ctx.save()
  ctx.translate(x,y-32)
  glow(0,0,94,'#ffbe4366')
  for (const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    ctx.rotate(Math.sin(t*7)*.08)
    for (let i=0;i<7;i++) {
      const tip = 78-i*6
      const height = -45+i*10
      poly('#ffb020',5,8,26,-18,tip,height,tip-12,height+15,16,15)
      poly('#fffaca',6,6,22,-10,tip,height,tip-24,height+17,12,10)
    }
    ctx.restore()
  }
  ctx.beginPath()
  ctx.ellipse(0,-29,14,4,0,0,Math.PI*2)
  ctx.lineWidth = 1.8
  ctx.strokeStyle = '#ffeb88'
  ctx.stroke()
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

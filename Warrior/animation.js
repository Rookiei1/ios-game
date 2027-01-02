'use strict'

// Each rig has a weighted surface. Keyed ranges move the head, forequarters,
// hips and feet independently. Rasterize only the active poses, then reuse them.
const poseCache = new Map()
const poseMax = 320
const movingFrames = 10
const posedFrames = 6
const handDrawnCycles = {2:'dragon',48:'wolf',84:'walker',85:'spitter',86:'crawler',100:'demon'}

function deformPoint(u,v,style,phase,action,amount) {
  const leg = clamp((v-.5)*2,0,1)
  const head = clamp((u-.38)*1.7,0,1)*clamp((.7-v)*2.5,0,1)
  const tail = clamp((.45-u)*2.5,0,1)
  const left = u<.5 ? -1 : 1
  const stride = Math.sin(phase)
  const step = Math.sin(phase+u*Math.PI*1.7)
  let dx = 0, dy = 0
  if (style==='fly') {
    const wing = Math.max(0,1-v*1.7)*Math.abs(u-.5)*2
    dy += wing*stride*.17
    dx += wing*Math.cos(phase)*.07*left
    dy += Math.sin(phase-.42)*.025*head
  } else if (style==='swim' || style==='burrow') {
    dy += .065*Math.sin(phase+u*7)*(.55+tail)
    dx += .048*Math.cos(phase+v*5)*tail
  } else if (style==='ghost') {
    dx += .07*leg*Math.sin(phase+v*6)
    dy += .04*Math.cos(phase+u*6)*leg
  } else {
    const running = style==='run' || style==='pounce' || style==='charge'
    dx += leg*step*(running ? .18 : .11)
    dy -= leg*Math.max(0,Math.cos(phase+u*Math.PI*1.7))*.13
    dx += tail*.045*Math.sin(phase+v*5)
    dy += (1-leg)*.024*Math.cos(phase*2+.2)
    if (style==='heavy' || style==='stalk') {
      dx += (1-leg)*.05*stride*left*clamp((v-.15)*2,0,1)
      dy += (1-leg)*.046*step*left
    }
    if (style==='skulk') {
      dx += leg*.078*Math.sin(phase+u*13)
      dy += leg*.056*Math.cos(phase*2+u*10)
    }
  }
  if (action==='windup') {
    dx -= amount*(.11*head+.05*(1-leg))
    dy += amount*(.1*(1-leg)-.06*head)
  } else if (action==='attack') {
    const lunge = Math.sin(amount*Math.PI)
    dx += lunge*(.17*head+.08*(1-leg))
    dy -= lunge*.095*head
    dx += (u-.5)*.2*lunge*leg
    if (style==='fly') dy += (.5-u)*lunge*.15
  } else if (action==='hit') {
    const recoil = Math.sin(amount*Math.PI)
    dx -= recoil*(1-leg)*.15
    dy += (.04-.12*head)*recoil
    dx += recoil*leg*left*.1
  } else if (action==='fall') {
    dx -= (1-v)*amount*.26
    dy += (1-v)*amount*.37
    dx += left*leg*.13*amount
  }
  return [u+dx,v+dy]
}

function triangle(context,image,src,dst) {
  const [a,b,c] = src
  const [p,q,r] = dst
  const x1 = b[0]-a[0], y1 = b[1]-a[1], x2 = c[0]-a[0], y2 = c[1]-a[1]
  const det = x1*y2-x2*y1
  const m11 = ((q[0]-p[0])*y2-(r[0]-p[0])*y1)/det
  const m12 = ((q[1]-p[1])*y2-(r[1]-p[1])*y1)/det
  const m21 = ((r[0]-p[0])*x1-(q[0]-p[0])*x2)/det
  const m22 = ((r[1]-p[1])*x1-(q[1]-p[1])*x2)/det
  context.save()
  context.beginPath()
  context.moveTo(p[0],p[1])
  context.lineTo(q[0],q[1])
  context.lineTo(r[0],r[1])
  context.closePath()
  context.clip()
  context.transform(m11,m12,m21,m22,p[0]-m11*a[0]-m21*a[1],p[1]-m12*a[0]-m22*a[1])
  context.drawImage(image,0,0)
  context.restore()
}

function meshPose(enemy,action,step) {
  const frame = spriteFor(enemy.id)
  const size = enemy.boss ? 192 : 128
  const padding = size*.18
  const surface = document.createElement('canvas')
  surface.width = surface.height = Math.round(size+2*padding)
  const context = surface.getContext('2d')
  const phase = action==='move' ? 2*Math.PI*step/movingFrames : 0
  const amount = action==='move' ? 0 : (step+1)/posedFrames
  const cols = 5, rows = 5
  const points = []
  for (let y=0;y<=rows;y++) for (let x=0;x<=cols;x++) {
    const u=x/cols,v=y/rows
    const [px,py] = deformPoint(u,v,enemy.motion,phase,action,amount)
    points.push({source:[frame.x+u*frame.w,frame.y+v*frame.h],target:[padding+px*size,padding+py*size]})
  }
  const draw = (a,b,c)=>{
    const polygon = [points[a],points[b],points[c]]
    triangle(context,frame.image,polygon.map(p=>p.source),polygon.map(p=>p.target))
  }
  for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
    const i = y*(cols+1)+x
    draw(i,i+1,i+cols+1)
    draw(i+1,i+cols+2,i+cols+1)
  }
  return {image:surface,x:0,y:0,w:surface.width,h:surface.height,padding:padding/size}
}

function animationFrame(enemy,action,progress) {
  const sequence = handDrawnCycles[enemy.id]
  if (sequence && art[sequence]) {
    const frame = clamp(Math.floor(progress*4),0,3)
    const index = action==='move' ? frame : action==='fall' ? 8+frame :
      action==='hit' ? 8 : action==='windup' ? 4+Math.min(1,frame) : 6+Math.min(1,frame)
    return cell(sequence,index)
  }
  const count = action==='move' ? movingFrames : posedFrames
  const step = clamp(Math.floor(progress*count),0,count-1)
  const key = enemy.id+':'+action+':'+step+(enemy.boss?':large':'')
  if (!poseCache.has(key)) {
    if (poseCache.size>=poseMax) poseCache.delete(poseCache.keys().next().value)
    poseCache.set(key,meshPose(enemy,action,step))
  }
  return poseCache.get(key)
}

function paintPose(enemy,action,progress,size) {
  const frame = animationFrame(enemy,action,progress)
  const margin = (frame.padding||0)*size
  paint(frame,-size/2-margin,-size-margin,size+2*margin,size+2*margin)
}

function poseFor(enemy) {
  if (enemy.flash>0) return ['hit',1-enemy.flash/.14]
  if (enemy.warning>0) return ['windup',1-enemy.warning/(enemy.boss ? .85 : .55)]
  if (enemy.attackTime>0) return ['attack',1-enemy.attackTime/.42]
  const speed = enemy.motion==='heavy'?1.35:enemy.motion==='run'?2.9:1.95
  return ['move',(enemy.age*speed+enemy.phase)%1]
}

'use strict'

const demon = {
  id:100,zh:'裂隙魔王',en:'Rift Demon',motion:'heavy',skill:'inferno',material:'fire',size:138
}

function openPortal(kind,x,y,hostile=false) {
  const portal = {kind,x,y,hostile,time:0,duration:hostile?3.2:1.35,arrived:false}
  game.portals.push(portal)
  sound('impact')
  tone(hostile?64:125,.85,.14)
  if (hostile) {
    game.message = language.startsWith('zh') ? demon.zh : demon.en
    game.notice = 2.2
    game.shake = 6
  }
}

function updatePortals(dt) {
  if (game.time>=game.nextInvasion && game.kills>=30 &&
      !game.enemies.some(e=>e.id===100) && !game.portals.some(p=>p.hostile)) {
    const player = game.player
    const direction = Math.atan2(game.velocityY,game.velocityX)
    openPortal(0,player.x+Math.cos(direction)*180,player.y+Math.sin(direction)*95,true)
    game.nextInvasion = game.time+95
  }
  for (const gate of game.portals) {
    gate.time += dt
    if (gate.arrived || gate.time<(gate.hostile?1.45:.28)) continue
    gate.arrived = true
    game.shake = 9
    sound('impact')
    if (gate.hostile) {
      const boss = spawnCreature(100,0,0,false,true)
      boss.x = gate.x
      boss.y = gate.y
      boss.pursuing = true
      boss.charge = 1.25
      boss.arrival = .8
      game.flashes.push({x:gate.x,y:gate.y-45,effect:0,radius:95,life:.48})
      tone(55,1.05,.19)
    } else {
      game.flashes.push({x:gate.x,y:gate.y-26,effect:gate.kind===1?10:3,radius:74,life:.48})
    }
  }
  game.portals = game.portals.filter(gate=>gate.time<gate.duration)
}

function drawPortal(gate) {
  const age = gate.time
  const {x,y,kind,duration,hostile} = gate
  const open = Math.min(1,age/(hostile ? .95 : .27))
  const close = Math.min(1,(duration-age)/.48)
  const size = (hostile?185:145)*close
  const color = ['#ff5b20','#ffe092','#bb66ff'][kind]
  ctx.save()
  ctx.translate(x,y-20)
  ctx.globalAlpha = close
  const pulse = 1+.035*Math.sin(age*12)
  if (hostile) {
    glow(0,0,175,'#fc401e66')
    vfx(4,0,-size*.35,size*1.5,.8,age*.27)
  }
  if (open<.5) {
    ctx.shadowColor = color
    ctx.shadowBlur = 14
    box(-2,-size*open,4,2*size*open,color)
  }
  const width = size*open*pulse
  paint(cell('gate',kind,2,2),-width*.5,-size*.76,width,size*open)
  ctx.globalCompositeOperation = 'lighter'
  vfx(kind===0?9:kind===1?10:3,0,-size*.26,width*.75,.55,age*3)
  for (let i=0;i<16;i++) {
    const angle = i*2.4+age*2
    const r = width*(.4+.15*Math.sin(i+age*2))
    const px = Math.cos(angle)*r
    const py = Math.sin(angle)*r-32
    box(px,py,2,3,color)
  }
  ctx.restore()
}

function portalAtmosphere() {
  const incoming = game.portals.find(gate=>gate.hostile)
  if (!incoming) return
  const age = incoming.time
  const light = Math.min(1,age*2.2,(incoming.duration-age)*2)
  const gradient = ctx.createRadialGradient(320,180,90,320,180,335)
  gradient.addColorStop(0,'#26060d00')
  gradient.addColorStop(1,'#7a0719df')
  ctx.save()
  ctx.globalAlpha = .75*light
  box(0,0,640,360,gradient)
  ctx.restore()
}

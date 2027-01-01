'use strict'

// Ten anatomies, each with ten distinct head shapes and attack patterns.
const strains = [
  {color:'#ff704e',speed:52,range:135,delay:2.4},
  {color:'#98ee72',speed:40,range:240,delay:2.2},
  {color:'#ff9ac6',speed:37,range:205,delay:2.5},
  {color:'#70baff',speed:51,range:170,delay:2.6},
  {color:'#fcbd45',speed:41,range:160,delay:2.9},
  {color:'#b29cff',speed:45,range:180,delay:2.5},
  {color:'#ec545d',speed:36,range:200,delay:3.2},
  {color:'#74efe0',speed:48,range:120,delay:2.8},
  {color:'#baf141',speed:35,range:170,delay:3.5},
  {color:'#ffb488',speed:47,range:140,delay:3.4}
]
const creatures = Array.from({length:100},(_,id)=>{
  const body = Math.floor(id/10)
  const skill = id%10
  return {id,body,skill,...strains[skill],size:1+body*.045,
    hp:5+Math.floor(body/3), damage:5+Math.floor(body/2)}
})

function spawnCreature(id,angle,radius,horde=false,boss=false) {
  const base = creatures[id]
  const hp = boss?24:base.hp
  const enemy = {
    ...base,x:game.player.x+Math.cos(angle)*radius,y:game.player.y+Math.sin(angle)*radius,
    hp,maxHp:hp,horde,boss,dir:1,radius:boss?28:11,flash:0,warning:0,dash:0,
    charge:1.6+Math.random()*3,slow:0,burn:0,aim:0,
    speed:base.speed+Math.min(24,game.time/10)
  }
  game.enemies.push(enemy)
  return enemy
}

function shoot(enemy,angle,speed=115,acid=false) {
  if (game.shots.length>=160) return
  game.shots.push({x:enemy.x,y:enemy.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
    color:enemy.color,damage:enemy.damage,acid,life:acid?1.1:3})
}

function creatureAttack(enemy) {
  const {skill,aim,body} = enemy
  const player = game.player
  const scale = 1+body*.05
  switch (skill) {
    case 0: // Lunge down the indicated lane.
      enemy.dash = .48
      break
    case 1:
      shoot(enemy,aim,160*scale,true)
      burst(enemy.x,enemy.y-24,'#b5fc54',12)
      tone(195,.24,.055)
      break
    case 2:
      for (const offset of [-.38,0,.38]) shoot(enemy,aim+offset,110*scale)
      break
    case 3:
      warn('lightning',player.x,player.y)
      break
    case 4:
      warn('burrow',player.x,player.y)
      break
    case 5:
      for (let i=0;i<6;i++) shoot(enemy,i*Math.PI/3+aim,88*scale)
      break
    case 6: // Ground smash.
      game.blasts.push({x:enemy.x,y:enemy.y,color:enemy.color,life:.38})
      if (distance(enemy,player)<90*scale) hurt(enemy.damage+6)
      break
    case 7: // Leap and land beside the player.
      enemy.x += Math.cos(aim)*110
      enemy.y += Math.sin(aim)*110
      burst(enemy.x,enemy.y,enemy.color,12)
      break
    case 8:
      for (const side of [-1,1]) shoot(enemy,aim+side*.14,210*scale)
      break
    case 9:
      enemy.dash = .35
      for (let i=0;i<4;i++) shoot(enemy,aim+i*Math.PI/2,130*scale)
      break
  }
}

function moveEnemy(enemy,dt) {
  const player = game.player
  const d = distance(enemy,player)
  const angle = Math.atan2(player.y-enemy.y,player.x-enemy.x)
  enemy.flash -= dt
  enemy.slow -= dt
  if (enemy.burn>0) {
    enemy.burn -= dt
    if (enemy.burn<=0) hit(enemy,4)
    if (enemy.hp<=0) return
  }
  if (enemy.warning>0) {
    enemy.warning -= dt
    if (enemy.warning<=0) creatureAttack(enemy)
  } else if (enemy.dash>0) {
    enemy.dash -= dt
    enemy.x += Math.cos(enemy.aim)*330*dt
    enemy.y += Math.sin(enemy.aim)*330*dt
  } else {
    enemy.dir = player.x>enemy.x ? 1 : -1
    enemy.charge -= dt
    if (enemy.charge<=0 && d<enemy.range) {
      enemy.aim = angle
      enemy.warning = .62
      enemy.charge = enemy.delay
    } else if (d>enemy.radius) {
      const speed = (enemy.horde && d>400 ? 210 : enemy.speed)*(enemy.slow>0 ? .25 : 1)
      enemy.x += Math.cos(angle)*speed*dt
      enemy.y += Math.sin(angle)*speed*dt
    }
  }
  if (distance(enemy,player)<enemy.radius+9) hurt(enemy.boss?25:enemy.damage)
}

// Cache each silhouette once. Limbs and warning marks are animated separately.
const creatureArt = new Map()
function creatureSprite(enemy) {
  if (creatureArt.has(enemy.id)) return creatureArt.get(enemy.id)
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 96
  const c = sprite.getContext('2d')
  c.translate(48,78)
  const tone = enemy.color
  const shell = ['#586e55','#6c4a4f','#554875','#977458','#49806e','#5f637c','#443652','#5e8250','#823c5a','#397485'][enemy.body]
  function plate(color,...points) {
    c.beginPath()
    c.moveTo(points[0],points[1])
    for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1])
    c.closePath()
    c.fillStyle = color
    c.strokeStyle = ink
    c.lineWidth = 2
    c.stroke()
    c.fill()
  }
  const side = fn=>{
    for (const direction of [-1,1]) {
      c.save()
      c.scale(direction,1)
      fn()
      c.restore()
    }
  }
  const body = enemy.body
  if (body===0) {
    c.drawImage(art.infected,-26,-48,52,48)
  } else if (body===1) {
    side(()=>plate(shell,0,-23,15,-40,29,-32,26,-4,12,-2,9,-14))
    plate(shell,-19,-9,-21,-38,0,-42,21,-38,19,-9,0,-1)
  } else if (body===2) {
    side(()=>{
      for (let i=0;i<3;i++) plate(shell,6,-22,24,-32+i*8,36,-3+i,21,-18+i*6,5,-12)
    })
    plate(shell,-15,-11,-10,-31,12,-31,15,-8,0,-2)
  } else if (body===3) {
    side(()=>plate(shell,4,-31,22,-37,31,-19,24,-14,15,-26,9,-10))
    plate(shell,-12,-14,-7,-36,9,-33,18,-8,1,-2)
    plate(tone,-15,-25,-31,-42,-25,-23,-13,-14)
  } else if (body===4) {
    side(()=>plate(shell,1,-28,25,-45,37,-16,21,-21,12,-6))
    plate(shell,-21,-22,-13,-40,13,-40,21,-22,0,-3)
  } else if (body===5) {
    side(()=>plate(shell,5,-21,18,-27,31,-33,31,-5,21,-16,15,-7,3,-6))
    plate(shell,-10,-10,-18,-36,14,-37,17,-15,0,2)
  } else if (body===6) {
    side(()=>plate(shell,1,-28,18,-26,24,-12,9,-4,3,-16))
    plate(shell,-15,-10,-13,-31,6,-42,20,-16,9,-3,-7,-2)
    plate(tone,-10,-10,-21,-3,-2,0,6,-4)
  } else if (body===7) {
    side(()=>plate(shell,6,-27,22,-23,31,-7,28,-3,19,-14,5,-8))
    plate(shell,-13,-2,-22,-19,-8,-38,16,-29,22,-8,0,0)
  } else if (body===8) {
    side(()=>plate(shell,1,-27,14,-29,17,-14,27,-4,14,-4,5,-16))
    plate(shell,-16,-23,-15,-44,12,-43,17,-27,10,-8,-5,-5)
    plate(tone,-8,-40,-31,-52,-19,-32,-6,-25)
  } else {
    side(()=>plate(shell,8,-34,24,-40,33,-29,38,-9,23,-13,13,-4,3,-14))
    plate(shell,-20,-24,-15,-45,16,-43,22,-9,-8,-3)
  }
  const skill = enemy.skill
  const crest = [
    [0,-26,10,-49,1,-46,-13,-31],
    [-13,-28,-10,-48,10,-48,13,-28],
    [-14,-30,-32,-43,-9,-39,0,-53,9,-39,32,-43,14,-30],
    [-14,-27,-5,-37,0,-57,7,-36,15,-27],
    [-14,-30,-19,-51,0,-36,19,-51,14,-30],
    [-20,-29,-20,-39,-7,-43,0,-54,7,-43,20,-39,20,-29],
    [-15,-30,-30,-34,-17,-43,0,-40,17,-43,30,-34,15,-30],
    [-12,-24,-19,-48,-2,-38,16,-50,11,-25],
    [-11,-29,-26,-52,-3,-41,0,-54,6,-38,22,-46,12,-27],
    [-16,-31,-8,-54,0,-43,9,-54,16,-31]
  ][skill]
  plate(tone,...crest)
  plate(ink,-13,-22,-12,-34,0,-40,12,-34,13,-22,0,-14)
  plate(tone,-11,-31,1,-27,11,-31,8,-24,-8,-24)
  for (let i=0;i<body+1;i++) {
    c.fillStyle = tone
    c.fillRect(-9+i*2,-15+(i%2)*3,1.5,3)
  }
  creatureArt.set(enemy.id,sprite)
  return sprite
}

function drawCreature(enemy) {
  const {x,y,dir,skill,color,warning} = enemy
  ctx.save()
  ctx.translate(x,y)
  if (warning>0) {
    ctx.save()
    ctx.rotate(enemy.aim)
    if (skill===0 || skill===7 || skill===9) {
      box(0,-10,150,20,color+'42')
      poly(color,92,-6,105,0,92,6)
    }
    ctx.restore()
    glow(0,-20,32,color+'55')
    if (skill===1) {
      const a = enemy.aim
      const dx = Math.cos(a), dy = Math.sin(a)
      for (let k=10;k<120;k+=14) box(dx*k,dy*k-14,4,4,'#b4ff52')
    }
  }
  const scale = enemy.boss?1.75:enemy.size*.85
  ctx.scale(dir*scale,scale)
  if (enemy.flash>0) ctx.filter = 'brightness(2.6)'
  if (enemy.slow>0) glow(0,-23,26,'#65ceff88')
  if (enemy.burn>0) glow(0,-23,27,'#ff803d88')
  const hop = Math.sin(game.time*11+enemy.id)*2
  ctx.drawImage(creatureSprite(enemy),-32,-52+hop,64,64)
  if (enemy.boss || enemy.hp<enemy.maxHp) {
    box(-13,-47,26,4,ink)
    box(-12,-46,24*enemy.hp/enemy.maxHp,2,color)
  }
  ctx.restore()
}

function updateShots(dt) {
  for (const shot of game.shots) {
    shot.x += shot.vx*dt
    shot.y += shot.vy*dt
    shot.life -= dt
    if (distance(shot,game.player)<14) {
      hurt(shot.acid?14:shot.damage)
      shot.life = 0
    }
    if (shot.acid && shot.life<=0) {
      game.pools.push({x:shot.x,y:shot.y,life:2.8})
      burst(shot.x,shot.y,'#adff43',13)
    }
  }
  game.shots = game.shots.filter(shot=>shot.life>0)
  for (const pool of game.pools) {
    pool.life -= dt
    if (distance(pool,game.player)<26) hurt(8)
  }
  game.pools = game.pools.filter(pool=>pool.life>0)
}

function drawPools() {
  for (const pool of game.pools) {
    ctx.save()
    ctx.globalAlpha = Math.min(1,pool.life*2)
    glow(pool.x,pool.y,34,'#85ff236e')
    ctx.beginPath()
    ctx.arc(pool.x,pool.y,26,0,Math.PI*2)
    ctx.fillStyle = '#71cf2366'
    ctx.fill()
    ctx.strokeStyle = '#baff59'
    ctx.lineWidth = 1.5
    ctx.stroke()
    for (let i=0;i<6;i++) {
      const offset = i*1.04
      box(pool.x+Math.cos(offset)*16,pool.y+Math.sin(offset)*16,3,3,'#baff54')
    }
    ctx.restore()
  }
}

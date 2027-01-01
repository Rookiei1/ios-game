'use strict'

// Each weapon combines its own hit effect with ten different firing patterns.
// Codes stay stable across languages and saved games.
function createArsenal() {
  const weaponSpecs = [
    ['rifle','MK-1','#79faff',0,3,.15],
    ['bolt',boltLabel,'#c084ff',1200,5,.18],
    ['plasma',plasmaLabel,'#54e3ff',2500,12,.35],
    ['ember','EMBER','#ff793a',1700,4,.18],
    ['frost','FROST','#8ac5ff',2000,5,.2],
    ['nova','NOVA','#feeb77',3200,8,.28],
    ['venom','VENOM','#b8f056',3700,5,.2],
    ['quake','QUAKE','#ffb442',4400,7,.24],
    ['echo','ECHO','#ef8dfe',5100,6,.23],
    ['solar','SOLAR','#fff29b',5900,8,.26],
    ['void','VOID','#9d80ee',6800,8,.28],
    ['comet','COMET','#ff628c',7900,9,.29]
  ]
  const patterns = [
    {icon:'➤',angles:[0],speed:480,damage:1,delay:1},
    {icon:'⋔',angles:[-.09,.09],speed:420,damage:.8,delay:1.2,paired:true},
    {icon:'⋎',angles:[-.4,0,.4],speed:420,damage:.76,delay:1.3},
    {icon:'✧',angles:[0],speed:720,damage:1.5,delay:1.45,pierce:3},
    {icon:'✳',angles:[0,1.05,2.09,3.14,4.19,5.24],speed:370,damage:.8,delay:1.55},
    {icon:'↝',angles:[0],speed:345,damage:1.1,delay:1.12,homing:true},
    {icon:'↺',angles:[0],speed:440,damage:1.1,delay:1.5,returning:true},
    {icon:'≋',angles:[0,0],speed:360,damage:.85,delay:1.23,curve:true},
    {icon:'✹',angles:[0],speed:280,damage:1.3,delay:1.65,splash:true},
    {icon:'✦',angles:[-.65,-.32,0,.32,.65],speed:430,damage:.7,delay:1.6}
  ]
  return weaponSpecs.map(([id,name,color,price,damage,delay],index)=>({
    id,name,color,price,damage,delay,index,slot:'weapon',mark:'◈',
    skills:patterns.map((pattern,mode)=>({
      ...pattern,mode,id:id+'-'+mode,label:name+' '+String(mode+1).padStart(2,'0'),
      color,damage:Math.max(2,Math.round(damage*pattern.damage)),delay:delay*pattern.delay
    }))
  }))

}

function fire(bot,dt) {
  bot.reload -= dt
  if (bot.reload>0) return
  const leader = bot===game.player
  let range = game.divine>0 ? 460 : leader ? 275 : 210
  let target
  for (const enemy of game.enemies) {
    if (enemy.hp<=0) continue
    const d = distance(bot,enemy)
    if (d<range) {
      target = enemy
      range = d
    }
  }
  if (!target) return
  bot.dir = target.x>=bot.x ? 1 : -1
  const angle = Math.atan2(target.y-bot.y,target.x-bot.x)
  const weapon = leader ? arsenal.find(w=>w.id===gear.weapon) : arsenal[0]
  const skill = weapon.skills[leader?gear.pattern:0]
  const rapid = game.combo>=8
  const boosted = game.divine>0
  for (const [index,offset] of skill.angles.entries()) {
    const direction = angle+offset
    game.bullets.push({
      x:bot.x,y:bot.y,vx:Math.cos(direction)*skill.speed,vy:Math.sin(direction)*skill.speed,
      life:skill.returning?1.32:1,age:0,skill,weapon:weapon.id,
      damage:leader ? skill.damage+(boosted?4:0) : boosted?6:2,
      color:leader?skill.color:boosted?powerColor():bot.accent,
      pierce:Math.max(skill.pierce||0,game.combo>=16?1:0),hits:new Set(),target,
      side:index===0?-1:1,returned:false
    })
  }
  bot.reload = (leader ? skill.delay : .3)*(boosted ? .55 : rapid ? .7 : 1)
  if (leader) tone(240+weapon.index*23,.08,.025)
}

function moveBullet(bullet,dt) {
  const {skill,target} = bullet
  bullet.age += dt
  bullet.life -= dt
  if ((skill.homing || skill.paired || skill.curve) && target.hp>0) {
    const angle = Math.atan2(target.y-bullet.y,target.x-bullet.x)
    bullet.vx = Math.cos(angle)*skill.speed
    bullet.vy = Math.sin(angle)*skill.speed
  }
  if (skill.returning && !bullet.returned && bullet.age>.52) {
    bullet.vx *= -1
    bullet.vy *= -1
    bullet.returned = true
    bullet.hits.clear()
  }
  const curve = skill.curve ? Math.sin(bullet.age*18)*bullet.side*.8 : skill.paired && bullet.age<.12 ? bullet.side*.25 : 0
  bullet.x += (bullet.vx-bullet.vy*curve)*dt
  bullet.y += (bullet.vy+bullet.vx*curve)*dt
  for (const enemy of game.enemies) {
    if (enemy.hp<=0 || bullet.hits.has(enemy) || distance(enemy,bullet)>enemy.radius+6) continue
    bullet.hits.add(enemy)
    hit(enemy,bullet.damage)
    weaponEffect(bullet,enemy)
    if (bullet.pierce>0) bullet.pierce--
    else if (!skill.returning) bullet.life = 0
    break
  }
}

function weaponEffect(bullet,enemy) {
  const {weapon,color,skill} = bullet
  const {x,y} = enemy
  burst(x,y-15,color,4+skill.mode)
  game.impacts.push({x,y,color,life:.25,skill})
  if (!skill.splash && weapon==='rifle') return
  const near = game.enemies.filter(other=>other!==enemy && other.hp>0 && distance(enemy,other)<85)
  if (skill.splash || weapon==='plasma' || weapon==='nova') {
    game.blasts.push({x,y,life:.38,color})
    for (const other of near) hit(other,weapon==='plasma'?10:5)
  }
  switch (weapon) {
    case 'bolt': chainBolt(enemy); break
    case 'ember': enemy.burn = .5; break
    case 'frost': enemy.slow = 1.8; break
    case 'nova':
      game.shots = game.shots.filter(shot=>distance(shot,enemy)>100)
      break
    case 'venom':
      for (const other of near) other.burn = .45
      break
    case 'quake':
      for (const other of near) {
        const angle = Math.atan2(other.y-y,other.x-x)
        other.x += Math.cos(angle)*32
        other.y += Math.sin(angle)*32
        other.warning = 0
      }
      break
    case 'echo':
      for (const other of near.slice(0,2)) {
        arc(enemy,other,color)
        hit(other,4)
      }
      break
    case 'solar':
      if (enemy.hp<=0) game.hp = Math.min(100,game.hp+2)
      break
    case 'void':
      for (const other of near) {
        other.x += (x-other.x)*.5
        other.y += (y-other.y)*.5
      }
      break
    case 'comet':
      for (const other of near) if (other.hp<=4) hit(other,4)
      break
  }
}

function drawProjectile(bullet) {
  const {skill,color} = bullet
  ctx.save()
  ctx.translate(bullet.x,bullet.y-24)
  ctx.rotate(Math.atan2(bullet.vy,bullet.vx))
  const length = 12+skill.mode*2
  glow(0,0,12+skill.mode,color+'77')
  poly(color,-length,0,0,-3,6,0,0,3)
  box(-length*.6,-1,length*.6+4,2,'#ffffff')
  for (let i=0;i<skill.mode%4;i++) {
    box(-8-i*4,Math.sin(bullet.age*18+i)*6,3,2,color)
  }
  if (skill.returning || skill.homing || skill.splash) {
    ctx.strokeStyle = color
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(0,0,6+skill.mode*.5,bullet.age*14,bullet.age*14+Math.PI*1.4)
    ctx.stroke()
  }
  ctx.restore()
}

function drawImpact(effect) {
  const {x,y,color,skill,life} = effect
  const progress = 1-life/.25
  ctx.save()
  ctx.translate(x,y-16)
  ctx.globalAlpha = 1-progress
  ctx.rotate(progress*(skill.mode+1)*.3)
  for (let i=0;i<skill.mode+3;i++) {
    ctx.rotate(Math.PI*2/(skill.mode+3))
    const r = 8+progress*(22+skill.mode*2)
    poly(color,r-6,-2,r+7,0,r-6,2)
  }
  ctx.restore()
}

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

function muzzlePosition(bot) {
  const size = 67*(bot===game.player?1.05:.85)
  const moving = bot===game.player ? Math.hypot(game.velocityX,game.velocityY)>5 : Math.abs(bot.step)>.15
  return {x:bot.x+bot.dir*size*(moving ? .42 : .35),y:bot.y+26-size*(moving ? .75 : .82)}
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
  const muzzle = muzzlePosition(bot)
  const angle = Math.atan2(target.y-muzzle.y,target.x-muzzle.x)
  const weapon = leader ? arsenal.find(w=>w.id===gear.weapon) : arsenal[0]
  const skill = weapon.skills[leader?gear.pattern:0]
  const rapid = game.combo>=8
  const boosted = game.divine>0
  for (const [index,offset] of skill.angles.entries()) {
    const direction = angle+offset
    game.bullets.push({
      x:muzzle.x,y:muzzle.y,vx:Math.cos(direction)*skill.speed,vy:Math.sin(direction)*skill.speed,
      life:skill.returning?1.32:1,age:0,skill,weapon:weapon.id,
      damage:leader ? skill.damage+(boosted?4:0) : boosted?6:2,
      color:leader?skill.color:boosted?powerColor():bot.accent,
      pierce:Math.max(skill.pierce||0,game.combo>=16?1:0),hits:new Set(),target,
      side:index===0?-1:1,returned:false
    })
  }
  bot.muzzle = .08
  bot.firedFrom = muzzle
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

const weaponEffects = {
  rifle:9,bolt:3,plasma:10,ember:0,frost:2,nova:0,venom:5,quake:7,
  echo:11,solar:10,void:11,comet:1
}

function drawProjectile(bullet) {
  const {skill,color,weapon,vx,vy,x,y} = bullet
  const angle = Math.atan2(vy,vx)
  const length = 17+skill.mode*2
  ctx.save()
  ctx.translate(x,y-26)
  ctx.rotate(angle)
  const trace = ctx.createLinearGradient(-length,0,3,0)
  trace.addColorStop(0,color+'00')
  trace.addColorStop(.82,color)
  trace.addColorStop(1,'#ffffff')
  ctx.shadowColor = color
  ctx.shadowBlur = 8
  box(-length,-1.6,length+5,3.2,trace)
  box(-length*.4,-.5,length*.4+5,1,'white')
  ctx.restore()
  if (weapon!=='rifle') vfx(weaponEffects[weapon],x,y-26,16+skill.mode*2,.72,angle,.68)
  if (skill.homing || skill.returning || skill.splash) vfx(10,x,y-26,28,.6,angle+bullet.age*9,.58)
}

function drawImpact(effect) {
  const {x,y,color,skill,life} = effect
  const t = 1-life/.25
  const size = 28+skill.mode*3+25*t
  const index = weaponEffects[skill.id.split('-')[0]]
  vfx(index,x,y-24,size,1-t,t*skill.mode*.23)
  vfx(9,x,y-24,size*1.2,1-t,t*2.4)
  glow(x,y-24,size*.9,color+'55')
  if (skill.splash) vfx(0,x,y-24,size*1.5,1-t)
  if (skill.pierce) vfx(10,x,y-24,size*1.8,1-t,t,.6)
}

'use strict'

const ui = id => document.getElementById(id)
const touch = navigator.maxTouchPoints > 0
const keys = new Set()
const stages = [
  {waves:[16,28,22], tint:'#071327', accent:cyan},
  {waves:[22,32,30], tint:'#552a11', accent:'#ffa459'},
  {waves:[24,36,32], tint:'#143c2f', accent:lime},
  {waves:[26,34,36], tint:'#281155', accent:'#b789ff'},
  {waves:[32,40,34], tint:'#540b20', accent:pink},
  {waves:[36,44,42], tint:'#623511', accent:yellow}
]
const powerNeeded = 6
const powerDuration = 5
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v))
const leftEdge = 118
const rightEdge = 522
let mode = 'title'
let game
let stick
let lastFrame = 0
let audio
let endingTime = 0
let unlocked = 1
let musicOn = true
try {
  unlocked = clamp(Math.floor(Number(localStorage.getItem('warrior.stage'))) || 1,1,stages.length)
  musicOn = localStorage.getItem('warrior.music') !== 'off'
} catch {}

const bridge = window.webkit?.messageHandlers?.battle
const soundtrack = bridge ? null : new Audio('Soundtrack/Warrior.mp3')
if (soundtrack) {
  soundtrack.loop = true
  soundtrack.volume = .58
}

function sound(command) {
  if (bridge) bridge.postMessage(command)
  else if (command==='play') soundtrack.play().catch(()=>{})
  else if (command!=='impact') {
    soundtrack.pause()
    if (command==='reset') soundtrack.currentTime = 0
  }
}

function syncMusic() {
  ui('music').setAttribute('aria-pressed',String(musicOn))
  ui('music').textContent = (musicOn?'♫ ':'♪ ')+musicLabel
  ui('music').hidden = mode==='playing' || mode==='won'
  sound(musicOn && ['playing','won'].includes(mode) ? 'play' : 'pause')
}

function saveProgress() {
  try {
    localStorage.setItem('warrior.stage',String(unlocked))
    localStorage.setItem('warrior.music',musicOn?'on':'off')
  } catch {}
}

function tone(frequency,duration,volume) {
  if (!audio) return
  const oscillator = audio.createOscillator()
  const gain = audio.createGain()
  const now = audio.currentTime
  oscillator.type = 'triangle'
  oscillator.frequency.setValueAtTime(frequency,now)
  oscillator.frequency.exponentialRampToValueAtTime(45,now+duration)
  gain.gain.setValueAtTime(volume,now)
  gain.gain.exponentialRampToValueAtTime(.001,now+duration)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start(now)
  oscillator.stop(now+duration)
}

function resetInput() {
  keys.clear()
  stick = null
  ui('stick').hidden = true
}

function hideCombat() {
  for (const id of ['hud','pulse','ascend','combo','status']) ui(id).hidden = true
}

function showTitle() {
  mode = 'title'
  sound('reset')
  syncMusic()
  const select = ui('stage')
  select.replaceChildren()
  for (let i=1;i<=unlocked;i++) select.add(new Option(stageLabel+' '+number.format(i),i))
  select.value = unlocked
  select.hidden = unlocked===1
  resetInput()
  hideCombat()
  ui('overlay').hidden = ui('finale').hidden = true
  ui('menu').hidden = false
  ui('language').hidden = false
  ui('hint').textContent = touch ? drag : keyboard
  ui('maxHp').textContent = number.format(100)
  fitCanvas()
  cover()
}

function start(stage=Number(ui('stage').value)) {
  if (!audio && window.AudioContext) audio = new AudioContext()
  audio?.resume()
  sound('reset')
  fitCanvas()
  const squad = [cyan,yellow,'#ff9956'].map((accent,i) => ({
    x:320-i*26, y:208+[0,-40,40][i], accent, dir:1, reload:0, step:0
  }))
  game = {
    squad, player:squad[0], hp:100, immunity:0, cooldown:0, pulse:0,
    stage, wave:0, spawned:0, spawnDelay:0, kills:0, time:0,
    power:0, divine:0, combo:0, chain:0, shake:0, hitFlash:0, bossFall:0, comboFlash:0,
    enemies:[], bullets:[], sparks:[], kits:[], blasts:[], shots:[], notice:0, message:''
  }
  ui('menu').hidden = ui('finale').hidden = true
  ui('language').hidden = true
  ui('hud').hidden = ui('pulse').hidden = ui('ascend').hidden = false
  tone(185,.48,.12)
  nextWave()
  resume()
  draw()
}

function nextWave() {
  game.wave++
  game.spawned = 0
  game.spawnDelay = .75
  game.notice = 1.6
  game.message = game.wave===1 ? stageLabel+' '+number.format(game.stage)+' · '+firstWave :
    game.wave===2 ? secondWave : game.stage===stages.length ? thirdWave : bossLabel
  if (game.wave>1) game.hp = Math.min(100,game.hp+15)
}

function resume() {
  mode = 'playing'
  audio?.resume()
  syncMusic()
  ui('overlay').hidden = true
  resetInput()
  lastFrame = performance.now()
}

function stop(result) {
  if (mode !== 'playing') return
  mode = result
  resetInput()
  if (result==='won') {
    hideCombat()
    endingTime = 0
    ui('finale').hidden = false
    ui('replay').hidden = true
    ui('finale').style.opacity = 0
    return
  }
  syncMusic()
  audio?.suspend()
  ui('result').textContent = mode==='paused' ? pauseLabel : destroyed
  ui('stats').textContent = stageLabel+' '+number.format(game.stage)+' · '+waveLabel+' '+number.format(game.wave)+' · '+killsLabel+' '+number.format(game.kills)
  ui('again').textContent = mode==='paused' ? resumeLabel : replay
  ui('overlay').hidden = false
}

function spawn() {
  const stage = game.stage
  const index = game.spawned
  const boss = game.wave===3 && (index===12 || (stage>=5 && index===20))
  if (boss) {
    game.message = bossLabel
    game.notice = 1.6
    tone(86,1,.15)
  }
  const volatile = !boss && stage>=3 && index%5===2
  const shooter = !boss && !volatile && stage>=4 && index%6===3
  const fast = !boss && !volatile && !shooter && (game.wave>1 || stage>1) && index%(stage>1?2:3)===1
  const bossX = game.player.x<320 ? rightEdge : leftEdge
  const x = boss ? bossX : Math.random()<.5 ? leftEdge : rightEdge
  const hp = boss ? (stage===6 ? 520 : stage===5 ? 380 : 410+stage*20) : fast ? 5 : shooter ? 12 : 9
  game.enemies.push({
    x, y:boss ? (index===12 ? 165 : 280) : 131+Math.random()*184,
    boss, fast, volatile, shooter, hp, maxHp:hp,
    speed:boss ? 31 : fast ? 78+stage*3 : 45+game.wave*5,
    radius:boss ? 29 : 10, dir:x<320?1:-1, flash:0, warning:0, dash:0, charge:boss?3:1.5
  })
  game.spawned++
  const interval = [0,.44,.23,.3][game.wave]
  game.spawnDelay = stage>1 && game.spawned%8<3 ? .08 : game.spawned%4===0 ? .9 : interval
}

function burst(x,y,color,count) {
  count = Math.min(count,480-game.sparks.length)
  for (let i=0;i<count;i++) {
    const angle = Math.random()*Math.PI*2
    const speed = 40+Math.random()*150
    game.sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,color,life:.2+Math.random()*.3})
  }
}

function hit(enemy,damage) {
  if (enemy.hp<=0) return
  enemy.hp -= damage
  enemy.flash = .08
  if (enemy.hp>0) return
  game.kills++
  game.combo++
  game.chain = 2.4
  if (game.combo%10===0) {
    game.cooldown = 0
    game.comboFlash = .42
    game.shake = 6
    sound('impact')
    tone(740,.24,.07)
  }
  game.shake = Math.max(game.shake,enemy.boss ? 9 : 1.8)
  if (game.divine<=0 && game.power<powerNeeded) {
    game.power++
    if (game.power===powerNeeded) {
      game.message = readyLabel
      game.notice = 1.2
      tone(840,.36,.07)
    }
  }
  if (enemy.boss) {
    game.bossFall = .85
    game.lastStrike = {x:enemy.x,y:enemy.y-34}
    burst(enemy.x,enemy.y-34,yellow,90)
    tone(94,.8,.17)
    sound('impact')
  } else if (enemy.volatile) {
    game.blasts.push({x:enemy.x,y:enemy.y,life:.38})
    burst(enemy.x,enemy.y-16,'#ff803a',32)
    tone(135,.3,.08)
    for (const target of game.enemies) {
      if (target.hp>0 && distance(enemy,target)<90) hit(target,target.boss?34:14)
    }
  }
  burst(enemy.x,enemy.y-16,enemy.boss?pink:lime,enemy.boss?65:14)
  if (enemy.boss || game.kills%3===1) tone(enemy.boss ? 95 : 150,.18,.065)
  if (!enemy.boss && game.kills%6===0) game.kits.push({x:enemy.x,y:enemy.y})
}

function ascend() {
  if (mode!=='playing' || game.power<powerNeeded) return
  game.power = 0
  sound('impact')
  game.shots.length = 0
  game.divine = powerDuration
  game.immunity = powerDuration
  game.hp = 100
  game.cooldown = 0
  game.shake = 8
  game.message = divineLabel
  game.notice = 1.4
  const player = game.player
  burst(player.x,player.y-20,yellow,64)
  for (const enemy of game.enemies) {
    if (enemy.hp<=0) continue
    hit(enemy,enemy.boss ? 105 : enemy.hp)
    enemy.dash = enemy.warning = 0
    enemy.charge = 3
  }
  tone(120,.95,.14)
  tone(900,.58,.06)
}

function pulse() {
  if (mode!=='playing' || game.cooldown>0) return
  game.cooldown = 7
  sound('impact')
  game.shots = game.shots.filter(shot=>distance(shot,game.player)>132)
  game.pulse = .42
  game.shake = 5
  burst(game.player.x,game.player.y-16,cyan,30)
  game.immunity = Math.max(.55,game.immunity)
  const player = game.player
  for (const enemy of game.enemies) {
    if (enemy.hp<=0 || distance(enemy,player)>132) continue
    hit(enemy,enemy.boss?28:12)
    enemy.dash = enemy.warning = 0
    enemy.charge = 3
  }
  tone(430,.45,.1)
}

function moveSquad(dt) {
  const player = game.player
  const right = keys.has('ArrowRight') || keys.has('KeyD')
  const left = keys.has('ArrowLeft') || keys.has('KeyA')
  const down = keys.has('ArrowDown') || keys.has('KeyS')
  const up = keys.has('ArrowUp') || keys.has('KeyW')
  const dx = stick ? stick.dx : Number(right)-Number(left)
  const dy = stick ? stick.dy : Number(down)-Number(up)
  const length = Math.max(1,Math.hypot(dx,dy))
  player.x = clamp(player.x+dx/length*140*dt,leftEdge,rightEdge)
  player.y = clamp(player.y+dy/length*140*dt,133,315)
  player.step = dx || dy ? Math.sin(game.time*22)*1.6 : 0
  for (let i=1;i<game.squad.length;i++) {
    const bot = game.squad[i]
    const x = clamp(player.x-33*player.dir,leftEdge-12,rightEdge+12)
    const y = clamp(player.y+(i===1?-42:42),108,323)
    bot.x += (x-bot.x)*dt*5
    bot.y += (y-bot.y)*dt*5
    bot.step = Math.sin(game.time*16+i)
  }
  game.kits = game.kits.filter(kit=>{
    if (distance(kit,player)>24 || game.hp>=100) return true
    game.hp = Math.min(100,game.hp+20)
    tone(710,.15,.06)
    return false
  })
}

function fire(bot,dt) {
  bot.reload -= dt
  let target
  let range = game.divine>0 ? 740 : bot===game.player ? 250 : 185
  for (const enemy of game.enemies) {
    const d = distance(bot,enemy)
    if (enemy.hp>0 && d<range) {
      target = enemy
      range = d
    }
  }
  if (!target) return
  bot.dir = target.x>=bot.x ? 1 : -1
  if (bot.reload>0) return
  const angle = Math.atan2(target.y-bot.y,target.x-bot.x)
  const vx = Math.cos(angle)*410
  const vy = Math.sin(angle)*410
  const leader = bot===game.player
  const boosted = game.divine>0
  const rapid = game.combo>=8
  game.bullets.push({
    x:bot.x,y:bot.y,vx,vy,life:boosted ? 2 : .68,
    color:boosted ? yellow : rapid ? '#ff9956' : bot.accent,
    damage:boosted ? 6 : leader ? 3 : 2, pierce:game.combo>=16, lastHit:null
  })
  bot.reload = boosted ? .09 : (leader ? .16 : .36)*(rapid ? .65 : 1)
  if (leader) tone(boosted?520:310,.08,.03)
}

function hurt(amount) {
  if (game.immunity>0) return
  game.hp = Math.max(0,game.hp-amount)
  game.immunity = .94
  game.shake = 6
  game.hitFlash = .22
  game.combo = 0
  burst(game.player.x,game.player.y-18,pink,16)
  tone(110,.25,.09)
}

function shoot(enemy,angle) {
  game.shots.push({x:enemy.x,y:enemy.y,vx:Math.cos(angle)*106,vy:Math.sin(angle)*106,life:4})
}

function moveEnemy(enemy,dt) {
  const player = game.player
  const d = distance(enemy,player)
  const angle = Math.atan2(player.y-enemy.y,player.x-enemy.x)
  if (enemy.warning>0) {
    enemy.warning -= dt
    if (enemy.warning<=0) {
      enemy.dash = .66
      if (game.stage===stages.length && enemy.hp<enemy.maxHp/2) {
        for (let i=0;i<8;i++) shoot(enemy,i*Math.PI/4)
      }
      game.shake = 4
      tone(98,.4,.09)
    }
  } else if (enemy.dash>0) {
    enemy.dash -= dt
    enemy.x += Math.cos(enemy.aim)*360*dt
    enemy.y += Math.sin(enemy.aim)*360*dt
  } else {
    enemy.dir = player.x>enemy.x ? 1 : -1
    enemy.charge -= dt
    if (enemy.boss && enemy.charge<=0) {
      enemy.warning = game.stage>=5 ? .8 : 1
      enemy.charge = game.stage>=5 ? 2.7 : 3.6
      enemy.aim = angle
    } else if (enemy.shooter && d<200 && enemy.charge<=0) {
      shoot(enemy,angle)
      enemy.charge = 2.2
    } else if (d>(enemy.shooter ? 145 : enemy.radius)) {
      enemy.x += Math.cos(angle)*enemy.speed*dt
      enemy.y += Math.sin(angle)*enemy.speed*dt
    }
  }
  enemy.x = clamp(enemy.x,leftEdge,rightEdge)
  enemy.y = clamp(enemy.y,128,318)
  enemy.flash -= dt
  if (distance(enemy,player)<enemy.radius+9) hurt(enemy.boss?26:enemy.fast?12:16)
}

function update(dt) {
  game.time += dt
  game.bossFall = Math.max(0,game.bossFall-dt)
  if (game.bossFall>0) dt *= .3
  game.divine = Math.max(0,game.divine-dt)
  game.chain -= dt
  if (game.chain<=0) game.combo = 0
  game.shake = Math.max(0,game.shake-dt*26)
  game.hitFlash -= dt
  game.comboFlash = Math.max(0,game.comboFlash-dt)
  if (game.divine>powerDuration-.55) dt *= .25
  game.immunity -= dt
  game.cooldown = Math.max(0,game.cooldown-dt)
  game.pulse -= dt
  game.notice -= dt
  game.spawnDelay -= dt
  const waves = stages[game.stage-1].waves
  const total = waves[game.wave-1]
  if (game.spawned<total && game.spawnDelay<=0) spawn()
  moveSquad(dt)
  for (const bot of game.squad) fire(bot,dt)
  for (const bullet of game.bullets) {
    bullet.x += bullet.vx*dt
    bullet.y += bullet.vy*dt
    bullet.life -= dt
    const enemy = game.enemies.find(e=>e.hp>0 && e!==bullet.lastHit && distance(e,bullet)<e.radius+4)
    if (enemy) {
      burst(bullet.x,bullet.y-16,bullet.color,3)
      hit(enemy,bullet.damage)
      if (bullet.pierce) {
        bullet.pierce = false
        bullet.lastHit = enemy
      } else bullet.life = 0
    }
  }
  game.bullets = game.bullets.filter(b=>b.life>0)
  game.enemies = game.enemies.filter(e=>e.hp>0)
  for (const enemy of game.enemies) moveEnemy(enemy,dt)
  for (const shot of game.shots) {
    shot.x += shot.vx*dt
    shot.y += shot.vy*dt
    shot.life -= dt
    if (distance(shot,game.player)<14) {
      hurt(12)
      shot.life = 0
    }
  }
  game.shots = game.shots.filter(shot=>shot.life>0)
  for (const blast of game.blasts) blast.life -= dt
  game.blasts = game.blasts.filter(blast=>blast.life>0)
  for (const spark of game.sparks) {
    spark.life -= dt
    spark.x += spark.vx*dt
    spark.y += spark.vy*dt
  }
  game.sparks = game.sparks.filter(s=>s.life>0)
  if (game.hp<=0) stop('lost')
  else if (game.spawned===total && !game.enemies.length && game.bossFall<=0) {
    if (game.wave<waves.length) nextWave()
    else if (game.stage===stages.length) stop('won')
    else {
      game.stage++
      unlocked = Math.max(unlocked,game.stage)
      saveProgress()
      game.wave = 0
      game.hp = 100
      game.cooldown = 0
      game.shots.length = game.kits.length = game.bullets.length = 0
      nextWave()
      game.spawnDelay = 1.5
      game.blasts.push({x:game.player.x,y:game.player.y,life:.38})
      burst(game.player.x,game.player.y-26,stages[game.stage-1].accent,72)
      sound('impact')
    }
  }
}

function setText(id,value) {
  const element = ui(id)
  if (element.textContent!==String(value)) element.textContent = value
}

function draw() {
  const {x:heroX,y:heroY} = game.player
  const divine = game.divine>0
  const arrival = Math.max(0,game.divine-powerDuration+.8)/.8
  ctx.drawImage(art.arena,0,0,640,360)
  const stage = stages[game.stage-1]
  if (game.stage>1) {
    box(0,0,640,360,stage.tint+'55')
    glow(320,64,205,stage.accent+'42')
    for (let x=120;x<550;x+=80) box(x,104,42,2,stage.accent)
  }
  ctx.save()
  ctx.translate(Math.round((Math.random()-.5)*game.shake),Math.round((Math.random()-.5)*game.shake))
  if (divine) {
    box(0,0,640,360,'#34192555')
    glow(heroX,heroY,190,'#f6ae2355')
    if (arrival>0) {
      const width = arrival*48
      box(heroX-width,0,2*width,heroY,'#ffb124aa')
      box(heroX-width/2,0,width,heroY,'#fff6ccee')
      ctx.beginPath()
      ctx.arc(heroX,heroY,680*(1-arrival),0,Math.PI*2)
      ctx.lineWidth = 6
      ctx.strokeStyle = '#fffabc'
      ctx.stroke()
    }
  }
  for (const kit of game.kits) {
    box(kit.x-7,kit.y-11,14,12,ink)
    box(kit.x-5,kit.y-9,10,8,'#32da99')
    box(kit.x-3,kit.y-6,6,2,'white')
    box(kit.x-1,kit.y-8,2,6,'white')
  }
  for (const enemy of game.enemies) {
    if (enemy.warning<=0) continue
    ctx.save()
    ctx.translate(enemy.x,enemy.y)
    ctx.rotate(enemy.aim)
    box(0,-31,238,62,'#ff23595c')
    box(0,-31,238,2,pink)
    box(0,29,238,2,pink)
    for (let x=30;x<230;x+=38) poly(pink,x,-8,x+10,0,x,8)
    ctx.restore()
  }
  const units = [...game.squad,...game.enemies].sort((a,b)=>a.y-b.y)
  for (const unit of units) {
    const {x,y,dir} = unit
    shadow(x,y,unit.boss ? 46 : 23)
    if (unit.accent) {
      const leader = unit===game.player
      if (leader && divine) wings(x,y,game.time)
      if (leader && !divine) {
        poly(cyan,x-5,y-65,x+5,y-65,x,y-59)
        glow(x,y,19,'#16eff944')
      }
      const flash = leader && game.immunity>0 && Math.floor(game.time*12)%2===0
      robot(x,y,leader?1.05:.85,dir,unit.accent,unit.step,flash,divine)
    } else if (unit.boss) {
      if (game.stage===stages.length && unit.hp<unit.maxHp/2) {
        glow(x,y-43,68,'#ff322088')
        for (let i=0;i<8;i++) {
          const angle = i*Math.PI/4+game.time
          box(x+Math.cos(angle)*42,y-41+Math.sin(angle)*32,4,4,'#ffae47')
        }
      }
      monster(x,y,1.1,dir,unit.flash>0)
      box(x-31,y-97,62,5,ink)
      box(x-30,y-96,60*unit.hp/unit.maxHp,3,pink)
    } else {
      zombie(x,y,unit.fast ? .77 : .94,dir,Math.sin(game.time*9+x)*1.5,unit.flash>0)
      if (unit.fast) box(x-4,y-36,8,2,pink)
      if (unit.volatile || unit.shooter) {
        const color = unit.volatile ? '#ff803a' : '#bb87ff'
        glow(x,y-23,22,color+'88')
        poly(color,x,y-50,x+5,y-45,x,y-40,x-5,y-45)
      }
    }
  }
  for (const bullet of game.bullets) {
    ctx.save()
    ctx.translate(bullet.x,bullet.y-31)
    ctx.rotate(Math.atan2(bullet.vy,bullet.vx))
    glow(0,0,8,bullet.color+'7a')
    poly(bullet.color,divine?-31:-18,0,-2,-2,4,0,-2,2)
    box(-8,-.6,11,1.2,'white')
    ctx.restore()
  }
  for (const s of game.sparks) box(s.x,s.y,3,3,s.color)
  for (const shot of game.shots) {
    glow(shot.x,shot.y-12,15,'#db78ffbb')
    box(shot.x-4,shot.y-16,8,8,'#fff0ff')
  }
  for (const blast of game.blasts) {
    const radius = 90*(1-blast.life/.38)
    glow(blast.x,blast.y-14,radius+8,'#ff792488')
    ctx.beginPath()
    ctx.arc(blast.x,blast.y-14,radius,0,Math.PI*2)
    ctx.lineWidth = 3
    ctx.strokeStyle = '#ffca7b'
    ctx.stroke()
  }
  if (game.pulse>0) {
    ctx.beginPath()
    ctx.arc(game.player.x,game.player.y,132*(1-game.pulse/.42),0,Math.PI*2)
    ctx.lineWidth = 5
    ctx.strokeStyle = yellow
    ctx.stroke()
  }
  if (game.bossFall>0) {
    const {x,y} = game.lastStrike
    const radius = 240*(1-game.bossFall/.85)
    glow(x,y,85+radius,'#ffb035b3')
    ctx.beginPath()
    ctx.arc(x,y,radius,0,Math.PI*2)
    ctx.lineWidth = 4
    ctx.strokeStyle = '#ffefac'
    ctx.stroke()
  }
  ctx.restore()
  if (game.hitFlash>0) box(0,0,640,360,'#ff21573d')
  ui('combo').hidden = game.combo<2
  setText('combo',number.format(game.combo)+'× '+comboLabel)
  ui('combo').classList.toggle('rapid',game.combo>=8)
  ui('combo').classList.toggle('piercing',game.combo>=16)
  ui('combo').style.transform = 'scale('+(1+game.comboFlash*.8)+')'
  ui('status').classList.toggle('divine',divine)
  ui('ascend').classList.toggle('ready',game.power===powerNeeded)
  setText('ascend',divine ? number.format(Math.ceil(game.divine)) : game.power===powerNeeded ? ascendLabel : '⚡ '+number.format(game.power)+' / '+number.format(powerNeeded))
  setText('hp',number.format(game.hp))
  ui('bar').style.width = game.hp+'%'
  ui('bar').style.background = game.hp<35?pink:cyan
  setText('round',stageLabel+' '+number.format(game.stage)+' · '+waveLabel+' '+number.format(game.wave)+' / '+number.format(stage.waves.length))
  setText('kills',killsLabel+' '+number.format(game.kills))
  ui('status').hidden = game.notice<=0
  setText('status',game.message)
  ui('pulse').classList.toggle('ready',game.cooldown<=0)
  setText('pulse',game.cooldown>0 ? number.format(Math.ceil(game.cooldown)) : pulseLabel)
}

function frame(now) {
  if (mode==='playing') {
    let remaining = Math.min(.1,(now-lastFrame)/1000)
    lastFrame = now
    while (remaining>0 && mode==='playing') {
      const dt = Math.min(remaining,1/60)
      update(dt)
      remaining -= dt
    }
    if (mode!=='won') draw()
  } else if (mode==='won') {
    if (!document.hidden) endingTime += Math.min(.1,(now-lastFrame)/1000)
    lastFrame = now
    finaleScene(endingTime)
    if (endingTime<.6) {
      ctx.save()
      ctx.globalAlpha = 1-endingTime/.6
      box(0,0,640,360,'#ffe2ac')
      ctx.restore()
    }
    ui('finale').style.opacity = clamp((endingTime-3.4)/1.6,0,1)
    ui('replay').hidden = endingTime<7
  }
  requestAnimationFrame(frame)
}

ui('start').onclick = ()=>start()
ui('replay').onclick = ()=>start(1)
ui('music').onclick = ()=>{
  musicOn = !musicOn
  saveProgress()
  syncMusic()
}
ui('ascend').onpointerdown = ascend
ui('ascend').onclick = ascend
ui('again').onclick = ()=>mode==='paused'?resume():start(game.stage)
ui('home').onclick = showTitle
ui('pause').onclick = ()=>stop('paused')
ui('pulse').onpointerdown = pulse
ui('pulse').onclick = pulse
canvas.onpointerdown = event=>{
  if (mode!=='playing' || stick) return
  canvas.setPointerCapture(event.pointerId)
  stick = {id:event.pointerId,x:event.clientX,y:event.clientY,dx:0,dy:0}
  ui('stick').style.left = stick.x+'px'
  ui('stick').style.top = stick.y+'px'
  ui('stick').hidden = false
  ui('knob').style.transform = ''
}
canvas.onpointermove = event=>{
  if (stick?.id!==event.pointerId) return
  const dx = event.clientX-stick.x
  const dy = event.clientY-stick.y
  const length = Math.max(36,Math.hypot(dx,dy))
  stick.dx = dx/length
  stick.dy = dy/length
  ui('knob').style.transform = 'translate('+stick.dx*30+'px,'+stick.dy*30+'px)'
}
canvas.onlostpointercapture = event=>{
  if (stick?.id===event.pointerId) resetInput()
}
window.onkeydown = event=>{
  if (event.repeat) return
  if (event.target===ui('stage') || event.target===ui('language')) return
  if (event.code==='Space') {
    event.preventDefault()
    pulse()
  } else if (event.code==='KeyE') {
    ascend()
  } else if (event.code==='Escape') {
    if (mode==='paused') resume()
    else stop('paused')
  } else if (event.code==='Enter' && mode==='title') {
    start()
  } else keys.add(event.code)
}
window.onkeyup = event=>keys.delete(event.code)
function background() {
  stop('paused')
  sound('pause')
}
window.onblur = background
window.onfocus = ()=>{ if (mode==='won') syncMusic() }
document.onvisibilitychange = ()=>{
  if (document.hidden) background()
  else if (mode==='won') syncMusic()
}
matchMedia('(orientation:portrait)').addEventListener('change',event=>{
  if (event.matches) stop('paused')
})
ready.then(()=>{
  showTitle()
  requestAnimationFrame(frame)
  new ResizeObserver(()=>{
    fitCanvas()
    if (mode==='title') cover()
    if (mode==='paused' || mode==='lost') draw()
  }).observe(canvas.parentElement)
})

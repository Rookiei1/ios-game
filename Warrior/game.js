'use strict'

const ui = id => document.getElementById(id)
const touch = navigator.maxTouchPoints > 0
const keys = new Set()
const waves = [16, 28, 22]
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
  resetInput()
  hideCombat()
  ui('overlay').hidden = ui('finale').hidden = true
  ui('menu').hidden = false
  ui('hint').textContent = touch ? drag : keyboard
  ui('maxHp').textContent = number.format(100)
  fitCanvas()
  cover()
}

function start() {
  if (!audio && window.AudioContext) audio = new AudioContext()
  audio?.resume()
  fitCanvas()
  const squad = [cyan,yellow,'#ff9956'].map((accent,i) => ({
    x:320-i*26, y:208+[0,-40,40][i], accent, dir:1, reload:0, step:0
  }))
  game = {
    squad, player:squad[0], hp:100, immunity:0, cooldown:0, pulse:0,
    wave:0, spawned:0, spawnDelay:0, kills:0, time:0,
    power:0, divine:0, combo:0, chain:0, shake:0, hitFlash:0, bossFall:0,
    enemies:[], bullets:[], sparks:[], kits:[], notice:0, message:''
  }
  ui('menu').hidden = ui('finale').hidden = true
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
  game.message = ['',firstWave,secondWave,thirdWave][game.wave]
  if (game.wave>1) game.hp = Math.min(100,game.hp+15)
}

function resume() {
  mode = 'playing'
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
  ui('result').textContent = mode==='paused' ? pauseLabel : destroyed
  ui('stats').textContent = waveLabel+' '+number.format(game.wave)+' · '+killsLabel+' '+number.format(game.kills)
  ui('again').textContent = mode==='paused' ? resumeLabel : replay
  ui('overlay').hidden = false
}

function spawn() {
  const boss = game.wave===3 && game.spawned===12
  if (boss) {
    game.message = bossLabel
    game.notice = 1.6
    tone(86,1,.15)
  }
  const fast = !boss && game.wave>1 && game.spawned%3===1
  const bossX = game.player.x<320 ? rightEdge : leftEdge
  const x = boss ? bossX : Math.random()<.5 ? leftEdge : rightEdge
  const hp = boss ? 410 : fast ? 5 : 9
  game.enemies.push({
    x, y:boss ? 200 : 131+Math.random()*184,
    boss, fast, hp, maxHp:hp, speed:boss ? 31 : fast ? 78 : 45+game.wave*5,
    radius:boss ? 29 : 10, dir:x<320?1:-1, flash:0, warning:0, dash:0, charge:3
  })
  game.spawned++
  game.spawnDelay = game.spawned%4===0 ? .9 : [0,.44,.23,.3][game.wave]
}

function burst(x,y,color,count) {
  for (let i=0;i<count;i++) {
    const angle = Math.random()*Math.PI*2
    const speed = 40+Math.random()*150
    game.sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,color,life:.2+Math.random()*.3})
  }
}

function hit(enemy,damage) {
  enemy.hp -= damage
  enemy.flash = .08
  if (enemy.hp>0) return
  game.kills++
  game.combo++
  game.chain = 2.4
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
  }
  burst(enemy.x,enemy.y-16,enemy.boss?pink:lime,enemy.boss?65:14)
  tone(enemy.boss ? 95 : 150,.18,.065)
  if (!enemy.boss && game.kills%6===0) game.kits.push({x:enemy.x,y:enemy.y})
}

function ascend() {
  if (mode!=='playing' || game.power<powerNeeded) return
  game.power = 0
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
  game.bullets.push({
    x:bot.x,y:bot.y,vx,vy,life:boosted ? 2 : .68,
    color:boosted ? yellow : bot.accent,damage:boosted ? 6 : leader ? 3 : 2
  })
  bot.reload = boosted ? .09 : leader ? .16 : .36
  if (leader) tone(boosted?520:310,.08,.03)
}

function moveEnemy(enemy,dt) {
  const player = game.player
  const d = distance(enemy,player)
  const angle = Math.atan2(player.y-enemy.y,player.x-enemy.x)
  if (enemy.warning>0) {
    enemy.warning -= dt
    if (enemy.warning<=0) {
      enemy.dash = .66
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
      enemy.warning = 1
      enemy.charge = 3.6
      enemy.aim = angle
    } else if (d>enemy.radius) {
      enemy.x += Math.cos(angle)*enemy.speed*dt
      enemy.y += Math.sin(angle)*enemy.speed*dt
    }
  }
  enemy.x = clamp(enemy.x,leftEdge,rightEdge)
  enemy.y = clamp(enemy.y,128,318)
  enemy.flash -= dt
  if (distance(enemy,player)<enemy.radius+9 && game.immunity<=0) {
    game.hp = Math.max(0,game.hp-(enemy.boss?26:enemy.fast?12:16))
    game.immunity = .94
    game.shake = 6
    game.hitFlash = .22
    game.combo = 0
    burst(player.x,player.y-18,pink,16)
    tone(110,.25,.09)
  }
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
  if (game.divine>powerDuration-.55) dt *= .25
  game.immunity -= dt
  game.cooldown = Math.max(0,game.cooldown-dt)
  game.pulse -= dt
  game.notice -= dt
  game.spawnDelay -= dt
  const total = waves[game.wave-1]
  if (game.spawned<total && game.spawnDelay<=0) spawn()
  moveSquad(dt)
  for (const bot of game.squad) fire(bot,dt)
  for (const bullet of game.bullets) {
    bullet.x += bullet.vx*dt
    bullet.y += bullet.vy*dt
    bullet.life -= dt
    const enemy = game.enemies.find(e=>e.hp>0 && distance(e,bullet)<e.radius+4)
    if (enemy) {
      burst(bullet.x,bullet.y-16,bullet.color,3)
      hit(enemy,bullet.damage)
      bullet.life = 0
    }
  }
  game.bullets = game.bullets.filter(b=>b.life>0)
  game.enemies = game.enemies.filter(e=>e.hp>0)
  for (const enemy of game.enemies) moveEnemy(enemy,dt)
  for (const spark of game.sparks) {
    spark.life -= dt
    spark.x += spark.vx*dt
    spark.y += spark.vy*dt
  }
  game.sparks = game.sparks.filter(s=>s.life>0)
  if (game.hp<=0) stop('lost')
  else if (game.spawned===total && !game.enemies.length && game.bossFall<=0) {
    if (game.wave===waves.length) stop('won')
    else nextWave()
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
      monster(x,y,1.1,dir,unit.flash>0)
      box(x-31,y-97,62,5,ink)
      box(x-30,y-96,60*unit.hp/unit.maxHp,3,pink)
    } else {
      zombie(x,y,unit.fast ? .77 : .94,dir,Math.sin(game.time*9+x)*1.5,unit.flash>0)
      if (unit.fast) box(x-4,y-36,8,2,pink)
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
  ui('status').classList.toggle('divine',divine)
  ui('ascend').classList.toggle('ready',game.power===powerNeeded)
  setText('ascend',divine ? number.format(Math.ceil(game.divine)) : game.power===powerNeeded ? ascendLabel : '⚡ '+number.format(game.power)+' / '+number.format(powerNeeded))
  setText('hp',number.format(game.hp))
  ui('bar').style.width = game.hp+'%'
  ui('bar').style.background = game.hp<35?pink:cyan
  setText('round',waveLabel+' '+number.format(game.wave)+' / '+number.format(waves.length))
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

ui('start').onclick = start
ui('replay').onclick = start
ui('ascend').onpointerdown = ascend
ui('ascend').onclick = ascend
ui('again').onclick = ()=>mode==='paused'?resume():start()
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
window.onblur = ()=>stop('paused')
document.onvisibilitychange = ()=>{ if (document.hidden) stop('paused') }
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

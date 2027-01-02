'use strict'

const touch = navigator.maxTouchPoints > 0
const keys = new Set()
const powerNeeded = 6
const powerDuration = 5
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v))
let mode = 'title'
let game
let stick
let lastFrame = 0
let audio
let musicOn = true
try {
  musicOn = localStorage.getItem('warrior.music') !== 'off'
} catch {}

const bridge = window.webkit?.messageHandlers?.battle
const tracks = bridge ? null : {
  theme:new Audio('Soundtrack/Warrior.mp3'), battle:new Audio('Soundtrack/CyberBreach.mp3')
}
let currentTrack = 'theme'
let musicLevel = 'normal'
if (tracks) for (const track of Object.values(tracks)) track.loop = true

function sound(command) {
  if (bridge) {
    bridge.postMessage(command)
    return
  }
  if (command==='impact') return
  const track = tracks[currentTrack]
  if (command==='pause' || command==='reset') {
    track.pause()
    if (command==='reset') track.currentTime = 0
  } else if (command==='battle' || command==='theme') {
    track.pause()
    currentTrack = command
    const next = tracks[command]
    next.volume = command==='theme' ? .58 : .38
    next.play().catch(()=>{})
  } else {
    const cue = {horde:63.5,finale:127.5,rest:43,breather:107}[command]
    if (cue && track.duration>cue) track.currentTime = cue
    track.volume = command==='low' ? .16 : command==='surge' ? .52 : .38
  }
}

function syncMusic() {
  ui('music').setAttribute('aria-pressed',String(musicOn))
  ui('music').textContent = (musicOn?'♫ ':'♪ ')+musicLabel
  ui('music').hidden = mode==='playing'
  ui('shopButton').hidden = mode==='playing'
  refreshWallet()
  if (!musicOn || document.hidden || mode==='paused') sound('pause')
  else {
    sound(mode==='playing'?'battle':'theme')
    if (mode==='playing') musicLevel = 'normal'
  }
}

function updateMusic() {
  if (!musicOn) return
  const level = game.hp<30 ? 'low' : game.divine>0 || game.hordeLeft>0 ? 'surge' : 'normal'
  if (level!==musicLevel) {
    musicLevel = level
    sound(level)
  }
}

function saveProgress() {
  try { localStorage.setItem('warrior.music',musicOn?'on':'off') } catch {}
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
  resetInput()
  hideCombat()
  ui('overlay').hidden = true
  ui('shop').hidden = true
  ui('menu').hidden = false
  ui('language').hidden = false
  ui('hint').textContent = touch ? drag : keyboard
  ui('maxHp').textContent = number.format(100)
  fitCanvas()
  cover()
}

function addAllies() {
  const player = game.player
  while (game.squad.length<3+gear.allies) {
    const i = game.squad.length
    game.squad.push({x:player.x-55,y:player.y,accent:i===3?'#d18cff':'#77ffa0',dir:1,reload:0,step:0})
  }
}

function start() {
  if (!audio && window.AudioContext) audio = new AudioContext()
  audio?.resume()
  sound('reset')
  fitCanvas()
  const squad = [cyan,yellow,'#ff9956'].map((accent,i) => ({
    x:-i*26, y:[0,-40,40][i], accent, dir:1, reload:0, step:0
  }))
  game = {
    squad, player:squad[0], hp:100, immunity:0, cooldown:0, pulse:0,
    spawnDelay:0, discovered:0, nextHunt:65, hunts:0, kills:0, time:0, horde:0, hordeIn:18, hordeLeft:0,
    fallen:[],beams:[],flashes:[],portals:[],nextInvasion:35,velocityX:0,velocityY:0,snared:0,cameraX:0,cameraY:0,defeatTime:0,
    opened:new Set(), chests:0, treasure:null, pools:[], impacts:[], dirty:false,
    power:0, divine:0, combo:0, chain:0, shake:0, hitFlash:0, bossFall:0, comboFlash:0,
    enemies:[], bullets:[], sparks:[], kits:[], blasts:[], shots:[], notice:0, message:'',
    hazards:[], arcs:[], rewards:[], lightning:2.6, burrow:1.8, powerTick:0, form:'ascend'
  }
  addAllies()
  ui('menu').hidden = ui('shop').hidden = true
  musicLevel = 'normal'
  ui('language').hidden = true
  ui('hud').hidden = ui('pulse').hidden = ui('ascend').hidden = false
  tone(185,.48,.12)
  resume()
  draw()
}

function resume() {
  mode = 'playing'
  audio?.resume()
  syncMusic()
  updateMusic()
  ui('overlay').hidden = true
  resetInput()
  lastFrame = performance.now()
}

function stop(result) {
  if (mode !== 'playing') return
  mode = result
  saveGear()
  resetInput()
  closeShop()
  if (result==='lost') sound('reset')
  syncMusic()
  audio?.suspend()
  ui('result').textContent = mode==='paused' ? pauseLabel : destroyed
  ui('stats').textContent = killsLabel+' '+number.format(game.kills)+' · ◆ '+number.format(game.chests)+' · '+clockText()
  ui('again').textContent = mode==='paused' ? resumeLabel : replay
  ui('overlay').hidden = false
}

function burst(x,y,color,count) {
  count = Math.min(count,480-game.sparks.length)
  for (let i=0;i<count;i++) {
    const angle = Math.random()*Math.PI*2
    const speed = 40+Math.random()*150
    game.sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,color,life:.2+Math.random()*.3})
  }
}

function grantGold(source,amount) {
  gear.gold += amount
  game.dirty = true
  game.rewards.push({x:source.x,y:source.y-34,amount,life:.72})
  if (game.rewards.length>9) game.rewards.shift()
  refreshWallet()
}

function hit(enemy,damage) {
  if (enemy.hp<=0) return
  enemy.hp -= damage
  enemy.flash = .14
  if (enemy.hp>0) return
  collapse(enemy)
  game.kills++
  game.combo++
  const reward = (enemy.boss ? 1200 : enemy.burrow ? 220 : 100)+Math.min(100,game.combo*5)
  grantGold(enemy,reward)
  if (enemy.horde && --game.hordeLeft===0) {
    if (musicOn) sound(game.horde%2 ? 'rest' : 'breather')
    game.hp = Math.min(100,game.hp+20)
    grantGold(game.player,1500)
  }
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
      game.message = gear.power==='ascend' ? readyLabel : items.find(item=>item.id===gear.power).name
      game.notice = 1.2
      tone(840,.36,.07)
    }
  }
  if (enemy.boss) {
    game.bossFall = .72
    game.lastStrike = {x:enemy.x,y:enemy.y-34}
    burst(enemy.x,enemy.y-34,yellow,90)
    tone(94,.8,.17)
    sound('impact')
  }
  burst(enemy.x,enemy.y-16,enemy.boss?pink:yellow,enemy.boss?46:8)
  if (enemy.boss || game.kills%3===1) tone(enemy.boss ? 95 : 150,.18,.065)
  if (!enemy.boss && game.kills%6===0) game.kits.push({x:enemy.x,y:enemy.y})
}

const powers = {
  ascend:{damage:105, color:yellow},
  lucifer:{damage:150, color:'#bf7afa'},
  demon:{damage:90, color:'#ff4a47'},
  storm:{damage:65, color:'#57effe'},
  atom:{damage:420, color:'#ffb36c'}
}

function powerColor() {
  return powers[game.form].color
}

function arc(from,to,color) {
  game.arcs.push({from:{x:from.x,y:from.y},to:{x:to.x,y:to.y},color,life:.18})
}

function chainBolt(origin) {
  arc({x:origin.x-9,y:origin.y-38},origin,'#c084ff')
  burst(origin.x,origin.y-20,'#ca8aff',12)
  const struck = new Set([origin])
  let from = origin
  for (let i=0;i<3;i++) {
    let next
    let range = 110
    for (const enemy of game.enemies) {
      if (enemy.hp<=0 || struck.has(enemy)) continue
      const d = distance(enemy,from)
      if (d<range) {
        next = enemy
        range = d
      }
    }
    if (!next) break
    arc(from,next,'#c084ff')
    hit(next,6)
    struck.add(next)
    from = next
  }
}

function updatePower(dt) {
  if (game.form==='ascend' || game.form==='atom') return
  game.powerTick -= dt
  if (game.powerTick>0) return
  const demon = game.form==='demon'
  const storm = game.form==='storm'
  game.powerTick = storm ? .38 : .55
  for (const enemy of game.enemies) {
    if (enemy.hp<=0 || (demon && distance(enemy,game.player)>160)) continue
    if (storm) arc({x:enemy.x,y:enemy.y-210},enemy,powerColor())
    else if (!demon) arc(game.player,enemy,powerColor())
    hit(enemy,demon?42:storm?21:15)
  }
  if (demon) game.blasts.push({x:game.player.x,y:game.player.y,life:.38,color:powerColor()})
}

function warn(kind,x,y) {
  const lightning = kind==='lightning'
  const delay = lightning ? .94 : 1.12
  game.hazards.push({kind,x,y,time:delay,delay,radius:lightning?39:34})
}

function updateHazards(dt) {
  const player = game.player
  game.lightning -= dt
  game.burrow -= dt
  if (game.divine<=0) {
    if (game.lightning<=0) {
      warn('lightning',player.x,player.y)
      if (game.time>40) warn('lightning',player.x+88,player.y)
      if (game.time>100) warn('lightning',player.x,player.y-85)
      game.lightning = Math.max(3,5.6-game.time/50)
      tone(610,.26,.055)
    }
    if (game.burrow<=0) {
      warn('burrow',player.x,player.y)
      game.burrow = Math.max(3.5,7-game.time/50)
      tone(96,.4,.08)
    }
  }
  for (const h of game.hazards) {
    const previous = h.time
    h.time -= dt
    if (previous<=0 || h.time>0) continue
    const lightning = h.kind==='lightning'
    if (distance(h,player)<h.radius) hurt(lightning?28:20)
    burst(h.x,h.y,lightning?cyan:'#f36a47',32)
    game.shake = Math.max(game.shake,4)
    if (lightning) {
      arc({x:h.x,y:h.y-210},h,cyan)
      tone(145,.35,.12)
    } else {
      const enemy = spawnCreature(game.kills<12?86:88,0,0)
      Object.assign(enemy,{x:h.x,y:h.y,burrow:true,hp:6,maxHp:6,speed:65})
    }
  }
  game.hazards = game.hazards.filter(h=>h.time>-.3)
}

function ascend() {
  if (mode!=='playing' || game.power<powerNeeded) return
  game.power = 0
  sound('impact')
  game.shots.length = game.pools.length = game.beams.length = 0
  game.hazards.length = 0
  game.form = gear.power
  const gateKind = {ascend:1,lucifer:2,demon:0}[game.form]
  if (gateKind!==undefined) openPortal(gateKind,game.player.x,game.player.y)
  if (game.form==='atom') {
    game.blasts.push({x:game.player.x,y:game.player.y,life:.38,color:'#fff0be'})
    tone(60,1.1,.18)
  }
  game.powerTick = 0
  game.divine = powerDuration
  game.immunity = powerDuration
  game.hp = 100
  game.cooldown = 0
  game.shake = 8
  game.message = game.form==='ascend' ? divineLabel : items.find(item=>item.id===game.form).name
  game.notice = 1.4
  const player = game.player
  burst(player.x,player.y-20,yellow,64)
  for (const enemy of game.enemies) {
    if (enemy.hp<=0) continue
    hit(enemy,enemy.boss ? powers[game.form].damage : enemy.hp)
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
  game.pools = game.pools.filter(pool=>distance(pool,game.player)>132)
  game.hazards = game.hazards.filter(h=>h.kind==='lightning' || distance(h,game.player)>132)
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
  game.snared = Math.max(0,game.snared-dt)
  const speed = game.snared>0?95:164
  game.velocityX = dx/length*speed
  game.velocityY = dy/length*speed
  player.x += game.velocityX*dt
  player.y += game.velocityY*dt
  game.cameraX += (game.velocityX*.29-game.cameraX)*dt*4
  game.cameraY += (game.velocityY*.22-game.cameraY)*dt*4
  player.step = dx || dy ? Math.sin(game.time*22)*1.6 : 0
  player.impact = Math.max(0,(player.impact||0)-dt)
  for (let i=1;i<game.squad.length;i++) {
    const bot = game.squad[i]
    const x = player.x-(i>2?72:33)*player.dir
    const y = player.y+(i%2?-1:1)*(i>2?22:42)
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

function hurt(amount) {
  if (game.immunity>0) return
  game.hp = Math.max(0,game.hp-amount)
  game.player.impact = .3
  game.immunity = .94
  game.shake = 6
  game.hitFlash = .22
  game.combo = 0
  burst(game.player.x,game.player.y-18,pink,16)
  tone(110,.25,.09)
}

function update(dt) {
  const previousSecond = Math.floor(game.time)
  game.time += dt
  if (Math.floor(game.time)!==previousSecond && game.dirty) {
    saveGear()
    game.dirty = false
  }
  game.bossFall = Math.max(0,game.bossFall-dt)
  if (game.bossFall>0) dt *= .3
  game.divine = Math.max(0,game.divine-dt)
  if (game.divine>0) updatePower(dt)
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
  updateSpawns(dt)
  updatePortals(dt)
  moveSquad(dt)
  collectTreasure()
  updateHazards(dt)
  for (const bot of game.squad) {
    bot.muzzle = Math.max(0,(bot.muzzle||0)-dt)
    fire(bot,dt)
  }
  for (const bullet of game.bullets) moveBullet(bullet,dt)
  game.bullets = game.bullets.filter(b=>b.life>0)
  game.enemies = game.enemies.filter(e=>e.hp>0 && (e.horde || distance(e,game.player)<640))
  for (const enemy of game.enemies) moveEnemy(enemy,dt)
  game.enemies = game.enemies.filter(e=>e.hp>0)
  game.kits = game.kits.filter(k=>distance(k,game.player)<640)
  updateShots(dt)
  for (const key of ['fallen','beams','flashes']) {
    for (const effect of game[key]) effect.life -= dt
    game[key] = game[key].filter(effect=>effect.life>0)
  }
  for (const effect of game.impacts) effect.life -= dt
  game.impacts = game.impacts.filter(effect=>effect.life>0)
  for (const arc of game.arcs) arc.life -= dt
  game.arcs = game.arcs.filter(arc=>arc.life>0)
  for (const reward of game.rewards) reward.life -= dt
  game.rewards = game.rewards.filter(reward=>reward.life>0)
  for (const blast of game.blasts) blast.life -= dt
  game.blasts = game.blasts.filter(blast=>blast.life>0)
  for (const spark of game.sparks) {
    spark.life -= dt
    spark.x += spark.vx*dt
    spark.y += spark.vy*dt
  }
  game.sparks = game.sparks.filter(s=>s.life>0)
  updateMusic()
  if (game.hp<=0) stop('lost')
}

function clockText() {
  const seconds = Math.floor(game.time)
  return number.format(Math.floor(seconds/60))+':'+number.format(seconds%60).padStart(2,number.format(0))
}

function setText(id,value) {
  const element = ui(id)
  if (element.textContent!==String(value)) element.textContent = value
}

function collapse(enemy) {
  const material = enemy.material
  const shatter = ['stone','metal','shell','ice','bone','wood'].includes(material)
  const duration = enemy.boss ? 1.65 : shatter ? .84 : 1.06
  const effect = materialEffects[material]
  const body = {
    x:enemy.x,y:enemy.y,id:enemy.id,dir:enemy.dir,material,effect,motion:enemy.motion,boss:enemy.boss,
    size:enemy.size*(enemy.boss?1.25:.9),duration,life:duration,
    shatter,fragments:[],airborne:enemy.motion==='fly',ghost:material==='ghost'
  }
  for (let i=0;i<(shatter?12:6);i++) {
    const angle = Math.random()*Math.PI*2
    const speed = 42+Math.random()*80
    body.fragments.push({angle,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,spin:(Math.random()-.5)*6})
  }
  game.fallen.push(body)
  if (game.fallen.length>32) game.fallen.shift()
  if (enemy.boss) game.flashes.push({x:enemy.x,y:enemy.y-35,radius:120,effect:0,life:.48})
}

function drawCollapse(body) {
  const {duration,life,x,y,size,dir,shatter,airborne,material,ghost,effect} = body
  const t = 1-life/duration
  const fall = Math.min(1,t*2.8)
  const fade = Math.min(1,life*2.8)
  const float = ghost ? -45*t : airborne ? -22*(1-fall) : 0
  const sprite = spriteFor(body.id)
  ctx.save()
  ctx.translate(x-dir*fall*14,y+float)
  ctx.scale(dir,1)
  ctx.globalAlpha = fade*(shatter?Math.max(0,1-t*3.4):1)
  if (!ghost && !handDrawnCycles[body.id]) {
    ctx.rotate(-fall*.68)
    ctx.scale(1+fall*.16,1-fall*.46)
  } else ctx.scale(1+t*.25,1+t*.2)
  paintPose(body,'fall',Math.min(.999,t*1.8),size)
  ctx.restore()
  if (shatter) {
    const w = sprite.w/4, h = sprite.h/3
    for (const [i,part] of body.fragments.entries()) {
      const px = x+part.vx*t
      const py = y-size*.48+part.vy*t-75*t*(1-t)+20*t*t
      ctx.save()
      ctx.translate(px,py)
      ctx.rotate(part.spin*t)
      ctx.globalAlpha = fade*Math.min(1,t*10)
      ctx.drawImage(sprite.image,sprite.x+i%4*w,sprite.y+Math.floor(i/4)*h,w,h,-size/8,-size/6,size/4,size/3)
      ctx.restore()
    }
  } else if (material==='fur' || material==='scale') {
    vfx(6,x,y-9,size*.78,fade*.65,dir*.4,.53)
  }
  if (material==='metal' || material==='fire') vfx(0,x,y-size*.45,size*(.5+t),1-t)
  if (material==='water') vfx(5,x,y-9,size*(.65+t),1-t,.65,.55)
  if (material==='feather') vfx(8,x,y-size*.55-20*t,size*(.55+t),fade,dir*t)
  if (ghost) vfx(11,x,y-size*.4-65*t,size*(1+t*.8),fade,t)
  vfx(effect,x,y-size*.5,size*(.4+1.2*t),Math.max(0,1-1.4*t),dir*t*1.5)
  if (t>.18) vfx(4,x,y-20-t*22,size*(.55+t),fade*.35,dir*t)
}

function renderCombatEffects() {
  for (const effect of game.flashes) {
    const t = 1-effect.life/.48
    vfx(effect.effect,effect.x,effect.y,effect.radius*(.9+t*1.6),1-t,t*.65)
  }
  for (const beam of game.beams) {
    const {x,y,end,effect} = beam
    const angle = Math.atan2(end.y-y,end.x-x)
    const length = distance(beam,end)
    ctx.save()
    ctx.translate(x,y-24)
    ctx.rotate(angle)
    ctx.globalAlpha = beam.life/.32
    const color = effect===0?'#ff9b3b':effect===6?'#ed615b':'#8afdee'
    ctx.shadowBlur = 14
    ctx.shadowColor = color
    box(0,-5,length,10,color)
    box(0,-1.5,length,3,'#ffffff')
    ctx.restore()
    vfx(effect,end.x,end.y-24,70,beam.life/.32)
  }
}

function draw() {
  const {x:heroX,y:heroY} = game.player
  const divine = game.divine>0
  const arrival = Math.max(0,game.divine-powerDuration+.8)/.8
  ctx.save()
  ctx.translate(320-heroX-game.cameraX,180-heroY-game.cameraY)
  drawWorld()
  ctx.translate(Math.round((Math.random()-.5)*game.shake),Math.round((Math.random()-.5)*game.shake))
  if (divine) {
    box(heroX-400,heroY-260,800,520,'#34192555')
    glow(heroX,heroY,190,powerColor()+'66')
    drawPower(heroX,heroY,arrival)
    if (arrival>0) {
      const width = arrival*48
      box(heroX-width,heroY-180,2*width,180,powerColor()+'aa')
      box(heroX-width/2,heroY-180,width,180,'#fff6ccee')
      ctx.beginPath()
      ctx.arc(heroX,heroY,680*(1-arrival),0,Math.PI*2)
      ctx.lineWidth = 6
      ctx.strokeStyle = '#fffabc'
      ctx.stroke()
    }
  }
  for (const gate of game.portals) drawPortal(gate)
  for (const hazard of game.hazards) drawHazard(hazard)
  drawPools()
  for (const body of game.fallen) drawCollapse(body)
  for (const enemy of game.enemies) drawWarning(enemy)
  for (const kit of game.kits) prop(3,kit.x,kit.y,26)
  const units = [...game.squad,...game.enemies].sort((a,b)=>a.y-b.y)
  for (const unit of units) {
    const {x,y,dir} = unit
    if (Math.abs(x-heroX)>415 || Math.abs(y-heroY)>270) continue
    shadow(x,y,unit.boss ? 46 : 23)
    if (unit.accent) {
      const leader = unit===game.player
      if (leader && divine) wings(x,y,game.time,powerColor())
      if (leader && !divine) {
        poly(cyan,x-5,y-65,x+5,y-65,x,y-59)
        glow(x,y,35,'#16eff960')
        ctx.beginPath()
        ctx.ellipse(x,y,22,7,0,0,Math.PI*2)
        ctx.strokeStyle = '#77f8ff'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
      const flash = leader && game.immunity>0 && Math.floor(game.time*12)%2===0
      robot(x,y,leader?1.05:.85,dir,unit.accent,unit.step,flash,divine,unit)
      if (unit.muzzle>0 && unit.firedFrom) vfx(10,unit.firedFrom.x,unit.firedFrom.y-26,30,unit.muzzle/.08)
    } else {
      const nearHero = distance(unit,game.player)<65 && unit.y>heroY
      if (nearHero) ctx.globalAlpha = .58
      drawCreature(unit)
      ctx.globalAlpha = 1
    }
  }
  renderCombatEffects()
  for (const bullet of game.bullets) drawProjectile(bullet)
  for (const effect of game.impacts) drawImpact(effect)
  for (const arc of game.arcs) electricArc(arc.from.x,arc.from.y-20,arc.to.x,arc.to.y-20,arc.color)
  for (const s of game.sparks) {
    ctx.globalAlpha = Math.min(1,s.life*4)
    box(s.x,s.y,1.4,2.4,s.color)
  }
  ctx.globalAlpha = 1
  for (const reward of game.rewards) {
    ctx.globalAlpha = Math.min(1,reward.life*4)
    ctx.font = 'bold 12px system-ui'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffdc62'
    ctx.fillText('+'+number.format(reward.amount),reward.x,reward.y-(.72-reward.life)*48)
  }
  ctx.globalAlpha = 1
  for (const shot of game.shots) drawShot(shot)
  for (const blast of game.blasts) {
    const radius = 90*(1-blast.life/.38)
    glow(blast.x,blast.y-14,radius+8,(blast.color||'#ff7924')+'88')
    ctx.beginPath()
    ctx.arc(blast.x,blast.y-14,radius,0,Math.PI*2)
    ctx.lineWidth = 3
    ctx.strokeStyle = blast.color || '#ffca7b'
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
  portalAtmosphere()
  drawRadar()
  if (game.hitFlash>0) {
    const tint = ctx.createRadialGradient(320,180,70,320,180,355)
    tint.addColorStop(0,'#ff2a2100')
    tint.addColorStop(1,'#e3133b95')
    ctx.globalAlpha = game.hitFlash/.22
    box(0,0,640,360,tint)
    ctx.globalAlpha = 1
  }
  ui('combo').hidden = game.combo<2
  setText('combo',number.format(game.combo)+'× '+comboLabel)
  ui('combo').classList.toggle('rapid',game.combo>=8)
  ui('combo').classList.toggle('piercing',game.combo>=16)
  ui('combo').style.transform = 'scale('+(1+game.comboFlash*.8)+')'
  ui('status').classList.toggle('divine',divine)
  ui('ascend').classList.toggle('ready',game.power===powerNeeded)
  ui('ascend').style.setProperty('--power-color',powers[gear.power].color)
  setText('ascend',divine ? number.format(Math.ceil(game.divine)) : game.power===powerNeeded ? items.find(item=>item.id===gear.power).name : '⚡ '+number.format(game.power)+' / '+number.format(powerNeeded))
  setText('gold','◉ '+currency.format(gear.gold))
  setText('hp',number.format(game.hp))
  ui('bar').style.width = game.hp+'%'
  ui('bar').style.background = game.hp<35?pink:cyan
  setText('round',clockText()+' · '+(game.hordeLeft>0 ? '☠ '+number.format(game.hordeLeft) : '☠ ↓ '+number.format(Math.ceil(game.hordeIn))))
  setText('weapon',arsenal.find(w=>w.id===gear.weapon).skills[gear.pattern].label)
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
  }
  if (mode==='lost' && game.defeatTime<.65) {
    game.defeatTime += Math.min(.1,(now-lastFrame)/1000)
    lastFrame = now
    draw()
  }
  requestAnimationFrame(frame)
}

ui('start').onclick = ()=>start()
ui('music').onclick = ()=>{
  musicOn = !musicOn
  saveProgress()
  syncMusic()
}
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
  if (!ui('shop').hidden) {
    if (event.code==='Escape') { closeShop(); return }
    if (mode!=='playing') return
  }
  if (event.target===ui('language')) return
  if (event.code==='KeyB') openShop()
  else if (event.code==='Space') {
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
window.onfocus = syncMusic
window.onpagehide = saveGear
document.addEventListener('pointerdown',()=>{
  if (mode==='title' && musicOn && tracks?.theme.paused) syncMusic()
},{passive:true})
document.onvisibilitychange = ()=>{
  if (document.hidden) {
    saveGear()
    background()
  } else syncMusic()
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

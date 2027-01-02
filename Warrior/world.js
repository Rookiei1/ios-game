'use strict'

// World coordinates follow the squad. Only nearby tiles and unopened chests are drawn.
const tileSize = 384
const worlds = [
  ['#162431','#213846','#416370','#60d9ed'],
  ['#282435','#352c49','#625078','#d486fe'],
  ['#24302d','#304342','#50705d','#69eea9'],
  ['#322626','#453331','#705445','#ffb762']
]
function worldHash(x,y,salt=0) {
  let value = Math.imul(x,374761393) ^ Math.imul(y,668265263) ^ Math.imul(salt,1597334677)
  value = Math.imul(value^(value>>>13),1274126177)
  return ((value^(value>>>16))>>>0)/4294967296
}

function chestAt(i,j) {
  const key = i+','+j
  if (game.opened.has(key)) return null
  if (i===0 && j===0) return {key,x:144,y:34,type:0}
  if (worldHash(i,j,43)>.55) return null
  return {key,x:(i+.15+.7*worldHash(i,j,2))*tileSize,
    y:(j+.15+.7*worldHash(i,j,3))*tileSize,type:Math.floor(worldHash(i,j,4)*3)}
}

function visitTiles(radius,visit) {
  const {x,y} = game.player
  for (let i=Math.floor((x-radius)/tileSize);i<=Math.floor((x+radius)/tileSize);i++) {
    for (let j=Math.floor((y-radius)/tileSize);j<=Math.floor((y+radius)/tileSize);j++) visit(i,j)
  }
}

function collectTreasure() {
  game.treasure = null
  let nearest = Infinity
  visitTiles(780,(i,j)=>{
    const chest = chestAt(i,j)
    if (!chest) return
    const d = distance(chest,game.player)
    if (d<32) {
      game.opened.add(chest.key)
      const reward = [650,1200,2000][chest.type]
      grantGold(chest,reward)
      game.chests++
      if (chest.type===1) game.hp = Math.min(100,game.hp+40)
      if (chest.type===2) game.power = powerNeeded
      burst(chest.x,chest.y-12,yellow,40)
      sound('impact')
      tone(880,.33,.09)
      saveGear()
    } else if (d<nearest) {
      game.treasure = chest
      nearest = d
    }
  })
}

// Draw an unbroken ground layer and blend biomes at world-space locations.
// The scene is never assembled as a mosaic of unrelated screen-sized images.
let terrain
function terrainLayer(name,x,y) {
  if (!terrain) {
    terrain = document.createElement('canvas')
    terrain.width = 800
    terrain.height = 500
  }
  const layer = terrain.getContext('2d')
  layer.setTransform(1,0,0,1,0,0)
  layer.globalCompositeOperation = 'source-over'
  layer.clearRect(0,0,800,500)
  const stride = 950
  for (let i=Math.floor(x/stride)-1;i<=Math.floor(x/stride)+1;i++) {
    for (let j=Math.floor(y/stride)-1;j<=Math.floor(y/stride)+1;j++) {
      if ((Math.abs(i+j)%2===0)!==(name==='forest')) continue
      const cx = i*stride+worldHash(i,j,12)*310-x+400
      const cy = j*stride+worldHash(i,j,13)*260-y+250
      const radius = 570+worldHash(i,j,21)*100
      const mask = layer.createRadialGradient(cx,cy,radius*.4,cx,cy,radius)
      mask.addColorStop(0,'#ffffffff')
      mask.addColorStop(.6,'#ffffff9c')
      mask.addColorStop(1,'#ffffff00')
      layer.fillStyle = mask
      layer.fillRect(0,0,800,500)
    }
  }
  layer.globalCompositeOperation = 'source-in'
  layer.translate(400-x,250-y)
  layer.fillStyle = layer.createPattern(groundTiles[name],'repeat')
  layer.fillRect(x-400,y-250,800,500)
  ctx.drawImage(terrain,x-400,y-250)
}

function drawWorld() {
  const {x,y} = game.player
  ctx.fillStyle = ctx.createPattern(groundTiles.ground,'repeat')
  ctx.fillRect(x-410,y-260,820,520)
  terrainLayer('forest',x,y)
  terrainLayer('ruins',x,y)
  visitTiles(410,(i,j)=>{
    const left = i*tileSize
    const top = j*tileSize
    const palette = worlds[Math.floor(worldHash(Math.floor(i/3),Math.floor(j/3),8)*worlds.length)]
    const light = worldHash(i,j,62)
    if (light>.4) {
      const lx = left+worldHash(i,j,18)*tileSize
      const ly = top+worldHash(i,j,19)*tileSize
      glow(lx,ly,225,palette[3]+'38')
      if (light>.85) vfx(4,lx,ly,180,.28,game.time*.08)
    }
    const propId = 4+Math.floor(worldHash(i,j,17)*8)
    const propX = left+80+worldHash(i,j,26)*200
    const propY = top+90+worldHash(i,j,27)*205
    const chest = chestAt(i,j)
    if (!chest || distance(chest,{x:propX,y:propY})>120) {
      prop(propId,propX,propY,propId===5?138:propId===10?112:70)
    }
    if (chest) drawChest(chest)
  })
  const vignette = ctx.createRadialGradient(x,y,64,x,y,375)
  vignette.addColorStop(0,'#03091000')
  vignette.addColorStop(1,'#0207118c')
  box(x-400,y-250,800,500,vignette)
}

function drawChest(chest) {
  const {x,y,type} = chest
  const color = [yellow,'#61ffa0','#de83ff'][type]
  glow(x,y-12,44+Math.sin(game.time*4)*5,color+'69')
  prop(type,x,y+5,46)
  const height = y-46+Math.sin(game.time*3)*3
  poly(color,x-4,height,x,height-6,x+4,height,x,height+6)
}

function drawRadar() {
  const x = 62, y = 298, radius = 32
  ctx.save()
  ctx.translate(x,y)
  ctx.beginPath()
  ctx.arc(0,0,radius,0,Math.PI*2)
  ctx.fillStyle = '#071328dd'
  ctx.fill()
  ctx.strokeStyle = '#7394af'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.clip()
  box(-radius,0,64,1,'#ffffff30')
  box(0,-radius,1,64,'#ffffff30')
  for (const enemy of game.enemies) {
    const dx = (enemy.x-game.player.x)/14
    const dy = (enemy.y-game.player.y)/14
    box(dx-1,dy-1,enemy.boss?5:2,enemy.boss?5:2,enemy.boss?yellow:pink)
  }
  if (game.treasure) {
    const dx = game.treasure.x-game.player.x
    const dy = game.treasure.y-game.player.y
    const scale = Math.min(1/14,26/Math.hypot(dx,dy))
    const tx = dx*scale, ty = dy*scale
    poly(yellow,tx,ty-5,tx+4,ty,tx,ty+5,tx-4,ty)
  }
  box(-2,-2,5,5,cyan)
  ctx.restore()
}

// Roster order is independent of atlas order. Unlocks are local to this survival run.
const encounters = [
  84,86,85,87,88,95,93,89,94,90,91,92,
  0,14,19,22,48,36,64,60,15,13,7,5,
  12,16,20,21,23,17,18,65,67,68,69,70,
  24,25,27,28,31,26,29,30,32,33,34,35,
  37,38,39,40,41,42,43,44,45,46,47,3,
  49,50,51,52,53,54,55,56,57,58,59,4,
  61,62,63,66,71,1,2,6,8,9,10,11,
  72,73,74,75,76,77,78,79,80,81,82,83
]

function unlockedCount() {
  const elapsed = Math.floor(game.time/9)
  const kills = Math.floor(game.kills/22)
  return Math.min(encounters.length,3+elapsed+kills)
}

function nextCreature() {
  const count = unlockedCount()
  if (game.discovered<count) return encounters[game.discovered++]
  const low = Math.max(0,count-18)
  return encounters[low+Math.floor(Math.random()*(count-low))]
}

function updateSpawns(dt) {
  game.hordeIn = Math.max(0,game.hordeIn-dt)
  game.spawnDelay -= dt
  if (game.hordeIn<=0 && game.hordeLeft===0) {
    game.hordeIn = 60
    game.horde++
    game.hordeLeft = 100
    if (musicOn) sound(game.horde%2 ? 'horde' : 'finale')
    game.notice = 2.4
    game.message = secondWave+' · '+number.format(100)
    sound('impact')
    tone(85,1,.18)
    const phase = Math.random()*Math.PI*2
    const available = Math.min(15,unlockedCount())
    const offset = unlockedCount()-available
    for (let i=0;i<100;i++) {
      const angle = phase+i*Math.PI*2/100
      const radius = 225+Math.floor(i%5)*36
      spawnCreature(encounters[offset+i%available],angle,radius,true)
    }
    return
  }
  if (game.spawnDelay<=0 && game.enemies.length<120) {
    const count = game.time<15 ? 2 : 4
    for (let i=0;i<count;i++) spawnCreature(nextCreature(),Math.random()*Math.PI*2,205+Math.random()*120,false)
    game.spawnDelay = game.hordeLeft>0 ? 2.6 : 1.5
    if (game.time>=game.nextHunt && game.kills>=45) {
      const boss = 96+game.hunts%4
      game.hunts++
      game.nextHunt = game.time+59
      const angle = Math.atan2(-game.velocityY,-game.velocityX)
      const leader = spawnCreature(boss,angle,285,false,true)
      leader.pursuing = true
      for (const offset of [-.28,.28]) {
        const hunter = spawnCreature(nextCreature(),angle+offset,245)
        hunter.pursuing = true
      }
    }
  }
}

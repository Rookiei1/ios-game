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

function drawWorld() {
  visitTiles(358,(i,j)=>{
    const x = i*tileSize
    const y = j*tileSize
    const palette = worlds[Math.floor(worldHash(Math.floor(i/3),Math.floor(j/3),8)*worlds.length)]
    box(x,y,tileSize,tileSize,palette[0])
    for (let u=0;u<6;u++) for (let v=0;v<6;v++) {
      const xx = x+u*64
      const yy = y+v*64
      box(xx+1,yy+1,62,62,worldHash(i*6+u,j*6+v,20)>.65?palette[1]:palette[0])
      box(xx,yy,64,1,'#09151d88')
      box(xx,yy,1,64,'#09151d88')
      if (worldHash(i*6+u,j*6+v,9)>.86) {
        box(xx+7,yy+5,30,14,'#091621')
        for (let k=0;k<5;k++) box(xx+9+k*6,yy+7,3,10,palette[2])
      }
      if (worldHash(i*6+u,j*6+v,11)>.89) {
        box(xx+4,yy+42,32,2,palette[2])
        box(xx+4,yy+46,22,1,palette[3])
        glow(xx+12,yy+46,22,palette[3]+'36')
      }
    }
    for (let k=0;k<tileSize;k+=48) {
      box(x+k,y,26,3,palette[2])
      box(x,y+k,3,26,palette[2])
    }
    const chest = chestAt(i,j)
    if (chest) drawChest(chest)
  })
}

function drawChest(chest) {
  const {x,y,type} = chest
  const color = [yellow,'#61ffa0','#de83ff'][type]
  glow(x,y-12,44+Math.sin(game.time*4)*5,color+'69')
  box(x-17,y-23,34,23,ink)
  box(x-15,y-20,30,17,'#743623')
  box(x-15,y-20,30,7,color)
  for (const dx of [-12,9]) box(x+dx,y-20,3,17,color)
  box(x-5,y-14,10,8,ink)
  box(x-3,y-13,6,6,color)
  poly(color,x-5,y-31,x,y-41,x+5,y-31,x,y-26)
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
    for (let i=0;i<100;i++) {
      const angle = phase+i*Math.PI*2/100
      const radius = 225+Math.floor(i%5)*36
      spawnCreature((i+game.horde*17)%100,angle,radius,true)
    }
    return
  }
  if (game.spawnDelay<=0 && game.enemies.length<120) {
    const count = game.time<15 ? 2 : 4
    for (let i=0;i<count;i++) spawnCreature((game.spawnIndex++*17+1)%100,Math.random()*Math.PI*2,205+Math.random()*120,false)
    game.spawnDelay = game.hordeLeft>0 ? 2.6 : 1.5
    if (game.spawnIndex%40===0) spawnCreature(99,Math.random()*Math.PI*2,320,false,true)
  }
}

'use strict'

const bestiary = `
九尾狐|Nine-tailed fox|skulk|echo|fur|76
九尾虎|Nine-tailed tiger|stalk|rend|fur|89
青龙|Azure dragon|fly|storm|scale|104
麒麟|Qilin|charge|spear|scale|82
夔|Kui|heavy|thunder|stone|90
鹿蜀|Lushu|run|gallop|fur|78
独眼野猪|One-eyed boar|charge|ram|fur|71
穷奇|Qiongqi|fly|dive|feather|90
玄武|Xuanwu|heavy|venom|scale|86
朱雀|Vermilion bird|fly|flame|feather|86
狼首鸮|Wolf owl|fly|screech|feather|80
鲮兽|Winged ox-fish|swim|flood|water|84
黄风怪|Yellow Wind|stalk|sand|fur|76
黑熊精|Black Bear|heavy|maul|fur|80
蝎子精|Scorpion|skulk|sting|shell|68
蜈蚣精|Centipede|swim|acid|shell|84
牛魔王|Bull demon|charge|ram|fur|91
白龙马|Dragon horse|run|gallop|scale|82
灵感大王|Carp spirit|swim|flood|water|78
金蟾|Golden toad|pounce|vomit|water|71
蜘蛛精|Spider spirit|skulk|web|shell|70
白骨精|Bone spirit|ghost|curse|bone|77
野猪妖|Wild boar|charge|ram|fur|78
金翅大鹏|Golden roc|fly|dive|feather|88
河童|Kappa|skulk|flood|water|61
赤鬼|Red oni|heavy|club|fur|75
鸦天狗|Crow tengu|fly|gust|feather|77
土蜘蛛|Tsuchigumo|skulk|web|shell|73
唐伞妖|Karakasa|pounce|tongue|ghost|63
鵺|Nue|stalk|screech|fur|74
雪女|Yuki-onna|ghost|frost|ice|69
猫又|Nekomata|run|flame|fur|64
丹顶鹤妖|Crane spirit|fly|spear|feather|78
螭龙|Imugi|swim|flood|scale|87
那伽|Naga|swim|venom|scale|81
象首狮|Elephant lion|heavy|trample|fur|82
刻耳柏洛斯|Cerberus|stalk|triple|fur|94
九头蛇|Hydra|swim|venom|scale|96
奇美拉|Chimera|charge|flame|fur|85
斯芬克斯|Sphinx|fly|gust|feather|84
米诺陶|Minotaur|charge|axe|fur|81
独眼巨人|Cyclops|heavy|boulder|stone|85
美杜莎|Medusa|ghost|gaze|stone|80
哈耳庇厄|Harpy|fly|rend|feather|71
狮鹫|Griffin|fly|dive|feather|91
蝎尾狮|Manticore|stalk|spines|fur|86
斯库拉|Scylla|swim|snare|water|93
塔罗斯|Talos|heavy|molten|metal|88
芬里尔|Fenrir|run|rend|fur|91
耶梦加得|Jormungandr|swim|venom|scale|94
八足马|Sleipnir|run|gallop|fur|84
尸鬼|Draugr|heavy|axe|bone|75
飞龙|Wyvern|fly|flame|scale|92
山怪|Troll|heavy|club|stone|87
蛇怪|Basilisk|skulk|gaze|scale|70
报丧女妖|Banshee|ghost|screech|ghost|70
无头骑士|Dullahan|charge|spear|ghost|89
黑鸦|Raven|fly|peck|feather|61
克拉肯|Kraken|swim|snare|water|93
水马|Kelpie|run|flood|water|76
莫洛克人|Morlock|skulk|rend|fur|62
火星人|Martian|swim|snare|water|78
三足战机|Tripod|heavy|ray|metal|84
巴斯克维尔猎犬|Baskerville hound|run|pounce|fur|82
翼龙|Pterodactyl|fly|dive|feather|75
猿人|Ape-man|stalk|boulder|fur|71
白鲸|Moby Dick|swim|flood|water|97
白蠕虫|White worm|burrow|eruption|water|87
巨蛛|Giant spider|skulk|web|shell|75
隐形人|Invisible man|ghost|ambush|ghost|74
棕熊|Brown bear|heavy|maul|fur|83
拼接巨人|Stitched giant|heavy|thunder|fur|85
阿努比斯|Anubis|stalk|curse|ghost|80
阿米特|Ammit|charge|rend|scale|82
羊首蛇|Ram serpent|swim|venom|scale|81
人面狮|Androsphinx|heavy|sand|stone|81
火焰精灵|Ifrit|ghost|flame|fire|80
大鹏鸟|Roc|fly|gust|feather|92
波斯翼狮|Persian lion|fly|spines|feather|81
拉玛苏|Lamassu|charge|trample|stone|87
蝙蝠妖|Bat spirit|fly|screech|feather|65
羽蛇|Feathered serpent|swim|storm|scale|91
美洲豹武士|Jaguar warrior|run|spear|fur|78
雪人|Yeti|heavy|frost|ice|84
游荡丧尸|Wanderer|stalk|rend|fur|68
呕吐者|Spitter|stalk|vomit|water|78
爬行者|Crawler|skulk|ambush|fur|65
树妖|Treant|heavy|root|wood|90
地底巨虫|Burrower|burrow|eruption|shell|87
沙蝎|Dune scorpion|skulk|sting|shell|73
熔岩怪|Lava golem|heavy|molten|stone|84
冰狼|Ice wolf|run|frost|ice|77
石像鬼|Gargoyle|fly|dive|stone|81
独眼巨兽|One-eyed giant|heavy|club|fur|79
木乃伊|Mummy|stalk|curse|bone|72
巨鳄|Crocodile|swim|ram|scale|82
饕餮|Taotie|heavy|devour|stone|116
三首龙|Three-headed dragon|fly|inferno|scale|123
深海巨怪|Abyssal titan|swim|whirlpool|water|116
狼人|Werewolf|run|hunt|fur|110
`.trim().split('\n').map((row,id)=>{
  const [zh,en,motion,skill,material,size] = row.split('|')
  return {id,zh,en,motion,skill,material,size:Number(size)}
})

const movement = {
  run:92,charge:66,stalk:58,fly:77,swim:60,heavy:42,skulk:70,
  ghost:52,burrow:68,pounce:75
}
const effects = {
  fire:0, sand:1, ice:2, lightning:3, smoke:4, poison:5, blood:6,
  stone:7, feather:8, spark:9, flash:10, spirit:11
}
const materialEffects = {
  fur:6,scale:7,stone:7,water:5,feather:8,ghost:11,ice:2,metal:9,
  wood:7,shell:7,fire:0,bone:4
}
const skills = {
  echo:     {type:'field',effect:11,range:145,radius:52,delay:2.8},
  rend:     {type:'lunge',effect:6,range:110,speed:310,delay:2.2},
  storm:    {type:'thunder',effect:3,range:255,delay:3.4},
  spear:    {type:'bolt',effect:10,range:240,speed:235,delay:2.3},
  thunder:  {type:'shock',effect:3,range:110,radius:125,delay:3.7},
  gallop:   {type:'lunge',effect:1,range:145,speed:410,delay:2.4},
  ram:      {type:'lunge',effect:7,range:160,speed:380,delay:3.2},
  dive:     {type:'dive',effect:8,range:210,speed:440,delay:3.5},
  venom:    {type:'spit',effect:5,range:235,speed:175,delay:2.4},
  flame:    {type:'fan',effect:0,range:188,speed:168,spread:.22,count:5,delay:3},
  screech:  {type:'shock',effect:11,range:135,radius:150,delay:3.1},
  flood:    {type:'fan',effect:11,range:200,speed:144,spread:.19,count:5,delay:3.4},
  sand:     {type:'field',effect:1,range:215,radius:80,delay:3.2},
  maul:     {type:'shock',effect:6,range:72,radius:88,delay:2.4},
  sting:    {type:'bolt',effect:5,range:215,speed:260,delay:2.4},
  acid:     {type:'spit',effect:5,range:175,speed:140,delay:2.1},
  vomit:    {type:'spit',effect:5,range:220,speed:155,delay:3.3},
  web:      {type:'field',effect:10,range:205,radius:52,delay:3.1},
  curse:    {type:'field',effect:11,range:230,radius:60,delay:3.3},
  club:     {type:'shock',effect:7,range:90,radius:105,delay:2.6},
  gust:     {type:'fan',effect:8,range:240,speed:200,spread:.18,count:3,delay:2.1},
  tongue:   {type:'beam',effect:6,range:145,delay:2.5},
  frost:    {type:'field',effect:2,range:210,radius:63,delay:3.4},
  trample:  {type:'shock',effect:1,range:80,radius:112,delay:3.6},
  triple:   {type:'fan',effect:0,range:175,speed:186,spread:.29,count:3,delay:2.4},
  axe:      {type:'lunge',effect:9,range:138,speed:315,delay:3.5},
  boulder:  {type:'bolt',effect:7,range:240,speed:155,delay:2.6},
  gaze:     {type:'beam',effect:10,range:230,delay:3.2},
  spines:   {type:'fan',effect:9,range:200,speed:238,spread:.16,count:5,delay:2.6},
  snare:    {type:'field',effect:11,range:180,radius:68,delay:3.4},
  molten:   {type:'shock',effect:0,range:94,radius:123,delay:3.8},
  peck:     {type:'dive',effect:8,range:116,speed:340,delay:2.1},
  ray:      {type:'beam',effect:0,range:255,delay:3.2},
  pounce:   {type:'dive',effect:1,range:160,speed:390,delay:2.4},
  eruption: {type:'burrow',effect:7,range:230,delay:3.5},
  ambush:   {type:'dive',effect:4,range:135,speed:320,delay:2.6},
  root:     {type:'field',effect:7,range:170,radius:55,delay:3.1},
  devour:   {type:'pull',effect:1,range:210,radius:116,delay:4.5},
  inferno:  {type:'fan',effect:0,range:280,speed:205,spread:.22,count:9,delay:4.2},
  whirlpool:{type:'pull',effect:11,range:230,radius:155,delay:4.4},
  hunt:     {type:'lunge',effect:6,range:200,speed:470,delay:2.8}
}

function spawnCreature(id,angle,radius,horde=false,boss=false) {
  const spec = id===100?demon:bestiary[id]
  const hp = id===100?135:boss?32:spec.size>90?9:6
  const enemy = {
    ...spec,x:game.player.x+Math.cos(angle)*radius,y:game.player.y+Math.sin(angle)*radius,
    hp,maxHp:hp,horde,boss,dir:Math.cos(angle)>0?-1:1,radius:boss?28:14,
    flash:0,warning:0,dash:0,charge:1.2+Math.random()*2,slow:0,burn:0,aim:0,
    speed:movement[spec.motion]+Math.min(20,game.time/12),damage:boss?23:7,
    age:0,attackTime:0,arrival:0,phase:Math.random()*6.28
  }
  game.enemies.push(enemy)
  return enemy
}

function shoot(enemy,angle,speed,acid=false) {
  if (game.shots.length>=130) return
  const skill = skills[enemy.skill]
  const reach = Math.min(skill.range,distance(enemy,game.player))
  game.shots.push({x:enemy.x,y:enemy.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
    effect:skill.effect,damage:enemy.damage,acid,life:acid ? reach/speed+.08 : 2.2})
}

function creatureAttack(enemy) {
  const {aim,x,y} = enemy
  enemy.attackTime = .42
  const spec = skills[enemy.skill]
  const player = game.player
  const {type,effect,range,speed,radius} = spec
  const dx = player.x-x, dy = player.y-y
  const d = Math.hypot(dx,dy)
  const along = dx*Math.cos(aim)+dy*Math.sin(aim)
  const lateral = Math.abs(dx*Math.sin(aim)-dy*Math.cos(aim))
  if (type==='lunge' || type==='dive') {
    enemy.dash = Math.min(.52,range/speed+.08)
    enemy.dashLength = enemy.dash
    enemy.dashHit = false
  } else if (type==='spit' || type==='bolt') {
    shoot(enemy,aim,speed,type==='spit')
    if (enemy.skill==='vomit') {
      for (const offset of [-.16,.16]) shoot(enemy,aim+offset,speed*.87,true)
    }
  } else if (type==='fan') {
    for (let i=0;i<spec.count;i++) shoot(enemy,aim+(i-(spec.count-1)/2)*spec.spread,speed)
  } else if (type==='thunder') {
    for (const offset of [-58,0,58]) warn('lightning',enemy.targetX+offset,enemy.targetY)
  } else if (type==='burrow') {
    warn('burrow',enemy.targetX,enemy.targetY)
  } else if (type==='field') {
    const area = {x:enemy.targetX,y:enemy.targetY,life:2.6,radius,effect,skill:enemy.skill,damage:enemy.damage}
    game.pools.push(area)
    game.flashes.push({...area,life:.46})
  } else if (type==='beam') {
    const end = {x:x+Math.cos(aim)*range,y:y+Math.sin(aim)*range}
    game.beams.push({x,y,end,effect,life:.32})
    if (along>0 && along<=range && lateral<21) {
      hurt(enemy.damage+6)
      if (enemy.skill==='gaze') game.snared = .8
    }
  } else if (type==='shock' || type==='pull') {
    game.flashes.push({x,y,radius,effect,life:.48})
    if (d<radius) {
      hurt(enemy.damage+5)
      if (type==='pull') {
        player.x -= dx*.4
        player.y -= dy*.4
      }
    }
  }
  tone(105+effect*22,.2,.045)
}

function moveEnemy(enemy,dt) {
  const player = game.player
  const d = distance(enemy,player)
  const angle = Math.atan2(player.y-enemy.y,player.x-enemy.x)
  const spec = skills[enemy.skill]
  enemy.age += dt
  enemy.attackTime = Math.max(0,enemy.attackTime-dt)
  enemy.arrival = Math.max(0,enemy.arrival-dt)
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
    enemy.x += Math.cos(enemy.aim)*spec.speed*dt
    enemy.y += Math.sin(enemy.aim)*spec.speed*dt
    if (!enemy.dashHit && distance(enemy,player)<enemy.radius+17) {
      hurt(enemy.damage+8)
      enemy.dashHit = true
    }
  } else {
    enemy.dir = player.x>enemy.x ? 1 : -1
    enemy.charge -= dt
    if (enemy.charge<=0 && d<spec.range) {
      enemy.aim = angle
      enemy.targetX = player.x
      enemy.targetY = player.y
      enemy.warning = enemy.boss ? .85 : .55
      enemy.charge = spec.delay
    } else if (d>enemy.radius) {
      let heading = angle
      const step = Math.sin(enemy.phase+enemy.age*4)
      if (enemy.motion==='skulk' && d>70) heading += .48*step
      if (enemy.motion==='fly') heading += .27*step
      if (enemy.motion==='swim') heading += .32*step
      if (enemy.motion==='ghost' && d>85) heading += .45
      if (enemy.motion==='run' && d>100) {
        heading = Math.atan2(player.y+game.velocityY*.45-enemy.y,player.x+game.velocityX*.45-enemy.x)
      }
      const chasing = enemy.pursuing && d>145
      const speed = (chasing ? 195 : enemy.horde && d>400 ? 210 : enemy.speed)*(enemy.slow>0 ? .25 : 1)
      enemy.x += Math.cos(heading)*speed*dt
      enemy.y += Math.sin(heading)*speed*dt
    }
  }
  if (distance(enemy,player)<enemy.radius+9 && enemy.dash<=0) hurt(enemy.damage)
}

function drawWarning(enemy) {
  if (enemy.warning<=0) return
  const spec = skills[enemy.skill]
  const {x,y,aim,targetX,targetY} = enemy
  const type = spec.type
  ctx.save()
  ctx.strokeStyle = '#ff9e6f'
  ctx.fillStyle = '#ea4c2f38'
  ctx.lineWidth = 1.7
  if (type==='field' || type==='thunder' || type==='burrow' || type==='shock' || type==='pull') {
    ctx.beginPath()
    const centered = type==='shock' || type==='pull'
    ctx.arc(centered?x:targetX,centered?y:targetY,spec.radius||36,0,Math.PI*2)
    ctx.fill()
    ctx.stroke()
  } else {
    ctx.translate(x,y)
    ctx.rotate(aim)
    const width = type==='beam'?21:type==='fan'?40:12
    ctx.beginPath()
    ctx.moveTo(0,-6)
    ctx.lineTo(spec.range,-width)
    ctx.lineTo(spec.range,width)
    ctx.lineTo(0,6)
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}

function drawCreature(enemy) {
  const {x,y,dir,size,motion,age,phase} = enemy
  const scale = enemy.boss ? 1.25 : .9
  const width = size*scale*(1-enemy.arrival*.52)
  const stride = Math.sin(age*10+phase)
  let rise = motion==='fly' ? 19+stride*5 : motion==='pounce' ? Math.abs(stride)*8 : 0
  if (enemy.dash>0 && skills[enemy.skill].type==='dive') rise += Math.sin(Math.PI*enemy.dash/enemy.dashLength)*34
  const recoil = Math.max(0,enemy.flash)*18
  ctx.save()
  ctx.translate(x-dir*recoil,y-rise)
  if (enemy.arrival>0) ctx.globalAlpha *= 1-enemy.arrival
  ctx.scale(dir,1)
  ctx.rotate((enemy.dash>0 ? .15 : stride*.045)+recoil*.04)
  if (motion==='ghost') ctx.globalAlpha = .67+.25*stride
  if (enemy.flash>0) ctx.filter = 'brightness(1.65)'
  if (enemy.warning>0) ctx.scale(.98,1.09)
  const [action,progress] = poseFor(enemy)
  paintPose(enemy,action,progress,width)
  ctx.restore()
  if (enemy.slow>0) vfx(2,x,y-width/3,width*.8,.4,age)
  if (enemy.burn>0) vfx(0,x,y-width/3,width*.6,.6)
  if (enemy.warning>0) {
    vfx(skills[enemy.skill].effect,x+dir*width*.22,y-rise-width*.55,width*.53,.7,age)
  }
  if (enemy.boss || enemy.hp<enemy.maxHp) {
    box(x-width*.3,y-width-rise-5,width*.6,3,ink)
    box(x-width*.3,y-width-rise-5,width*.6*enemy.hp/enemy.maxHp,2,pink)
  }
  if (enemy.boss) {
    ctx.save()
    ctx.textAlign = 'center'
    ctx.font = 'bold 12px system-ui'
    ctx.fillStyle = '#fff2c6'
    ctx.fillText(language.startsWith('zh')?enemy.zh:enemy.en,x,y-width-rise-10)
    ctx.restore()
  }
}

function updateShots(dt) {
  for (const shot of game.shots) {
    shot.x += shot.vx*dt
    shot.y += shot.vy*dt
    shot.life -= dt
    if (distance(shot,game.player)<16) {
      hurt(shot.acid?14:shot.damage)
      shot.life = 0
    }
    if (shot.acid && shot.life<=0) {
      game.pools.push({x:shot.x,y:shot.y,life:2.8,radius:29,effect:5,damage:8})
      game.flashes.push({x:shot.x,y:shot.y,life:.48,effect:5,radius:35})
    }
  }
  game.shots = game.shots.filter(shot=>shot.life>0)
  for (const pool of game.pools) {
    pool.life -= dt
    if (distance(pool,game.player)<pool.radius) {
      if (['web','root','frost'].includes(pool.skill)) game.snared = .4
      hurt(pool.damage)
    }
  }
  game.pools = game.pools.filter(pool=>pool.life>0)
}

function drawPools() {
  for (const pool of game.pools) {
    vfx(pool.effect,pool.x,pool.y,pool.radius*2.5,Math.min(.85,pool.life*2),game.time*.4,.72)
  }
}

function drawShot(shot) {
  const angle = Math.atan2(shot.vy,shot.vx)
  const size = shot.acid?34:shot.effect===7?35:23
  vfx(shot.effect,shot.x,shot.y-16,size,.94,angle)
  if (shot.acid) {
    for (let i=1;i<=4;i++) vfx(5,shot.x-shot.vx*.04*i,shot.y-shot.vy*.04*i-17,28-i*4,.7-i*.13,angle)
  }
}

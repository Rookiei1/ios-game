'use strict'

const ui = id => document.getElementById(id)
const shopStrings = {
  'en': 'Shop|Reinforcements|Violet bolt|Plasma cannon|Lucifer|Demon|Storm|Atom bomb|Equip|Equipped|Buy|Back',
  'zh-Hans': '商店|增援队友|紫电|等离子炮|路西法|恶魔|风暴之力|原子弹|装备|已装备|购买|返回',
  'zh-Hant': '商店|增援隊友|紫電|電漿炮|路西法|惡魔|風暴之力|原子彈|裝備|已裝備|購買|返回',
  'ja': 'ショップ|増援|紫電|プラズマ砲|ルシファー|悪魔|嵐の力|原爆|装備|装備中|購入|戻る',
  'ko': '상점|지원군|보라 번개|플라스마포|루시퍼|악마|폭풍의 힘|원자폭탄|장착|장착 중|구매|뒤로',
  'fr': 'Boutique|Renforts|Foudre violette|Canon plasma|Lucifer|Démon|Tempête|Bombe atomique|Équiper|Équipé|Acheter|Retour',
  'de': 'Laden|Verstärkung|Violettblitz|Plasmakanone|Luzifer|Dämon|Sturm|Atombombe|Anlegen|Aktiv|Kaufen|Zurück',
  'es': 'Tienda|Refuerzos|Rayo violeta|Cañón de plasma|Lucifer|Demonio|Tormenta|Bomba atómica|Equipar|En uso|Comprar|Volver',
  'pt': 'Loja|Reforços|Raio violeta|Canhão de plasma|Lúcifer|Demónio|Tempestade|Bomba atómica|Equipar|Em uso|Comprar|Voltar',
  'pt-BR': 'Loja|Reforços|Raio violeta|Canhão de plasma|Lúcifer|Demônio|Tempestade|Bomba atômica|Equipar|Em uso|Comprar|Voltar',
  'it': 'Negozio|Rinforzi|Fulmine viola|Cannone al plasma|Lucifero|Demone|Tempesta|Bomba atomica|Equipaggia|In uso|Compra|Indietro',
  'ru': 'Магазин|Подкрепление|Лиловая молния|Плазмопушка|Люцифер|Демон|Буря|Атомная бомба|Выбрать|Активно|Купить|Назад',
  'ar': 'المتجر|تعزيزات|برق بنفسجي|مدفع البلازما|لوسيفر|شيطان|عاصفة|قنبلة ذرية|تجهيز|مجهز|شراء|رجوع',
  'he': 'חנות|תגבורת|ברק סגול|תותח פלזמה|לוציפר|שד|סערה|פצצת אטום|צייד|בשימוש|קנייה|חזרה',
  'nl': 'Winkel|Versterking|Paarse bliksem|Plasmakanon|Lucifer|Demon|Storm|Atoombom|Uitrusten|Actief|Kopen|Terug',
  'da': 'Butik|Forstærkning|Lilla lyn|Plasmakanon|Lucifer|Dæmon|Storm|Atombombe|Vælg|Aktiv|Køb|Tilbage',
  'sv': 'Butik|Förstärkning|Lila blixt|Plasmakanon|Lucifer|Demon|Storm|Atombomb|Välj|Aktiv|Köp|Tillbaka',
  'nb': 'Butikk|Forsterkning|Lilla lyn|Plasmakanon|Lucifer|Demon|Storm|Atombombe|Velg|Aktiv|Kjøp|Tilbake',
  'fi': 'Kauppa|Lisäjoukot|Violetti salama|Plasmatykki|Lusifer|Demoni|Myrsky|Atomipommi|Valitse|Käytössä|Osta|Takaisin',
  'pl': 'Sklep|Wsparcie|Fioletowy piorun|Działo plazmowe|Lucyfer|Demon|Burza|Bomba atomowa|Załóż|Aktywne|Kup|Wróć',
  'uk': 'Крамниця|Підкріплення|Фіолетова блискавка|Плазмогармата|Люцифер|Демон|Буря|Атомна бомба|Обрати|Активно|Купити|Назад',
  'tr': 'Mağaza|Takviye|Mor şimşek|Plazma topu|Lucifer|İblis|Fırtına|Atom bombası|Kuşan|Kuşanıldı|Satın al|Geri',
  'id': 'Toko|Bantuan|Kilat ungu|Meriam plasma|Lucifer|Iblis|Badai|Bom atom|Pakai|Aktif|Beli|Kembali',
  'ms': 'Kedai|Bantuan|Kilat ungu|Meriam plasma|Lucifer|Iblis|Ribut|Bom atom|Guna|Aktif|Beli|Kembali',
  'vi': 'Cửa hàng|Tiếp viện|Tia sét tím|Pháo plasma|Lucifer|Ác quỷ|Bão tố|Bom nguyên tử|Trang bị|Đang dùng|Mua|Quay lại',
  'th': 'ร้านค้า|กำลังเสริม|สายฟ้าสีม่วง|ปืนพลาสมา|ลูซิเฟอร์|ปีศาจ|พายุ|ระเบิดปรมาณู|สวมใส่|ใช้งานอยู่|ซื้อ|กลับ',
  'hi': 'दुकान|सहयोगी|बैंगनी बिजली|प्लाज़्मा तोप|लूसिफ़र|दानव|तूफ़ान|परमाणु बम|लगाएँ|सक्रिय|खरीदें|वापस',
  'el': 'Κατάστημα|Ενισχύσεις|Μωβ κεραυνός|Κανόνι πλάσματος|Εωσφόρος|Δαίμονας|Θύελλα|Ατομική βόμβα|Εξοπλισμός|Ενεργό|Αγορά|Πίσω',
  'cs': 'Obchod|Posily|Fialový blesk|Plazmové dělo|Lucifer|Démon|Bouře|Atomová bomba|Nasadit|Aktivní|Koupit|Zpět',
  'sk': 'Obchod|Posily|Fialový blesk|Plazmové delo|Lucifer|Démon|Búrka|Atómová bomba|Nasadiť|Aktívne|Kúpiť|Späť',
  'hu': 'Bolt|Erősítés|Lila villám|Plazmaágyú|Lucifer|Démon|Vihar|Atombomba|Felszerel|Aktív|Vétel|Vissza',
  'ro': 'Magazin|Întăriri|Fulger violet|Tun cu plasmă|Lucifer|Demon|Furtună|Bombă atomică|Echipează|Activ|Cumpără|Înapoi',
  'ca': 'Botiga|Reforços|Llamp violeta|Canó de plasma|Llucifer|Dimoni|Tempesta|Bomba atòmica|Equipar|En ús|Comprar|Torna',
  'hr': 'Trgovina|Pojačanje|Ljubičasta munja|Plazma top|Lucifer|Demon|Oluja|Atomska bomba|Opremi|Aktivno|Kupi|Natrag',
  'sl': 'Trgovina|Okrepitve|Vijolična strela|Plazemski top|Lucifer|Demon|Nevihta|Atomska bomba|Opremi|Aktivno|Kupi|Nazaj',
  'bg': 'Магазин|Подкрепление|Лилава мълния|Плазмено оръдие|Луцифер|Демон|Буря|Атомна бомба|Екипирай|Активно|Купи|Назад',
  'kk': 'Дүкен|Көмекші|Күлгін найзағай|Плазма зеңбірегі|Люцифер|Жын|Дауыл|Атом бомбасы|Жабдықтау|Белсенді|Сатып алу|Артқа',
  'lt': 'Parduotuvė|Pastiprinimas|Violetinis žaibas|Plazmos patranka|Liuciferis|Demonas|Audra|Atominė bomba|Rinktis|Aktyvu|Pirkti|Atgal',
  'ur': 'دکان|مددگار|جامنی بجلی|پلازما توپ|لوسیفر|شیطان|طوفان|ایٹم بم|لیس کریں|فعال|خریدیں|واپس',
  'bn': 'দোকান|সহযোদ্ধা|বেগুনি বজ্র|প্লাজমা কামান|লুসিফার|দানব|ঝড়|পরমাণু বোমা|সজ্জিত করুন|সক্রিয়|কিনুন|ফিরুন',
  'gu': 'દુકાન|સાથી|જાંબલી વીજળી|પ્લાઝ્મા તોપ|લુસિફર|રાક્ષસ|તોફાન|અણુ બોમ્બ|સજ્જ કરો|સક્રિય|ખરીદો|પાછા',
  'kn': 'ಅಂಗಡಿ|ಸಹಾಯಕ|ನೇರಳೆ ಮಿಂಚು|ಪ್ಲಾಸ್ಮಾ ಫಿರಂಗಿ|ಲೂಸಿಫರ್|ರಾಕ್ಷಸ|ಬಿರುಗಾಳಿ|ಅಣುಬಾಂಬ್|ಸಜ್ಜುಗೊಳಿಸಿ|ಸಕ್ರಿಯ|ಖರೀದಿಸಿ|ಹಿಂದೆ',
  'ml': 'കട|സഹായി|പർപ്പിൾ മിന്നൽ|പ്ലാസ്മ പീരങ്കി|ലൂസിഫർ|പിശാച്|കൊടുങ്കാറ്റ്|അണുബോംബ്|ഉപയോഗിക്കുക|സജീവം|വാങ്ങുക|മടങ്ങുക',
  'mr': 'दुकान|सहकारी|जांभळी वीज|प्लाझ्मा तोफ|लुसिफर|राक्षस|वादळ|अणुबॉम्ब|सज्ज करा|सक्रिय|खरेदी|मागे',
  'or': 'ଦୋକାନ|ସାଥୀ|ବାଇଗଣୀ ବିଜୁଳି|ପ୍ଲାଜମା ତୋପ|ଲୁସିଫର|ଦାନବ|ଝଡ଼|ପରମାଣୁ ବୋମା|ସଜାନ୍ତୁ|ସକ୍ରିୟ|କିଣନ୍ତୁ|ଫେରନ୍ତୁ',
  'pa': 'ਦੁਕਾਨ|ਸਾਥੀ|ਜਾਮਨੀ ਬਿਜਲੀ|ਪਲਾਜ਼ਮਾ ਤੋਪ|ਲੂਸੀਫਰ|ਦੈਂਤ|ਤੂਫ਼ਾਨ|ਪਰਮਾਣੂ ਬੰਬ|ਲਗਾਓ|ਸਰਗਰਮ|ਖਰੀਦੋ|ਵਾਪਸ',
  'ta': 'கடை|துணை வீரர்|ஊதா மின்னல்|பிளாஸ்மா பீரங்கி|லூசிபர்|அரக்கன்|புயல்|அணுகுண்டு|அணி|செயலில்|வாங்கு|திரும்பு',
  'te': 'దుకాణం|సహచరుడు|ఊదా మెరుపు|ప్లాస్మా ఫిరంగి|లూసిఫర్|రాక్షసుడు|తుఫాను|అణుబాంబు|ధరించు|సక్రియం|కొను|వెనక్కి'
}
const [shopLabel,allyLabel,boltLabel,plasmaLabel,luciferLabel,demonLabel,stormLabel,atomLabel,
  equipLabel,equippedLabel,buyLabel,backLabel] = shopStrings[language==='fr-CA'?'fr':language==='es-MX'?'es':language].split('|')
const currency = new Intl.NumberFormat(language)
const arsenal = createArsenal()
const items = [
  {id:'ally', name:allyLabel, color:'#64ecc5', mark:'＋', prices:[500,1500]},
  ...arsenal,
  {id:'ascend', name:ascendLabel, color:'#ffda67', mark:'✦', price:0, slot:'power'},
  {id:'lucifer', name:luciferLabel, color:'#bb7dff', mark:'♜', price:3200, slot:'power'},
  {id:'demon', name:demonLabel, color:'#ff6c65', mark:'♨', price:4500, slot:'power'},
  {id:'storm', name:stormLabel, color:'#61f6ff', mark:'ϟ', price:6200, slot:'power'},
  {id:'atom', name:atomLabel, color:'#ffb65a', mark:'☢', price:9000, slot:'power'}
]
const gear = {gold:0, allies:0, pattern:0, weapon:'rifle', power:'ascend', owned:['rifle','ascend']}
try {
  const data = JSON.parse(localStorage.getItem('warrior.gear'))
  if (data) {
    if (Number.isSafeInteger(data.gold) && data.gold>=0) gear.gold = data.gold
    if ([1,2].includes(data.allies)) gear.allies = data.allies
    if (Number.isInteger(data.pattern) && data.pattern>=0 && data.pattern<10) gear.pattern = data.pattern
    if (Array.isArray(data.owned)) {
      for (const item of items) {
        if (!item.price || !data.owned.includes(item.id)) continue
        gear.owned.push(item.id)
        if (data[item.slot]===item.id) gear[item.slot] = item.id
      }
    }
  }
} catch {}

function saveGear() {
  try { localStorage.setItem('warrior.gear',JSON.stringify(gear)) } catch {}
}

function buy(item) {
  const ally = item.id==='ally'
  const owned = gear.owned.includes(item.id)
  const cost = ally ? item.prices[gear.allies] : owned ? 0 : item.price
  if (cost===undefined || cost>gear.gold) return
  gear.gold -= cost
  if (ally) {
    gear.allies++
    if (mode==='playing' || mode==='paused') addAllies()
  } else {
    if (!owned) gear.owned.push(item.id)
    gear[item.slot] = item.id
  }
  saveGear()
  sound('impact')
  if (cost>0) showPayment(cost)
  renderShop()
}

let shopPage = 0
let paymentTimer
function showPayment(cost) {
  ui('payment').textContent = '−'+currency.format(cost)
  clearTimeout(paymentTimer)
  paymentTimer = setTimeout(()=>{ ui('payment').textContent = '' },1500)
}

function refreshWallet() {
  const balance = currency.format(gear.gold)
  setText('wallet',balance)
  setText('gold','◉ '+balance)
  setText('shopButton',shopLabel+' · ◉ '+balance)
  if (ui('shop').hidden) return
  for (const card of ui('stock').children) {
    const cost = Number(card.dataset.cost)
    card.disabled = card.getAttribute('aria-pressed')==='true' || cost>gear.gold
  }
}

function renderShop() {
  const grid = ui('stock')
  grid.replaceChildren()
  const stock = shopPage===0 ? [items[0],...items.filter(i=>i.slot==='power')] : arsenal
  grid.classList.toggle('weapons',shopPage===1)
  ui('patterns').hidden = shopPage!==1
  ui('squadTab').setAttribute('aria-pressed',String(shopPage===0))
  ui('weaponTab').setAttribute('aria-pressed',String(shopPage===1))
  for (const item of stock) {
    const ally = item.id==='ally'
    const owned = gear.owned.includes(item.id)
    const selected = ally ? gear.allies===item.prices.length : gear[item.slot]===item.id
    const cost = ally ? item.prices[gear.allies] : item.price
    const card = document.createElement('button')
    card.className = 'item'
    card.dataset.item = item.id
    card.dataset.cost = owned ? 0 : cost||0
    card.style.setProperty('--accent',item.color)
    card.setAttribute('aria-pressed',String(selected))
    const title = document.createElement('strong')
    title.textContent = item.mark+' '+item.name+(ally ? ' '+number.format(gear.allies)+' / '+number.format(2) : '')
    const action = document.createElement('span')
    action.textContent = selected ? '✓ '+equippedLabel : owned ? equipLabel : buyLabel+' ◉ '+currency.format(cost)
    card.append(title,action)
    card.onclick = ()=>buy(item)
    grid.append(card)
  }
  if (shopPage===1) {
    const weapon = arsenal.find(w=>w.id===gear.weapon)
    ui('patterns').replaceChildren()
    for (const skill of weapon.skills) {
      const button = document.createElement('button')
      button.textContent = skill.icon+' '+number.format(skill.mode+1)
      button.style.setProperty('--accent',weapon.color)
      button.setAttribute('aria-label',skill.label)
      button.setAttribute('aria-pressed',String(skill.mode===gear.pattern))
      button.onclick = ()=>{
        gear.pattern = skill.mode
        saveGear()
        renderShop()
      }
      ui('patterns').append(button)
    }
  }
  refreshWallet()
}

function openShop() {
  if (!ui('shop').hidden) return closeShop()
  ui('shop').hidden = false
  ui('shop').classList.toggle('live',mode==='playing')
  renderShop()
}

function closeShop() {
  ui('shop').hidden = true
  ui('payment').textContent = ''
  if (mode==='paused') draw()
}

ui('shopTitle').textContent = shopLabel
ui('squadTab').textContent = '✦ '+ascendLabel+' · ＋'
ui('weaponTab').textContent = '➤ '+boltLabel+' · '+number.format(arsenal.length*10)
ui('squadTab').onclick = ()=>{ shopPage = 0; renderShop() }
ui('weaponTab').onclick = ()=>{ shopPage = 1; renderShop() }
ui('shopButton').onclick = openShop
ui('gold').onclick = openShop
ui('gold').setAttribute('aria-label',shopLabel)
ui('closeShop').textContent = backLabel
ui('closeShop').onclick = closeShop

'use strict'

// The game title is a brand. All instructions, actions and story text follow the player's language.
const translations = {
  en: 'The future is here|Defend Sector 7 with your squad.|Play|Drag to move · Tap abilities|WASD · Space · E|HP|Wave|Kills|Pause|Resume|Unit destroyed|Play again|Main menu|Hold the line|The horde is here|The last stand|Kill the beast|Ascend ready|God mode|Ascend|Pulse|Combo|Rotate your device to play',
  'zh-Hans': '未来已至|带领小队守住第七区。|开始战斗|拖动移动 · 点击释放技能|WASD 移动 · 空格脉冲 · E 神临|耐久|波次|击杀|暂停|继续|机体损毁|再次战斗|主菜单|守住防线|尸群来袭|最后一战|击败巨兽|神临就绪|神力降临|神临|脉冲|连杀|请横屏游玩',
  'zh-Hant': '未來已至|帶領小隊守住第七區。|開始戰鬥|拖曳移動 · 點擊施放技能|WASD 移動 · 空白鍵脈衝 · E 神臨|耐久|波次|擊殺|暫停|繼續|機體損毀|再次戰鬥|主選單|守住防線|屍群來襲|最後一戰|擊敗巨獸|神臨就緒|神力降臨|神臨|脈衝|連殺|請橫向使用裝置',
  ja: '未来はここに|部隊を率いて第7区を守れ。|出撃|ドラッグで移動・タップでスキル|WASD・スペース・E|耐久|ウェーブ|撃破|一時停止|再開|機体損壊|再出撃|メニュー|防衛線を守れ|大群襲来|最終決戦|巨獣を倒せ|覚醒準備完了|神の力|覚醒|パルス|連続撃破|画面を横向きにしてください',
  ko: '미래가 왔다|분대를 이끌고 7구역을 지켜라.|시작|드래그로 이동 · 탭으로 기술 사용|WASD · 스페이스 · E|체력|공세|처치|일시 정지|계속|기체 파괴|다시 플레이|메인 메뉴|방어선을 지켜라|무리가 몰려온다|최후의 결전|괴수를 쓰러뜨려라|각성 준비 완료|신의 힘|각성|충격파|연속 처치|기기를 가로로 돌리세요',
  fr: 'Le futur est là|Défendez le secteur 7 avec votre escouade.|Jouer|Glissez pour bouger · Touchez pour agir|WASD · Espace · E|PV|Vague|Éliminations|Pause|Reprendre|Unité détruite|Rejouer|Menu principal|Tenez la ligne|La horde arrive|Dernier combat|Tuez la bête|Ascension prête|Mode divin|Ascension|Onde|Série|Tournez votre appareil',
  de: 'Die Zukunft ist da|Verteidige Sektor 7 mit deinem Trupp.|Spielen|Ziehen zum Bewegen · Tippen für Kräfte|WASD · Leertaste · E|LP|Welle|Abschüsse|Pause|Weiter|Einheit zerstört|Nochmal|Hauptmenü|Haltet die Stellung|Die Horde kommt|Letzter Kampf|Töte die Bestie|Aufstieg bereit|Gottmodus|Aufstieg|Impuls|Serie|Drehe dein Gerät',
  es: 'El futuro ya está aquí|Defiende el sector 7 con tu escuadrón.|Jugar|Arrastra para moverte · Toca para atacar|WASD · Espacio · E|PV|Oleada|Bajas|Pausa|Continuar|Unidad destruida|Rejugar|Menú principal|Mantén la línea|Llega la horda|Última batalla|Mata a la bestia|Ascensión lista|Modo dios|Ascender|Pulso|Racha|Gira el dispositivo',
  pt: 'O futuro chegou|Defende o setor 7 com a tua equipa.|Jogar|Arrasta para te moveres · Toca para atacar|WASD · Espaço · E|PV|Vaga|Baixas|Pausa|Continuar|Unidade destruída|Jogar de novo|Menu principal|Mantém a linha|A horda chegou|Última batalha|Mata a fera|Ascensão pronta|Modo divino|Ascensão|Pulso|Série|Roda o dispositivo',
  'pt-BR': 'O futuro chegou|Defenda o setor 7 com sua equipe.|Jogar|Arraste para se mover · Toque para atacar|WASD · Espaço · E|PV|Onda|Abates|Pausa|Continuar|Unidade destruída|Jogar novamente|Menu principal|Segure a linha|A horda chegou|Última batalha|Derrote a fera|Ascensão pronta|Modo divino|Ascensão|Pulso|Sequência|Gire o aparelho',
  it: 'Il futuro è qui|Difendi il settore 7 con la tua squadra.|Gioca|Trascina per muoverti · Tocca per agire|WASD · Spazio · E|PV|Ondata|Uccisioni|Pausa|Riprendi|Unità distrutta|Rigioca|Menu principale|Tieni la posizione|Arriva l’orda|Ultima battaglia|Uccidi la bestia|Ascesa pronta|Modalità divina|Ascesa|Impulso|Serie|Ruota il dispositivo',
  ru: 'Будущее наступило|Защити сектор 7 со своим отрядом.|Играть|Веди пальцем · Нажимай для атаки|WASD · Пробел · E|ОЗ|Волна|Убито|Пауза|Продолжить|Робот уничтожен|Ещё раз|Главное меню|Держи оборону|Орда наступает|Последний бой|Убей чудовище|Вознесение готово|Режим бога|Взлёт|Импульс|Серия|Поверни устройство',
  ar: 'المستقبل هنا|دافع عن القطاع ٧ مع فريقك.|العب|اسحب للتحرك · اضغط لتفعيل القدرات|WASD · مسافة · E|صحة|موجة|قتلى|إيقاف|متابعة|دُمّرت الوحدة|العب مجددًا|القائمة الرئيسية|اصمد|الحشد قادم|المعركة الأخيرة|اقتل الوحش|الارتقاء جاهز|قوة خارقة|ارتقاء|نبضة|سلسلة|أدر جهازك',
  he: 'העתיד כבר כאן|הגן על גזרה 7 עם הצוות שלך.|משחק|גרירה לתנועה · לחיצה להפעלת יכולות|WASD · רווח · E|חיים|גל|חיסולים|השהיה|המשך|היחידה הושמדה|משחק נוסף|תפריט ראשי|החזיקו מעמד|ההמון מגיע|הקרב האחרון|הרסו את המפלצת|ההתעלות מוכנה|מצב אלוהי|התעלות|דופק|רצף|סובבו את המכשיר',
  nl: 'De toekomst is hier|Verdedig sector 7 met je team.|Spelen|Sleep om te bewegen · Tik voor krachten|WASD · Spatie · E|LP|Golf|Kills|Pauze|Verder|Eenheid vernietigd|Opnieuw|Hoofdmenu|Houd stand|De horde komt|Laatste gevecht|Dood het beest|Hemelvaart gereed|Godmodus|Stijg op|Puls|Reeks|Draai je toestel',
  da: 'Fremtiden er her|Forsvar sektor 7 med dit hold.|Spil|Træk for at flytte · Tryk for evner|WASD · Mellemrum · E|HP|Bølge|Drab|Pause|Fortsæt|Enhed ødelagt|Spil igen|Hovedmenu|Hold linjen|Horden kommer|Sidste kamp|Dræb udyret|Opstigning klar|Gudestatus|Opstigning|Puls|Serie|Drej enheden',
  sv: 'Framtiden är här|Försvara sektor 7 med din grupp.|Spela|Dra för att flytta · Tryck för krafter|WASD · Mellanslag · E|HP|Våg|Dödade|Paus|Fortsätt|Enheten förstörd|Spela igen|Huvudmeny|Håll linjen|Horden kommer|Sista striden|Döda besten|Uppstigning klar|Gudläge|Uppstigning|Puls|Serie|Vrid enheten',
  nb: 'Fremtiden er her|Forsvar sektor 7 med laget ditt.|Spill|Dra for å flytte · Trykk for evner|WASD · Mellomrom · E|HP|Bølge|Drepte|Pause|Fortsett|Enheten ødelagt|Spill igjen|Hovedmeny|Hold linjen|Horden kommer|Siste kamp|Drep udyret|Oppstigning klar|Gudemodus|Oppstigning|Puls|Serie|Snu enheten',
  fi: 'Tulevaisuus on täällä|Puolusta sektoria 7 joukkosi kanssa.|Pelaa|Liiku vetämällä · Käytä kykyjä napauttamalla|WASD · Välilyönti · E|HP|Aalto|Tapot|Tauko|Jatka|Yksikkö tuhoutui|Pelaa uudelleen|Päävalikko|Pidä linja|Lauma saapuu|Viimeinen taisto|Tapa peto|Nousu valmis|Jumalatila|Nousu|Pulssi|Sarja|Käännä laite',
  pl: 'Przyszłość już tu jest|Broń sektora 7 ze swoim oddziałem.|Graj|Przeciągnij, by ruszyć · Dotknij, by atakować|WASD · Spacja · E|PŻ|Fala|Zabici|Pauza|Wznów|Jednostka zniszczona|Zagraj ponownie|Menu główne|Trzymaj linię|Nadciąga horda|Ostatnia bitwa|Zabij bestię|Wzniesienie gotowe|Tryb boga|Wzlot|Impuls|Seria|Obróć urządzenie',
  uk: 'Майбутнє настало|Захисти сектор 7 зі своїм загоном.|Грати|Веди пальцем · Торкайся для атаки|WASD · Пробіл · E|ОЗ|Хвиля|Убито|Пауза|Продовжити|Робота знищено|Ще раз|Головне меню|Тримай оборону|Орда наступає|Останній бій|Убий чудовисько|Вознесіння готове|Режим бога|Злет|Імпульс|Серія|Поверни пристрій',
  tr: 'Gelecek burada|Ekibinle 7. Sektörü savun.|Oyna|Hareket için sürükle · Güç için dokun|WASD · Boşluk · E|Can|Dalga|Öldürme|Duraklat|Devam et|Birim yok edildi|Tekrar oyna|Ana menü|Hattı koru|Sürü geliyor|Son savaş|Canavarı öldür|Yükseliş hazır|Tanrı modu|Yükseliş|Darbe|Seri|Cihazını döndür',
  id: 'Masa depan telah tiba|Pertahankan Sektor 7 bersama timmu.|Main|Seret untuk bergerak · Ketuk untuk menyerang|WASD · Spasi · E|HP|Gelombang|Eliminasi|Jeda|Lanjutkan|Unit hancur|Main lagi|Menu utama|Bertahan|Gerombolan datang|Pertempuran terakhir|Bunuh monster|Kenaikan siap|Mode dewa|Bangkit|Denyut|Kombo|Putar perangkat',
  ms: 'Masa depan sudah tiba|Pertahankan Sektor 7 bersama skuad anda.|Main|Seret untuk bergerak · Ketik untuk menyerang|WASD · Ruang · E|HP|Gelombang|Bunuh|Jeda|Sambung|Unit musnah|Main lagi|Menu utama|Bertahan|Gerombolan tiba|Pertempuran terakhir|Bunuh raksasa|Kebangkitan sedia|Mod dewa|Bangkit|Denyut|Kombo|Putar peranti',
  vi: 'Tương lai đã đến|Cùng đội bảo vệ Khu 7.|Chơi|Kéo để di chuyển · Chạm để dùng kỹ năng|WASD · Dấu cách · E|Máu|Đợt|Hạ gục|Tạm dừng|Tiếp tục|Đơn vị bị phá hủy|Chơi lại|Menu chính|Giữ phòng tuyến|Bầy quái kéo đến|Trận cuối|Diệt quái thú|Thăng hoa sẵn sàng|Chế độ thần|Thăng hoa|Xung|Liên sát|Xoay ngang thiết bị',
  th: 'อนาคตมาถึงแล้ว|ปกป้องเขต 7 กับทีมของคุณ|เล่น|ลากเพื่อเคลื่อนที่ · แตะเพื่อใช้พลัง|WASD · เว้นวรรค · E|พลัง|ระลอก|สังหาร|หยุด|เล่นต่อ|หุ่นถูกทำลาย|เล่นอีกครั้ง|เมนูหลัก|รักษาแนวรบ|ฝูงศัตรูมาแล้ว|ศึกสุดท้าย|กำจัดอสูร|พร้อมปลุกพลัง|โหมดเทพ|ปลุกพลัง|คลื่น|คอมโบ|หมุนอุปกรณ์เป็นแนวนอน',
  hi: 'भविष्य आ गया है|अपने दल के साथ सेक्टर 7 की रक्षा करें।|खेलें|चलने के लिए खींचें · शक्ति के लिए टैप करें|WASD · स्पेस · E|जीवन|लहर|वध|रोकें|जारी रखें|इकाई नष्ट हुई|फिर खेलें|मुख्य मेनू|मोर्चा संभालें|भीड़ आ रही है|अंतिम लड़ाई|राक्षस को मारें|शक्ति तैयार|दैवी शक्ति|जागरण|तरंग|श्रृंखला|डिवाइस घुमाएँ',
  el: 'Το μέλλον είναι εδώ|Υπεράσπισε τον τομέα 7 με την ομάδα σου.|Παίξε|Σύρε για κίνηση · Πάτησε για δυνάμεις|WASD · Διάστημα · E|Ζωή|Κύμα|Φόνοι|Παύση|Συνέχεια|Η μονάδα καταστράφηκε|Ξανά|Κύριο μενού|Κράτα τη γραμμή|Έρχεται η ορδή|Τελική μάχη|Σκότωσε το τέρας|Ανάληψη έτοιμη|Θεϊκή ισχύς|Ανάληψη|Παλμός|Σερί|Γύρισε τη συσκευή',
  cs: 'Budoucnost je tady|Braň sektor 7 se svým oddílem.|Hrát|Táhni pro pohyb · Klepni pro schopnosti|WASD · Mezerník · E|Život|Vlna|Zabití|Pauza|Pokračovat|Jednotka zničena|Hrát znovu|Hlavní nabídka|Drž linii|Horda přichází|Poslední boj|Zabij nestvůru|Vzestup připraven|Božský režim|Vzestup|Pulz|Série|Otoč zařízení',
  sk: 'Budúcnosť je tu|Bráň sektor 7 so svojou jednotkou.|Hrať|Ťahaj pre pohyb · Ťukni pre schopnosti|WASD · Medzerník · E|Život|Vlna|Zabitia|Pauza|Pokračovať|Jednotka zničená|Hrať znova|Hlavné menu|Drž líniu|Horda prichádza|Posledný boj|Zabi príšeru|Vzostup pripravený|Božský režim|Vzostup|Pulz|Séria|Otoč zariadenie',
  hu: 'Itt a jövő|Védd meg a 7-es szektort a csapatoddal.|Játék|Húzd a mozgáshoz · Érintsd az erőkhöz|WASD · Szóköz · E|Élet|Hullám|Ölések|Szünet|Folytatás|Egység megsemmisült|Újra|Főmenü|Tartsd a vonalat|Jön a horda|Utolsó csata|Öld meg a szörnyet|Felemelkedés kész|Isten mód|Emelkedés|Impulzus|Sorozat|Fordítsd el az eszközt',
  ro: 'Viitorul a sosit|Apără sectorul 7 cu echipa ta.|Joacă|Trage pentru a te mișca · Atinge pentru puteri|WASD · Spațiu · E|Viață|Val|Eliminări|Pauză|Continuă|Unitate distrusă|Din nou|Meniu principal|Ține linia|Vine hoarda|Ultima luptă|Ucide bestia|Ascensiune gata|Mod divin|Ascensiune|Puls|Serie|Rotește dispozitivul',
  ca: 'El futur ja és aquí|Defensa el sector 7 amb el teu equip.|Juga|Arrossega per moure’t · Toca per atacar|WASD · Espai · E|Vida|Onada|Baixes|Pausa|Continua|Unitat destruïda|Torna a jugar|Menú principal|Mantén la línia|Arriba l’horda|Última batalla|Mata la bèstia|Ascensió preparada|Mode diví|Ascensió|Pols|Ratxa|Gira el dispositiu',
  hr: 'Budućnost je stigla|Brani sektor 7 sa svojim timom.|Igraj|Povuci za kretanje · Dodirni za moći|WASD · Razmak · E|Život|Val|Ubojstva|Pauza|Nastavi|Jedinica uništena|Igraj opet|Glavni izbornik|Drži liniju|Dolazi horda|Zadnja bitka|Ubij zvijer|Uspon spreman|Božanski način|Uspon|Puls|Niz|Okreni uređaj',
  sl: 'Prihodnost je tu|Brani sektor 7 s svojo ekipo.|Igraj|Povleci za premik · Tapni za moči|WASD · Presledek · E|Življenje|Val|Uboji|Premor|Nadaljuj|Enota uničena|Igraj znova|Glavni meni|Drži črto|Horda prihaja|Zadnja bitka|Ubij zver|Vzpon pripravljen|Božanski način|Vzpon|Utrip|Niz|Obrni napravo',
  bg: 'Бъдещето е тук|Защити сектор 7 с отряда си.|Играй|Плъзни за движение · Докосни за умение|WASD · Интервал · E|Живот|Вълна|Победи|Пауза|Продължи|Роботът е унищожен|Пак|Меню|Удръж фронта|Ордата идва|Последна битка|Победи звяра|Възнесение готово|Божествена сила|Възход|Импулс|Серия|Завърти устройството',
  kk: 'Болашақ келді|Жасағыңмен 7-секторды қорға.|Ойнау|Жылжу үшін сырғыт · Қабілет үшін түрт|WASD · Бос орын · E|Денсаулық|Толқын|Жеңіс|Үзіліс|Жалғастыру|Робот жойылды|Қайта ойнау|Басты мәзір|Шепті ұста|Жау жақындады|Соңғы шайқас|Құбыжықты жең|Күш дайын|Құдіретті күш|Қанат|Толқын|Серия|Құрылғыны көлденең бұр',
  lt: 'Ateitis jau čia|Su būriu apgink 7 sektorių.|Žaisti|Brauk, kad judėtum · Liesk, kad pultum|WASD · Tarpas · E|Gyvybės|Banga|Nukauta|Pauzė|Tęsti|Robotas sunaikintas|Žaisti vėl|Meniu|Laikyk poziciją|Orda artėja|Paskutinė kova|Nugalėk žvėrį|Pakilimas paruoštas|Dieviška galia|Pakilti|Impulsas|Serija|Pasuk įrenginį',
  ur: 'مستقبل آ چکا ہے|اپنے دستے کے ساتھ سیکٹر ۷ کا دفاع کرو۔|کھیلیں|چلنے کے لیے کھینچیں · طاقت کے لیے دبائیں|WASD · اسپیس · E|صحت|لہر|شکار|وقفہ|جاری رکھیں|روبوٹ تباہ ہو گیا|دوبارہ کھیلیں|مینو|محاذ سنبھالو|ہجوم آ رہا ہے|آخری جنگ|درندے کو شکست دو|عروج تیار ہے|الہی طاقت|عروج|لہر|سلسلہ|آلہ افقی کریں',
  bn: 'ভবিষ্যৎ এসে গেছে|দল নিয়ে সেক্টর ৭ রক্ষা করো।|খেলুন|সরতে টানুন · শক্তি ব্যবহার করতে চাপ দিন|WASD · স্পেস · E|স্বাস্থ্য|ঢেউ|বধ|বিরতি|চালিয়ে যান|রোবট ধ্বংস হয়েছে|আবার খেলুন|মেনু|প্রতিরক্ষা ধরে রাখো|দল আসছে|শেষ লড়াই|দানবকে হারাও|শক্তি প্রস্তুত|দিব্য শক্তি|জাগরণ|তরঙ্গ|ধারা|ডিভাইস ঘোরান',
  gu: 'ભવિષ્ય આવી ગયું|તમારી ટુકડી સાથે સેક્ટર ૭ બચાવો.|રમો|ચાલવા ખેંચો · શક્તિ માટે ટૅપ કરો|WASD · સ્પેસ · E|જીવન|તરંગ|માર્યા|વિરામ|ચાલુ રાખો|રોબોટ નાશ પામ્યો|ફરી રમો|મેનૂ|મોરચો જાળવો|ટોળું આવી રહ્યું છે|અંતિમ લડાઈ|દૈત્યને હરાવો|શક્તિ તૈયાર|દિવ્ય શક્તિ|જાગૃતિ|ધડાકો|શ્રેણી|ઉપકરણ ફેરવો',
  kn: 'ಭವಿಷ್ಯ ಬಂದಿದೆ|ನಿಮ್ಮ ತಂಡದೊಂದಿಗೆ ವಲಯ ೭ ರಕ್ಷಿಸಿ.|ಆಟ ಆಡಿ|ಚಲಿಸಲು ಎಳೆಯಿರಿ · ಶಕ್ತಿಗೆ ತಟ್ಟಿ|WASD · ಸ್ಪೇಸ್ · E|ಆರೋಗ್ಯ|ಅಲೆ|ಹತ್ಯೆ|ವಿರಾಮ|ಮುಂದುವರಿಸಿ|ರೋಬೋಟ್ ನಾಶವಾಯಿತು|ಮತ್ತೆ ಆಡಿ|ಮೆನು|ಗಡಿಯನ್ನು ಕಾಯಿರಿ|ಗುಂಪು ಬರುತ್ತಿದೆ|ಅಂತಿಮ ಯುದ್ಧ|ದೈತ್ಯನನ್ನು ಸೋಲಿಸಿ|ಶಕ್ತಿ ಸಿದ್ಧ|ದೈವಿಕ ಶಕ್ತಿ|ಜಾಗೃತಿ|ಆಘಾತ|ಸರಣಿ|ಸಾಧನ ತಿರುಗಿಸಿ',
  ml: 'ഭാവി എത്തി|സംഘത്തോടൊപ്പം മേഖല 7 സംരക്ഷിക്കുക.|കളിക്കുക|നീങ്ങാൻ വലിക്കുക · കഴിവിന് തൊടുക|WASD · സ്പേസ് · E|ജീവൻ|തിര|വീഴ്ത്തി|ഇടവേള|തുടരുക|റോബോട്ട് തകർന്നു|വീണ്ടും കളിക്കുക|മെനു|പ്രതിരോധിക്കുക|കൂട്ടം വരുന്നു|അവസാന പോരാട്ടം|മൃഗത്തെ തോൽപ്പിക്കുക|ശക്തി തയ്യാർ|ദിവ്യശക്തി|ഉണർവ്|തരംഗം|തുടർച്ച|ഉപകരണം തിരിക്കുക',
  mr: 'भविष्य आले आहे|तुकडीसह विभाग ७ चे रक्षण करा.|खेळा|हलण्यासाठी ओढा · शक्तीसाठी टॅप करा|WASD · स्पेस · E|आरोग्य|लाट|पराभूत|विराम|पुढे चला|रोबोट नष्ट झाला|पुन्हा खेळा|मेनू|मोर्चा सांभाळा|जमाव येत आहे|अंतिम लढाई|राक्षसाला हरवा|शक्ती तयार|दैवी शक्ती|जागृती|लहर|मालिका|उपकरण फिरवा',
  or: 'ଭବିଷ୍ୟତ ଆସିଛି|ଦଳ ସହିତ କ୍ଷେତ୍ର ୭ ରକ୍ଷା କରନ୍ତୁ।|ଖେଳନ୍ତୁ|ଚାଲିବାକୁ ଟାଣନ୍ତୁ · ଶକ୍ତି ପାଇଁ ଛୁଅନ୍ତୁ|WASD · ସ୍ପେସ୍ · E|ସ୍ୱାସ୍ଥ୍ୟ|ଲହରୀ|ବଧ|ବିରତି|ଆଗକୁ ବଢ଼ନ୍ତୁ|ରୋବଟ ନଷ୍ଟ ହେଲା|ପୁଣି ଖେଳନ୍ତୁ|ମେନୁ|ସୀମା ରକ୍ଷା କରନ୍ତୁ|ଦଳ ଆସୁଛି|ଶେଷ ଯୁଦ୍ଧ|ଦାନବକୁ ହରାନ୍ତୁ|ଶକ୍ତି ପ୍ରସ୍ତୁତ|ଦିବ୍ୟ ଶକ୍ତି|ଜାଗରଣ|ତରଙ୍ଗ|ଶୃଙ୍ଖଳା|ଉପକରଣ ବୁଲାନ୍ତୁ',
  pa: 'ਭਵਿੱਖ ਆ ਗਿਆ ਹੈ|ਆਪਣੀ ਟੁਕੜੀ ਨਾਲ ਸੈਕਟਰ ੭ ਦੀ ਰੱਖਿਆ ਕਰੋ।|ਖੇਡੋ|ਚੱਲਣ ਲਈ ਖਿੱਚੋ · ਸ਼ਕਤੀ ਲਈ ਛੂਹੋ|WASD · ਸਪੇਸ · E|ਸਿਹਤ|ਲਹਿਰ|ਮਾਰੇ|ਵਿਰਾਮ|ਜਾਰੀ ਰੱਖੋ|ਰੋਬੋਟ ਤਬਾਹ ਹੋ ਗਿਆ|ਫਿਰ ਖੇਡੋ|ਮੀਨੂ|ਮੋਰਚਾ ਸੰਭਾਲੋ|ਭੀੜ ਆ ਰਹੀ ਹੈ|ਆਖਰੀ ਲੜਾਈ|ਦੈਂਤ ਨੂੰ ਹਰਾਓ|ਸ਼ਕਤੀ ਤਿਆਰ|ਦੈਵੀ ਸ਼ਕਤੀ|ਜਾਗਣਾ|ਝਟਕਾ|ਲੜੀ|ਡਿਵਾਈਸ ਘੁਮਾਓ',
  ta: 'எதிர்காலம் வந்துவிட்டது|குழுவுடன் பகுதி 7 ஐக் காப்பாற்று.|விளையாடு|நகர இழு · சக்திக்குத் தட்டு|WASD · இடைவெளி · E|உயிர்|அலை|வீழ்த்தியவை|இடைநிறுத்து|தொடர்|ரோபோ அழிந்தது|மீண்டும் ஆடு|பட்டி|எல்லையைக் காப்பாற்று|கூட்டம் வருகிறது|இறுதிப் போர்|மிருகத்தை வெல்|சக்தி தயார்|தெய்வீக சக்தி|எழுச்சி|அதிர்வு|தொடர்|சாதனத்தைத் திருப்பு',
  te: 'భవిష్యత్తు వచ్చింది|నీ బృందంతో 7వ ప్రాంతాన్ని కాపాడు.|ఆడు|కదలడానికి లాగు · శక్తికి తాకు|WASD · స్పేస్ · E|ఆరోగ్యం|అల|హతం|విరామం|కొనసాగించు|రోబో నాశనమైంది|మళ్లీ ఆడు|మెనూ|సరిహద్దును కాపాడు|గుంపు వస్తోంది|చివరి యుద్ధం|రాక్షసుడిని ఓడించు|శక్తి సిద్ధం|దైవ శక్తి|మేల్కొలుపు|తరంగం|పరంపర|పరికరాన్ని తిప్పు'
}

const controls = {
  'en': 'Stage|Music',
  'zh-Hans': '关卡|音乐',
  'zh-Hant': '關卡|音樂',
  'ja': 'ステージ|音楽',
  'ko': '스테이지|음악',
  'fr': 'Niveau|Musique',
  'de': 'Stufe|Musik',
  'es': 'Nivel|Música',
  'pt': 'Nível|Música',
  'pt-BR': 'Fase|Música',
  'it': 'Livello|Musica',
  'ru': 'Уровень|Музыка',
  'ar': 'مرحلة|الموسيقى',
  'he': 'שלב|מוזיקה',
  'nl': 'Level|Muziek',
  'da': 'Bane|Musik',
  'sv': 'Bana|Musik',
  'nb': 'Bane|Musikk',
  'fi': 'Kenttä|Musiikki',
  'pl': 'Poziom|Muzyka',
  'uk': 'Рівень|Музика',
  'tr': 'Bölüm|Müzik',
  'id': 'Level|Musik',
  'ms': 'Tahap|Muzik',
  'vi': 'Màn|Nhạc',
  'th': 'ด่าน|เพลง',
  'hi': 'स्तर|संगीत',
  'el': 'Πίστα|Μουσική',
  'cs': 'Úroveň|Hudba',
  'sk': 'Úroveň|Hudba',
  'hu': 'Pálya|Zene',
  'ro': 'Nivel|Muzică',
  'ca': 'Nivell|Música',
  'hr': 'Razina|Glazba',
  'sl': 'Stopnja|Glasba',
  'bg': 'Ниво|Музика',
  'kk': 'Деңгей|Музыка',
  'lt': 'Lygis|Muzika',
  'ur': 'مرحلہ|موسیقی',
  'bn': 'ধাপ|সংগীত',
  'gu': 'સ્તર|સંગીત',
  'kn': 'ಹಂತ|ಸಂಗೀತ',
  'ml': 'ഘട്ടം|സംഗീതം',
  'mr': 'स्तर|संगीत',
  'or': 'ସ୍ତର|ସଙ୍ଗୀତ',
  'pa': 'ਪੱਧਰ|ਸੰਗੀਤ',
  'ta': 'நிலை|இசை',
  'te': 'స్థాయి|సంగీతం'
}

function getLanguage() {
  let choice
  try { choice = localStorage.getItem('warrior.language') } catch {}
  if (choice && Object.hasOwn(translations,choice)) return choice
  const locale = (window.deviceLanguage || navigator.language || 'en').replaceAll('_','-')
  const base = locale.split('-')[0].toLowerCase()
  if (base==='zh') return /Hant|TW|HK|MO/i.test(locale) ? 'zh-Hant' : 'zh-Hans'
  if (base==='pt') return /^pt-PT\b/i.test(locale) ? 'pt' : 'pt-BR'
  if (base==='no' || base==='nn') return 'nb'
  if (base==='es' && !/^es-ES\b/i.test(locale)) return 'es-MX'
  if (base==='fr' && /^fr-CA\b/i.test(locale)) return 'fr-CA'
  return Object.hasOwn(translations,base) ? base : 'en'
}

translations['es-MX'] = translations.es.replace('Arrastra para moverte','Desliza para moverte').replace('Rejugar','Volver a jugar')
translations['fr-CA'] = translations.fr.replace('escouade','équipe')
controls['fr-CA'] = controls.fr
controls['es-MX'] = controls.es
const language = getLanguage()
const [stageLabel,musicLabel] = controls[language].split('|')
const [ending,mission,play,drag,keyboard,health,waveLabel,killsLabel,pauseLabel,resumeLabel,
  destroyed,replay,homeLabel,firstWave,secondWave,thirdWave,bossLabel,readyLabel,divineLabel,
  ascendLabel,pulseLabel,comboLabel,rotate] = translations[language].split('|')
const number = new Intl.NumberFormat(language, {useGrouping:false})
document.documentElement.lang = language
document.documentElement.dir = ['ar','he','ur'].includes(language) ? 'rtl' : 'ltr'
document.querySelector('#world').setAttribute('aria-label',mission)
document.querySelector('#stage').setAttribute('aria-label',stageLabel)
document.querySelector('#ending').textContent = ending
document.querySelector('#mission').textContent = mission
document.querySelector('#start').textContent = play+' ▶'
document.querySelector('#pause').textContent = 'Ⅱ '+pauseLabel
document.querySelector('#replay').textContent = replay+' ▶'
document.querySelector('#home').textContent = homeLabel
document.querySelector('#healthLabel').textContent = health
document.querySelector('#rotateLabel').textContent = rotate


const languageMenu = document.querySelector('#language')
const choices = Object.keys(translations).map(code=>{
  const name = new Intl.DisplayNames([code],{type:'language'}).of(code)
  return new Option(name,code)
})
choices.sort((a,b)=>a.text.localeCompare(b.text,language))
languageMenu.replaceChildren(...choices)
languageMenu.value = language
languageMenu.setAttribute('aria-label',languageMenu.selectedOptions[0].text)
languageMenu.onchange = ()=>{
  try { localStorage.setItem('warrior.language',languageMenu.value) }
  catch { return }
  location.reload()
}

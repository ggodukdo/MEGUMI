const character = document.getElementById('character');
const characterImg = document.getElementById('character-img');
const dialogue = document.getElementById('dialogue');
const loveEl = document.getElementById('love');

let love = 0;
let lastMessage = null; // stores the raw text of the last shown message (no speaker prefix)

const TALK_GAIN = 1;
const GIFT_GAIN = 5;

// Dialogue stages (후시구로 메구미 스타일, 각 단계 최소 6개)
const stage0 = [
  '...가만히 있어.',
  '여기서 뭐 하는 건데?',
  '신경 쓰지 마, 귀찮아.',
  '그만해. 시간 낭비야.',
  '말 걸지 마.',
  '넌 왜 여기 있지.'
  , '넌 왜 자꾸 눈에 띄지?'
  , '내 일에 끼어들지 마.'
  , '혼자 있어도 괜찮으니 물러가.'
  , '네 행동은 이해하기 어렵네.'
  , '지금은 네 도움이 필요 없어.'
];
const stage1 = [
  '응? 왜 그래?',
  '굳이 신경 써줄 필요는 없었는데.',
  '그렇게까지 해줄 필요 없어.',
  '흥, 너 답다.',
  '조금 더 해보지.',
  '뭐, 해볼 만하네.'
  , '네가 신경 쓰이나 보네.'
  , '의외로 귀찮지 않네.'
  , '딱 네 스타일이야, 기억해둘게.'
  , '더 보여줘, 지루하진 않으니.'
  , '네 태도가 조금 달라졌네.'
];
const stage2 = [
  '...조금 익숙해졌네.',
  '네가 있으면 방해는 안 되네.',
  '간섭하진 않지만 고맙긴 해.',
  '어쩌면 쓸모 있을지도.',
  '말투는 거슬리지만, 괜찮아.',
  '가끔 신경 쓰이기도 해.'
  , '네가 곁에 있으니 조금 편해.'
  , '귀찮지만 네가 필요할 때도 있네.'
  , '가끔 네가 맞는 선택인 듯해.'
  , '네 말이 도움이 되긴 해.'
  , '그 태도면 가끔은 괜찮아.'
];
const stage3 = [
  '네가 신경 써주네. 귀찮지만 인정.',
  '그러면 나도 조금 신경 써줄게.',
  '네 정성 알겠다.',
  '대충 인정은 해주지.',
  '네 덕분에 편해졌어, 이상하네.',
  '감정이 생기려 하는 기분이야.'
  , '네 도움이 생각보다 컸어.'
  , '어쩌면 난 네 편인가 봐.'
  , '네가 내 활동을 쉽게 해주네.'
  , '정말 고마운 건 인정한다.'
  , '이젠 너에게 기대도 되나 봐.'
];
const stage4 = [
  '...진짜 고맙네. 인정해.',
  '네가 그런 사람인 줄은 몰랐어.',
  '사소하지만 소중하네.',
  '네가 있어서 안심돼.',
  '이 정도면 충분히 특별해.',
  '솔직히 좋아.'
  , '네가 해준 건 다 기억할게.'
  , '이젠 네가 편하게 느껴져.'
  , '네가 하는 건 가치 있어.'
  , '이상하게 네가 먼저 떠올라.'
  , '널 대하는 게 자연스러워졌어.'
];
const stage100 = [
  '...이런 감정은 처음이네.',
  '정말 이상하지만, 네가 좋아지네.',
  '내가 이렇게 말할 줄은 몰랐어. 좋아.',
  '하, 웃기지 않나... 그래도 좋아.',
  '말로는 안 하겠지만, 네가 중요해.',
  '솔직히 네가 없으면 아쉬울 것 같아.',
  '이상하게 마음이 편해진다.',
  '귀찮은데, 네가 있어서 다행이야.',
  '네가 한 것들은 기억해둘게.',
  '...좋아. 그러니까 잘해봐.'
  , '네가 함께라서 안심돼.'
  , '이건 감정이 아니라 습관 같기도 해, 그래도 좋아.'
  , '네 생각에 웃음이 나올 때가 많아.'
  , '내가 먼저 다가갈 줄은 몰랐어.'
  , '너한테 더 솔직해지려 해.'
];
const afterBouquet = ['정말 고마워... 그럼, 우리 사귀자. 💐'];

function typeText(target, text, speed = 24){
  target.textContent = '';
  let i = 0;
  const t = setInterval(()=>{
    target.textContent += text.charAt(i) || '';
    i++;
    if(i >= text.length) clearInterval(t);
  }, speed);
}

function showMessage(text){
  // avoid repeating the same message twice in a row (compare raw text)
  const speaker = '후시구로 메구미: ';
  if(text === lastMessage){
    // pick a short generic alternate reply that is meaningfully different
    const fallbacks = [
      '그렇게 계속 같은 말 하지 마. 다른 걸 해봐.',
      '또 같은 건 필요 없어. 다음으로 넘어가.',
      '방금 한 말과 같아. 다른 행동을 해봐.'
    ];
    const alt = fallbacks.find(f => f !== lastMessage) || (text + ' 지금은 달라.');
    typeText(dialogue, speaker + alt);
    lastMessage = alt;
    return;
  }
  typeText(dialogue, speaker + text);
  lastMessage = text;
}

// helper: pick a random item from a pool that is different from lastMessage
function getUniqueRandom(pool){
  if(!Array.isArray(pool) || pool.length === 0) return '';
  if(pool.length === 1) return pool[0];
  let tries = 0;
  while(tries < 10){
    const pick = pool[Math.floor(Math.random()*pool.length)];
    if(pick !== lastMessage) return pick;
    tries++;
  }
  // fallback: return the first item that's different from lastMessage
  for(const p of pool) if(p !== lastMessage) return p;
  return pool[0];
}

// helper: set character image trying multiple sources in order until one loads
function setCharacterSrcWithFallback(sources){
  if(!Array.isArray(sources) || sources.length === 0) return;
  let idx = 0;
  function tryNext(){
    if(idx >= sources.length) return; // nothing else to try
    const src = sources[idx++];
    const probe = new Image();
    probe.onload = function(){
      // assign to the real img only after successful load
      characterImg.src = src;
    };
    probe.onerror = function(){
      // try next candidate
      tryNext();
    };
    probe.src = src;
  }
  tryNext();
}

// hover greeting removed to avoid duplicate messages

// Click => talk or give selected gift
character.addEventListener('click', ()=>{
  if(selectedGift){
    const img = selectedGift.querySelector('img');
    const name = img?.dataset.gift || selectedGift.dataset.type || '선물';
    onGift(name);
    selectedGift.classList.remove('selected');
    selectedGift = null;
    return;
  }
  onTalk();
});

// Keyboard accessibility (Enter/Space)
character.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if(selectedGift){
      const img = selectedGift.querySelector('img');
      const name = img?.dataset.gift || selectedGift.dataset.type || '선물';
      onGift(name);
      selectedGift.classList.remove('selected');
      selectedGift = null;
    } else {
      onTalk();
    }
  }
});

// Gift buttons and drag/drop
const giftBtns = document.querySelectorAll('.gift-btn');
let draggedGift = null;

giftBtns.forEach(btn => {
  const img = btn.querySelector('img');
  btn.addEventListener('click', ()=>{
    if(btn.classList.contains('locked')) return;
    document.querySelectorAll('.gift-btn').forEach(x=>x.classList.remove('selected'));
    btn.classList.add('selected');
    selectedGift = btn;
  });
  if(img){
    img.addEventListener('dragstart', (e)=>{
      if(btn.classList.contains('locked')){ e.preventDefault(); return; }
      draggedGift = btn;
      const name = img.dataset.gift || btn.dataset.type || '선물';
      e.dataTransfer.setData('text/plain', name);
    });
  }
});

character.addEventListener('dragover', (e)=>{ e.preventDefault(); character.classList.add('hover'); });
character.addEventListener('dragleave', (e)=>{ character.classList.remove('hover'); });
character.addEventListener('drop', (e)=>{
  e.preventDefault(); character.classList.remove('hover');
  let giftName = e.dataTransfer.getData('text/plain');
  if(!giftName && draggedGift){
    const img = draggedGift.querySelector('img');
    giftName = img?.dataset.gift || draggedGift.dataset.type || '선물';
  }
  giftName = giftName || '선물';
  if(giftName === '꽃다발' && love < 100) return showMessage('아직 준비가 안 됐어요...');
  onGift(giftName);
});

function onGift(name){
  // final bouquet when love full
  if(name === '꽃다발' && love >= 100){
    love = 100; loveEl.textContent = love;
    // final end image.try jpg, then jfif, then MEGUMI_100 as fallback
    setCharacterSrcWithFallback([
      'assets/MEGUMI_END.jpg',
      'assets/MEGUMI_END.jfif',
      'assets/MEGUMI_100.jfif'
    ]);
    showMessage('결혼식은 다음달이지? ... 장난이야. 그래도, 고마워.');
    character.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.04)' },
      { transform: 'scale(1)' }
    ], { duration: 600, easing: 'ease-out' });
    document.querySelectorAll('.gift-btn').forEach(g=>g.classList.add('locked'));
    return;
  }
  // gift-specific messages before 100
  if(love < 100){
    love = Math.min(100, love + GIFT_GAIN);
    loveEl.textContent = love;
    if(name === '장어덮밥'){
      const eelLines = [
        '장어덮밥이라... 생강이랑 잘 어울리겠네. 뭔가 인정할 만하군.',
        '이런 건 예상 못했는데, 그래도 받는다. 생강이랑 잘 어울릴 거야.',
        '잘 골랐네. 생강하고 먹으면 괜찮겠어. 신경 썼네.'
        , '네가 이런 걸 챙길 줄은 몰랐어. 고맙다.'
        , '의외로 딱 맞는 선택이네. 다음에 같이 먹을까.'
        , '생각보다 센스 있네. 받아두지.'
        , '맛있게 먹어. 그리고 고맙다고 말해두겠다.'
      ];
    showMessage(getUniqueRandom(eelLines));
    } else if(name === '책'){
      const bookLines = [
        '책이라니. 취미생활에 도움이 되겠네. 잘 골랐다.',
        '읽을 시간이 생기면 봐야겠네. 좋아.',
        '이런 건 쓸모 있어. 감사히 받는다.'
        , '네가 내 취향을 조금은 아는 것 같네. 신경 썼군.'
        , '이런 건 가끔 큰 도움이 돼. 고맙다.'
        , '시간 될 때 천천히 읽어볼게. 기억해둬.'
        , '넌 가끔 쓸모있는 선택을 해. 인정한다.'
      ];
    showMessage(getUniqueRandom(bookLines));
    } else {
      const rudeLines = [
        `뭐, ${name} 정도면 됐겠지. 고맙다는 말은 기대하지 마.`,
        `받아둘게. 기대는 하지마.`,
        `너답네. 고맙진 않지만, 알겠어.`,
        `굳이 고맙다는 말은 안 해도, 쓸게.`,
        `흥. 네 마음은 알겠어. 인정은 해주지.`,
        `쩝. 받았다. 더는 바래지 마.`,
        `네 정성은 알겠다. 다만 과장은 하지 마.`,
        `선물이 마음에 들든 안 들든, 기록은 해둘게.`,
        `필요한 것만 챙긴다고 생각해라. 고맙다.`
      ];
      showMessage(getUniqueRandom(rudeLines));
    }
    character.animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(-12px)' },
      { transform: 'translateY(0)' }
    ], { duration: 420, easing: 'ease-out' });
    refreshState();
    return;
  }

  // love >= 100: do not increase love anymore; be slightly more affectionate
  const softLines = [
    `...고마워. 네 마음은 알겠어.`,
    `확실히, 너라서 좋아.`,
    `받아줄게. 네가 신경 써서 고마워.`,
    `너무 과하게 기대하진 마. 그래도 고마워.`,
    `네가 해준 건 잘 기억할게.`,
    `네가 있어서 조금은 안심돼.`,
    `네 진심을 알게 돼서 다행이야.`,
    `가끔은 너한테 의지하는 것 같아.`,
    `네가 잘해줘서 고맙다.`
  ];
  showMessage(getUniqueRandom(softLines));
  character.animate([
    { transform: 'translateY(0)' },
    { transform: 'translateY(-12px)' },
    { transform: 'translateY(0)' }
  ], { duration: 420, easing: 'ease-out' });
  refreshState();
}

function onTalk(){
  love = Math.min(100, love + TALK_GAIN);
  loveEl.textContent = love;
  let pool = stage0;
  if(love >= 20 && love < 40) pool = stage1;
  else if(love >= 40 && love < 60) pool = stage2;
  else if(love >= 60 && love < 80) pool = stage3;
  else if(love >= 80 && love < 100) pool = stage4;
  else if(love >= 100) pool = stage100;
  const text = getUniqueRandom(pool);
  showMessage(text);
  refreshState();
}

let selectedGift = null;

function refreshState(){
  const bouquet = document.querySelector('[data-type="bouquet"]');
  if(bouquet){
    if(love >= 100){ bouquet.classList.remove('locked'); bouquet.title = '이제 줄 수 있어요'; }
    else { bouquet.classList.add('locked'); }
  }
  // image mapping by love ranges
  if(love >= 100) characterImg.src = 'assets/MEGUMI_100.jfif';
  else if(love >= 80) characterImg.src = 'assets/MEGUMI_5.jfif';
  else if(love >= 60) characterImg.src = 'assets/MEGUMI_4.jfif';
  else if(love >= 40) characterImg.src = 'assets/MEGUMI_3.jfif';
  else if(love >= 20) characterImg.src = 'assets/MEGUMI_2.jfif';
  else characterImg.src = 'assets/MEGUMI_1.jfif';
}

// initial message
showMessage('클릭하거나 선물을 주세요!');

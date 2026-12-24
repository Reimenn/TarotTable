(() => {
// 可调参数：布局尺寸应与 styles.css 中对应的卡牌变量保持一致。
const CARD_WIDTH = 98;
const CARD_HEIGHT = 154;
const CARD_LAYOUT_GAP_X = 18;
const CARD_LAYOUT_GAP_Y = 22;
const CARD_LAYOUT_JITTER = 12;
const CARD_ARRANGE_ROTATION = 12;

// 洗牌区域距视口边缘的留白（px）与随机旋转范围（deg）。
const CARD_SHUFFLE_MARGIN = { x: 120, y: 90, right: 230, bottom: 280 };
const SHUFFLE_ROTATION = 34;

// 允许逆位时，每张牌成为逆位牌的概率。
const REVERSED_CARD_PROBABILITY = 0.5;

// 牌桌缩放控制。
const ZOOM_MIN = 0.65;
const ENABLE_TABLE_ZOOM = false;
const ZOOM_STEP = 0.06;

// 扇形展开的半角（度）。
const FAN_HALF_ANGLE = 16;

  const major = [
    ['00-TheFool','愚者','The Fool'],['01-TheMagician','魔术师','The Magician'],['02-TheHighPriestess','女祭司','The High Priestess'],['03-TheEmpress','皇后','The Empress'],['04-TheEmperor','皇帝','The Emperor'],['05-TheHierophant','教皇','The Hierophant'],['06-TheLovers','恋人','The Lovers'],['07-TheChariot','战车','The Chariot'],['08-Strength','力量','Strength'],['09-TheHermit','隐者','The Hermit'],['10-WheelOfFortune','命运之轮','Wheel of Fortune'],['11-Justice','正义','Justice'],['12-TheHangedMan','倒吊人','The Hanged Man'],['13-Death','死神','Death'],['14-Temperance','节制','Temperance'],['15-TheDevil','恶魔','The Devil'],['16-TheTower','高塔','The Tower'],['17-TheStar','星星','The Star'],['18-TheMoon','月亮','The Moon'],['19-TheSun','太阳','The Sun'],['20-Judgement','审判','Judgement'],['21-TheWorld','世界','The World']
  ];
  const suits = {Wands:'权杖',Cups:'圣杯',Swords:'宝剑',Pentacles:'星币'};
  const rankNames=['','一','二','三','四','五','六','七','八','九','十','侍从','骑士','王后','国王'];
  const rankEnglish=['','Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Page','Knight','Queen','King'];
  const suitEnglish={Wands:'Wands',Cups:'Cups',Swords:'Swords',Pentacles:'Pentacles'};
  const copy = {
    'zh-CN': {tools:'牌桌工具',filter:'筛选牌组',groups:'牌组',major:'大阿卡那',Wands:'权杖',Cups:'圣杯',Swords:'宝剑',Pentacles:'星币',reversals:'允许逆位',shuffle:'洗牌',shuffleTip:'随机洗牌',fan:'扇形',fanTip:'扇形展开',arrange:'整理',arrangeTip:'按系列和序号整理',flipAll:'全部翻开',flipBack:'全部翻至背面',flip:'翻转',cards:'张牌',language:'语言',reset:'视野归位',rightDrag:'右键拖动',pan:'移动视角',leftDrag:'左键拖动',move:'移动卡牌',reversedPrefix:'逆·',title:'Arcana — 塔罗牌桌',cardBack:'塔罗牌背面'},
    en: {tools:'Tarot table tools',filter:'Filter decks',groups:'Decks',major:'Major Arcana',Wands:'Wands',Cups:'Cups',Swords:'Swords',Pentacles:'Pentacles',reversals:'Allow reversals',shuffle:'Shuffle',shuffleTip:'Shuffle cards',fan:'Fan',fanTip:'Fan cards out',arrange:'Arrange',arrangeTip:'Sort by suit and rank',flipAll:'Reveal all cards',flipBack:'Turn all cards face down',flip:'Flip',cards:'cards',language:'Language',reset:'Reset view',rightDrag:'Right-drag',pan:'Pan the view',leftDrag:'Left-drag',move:'Move cards',reversedPrefix:'Reversed · ',title:'Arcana — Tarot Table',cardBack:'Tarot card back'}
  };
  let language='zh-CN';
  const t=key=>copy[language][key]??key;
  const cards = major.map(([file,name,enName],i)=>({id:`m${i}`,group:'major',order:i,name,nameEn:enName,img:`${file}.jpg`}));
  Object.entries(suits).forEach(([group,name])=>{for (let n=1;n<=14;n++)cards.push({id:`${group}-${n}`,group,order:n,name:`${name}·${rankNames[n]}`,nameEn:`${rankEnglish[n]} of ${suitEnglish[group]}`,img:`${group}${String(n).padStart(2,'0')}.jpg`})});

  // 每次位置扰动独立随机；转换为 px 以匹配 CSS 自定义属性。
  const cssPixels = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
  const layoutGapX = () => cssPixels('--layout-card-gap-x');
  const layoutGapY = () => cssPixels('--layout-card-gap-y');
  const layoutJitter = () => cssPixels('--layout-jitter');
  const table=document.querySelector('#table'),viewport=document.querySelector('#viewport'),count=document.querySelector('#count'),flipButton=document.querySelector('#flipAll');
  function startCardDrag(e) {
    if (e.button !== 0 || cardDrag || e.target.closest('.flip-btn')) return;
    e.preventDefault();
    const el = e.currentTarget;
    const rect = table.getBoundingClientRect();
    const style = getComputedStyle(el);
    el.dataset.dragged = 'false';
    el.classList.add('dragging');
    cardDrag = {
      el, startX: e.clientX, startY: e.clientY, moved: false,
      dx: (e.clientX - rect.left) / zoom - parseFloat(style.left),
      dy: (e.clientY - rect.top) / zoom - parseFloat(style.top)
    };
    el.setPointerCapture(e.pointerId);
  }
  let current=[],offset={x:0,y:0},zoom=1,selected=null,cardDrag=null,pan=null,z=2,allFaceUp=false,enabled={major:true,Wands:true,Cups:true,Swords:true,Pentacles:true};
  const size=()=>({w:viewport.clientWidth,h:viewport.clientHeight});
  function renderTransform(){table.style.transform=`translate(${offset.x}px,${offset.y}px) scale(${zoom})`}
  // 自动整理时根据卡牌尺寸计算列数、间距和居中位置。
  // 自动整理时根据牌尺寸、CSS 间距与抖动范围计算位置。
  function positions(){let {w,h}=size(),gapX=layoutGapX(),gapY=layoutGapY(),jitter=layoutJitter(),cols=Math.max(5,Math.floor((w-150)/(CARD_WIDTH+gapX))),rows=Math.ceil(current.length/cols),spreadX=Math.min(CARD_WIDTH+gapX,(w-140)/Math.min(cols,9)),spreadY=Math.min(CARD_HEIGHT*.62+gapY,Math.max(58,(h-190)/Math.max(2,rows)));
  return current.map((c,i)=>{let col=i%cols,row=Math.floor(i/cols);
  let x=w/2+(col-(Math.min(cols,current.length-row*cols)-1)/2)*spreadX-CARD_WIDTH/2+(Math.random()*jitter-jitter/2);
  let y=h/2-rows*spreadY/2+row*spreadY-CARD_HEIGHT/2+(Math.random()*jitter-jitter/2);
  return {x,y,rot:(Math.random()-.5)*CARD_ARRANGE_ROTATION}})}
  // 逆位牌在名称前加“逆”，与名称本身用同一个分隔符。
  const labelFor = card => `${card.reversed ? '逆·' : ''}${card.name}`;
  function makeCard(data,pos){let el=document.createElement('div');
  el.className='card'+(data.face?' face-up':'')+(data.reversed?' reversed':'');
  el.dataset.id=data.id;
  el.style.left=`${pos.x}px`;
  el.style.top=`${pos.y}px`;
  el.style.transform=`rotate(${pos.rot||0}deg)`;
  el.style.zIndex=data.z||1;
  el.innerHTML=`<div class="card-inner"><div class="face card-back"><img src="Cards/Back.jpg" alt="塔罗牌背面"></div><div class="face card-front"><img src="Cards/${data.img}" alt="${labelFor(data)}"><div class="face-label">${labelFor(data)}</div></div></div>`;
  el.addEventListener('pointerdown',startCardDrag);
  el.addEventListener('click',()=>selectCard(el));
  return el}
  function draw() {
    const layout = positions();
    table.replaceChildren();
    current.forEach((card, i) => {
      const pos = card.x === undefined ? layout[i] : card;
      pos.rot = card.rot ?? pos.rot;
      card.rot = pos.rot;
      table.append(makeCard(card, pos));
    });
  }
  function setSelection(el) {
    document.querySelectorAll('.card.selected').forEach(card => card.classList.remove('selected'));
    document.querySelectorAll('.card .flip-btn').forEach(button => button.remove());
    selected = el;
    if (el) {
      // 只要牌被选中（单击或开始拖动）就摆正角度。
      const item = current.find(card => card.id === el.dataset.id);
      if (item) item.rot = 0;
      el.style.transform = 'rotate(0deg)';
      el.classList.add('selected');
      el.style.zIndex = ++z;
      const button = document.createElement('button');
      button.className = 'flip-btn';
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 7h10l-3-3m3 3-3 3M17 17H7l3 3m-3-3 3-3"/></svg><span>翻转</span>';
      button.addEventListener('pointerdown', e => e.stopPropagation());
      button.addEventListener('click', e => { e.stopPropagation(); toggleCard(el); });
      button.tabIndex = -1;
      el.append(button);
    }
  }
  function selectCard(el) {
    if (el.dataset.dragged === 'true') { el.dataset.dragged = 'false'; return; }
    setSelection(el);
  }
  function updateFlipLabel() {
    allFaceUp = current.length > 0 && current.every(card => card.face);
    flipButton.querySelector('span').textContent = allFaceUp ? '全部翻至背面' : '全部翻开';
  }
  function toggleCard(el) {
    const item = current.find(card => card.id === el.dataset.id);
    if (!item) return;
    item.face = !item.face;
    el.classList.toggle('face-up', item.face);
    updateFlipLabel();
  }
  // 滚轮缩放牌桌，并保持鼠标下方的内容位置不变。
  viewport.addEventListener('wheel',e=>{if(!ENABLE_TABLE_ZOOM)return;
  e.preventDefault();
  const rect=viewport.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,previousZoom=zoom;
  zoom=Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,zoom+(e.deltaY<0?ZOOM_STEP:-ZOOM_STEP)));
  offset.x=x-(x-offset.x)*zoom/previousZoom;
  offset.y=y-(y-offset.y)*zoom/previousZoom;
  renderTransform()},{passive:false});
  document.addEventListener('pointermove', e => {
    if (cardDrag) {
      const dx = e.clientX - cardDrag.startX;
      const dy = e.clientY - cardDrag.startY;
      if (!cardDrag.moved && Math.abs(dx) + Math.abs(dy) > 4) {
        cardDrag.moved = true;
        selectCard(cardDrag.el);
      }
      if (cardDrag.moved) {
        const rect = table.getBoundingClientRect();
        const x = (e.clientX - rect.left) / zoom - cardDrag.dx;
        const y = (e.clientY - rect.top) / zoom - cardDrag.dy;
        cardDrag.el.style.left = `${x}px`;
        cardDrag.el.style.top = `${y}px`;
        const item = current.find(card => card.id === cardDrag.el.dataset.id);
        if (item) { item.x = x; item.y = y; }
      }
    } else if (pan) {
      offset.x = pan.ox + e.clientX - pan.x;
      offset.y = pan.oy + e.clientY - pan.y;
      renderTransform();
    }
  });
  function finishPointer() {
    if (cardDrag) {
      const {el, moved} = cardDrag;
      el.dataset.dragged = String(moved);
      el.classList.remove('dragging');
      cardDrag = null;
    }
    pan = null;
  }
  const filterMenu = document.querySelector('.filter-menu');
  document.addEventListener('focusin', e => {
    if (e.target.matches('button, summary.filter-trigger')) e.target.blur();
  });
  document.addEventListener('click', e => {
    if (filterMenu.open && !filterMenu.contains(e.target)) filterMenu.open = false;
  });
  document.querySelector('#resetView').addEventListener('click',()=>{offset={x:0,y:0};
  zoom=1;
  renderTransform()});
  document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&selected&&!e.target.closest('input,button,textarea,select')){e.preventDefault();
  toggleCard(selected)}});
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && filterMenu.open) {
      filterMenu.open = false;
      filterMenu.querySelector('summary').focus();
    }
  });
  document.addEventListener('pointerup', finishPointer);
  document.addEventListener('pointercancel', finishPointer);
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.card'))setSelection(null)});
  function updateCount(){count.textContent=current.length}
  function filterCards(){enabled={};
  document.querySelectorAll('[data-group]').forEach(input=>enabled[input.dataset.group]=input.checked);
  current=cards.filter(c=>enabled[c.group]).map(c=>({...c,face:false,reversed:false,z:1}));
  allFaceUp=false;
  flipButton.querySelector('span').textContent='全部翻开';
  offset={x:0,y:0};
  zoom=1;
  renderTransform();
  draw();
  setSelection(null);
  updateCount()}
  document.querySelectorAll('[data-group]').forEach(i=>i.addEventListener('change',filterCards));
  function animateLayout(){const elements=new Map([...table.querySelectorAll('.card')].map(el=>[el.dataset.id,el]));
  requestAnimationFrame(()=>{current.forEach(c=>{let el=elements.get(c.id);
  if(!el)return;
  el.style.left=`${c.x}px`;
  el.style.top=`${c.y}px`;
  el.style.transform=`rotate(${c.rot||0}deg)`;
  el.style.zIndex=c.z||1;
  el.classList.toggle('face-up',!!c.face);
  el.classList.toggle('reversed',!!c.reversed);
  let name=labelFor(c),label=el.querySelector('.face-label');
  if(label)label.textContent=name;
  let img=el.querySelector('.card-front img');
  if(img)img.alt=name});
  setSelection(null)})}
  // 洗牌：移至随机桌面位置、自动背面朝上，并按概率设置逆位。
  function shuffleCards() {
    const {w, h} = size();
    const cardWidth = cssPixels('--card-width') || CARD_WIDTH;
    const cardHeight = cssPixels('--card-height') || CARD_HEIGHT;
    const spreadX = Math.max(100, w - CARD_SHUFFLE_MARGIN.x - CARD_SHUFFLE_MARGIN.right);
    const spreadY = Math.max(100, h - CARD_SHUFFLE_MARGIN.y - CARD_SHUFFLE_MARGIN.bottom);
    current.forEach(c => {
      c.face = false;
      c.reversed = document.querySelector('#reversals').checked && Math.random() < REVERSED_CARD_PROBABILITY;
      c.x = w / 2 - cardWidth / 2 + (Math.random() - .5) * spreadX;
      c.y = h / 2 - cardHeight / 2 + (Math.random() - .5) * spreadY;
      c.rot = (Math.random() - .5) * SHUFFLE_ROTATION;
      c.z = ++z;
    });
    allFaceUp = false;
    flipButton.querySelector('span').textContent = '全部翻开';
    animateLayout();
  }
  document.querySelector('#shuffle').addEventListener('click', shuffleCards);
  document.querySelector('#arrange').addEventListener('click', () => {
    const groupOrder = {major: 0, Wands: 1, Cups: 2, Swords: 3, Pentacles: 4};
    const groups = Object.keys(groupOrder).filter(group => current.some(card => card.group === group));
    const {w, h} = size();
    const cardWidth = cssPixels('--card-width') || CARD_WIDTH;
    const cardHeight = cssPixels('--card-height') || CARD_HEIGHT;
    const gapX = layoutGapX();
    const rowGap = layoutGapY() + 28;
    const rowHeight = cardHeight + rowGap;
    const firstRowY = h / 2 - (groups.length - 1) * rowHeight / 2;
    const arranged = [];
    groups.forEach((group, row) => {
      const cardsInRow = current.filter(card => card.group === group).sort((a, b) => a.order - b.order);
      const spreadX = Math.min(cardWidth + gapX, (w - 120) / Math.max(1, cardsInRow.length));
      const rowWidth = (cardsInRow.length - 1) * spreadX;
      cardsInRow.forEach((card, column) => {
        card.x = w / 2 + column * spreadX - rowWidth / 2 - cardWidth / 2;
        card.y = firstRowY + row * rowHeight - cardHeight / 2;
        card.rot = 0;
        card.face = true;
        card.reversed = false;
        card.z = arranged.length + 1;
        arranged.push(card);
      });
    });
    current = arranged;
    allFaceUp = true;
    flipButton.querySelector('span').textContent = '全部翻至背面';
    animateLayout();
  });
  document.querySelector('#fan').addEventListener('click', () => {
    // Fisher–Yates 打乱顺序，再沿圆弧依次发牌。
    for (let i = current.length - 1;i > 0;i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [current[i], current[j]] = [current[j], current[i]];
    }
    const {w, h} = size();
    const sample = table.querySelector('.card');
    const cardWidth = sample?.offsetWidth || CARD_WIDTH;
    const cardHeight = sample?.offsetHeight || CARD_HEIGHT;
    const halfAngle = FAN_HALF_ANGLE * Math.PI / 180;
    const paddingX = (cardWidth + cardHeight * Math.sin(halfAngle)) / 2 + 12;
    const paddingY = (cardHeight + cardWidth * Math.sin(halfAngle)) / 2 + 12;
    const radius = Math.max(0, Math.min(
      (w / 2 - paddingX) / Math.sin(halfAngle),
      (h - paddingY * 2) / (1 - Math.cos(halfAngle))
    ));
    const centerY = h / 2 + radius * (1 + Math.cos(halfAngle)) / 2;
    const allowReversals = document.querySelector('#reversals').checked;
    current.forEach((card, i) => {
      const angle = current.length < 2 ? 0 : (i / (current.length - 1) * 2 - 1) * halfAngle;
      card.x = w / 2 + radius * Math.sin(angle) - cardWidth / 2;
      card.y = centerY - radius * Math.cos(angle) - cardHeight / 2;
      card.rot = angle * 180 / Math.PI;
      card.face = false;
      card.reversed = allowReversals && Math.random() < REVERSED_CARD_PROBABILITY;
      card.z = ++z;
    });
    updateFlipLabel();
    animateLayout();
  });
  viewport.addEventListener('contextmenu',e=>e.preventDefault());
  viewport.addEventListener('pointerdown',e=>{if(e.button===2){pan={x:e.clientX,y:e.clientY,ox:offset.x,oy:offset.y};
  viewport.setPointerCapture(e.pointerId)}else if(e.target===viewport||e.target===table)setSelection(null)});
  flipButton.addEventListener('click',()=>{allFaceUp=current.some(c=>!c.face);
  current.forEach(c=>c.face=allFaceUp);
  document.querySelectorAll('.card').forEach(el=>el.classList.toggle('face-up',allFaceUp));
  updateFlipLabel()});
  window.addEventListener('resize',()=>{if(!current.some(c=>c.x!==undefined)){draw()}});
  filterCards();
  shuffleCards();

})();

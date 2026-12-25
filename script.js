(() => {
// ===== 可调参数：以下布局尺度只由“牌的数量”决定，与窗口大小无关 =====

// 卡牌尺寸兜底值（优先读取 styles.css 的 --card-width / --card-height）。
const CARD_WIDTH = 110;
const CARD_HEIGHT = 190;

// 布局抖动（每次随机偏移的幅度，px）与默认随机旋转范围（deg）。
const CARD_LAYOUT_JITTER = 12;
const CARD_ARRANGE_ROTATION = 12;

// 由牌数推算行列数时使用的宽高比：列数 ≈ sqrt(牌数 × 该值)，越大越横向摊开。
const LAYOUT_GRID_ASPECT = 1.9;

// —— 默认摊牌（首屏 / 切换牌组筛选）——
const SPREAD_COLUMN_SPACING = 1.12;  // 相邻列中心间距 = 卡宽 × 该值（<1 为叠放）
const SPREAD_ROW_SPACING = 0.62;     // 相邻行中心间距 = 卡高 × 该值（<1 为叠放）

// —— 整理（#arrange）：按牌组分行、按序号分列 ——
const ARRANGE_COLUMN_SPACING = 0.58; // 同行相邻牌中心间距 = 卡宽 × 该值（<1 为叠放）
const ARRANGE_ROW_SPACING = 0.80;    // 相邻两行中心间距 = 卡高 × 该值

// —— 洗牌（#shuffle）：随机散布区域的面积随牌数增长 ——
const SHUFFLE_AREA_PER_CARD =7000;  // 每张牌分摊的散布面积（px²），越小越集中
const SHUFFLE_AREA_ASPECT = 1.8;     // 散布区域宽高比（宽 / 高）
const SHUFFLE_ROTATION = 34;         // 随机旋转范围（deg）

// 允许逆位时，每张牌成为逆位牌的概率。
const REVERSED_CARD_PROBABILITY = 0.5;

// 牌桌缩放控制。
const ZOOM_MIN = 0.65;
const ENABLE_TABLE_ZOOM = false;
const ZOOM_STEP = 0.06;

// —— 扇形（#fan）：半径随牌数线性增长 ——
const FAN_HALF_ANGLE = 16;           // 扇形张角的一半（度）
const FAN_RADIUS_PER_CARD = 34;      // 每张牌贡献的半径（px）：牌越多扇形越大
const FAN_MIN_RADIUS = 300;          // 半径下限（px）：牌极少时也保持一点弧度

  const major = [
    '00-TheFool','01-TheMagician','02-TheHighPriestess','03-TheEmpress','04-TheEmperor','05-TheHierophant',
    '06-TheLovers','07-TheChariot','08-Strength','09-TheHermit','10-WheelOfFortune','11-Justice',
    '12-TheHangedMan','13-Death','14-Temperance','15-TheDevil','16-TheTower','17-TheStar','18-TheMoon',
    '19-TheSun','20-Judgement','21-TheWorld'
  ];
  const suits = ['Wands','Cups','Swords','Pentacles'];
  const cards = major.map((file,i)=>({id:`m${i}`,group:'major',order:i,img:`${file}.jpg`}));
  suits.forEach(group=>{for (let n=1;n<=14;n++)cards.push({id:`${group}-${n}`,group,order:n,img:`${group}${String(n).padStart(2,'0')}.jpg`})});

  // 每次位置扰动独立随机；转换为 px 以匹配 CSS 自定义属性。
  const cssPixels = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
  // 卡牌实际尺寸以 CSS 变量为准，读取不到时回退到文件开头的常量。
  const cardSize = () => ({ width: cssPixels('--card-width') || CARD_WIDTH, height: cssPixels('--card-height') || CARD_HEIGHT });
  // 只按牌的数量推算行列数：列数 ≈ sqrt(数量 × 宽高比)。
  const gridFor = (count, aspect) => {
    const cols = Math.max(1, Math.round(Math.sqrt(Math.max(1, count) * aspect)));
    return { cols, rows: Math.max(1, Math.ceil(count / cols)) };
  };
  const table=document.querySelector('#table'),viewport=document.querySelector('#viewport'),flipButton=document.querySelector('#flipAll');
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
  // 上次使用的排布模式：'shuffle' | 'fan' | 'arrange'。切换牌组筛选时会重新应用它。
  let layoutMode = 'shuffle';
  let current=[],offset={x:0,y:0},zoom=1,selected=null,cardDrag=null,pan=null,z=2,allFaceUp=false,enabled={major:true,Wands:true,Cups:true,Swords:true,Pentacles:true};
  const size=()=>({w:viewport.clientWidth,h:viewport.clientHeight});
  function renderTransform(){table.style.transform=`translate(${offset.x}px,${offset.y}px) scale(${zoom})`}
  const {t,cardLabel}=tarotI18n;
  function updateCardCopy(el,card) {
    const name=cardLabel(card);
    el.querySelector('.face-label').textContent=name;
    el.querySelector('.card-front img').alt=name;
    el.querySelector('.card-back img').alt=t('cardBack');
  }
  // 默认摊牌：行列数与间距只由牌的数量决定（窗口大小仅用于把整体居中）。
  function positions() {
    const {w,h}=size();
    const {width:cardW,height:cardH}=cardSize();
    const {cols,rows}=gridFor(current.length,LAYOUT_GRID_ASPECT);
    const spreadX=cardW*SPREAD_COLUMN_SPACING;
    const spreadY=cardH*SPREAD_ROW_SPACING;
    const jitter=CARD_LAYOUT_JITTER;
    return current.map((c,i)=>{let col=i%cols,row=Math.floor(i/cols);
    let x=w/2+(col-(Math.min(cols,current.length-row*cols)-1)/2)*spreadX-cardW/2+(Math.random()*jitter-jitter/2);
    let y=h/2-rows*spreadY/2+row*spreadY-cardH/2+(Math.random()*jitter-jitter/2);
    return {x,y,rot:(Math.random()-.5)*CARD_ARRANGE_ROTATION}})}
  tarotI18n.init(() => {
    updateFlipLabel();
    const byId=new Map(current.map(card=>[card.id,card]));
    table.querySelectorAll('.card').forEach(el=>{
      const card=byId.get(el.dataset.id);
      if (card) updateCardCopy(el,card);
    });
    const flip=selected?.querySelector('.flip-btn span');
    if (flip) flip.textContent=t('flip');
  });
  function makeCard(data,pos){let el=document.createElement('div');
  el.className='card'+(data.face?' face-up':'')+(data.reversed?' reversed':'');
  el.dataset.id=data.id;
  el.style.left=`${pos.x}px`;
  el.style.top=`${pos.y}px`;
  el.style.transform=`rotate(${pos.rot||0}deg)`;
  el.style.zIndex=data.z||1;
  el.innerHTML=`<div class="card-inner"><div class="face card-back"><img src="Cards/Back.jpg" alt=""></div><div class="face card-front"><img src="Cards/${data.img}" alt=""><div class="face-label"></div></div></div>`;
  updateCardCopy(el,data);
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
    document.querySelectorAll('.card.selected').forEach(card=>card.classList.remove('selected'));
    document.querySelectorAll('.card .flip-btn').forEach(button=>button.remove());
    selected=el;
    if (el) {
      const item=current.find(card=>card.id===el.dataset.id);
      if (item) item.rot=0;
      el.style.transform='rotate(0deg)';
      el.classList.add('selected');
      el.style.zIndex=++z;
      const button=document.createElement('button');
      button.className='flip-btn';
      button.innerHTML=`<img src="Icons/flip.svg" alt=""><span>${t('flip')}</span>`;
      button.addEventListener('pointerdown',e=>e.stopPropagation());
      button.addEventListener('click',e=>{e.stopPropagation();toggleCard(el)});
      button.tabIndex=-1;
      el.append(button);
    }
  }
  function selectCard(el) {
    if (el.dataset.dragged==='true') { el.dataset.dragged='false'; return; }
    setSelection(el);
  }
  function updateFlipLabel() {
    allFaceUp=current.length>0&&current.every(card=>card.face);
    const text=t(allFaceUp?'flipBack':'flipAll');
    flipButton.querySelector('span').textContent=text;
    flipButton.title=text;
    flipButton.querySelector('img').src=`Icons/${allFaceUp?'unvisible':'visible'}.svg`;
  }
  function toggleCard(el) {
    const item=current.find(card=>card.id===el.dataset.id);
    if (!item) return;
    item.face=!item.face;
    el.classList.toggle('face-up',item.face);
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
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.card, #language'))setSelection(null)});
  // 重新应用上次使用的排布模式（首次加载与切换牌组筛选时调用）。
  function applyLayout(animate = true) {
    if (layoutMode === 'fan') fanCards(animate);
    else if (layoutMode === 'arrange') arrangeCards(animate);
    else shuffleCards(animate);
  }
  function filterCards(){
  enabled={};
  document.querySelectorAll('[data-group]').forEach(input=>enabled[input.dataset.group]=input.checked);
  current=cards.filter(c=>enabled[c.group]).map(c=>({...c,face:false,reversed:false,z:1}));
  offset={x:0,y:0};
  zoom=1;
  renderTransform();
  applyLayout(false);
  }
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
  updateCardCopy(el,c)});
  setSelection(null)})}
  // 提交排布结果：按钮操作带过渡动画；切换筛选时直接按最终位置重绘，避免无意义的飞牌动画。
  function commitLayout(animate = true) {
    if (animate) { animateLayout(); return; }
    draw();
    setSelection(null);
  }
  // 洗牌：散布区域的面积 = 每张牌分摊面积 × 牌数，与窗口大小无关（窗口只用于居中）。
  function shuffleCards(animate = true) {
    layoutMode = 'shuffle';
    const {w, h} = size();
    const {width: cardWidth, height: cardHeight} = cardSize();
    const area = Math.max(1, current.length) * SHUFFLE_AREA_PER_CARD;
    const spreadX = Math.sqrt(area * SHUFFLE_AREA_ASPECT);
    const spreadY = Math.sqrt(area / SHUFFLE_AREA_ASPECT);
    current.forEach(c => {
      c.face = false;
      c.reversed = document.querySelector('#reversals').checked && Math.random() < REVERSED_CARD_PROBABILITY;
      c.x = w / 2 - cardWidth / 2 + (Math.random() - .5) * spreadX;
      c.y = h / 2 - cardHeight / 2 + (Math.random() - .5) * spreadY;
      c.rot = (Math.random() - .5) * SHUFFLE_ROTATION;
      c.z = ++z;
    });
    updateFlipLabel();
    commitLayout(animate);
  }
  document.querySelector('#shuffle').addEventListener('click', () => shuffleCards());
  // 整理：按牌组分行、序号分列，行距/列距只由卡牌尺寸与牌数决定，与窗口大小无关。
  function arrangeCards(animate = true) {
    layoutMode = 'arrange';
    const groupOrder = {major: 0, Wands: 1, Cups: 2, Swords: 3, Pentacles: 4};
    const groups = Object.keys(groupOrder).filter(group => current.some(card => card.group === group));
    const {w, h} = size();
    const {width: cardWidth, height: cardHeight} = cardSize();
    const colStep = cardWidth * ARRANGE_COLUMN_SPACING;
    const rowStep = cardHeight * ARRANGE_ROW_SPACING;
    const firstRowY = h / 2 - (groups.length - 1) * rowStep / 2;
    const arranged = [];
    groups.forEach((group, row) => {
      const cardsInRow = current.filter(card => card.group === group).sort((a, b) => a.order - b.order);
      const rowWidth = (cardsInRow.length - 1) * colStep;
      cardsInRow.forEach((card, column) => {
        card.x = w / 2 + column * colStep - rowWidth / 2 - cardWidth / 2;
        card.y = firstRowY + row * rowStep - cardHeight / 2;
        card.rot = 0;
        card.face = true;
        card.reversed = false;
        card.z = arranged.length + 1;
        arranged.push(card);
      });
    });
    current = arranged;
    updateFlipLabel();
    commitLayout(animate);
  }
  document.querySelector('#arrange').addEventListener('click', () => arrangeCards());
  // 扇形：半径只随牌的数量增长，不再受窗口大小限制（窗口只用于居中）。
  function fanCards(animate = true) {
    layoutMode = 'fan';
    // Fisher–Yates 打乱顺序，再沿圆弧依次发牌。
    for (let i = current.length - 1;i > 0;i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [current[i], current[j]] = [current[j], current[i]];
    }
    const {w, h} = size();
    const {width: cardWidth, height: cardHeight} = cardSize();
    const halfAngle = FAN_HALF_ANGLE * Math.PI / 180;
    const radius = Math.max(FAN_MIN_RADIUS, current.length * FAN_RADIUS_PER_CARD);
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
    commitLayout(animate);
  }
  document.querySelector('#fan').addEventListener('click', () => fanCards());
  viewport.addEventListener('contextmenu',e=>e.preventDefault());
  viewport.addEventListener('pointerdown',e=>{if(e.button===2){pan={x:e.clientX,y:e.clientY,ox:offset.x,oy:offset.y};
  viewport.setPointerCapture(e.pointerId)}else if(e.target===viewport||e.target===table)setSelection(null)});
  flipButton.addEventListener('click',()=>{allFaceUp=current.some(c=>!c.face);
  current.forEach(c=>c.face=allFaceUp);
  document.querySelectorAll('.card').forEach(el=>el.classList.toggle('face-up',allFaceUp));
  updateFlipLabel()});
  window.addEventListener('resize',()=>{if(!current.some(c=>c.x!==undefined)){draw()}});
  filterCards();

})();

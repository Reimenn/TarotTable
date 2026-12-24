const tarotI18n = (() => {
  const defaultLanguage = 'en';
  const storageKey = 'tarot-language';
  const locales = {
    'zh-CN': {
      title: '塔罗牌桌',
      tools: '牌桌工具',
      filter: '筛选牌组',
      groups: '牌组',
      major: '大阿卡那',
      Wands: '权杖',
      Cups: '圣杯',
      Swords: '宝剑',
      Pentacles: '星币',
      reversals: '允许逆位',
      shuffle: '洗牌',
      shuffleTip: '随机洗牌',
      fan: '扇形',
      fanTip: '扇形展开',
      arrange: '整理',
      arrangeTip: '按系列和序号整理',
      flipAll: '全部翻开',
      flipBack: '全部翻至背面',
      flip: '翻转',
      language: '语言',
      reset: '视野归位',
      rightDrag: '右键拖动',
      pan: '移动视角',
      leftDrag: '左键拖动',
      move: '移动卡牌',
      reversedPrefix: '逆·',
      cardBack: '塔罗牌背面',
      majorNames: [
        '愚者', '魔术师', '女祭司', '皇后', '皇帝', '教皇', '恋人', '战车', '力量', '隐者', '命运之轮',
        '正义', '倒吊人', '死神', '节制', '恶魔', '高塔', '星星', '月亮', '太阳', '审判', '世界'
      ],
      ranks: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '侍从', '骑士', '王后', '国王'],
      minorName: (suit, rank) => `${suit}·${rank}`
    },
    en: {
      title: 'Tarot Table',
      tools: 'Tarot table tools',
      filter: 'Filter decks',
      groups: 'Decks',
      major: 'Major Arcana',
      Wands: 'Wands',
      Cups: 'Cups',
      Swords: 'Swords',
      Pentacles: 'Pentacles',
      reversals: 'Allow reversals',
      shuffle: 'Shuffle',
      shuffleTip: 'Shuffle cards',
      fan: 'Fan',
      fanTip: 'Fan cards out',
      arrange: 'Arrange',
      arrangeTip: 'Sort by suit and rank',
      flipAll: 'Reveal all cards',
      flipBack: 'Turn all cards face down',
      flip: 'Flip',
      language: 'Language',
      reset: 'Reset view',
      rightDrag: 'Right-drag',
      pan: 'Pan the view',
      leftDrag: 'Left-drag',
      move: 'Move cards',
      reversedPrefix: 'Reversed · ',
      cardBack: 'Tarot card back',
      majorNames: [
        'Fool', 'Magician', 'High Priestess', 'Empress', 'Emperor', 'Hierophant',
        'Lovers', 'Chariot', 'Strength', 'Hermit', 'Wheel of Fortune', 'Justice', 'Hanged Man',
        'Death', 'Temperance', 'Devil', 'Tower', 'Star', 'Moon', 'Sun', 'Judgement', 'World'
      ],
      ranks: ['Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Page', 'Knight', 'Queen', 'King'],
      minorName: (suit, rank) => `${rank} of ${suit}`
    },
    ja: {
      title: 'タロットテーブル', tools: 'テーブルツール', filter: 'デッキを絞り込む', groups: 'デッキ', major: '大アルカナ',
      Wands: 'ワンド', Cups: 'カップ', Swords: 'ソード', Pentacles: 'ペンタクル', reversals: '逆位置を許可',
      shuffle: 'シャッフル', shuffleTip: 'カードをシャッフル', fan: '扇状に広げる', fanTip: 'カードを扇状に広げる',
      arrange: '整列', arrangeTip: 'スートと番号順に並べる', flipAll: 'すべて表にする', flipBack: 'すべて裏にする', flip: '反転',
      language: '言語', reset: '表示をリセット', rightDrag: '右ドラッグ', pan: '視点を移動', leftDrag: '左ドラッグ', move: 'カードを移動',
      reversedPrefix: '逆位置・', cardBack: 'タロットカードの裏面',
      majorNames: ['愚者','魔術師','女教皇','女帝','皇帝','教皇','恋人','戦車','力','隠者','運命の輪','正義','吊るされた男','死神','節制','悪魔','塔','星','月','太陽','審判','世界'],
      ranks: ['エース','2','3','4','5','6','7','8','9','10','ペイジ','ナイト','クイーン','キング'],
      minorName: (suit, rank) => `${suit}の${rank}`
    },
    ko: {
      title: '타로 테이블', tools: '테이블 도구', filter: '덱 필터', groups: '덱', major: '메이저 아르카나',
      Wands: '완드', Cups: '컵', Swords: '소드', Pentacles: '펜타클', reversals: '역방향 허용',
      shuffle: '섞기', shuffleTip: '카드 섞기', fan: '펼치기', fanTip: '카드를 부채꼴로 펼치기',
      arrange: '정렬', arrangeTip: '슈트와 번호순으로 정렬', flipAll: '모두 앞면으로', flipBack: '모두 뒷면으로', flip: '뒤집기',
      language: '언어', reset: '화면 초기화', rightDrag: '오른쪽 드래그', pan: '화면 이동', leftDrag: '왼쪽 드래그', move: '카드 이동',
      reversedPrefix: '역방향 · ', cardBack: '타로 카드 뒷면',
      majorNames: ['바보','마법사','여사제','여황제','황제','교황','연인','전차','힘','은둔자','운명의 수레바퀴','정의','매달린 사람','죽음','절제','악마','탑','별','달','태양','심판','세계'],
      ranks: ['에이스','2','3','4','5','6','7','8','9','10','페이지','나이트','퀸','킹'],
      minorName: (suit, rank) => `${suit}의 ${rank}`
    },
    fr: {
      title: 'Table de tarot', tools: 'Outils de la table', filter: 'Filtrer les jeux', groups: 'Jeux', major: 'Arcanes majeurs',
      Wands: 'Bâtons', Cups: 'Coupes', Swords: 'Épées', Pentacles: 'Deniers', reversals: 'Autoriser les cartes inversées',
      shuffle: 'Mélanger', shuffleTip: 'Mélanger les cartes', fan: 'Éventail', fanTip: 'Déployer les cartes en éventail',
      arrange: 'Ranger', arrangeTip: 'Trier par couleur et rang', flipAll: 'Tout révéler', flipBack: 'Tout retourner', flip: 'Retourner',
      language: 'Langue', reset: 'Réinitialiser la vue', rightDrag: 'Glisser à droite', pan: 'Déplacer la vue', leftDrag: 'Glisser à gauche', move: 'Déplacer les cartes',
      reversedPrefix: 'Inversée · ', cardBack: 'Dos de carte de tarot',
      majorNames: ['Le Mat','Le Bateleur','La Papesse','L’Impératrice','L’Empereur','Le Pape','L’Amoureux','Le Chariot','La Force','L’Hermite','La Roue de Fortune','La Justice','Le Pendu','La Mort','Tempérance','Le Diable','La Maison Dieu','L’Étoile','La Lune','Le Soleil','Le Jugement','Le Monde'],
      ranks: ['As','2','3','4','5','6','7','8','9','10','Valet','Cavalier','Reine','Roi'],
      minorName: (suit, rank) => `${rank} de ${suit}`
    },
    de: {
      title: 'Tarot-Tisch', tools: 'Tischwerkzeuge', filter: 'Decks filtern', groups: 'Decks', major: 'Große Arkana',
      Wands: 'Stäbe', Cups: 'Kelche', Swords: 'Schwerter', Pentacles: 'Münzen', reversals: 'Umgekehrte Karten erlauben',
      shuffle: 'Mischen', shuffleTip: 'Karten mischen', fan: 'Fächer', fanTip: 'Karten fächerförmig auslegen',
      arrange: 'Anordnen', arrangeTip: 'Nach Farbe und Rang sortieren', flipAll: 'Alle aufdecken', flipBack: 'Alle umdrehen', flip: 'Umdrehen',
      language: 'Sprache', reset: 'Ansicht zurücksetzen', rightDrag: 'Rechts ziehen', pan: 'Ansicht verschieben', leftDrag: 'Links ziehen', move: 'Karten bewegen',
      reversedPrefix: 'Umgekehrt · ', cardBack: 'Tarotkartenrückseite',
      majorNames: ['Der Narr','Der Magier','Die Hohepriesterin','Die Herrscherin','Der Herrscher','Der Hierophant','Die Liebenden','Der Wagen','Die Kraft','Der Eremit','Das Rad des Schicksals','Die Gerechtigkeit','Der Gehängte','Der Tod','Die Mäßigkeit','Der Teufel','Der Turm','Der Stern','Der Mond','Die Sonne','Das Gericht','Die Welt'],
      ranks: ['Ass','2','3','4','5','6','7','8','9','10','Bube','Ritter','Königin','König'],
      minorName: (suit, rank) => `${rank} der ${suit}`
    },
    pt: {
      title: 'Mesa de Tarô', tools: 'Ferramentas da mesa', filter: 'Filtrar baralhos', groups: 'Baralhos', major: 'Arcanos Maiores',
      Wands: 'Paus', Cups: 'Copas', Swords: 'Espadas', Pentacles: 'Ouros', reversals: 'Permitir cartas invertidas',
      shuffle: 'Embaralhar', shuffleTip: 'Embaralhar cartas', fan: 'Leque', fanTip: 'Abrir cartas em leque',
      arrange: 'Organizar', arrangeTip: 'Ordenar por naipe e valor', flipAll: 'Revelar todas', flipBack: 'Virar todas para baixo', flip: 'Virar',
      language: 'Idioma', reset: 'Redefinir visualização', rightDrag: 'Arrastar com o botão direito', pan: 'Mover a visualização', leftDrag: 'Arrastar com o botão esquerdo', move: 'Mover cartas',
      reversedPrefix: 'Invertida · ', cardBack: 'Verso da carta de tarô',
      majorNames: ['O Louco','O Mago','A Sacerdotisa','A Imperatriz','O Imperador','O Hierofante','Os Enamorados','O Carro','A Força','O Eremita','A Roda da Fortuna','A Justiça','O Enforcado','A Morte','A Temperança','O Diabo','A Torre','A Estrela','A Lua','O Sol','O Julgamento','O Mundo'],
      ranks: ['Ás','2','3','4','5','6','7','8','9','10','Valete','Cavaleiro','Rainha','Rei'],
      minorName: (suit, rank) => `${rank} de ${suit}`
    },
    ru: {
      title: 'Стол Таро', tools: 'Инструменты стола', filter: 'Фильтр колод', groups: 'Колоды', major: 'Старшие арканы',
      Wands: 'Жезлы', Cups: 'Кубки', Swords: 'Мечи', Pentacles: 'Пентакли', reversals: 'Разрешить перевёрнутые карты',
      shuffle: 'Перемешать', shuffleTip: 'Перемешать карты', fan: 'Веером', fanTip: 'Разложить карты веером',
      arrange: 'Упорядочить', arrangeTip: 'Сортировать по масти и рангу', flipAll: 'Открыть все', flipBack: 'Перевернуть все рубашкой вверх', flip: 'Перевернуть',
      language: 'Язык', reset: 'Сбросить вид', rightDrag: 'Перетаскивание правой кнопкой', pan: 'Переместить вид', leftDrag: 'Перетаскивание левой кнопкой', move: 'Переместить карты',
      reversedPrefix: 'Перевёрнутая · ', cardBack: 'Рубашка карты Таро',
      majorNames: ['Шут','Маг','Верховная Жрица','Императрица','Император','Иерофант','Влюблённые','Колесница','Сила','Отшельник','Колесо Фортуны','Справедливость','Повешенный','Смерть','Умеренность','Дьявол','Башня','Звезда','Луна','Солнце','Суд','Мир'],
      ranks: ['Туз','2','3','4','5','6','7','8','9','10','Паж','Рыцарь','Дама','Король'],
      minorName: (suit, rank) => `${rank} масти «${suit}»`
    }
  };

  const resolveLanguage = value => {
    if (Object.hasOwn(locales, value)) return value;
    if (typeof value !== 'string') return defaultLanguage;
    const baseLanguage = value.toLowerCase().split('-')[0];
    if (baseLanguage === 'zh') return 'zh-CN';
    return Object.keys(locales).find(locale => locale.toLowerCase() === baseLanguage) ?? defaultLanguage;
  };
  const detectBrowserLanguage = () => {
    const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
    const supported = preferences.find(value => typeof value === 'string' &&
      (value.toLowerCase().startsWith('zh') || Object.keys(locales).some(locale => value.toLowerCase().split('-')[0] === locale.toLowerCase())));
    return resolveLanguage(supported);
  };
  let language = defaultLanguage;
  const t = key => locales[language][key] ?? key;

  // 大阿卡那 order 从 0 开始，小阿卡那从 1 开始。
  function cardLabel({group, order, reversed}) {
    const locale = locales[language];
    const name = group === 'major'
      ? locale.majorNames[order]
      : locale.minorName(locale[group], locale.ranks[order - 1]);
    return `${reversed ? locale.reversedPrefix : ''}${name}`;
  }

  function init(onChange) {
    const select = document.querySelector('#language');
    function apply(value) {
      language = resolveLanguage(value);
      document.documentElement.lang = language;
      document.title = t('title');
      document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
      document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
      document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
      select.value = language;
    }

    let savedLanguage;
    try { savedLanguage = localStorage.getItem(storageKey); } catch {}
    const initialLanguage = savedLanguage ? resolveLanguage(savedLanguage) : detectBrowserLanguage();
    apply(initialLanguage);
    select.addEventListener('change', () => {
      apply(select.value);
      try { localStorage.setItem(storageKey, language); } catch {}
      onChange();
      select.blur();
    });
  }

  return { t, cardLabel, init };
})();

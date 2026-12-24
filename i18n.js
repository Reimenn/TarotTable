const tarotI18n = (() => {
  const defaultLanguage = 'zh-CN';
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
    }
  };

  const resolveLanguage = value => Object.hasOwn(locales, value) ? value : defaultLanguage;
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
    apply(savedLanguage);
    select.addEventListener('change', () => {
      apply(select.value);
      try { localStorage.setItem(storageKey, language); } catch {}
      onChange();
      select.blur();
    });
  }

  return { t, cardLabel, init };
})();

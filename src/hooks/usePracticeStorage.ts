import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BeautifierSettings,
  PracticeStats,
  Score,
  ScoreCollection,
} from '../types/music';
import { DEFAULT_BEAUTIFIER_SETTINGS } from '../themes/presets';

const KEYS = {
  CUSTOM_SCORES: 'cadenza_custom_scores_v1',
  FAVORITES: 'cadenza_favorites_v8',
  COLLECTIONS: 'cadenza_collections_v8',
  BEAUTIFIER: 'cadenza_beautifier_v1',
  STATS: 'cadenza_stats_v1',
};

const DEFAULT_COLLECTIONS: ScoreCollection[] = [
  {
    id: 'col-ghibli',
    name: '久石让与宫崎骏官方精校全集',
    description: '完整收录千与千寻、哈尔的移动城堡、天空之城、龙猫、悬崖上的金鱼姬、魔女宅急便、幽灵公主、风之谷、红猪、菊次郎的夏天与 Piano Stories 经典独奏共 42 首',
    scoreIds: [
      'ghibli-one-summers-day',
      'ghibli-always-with-me',
      'ghibli-name-of-life',
      'ghibli-merry-go-round',
      'ghibli-promise-of-world',
      'ghibli-laputa',
      'ghibli-innocent',
      'ghibli-summer',
      'ghibli-the-rain',
      'ghibli-spring',
      'ghibli-ponyo',
      'ghibli-mother-of-sea',
      'ghibli-tonari-no-totoro',
      'ghibli-path-of-wind',
      'ghibli-sanpo',
      'ghibli-ocean-view',
      'ghibli-on-a-clear-day',
      'ghibli-departure-kiki',
      'ghibli-starting-job',
      'ghibli-heartbroken-kiki',
      'ghibli-ashitaka-san',
      'ghibli-princess-mononoke',
      'ghibli-mononoke-medley',
      'ghibli-journey-west',
      'ghibli-eboshi',
      'ghibli-bygone-days',
      'ghibli-adriatic-sea',
      'ghibli-trap-of-clouds',
      'ghibli-nausicaa',
      'ghibli-nausicaa-requiem',
      'ghibli-faraway-days',
      'ghibli-bird-man',
      'ghibli-mehve',
      'ghibli-white-dragon',
      'ghibli-waltz-of-chihiro',
      'ghibli-dragon-boy',
      'ghibli-boiler-mushi',
      'ghibli-pigeons-and-boy',
      'ghibli-gondoa',
      'ghibli-sheeta-decision',
      'ghibli-moonlight-clouds',
      'ghibli-medley',
    ],
    accentColor: '#39775F',
  },
  {
    id: 'col-anime',
    name: '二次元与动漫精校全本',
    description: '犬夜叉穿越时空的思念、你的名字、YOASOBI、我推的孩子、电锯人、四月是你的谎言、鬼灭、东京喰种、罪恶王冠、超电磁炮、Angel Beats、AIR、CLANNAD、柯南、数码宝贝、刀剑、巨人等 40 首',
    scoreIds: [
      'anime-inuyasha-affections',
      'anime-inuyasha-fukai-mori',
      'anime-mitsuha-theme',
      'anime-yumetourou',
      'anime-yoasobi-racing',
      'anime-oshi-no-ko-idol',
      'anime-chainsaw-kickback',
      'anime-hikaru-nara',
      'anime-orange',
      'anime-tanjirou',
      'anime-gurenge',
      'anime-unravel',
      'anime-blue-bird',
      'anime-sadness-sorrow',
      'anime-eva',
      'anime-sincerely',
      'anime-renai',
      'anime-hacking-gate',
      'anime-senbonzakura',
      'anime-bad-apple',
      'anime-marigold',
      'anime-good-night-liyue',
      'anime-guilty-crown-my-dearest',
      'anime-guilty-crown-euterpe',
      'anime-kabaneri-ninelie',
      'anime-railgun',
      'anime-angel-beats-op',
      'anime-angel-beats-brave-song',
      'anime-air-tori-no-uta',
      'anime-clannad-toki',
      'anime-clannad-mag-mell',
      'anime-sao-crossing-field',
      'anime-aot-jiyuu',
      'anime-conan-secret',
      'anime-digimon-butterfly',
      'anime-kaguya-chika',
      'anime-ngnl-this-game',
      'anime-fairy-tail',
      'anime-sailor-moon',
      'anime-arcane-guyongzhe',
    ],
    accentColor: '#CA5B77',
  },
  {
    id: 'col-cine',
    name: '影视、游戏、流行、新古典与爵士',
    description: '爱乐之城、加勒比海盗、星际穿越、最终幻想VII、塞尔达、007、Adele、天使爱美丽、Yiruma、梦中的婚礼、高至豪、艾奥迪、我的世界、纸钞屋与乔普林经典',
    scoreIds: [
      'cine-la-la-land',
      'cine-pirates',
      'cine-river-flows',
      'cine-mariage-damour',
      'cine-truth-that-you-leave',
      'cine-amelie-comptine',
      'cine-cornfield-chase',
      'cine-experience',
      'cine-passacaglia',
      'cine-skyfall',
      'cine-someone-like-you',
      'cine-ff7-main',
      'cine-zelda-lullaby',
      'cine-minecraft-wet-hands',
      'cine-bella-ciao',
      'jazz-maple-leaf-rag',
      'jazz-entertainer',
    ],
    accentColor: '#54BDF2',
  },
  {
    id: 'col-chinese',
    name: '华语流行与国风经典',
    description: '朴树（平凡之路、白桦林、生如夏花）、大鱼海棠《大鱼》、周杰伦（晴天、夜曲、蒲公英的约定、不能说的秘密、青花瓷）、起风了、陈奕迅、邓丽君、王菲、赵雷、逃跑计划、许巍、林俊杰、毛不易、茉莉花与康定情歌等 24 首',
    scoreIds: [
      'cn-pingfan-zhilu',
      'cn-dayu-haitang',
      'cn-qifengle',
      'cn-qingtian',
      'cn-yequ',
      'cn-pugongying',
      'cn-secret-jay',
      'cn-qinghuaci',
      'cn-baihualin',
      'cn-shengru-xiahua',
      'cn-moon-heart',
      'cn-shinian',
      'cn-brightest-star',
      'cn-chengdu',
      'cn-lanlianhua',
      'cn-xiulian-aiqing',
      'cn-xiaoxingyun',
      'cn-hongdou',
      'cn-xiaochou',
      'cn-kangding',
      'cn-jasmine',
      'cn-purple-bamboo',
      'cn-defend-yellow-river',
      'anime-good-night-liyue',
    ],
    accentColor: '#B85C3A',
  },
  {
    id: 'col-world-pop',
    name: '世界各国流行与名曲巡礼',
    description: '横跨日、韩、英、美、法、俄、意、阿根廷、西班牙、拉美、加拿大、瑞典、挪威、爱尔兰、奥地利、德国、捷克、澳新等 20 国传世流行与国民名曲',
    scoreIds: [
      'world-jp-merry-christmas',
      'world-jp-sakura',
      'world-kr-kiss-the-rain',
      'cine-river-flows',
      'world-uk-let-it-be',
      'world-uk-imagine',
      'world-uk-viva-la-vida',
      'world-uk-scarborough-fair',
      'world-uk-auld-lang-syne',
      'cine-someone-like-you',
      'world-us-golden-hour',
      'world-us-piano-man',
      'world-us-counting-stars',
      'world-us-amazing-grace',
      'world-fr-plaisir-damour',
      'world-fr-thais-meditation',
      'cine-amelie-comptine',
      'world-ru-katyusha',
      'world-ru-kalinka',
      'world-ru-korobeiniki',
      'world-it-nuvole-bianche',
      'world-it-tarantella',
      'world-it-santa-lucia',
      'cine-bella-ciao',
      'world-ar-por-una-cabeza',
      'world-es-romance-anonimo',
      'world-es-albeniz-tango',
      'world-latin-despacito',
      'world-mx-cielito-lindo',
      'world-ca-hallelujah',
      'world-se-dancing-queen',
      'world-no-morning-mood',
      'world-ie-danny-boy',
      'world-at-blue-danube',
      'world-at-silent-night',
      'world-de-brahms-lullaby',
      'world-cz-going-home',
      'world-au-waltzing-matilda',
      'world-nz-wellerman',
    ],
    accentColor: '#C97A2B',
  },
  {
    id: 'col-romantic',
    name: '浪漫派与音乐会巅峰馆',
    description: '肖邦（幻想即兴曲、第一叙事曲、夜曲、革命、雨滴、圆舞曲、离别曲）、李斯特（爱之梦、钟、安慰曲）、拉赫玛尼诺夫、舒曼、舒伯特、柴可夫斯基、勃拉姆斯',
    scoreIds: [
      'chopin-nocturne-op9-2',
      'chopin-nocturne-20',
      'chopin-fantaisie-impromptu',
      'chopin-ballade-1',
      'chopin-revolutionary',
      'chopin-raindrop',
      'chopin-minute-waltz',
      'chopin-waltz-op64-2',
      'chopin-waltz-a-minor',
      'chopin-prelude-op28-4',
      'chopin-etude-tristesse',
      'liszt-liebestraum-3',
      'liszt-la-campanella',
      'liszt-consolation-3',
      'rachmaninoff-moment-4',
      'schumann-traumerei',
      'schubert-moment-musical-3',
      'schubert-impromptu-gb',
      'schubert-serenade',
      'schubert-ave-maria',
      'brahms-hungarian-5',
      'tchaikovsky-swan-lake',
      'tchaikovsky-sugar-plum',
      'grieg-mountain-king',
      'bizet-carmen',
      'rimsky-bumblebee',
    ],
    accentColor: '#9B4B6C',
  },
  {
    id: 'col-classical',
    name: '古典、巴洛克与印象派原典',
    description: '巴赫、贝多芬（月光全1&3乐章、悲怆、致爱丽丝）、莫扎特、德彪西、萨蒂、帕赫贝尔与世界古典民谣',
    scoreIds: [
      'bach-prelude-c-full',
      'bach-invention-1',
      'bach-prelude-c-minor',
      'bach-air-g-string',
      'bach-minuet-g',
      'pachelbel-canon-full',
      'beethoven-fur-elise-full',
      'beethoven-moonlight-full',
      'beethoven-moonlight-3',
      'beethoven-pathetique-2',
      'mozart-turkish-march-full',
      'mozart-sonata-16-full',
      'mozart-twinkle-var',
      'mozart-lacrimosa',
      'debussy-clair-de-lune',
      'debussy-arabesque-1',
      'satie-gymnopedie-1',
      'satie-gnossienne-1',
      'trad-greensleeves',
      'trad-carol-bells',
    ],
    accentColor: '#C48B3B',
  },
  {
    id: 'col-beginner',
    name: '入门启蒙与每日基本功',
    description: '含标准指法、零黑键/易学优美的经典入门曲目',
    scoreIds: [
      'beethoven-ode-to-joy',
      'bach-minuet-g',
      'hanon-no-1',
      'cn-pugongying',
      'cn-xiaoxingyun',
      'cn-jasmine',
      'cn-purple-bamboo',
      'world-uk-let-it-be',
      'world-uk-scarborough-fair',
      'world-uk-auld-lang-syne',
      'world-jp-sakura',
      'world-it-santa-lucia',
      'world-mx-cielito-lindo',
      'world-at-silent-night',
      'world-de-brahms-lullaby',
      'cine-minecraft-wet-hands',
      'trad-greensleeves',
      'chopin-waltz-a-minor',
      'schumann-traumerei',
      'satie-gymnopedie-1',
      'satie-gnossienne-1',
      'bach-invention-1',
      'beethoven-fur-elise-full',
      'ghibli-ashitaka-san',
      'ghibli-waltz-of-chihiro',
      'ghibli-ponyo',
      'ghibli-on-a-clear-day',
      'ghibli-heartbroken-kiki',
      'anime-inuyasha-affections',
      'anime-mitsuha-theme',
    ],
    accentColor: '#6C62AD',
  },
];

const DEFAULT_STATS: PracticeStats = {
  totalPracticeSeconds: 0,
  notesPlayed: 0,
  waitModeHits: 0,
  waitModeAttempts: 0,
  sightReadingBestStreak: 0,
  sightReadingTotalCorrect: 0,
  dailyMinutes: {},
  recentScoreIds: ['ghibli-always-with-me'],
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function readArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function usePracticeStorage() {
  const [customScores, setCustomScores] = useState<Score[]>(() =>
    readArray<Score>(KEYS.CUSTOM_SCORES, [])
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readArray<string>(KEYS.FAVORITES, [
      'cn-pingfan-zhilu',
      'cn-dayu-haitang',
      'world-jp-merry-christmas',
      'world-kr-kiss-the-rain',
      'world-ar-por-una-cabeza',
      'ghibli-always-with-me',
      'ghibli-merry-go-round',
      'ghibli-summer',
      'anime-inuyasha-affections',
      'anime-mitsuha-theme',
      'anime-yoasobi-racing',
      'anime-oshi-no-ko-idol',
      'anime-hikaru-nara',
      'beethoven-fur-elise-full',
      'bach-prelude-c-full',
    ])
  );
  const [collections, setCollections] = useState<ScoreCollection[]>(() =>
    readArray<ScoreCollection>(KEYS.COLLECTIONS, DEFAULT_COLLECTIONS)
  );
  const [beautifier, setBeautifier] = useState<BeautifierSettings>(() =>
    readJson<BeautifierSettings>(KEYS.BEAUTIFIER, DEFAULT_BEAUTIFIER_SETTINGS)
  );
  const [stats, setStats] = useState<PracticeStats>(() =>
    readJson<PracticeStats>(KEYS.STATS, DEFAULT_STATS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.CUSTOM_SCORES, JSON.stringify(customScores));
    } catch {
      // ignore quota issues
    }
  }, [customScores]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.FAVORITES, JSON.stringify(favoriteIds));
    } catch {}
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.COLLECTIONS, JSON.stringify(collections));
    } catch {}
  }, [collections]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.BEAUTIFIER, JSON.stringify(beautifier));
    } catch {}
  }, [beautifier]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.STATS, JSON.stringify(stats));
    } catch {}
  }, [stats]);

  const addCustomScore = useCallback((score: Score) => {
    setCustomScores((prev) => [score, ...prev]);
    setFavoriteIds((prev) => (prev.includes(score.id) ? prev : [score.id, ...prev]));
  }, []);

  const deleteCustomScore = useCallback((scoreId: string) => {
    setCustomScores((prev) => prev.filter((s) => s.id !== scoreId));
    setFavoriteIds((prev) => prev.filter((id) => id !== scoreId));
    setCollections((prev) =>
      prev.map((c) => ({ ...c, scoreIds: c.scoreIds.filter((id) => id !== scoreId) }))
    );
  }, []);

  const toggleFavorite = useCallback((scoreId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(scoreId) ? prev.filter((id) => id !== scoreId) : [scoreId, ...prev]
    );
  }, []);

  const createCollection = useCallback((name: string, description: string, scoreIds: string[] = []) => {
    const palette = ['#C48B3B', '#2E6E8E', '#39775F', '#CA5B77', '#6C62AD'];
    const col: ScoreCollection = {
      id: `col-${Date.now()}`,
      name,
      description,
      scoreIds,
      accentColor: palette[Math.floor(Math.random() * palette.length)],
    };
    setCollections((prev) => [col, ...prev]);
  }, []);

  const toggleScoreInCollection = useCallback((collectionId: string, scoreId: string) => {
    setCollections((prev) =>
      prev.map((c) => {
        if (c.id !== collectionId) return c;
        const exists = c.scoreIds.includes(scoreId);
        return {
          ...c,
          scoreIds: exists ? c.scoreIds.filter((id) => id !== scoreId) : [...c.scoreIds, scoreId],
        };
      })
    );
  }, []);

  const recordPracticeNote = useCallback(() => {
    setStats((prev) => ({ ...prev, notesPlayed: prev.notesPlayed + 1 }));
  }, []);

  const recordWaitModeResult = useCallback((hit: boolean) => {
    setStats((prev) => ({
      ...prev,
      waitModeAttempts: prev.waitModeAttempts + 1,
      waitModeHits: prev.waitModeHits + (hit ? 1 : 0),
    }));
  }, []);

  const recordSightReading = useCallback((correct: boolean, currentStreak: number) => {
    setStats((prev) => ({
      ...prev,
      sightReadingTotalCorrect: prev.sightReadingTotalCorrect + (correct ? 1 : 0),
      sightReadingBestStreak: Math.max(prev.sightReadingBestStreak, currentStreak),
    }));
  }, []);

  const addPracticeSeconds = useCallback((seconds: number) => {
    const today = new Date().toISOString().slice(0, 10);
    setStats((prev) => {
      const prevMins = prev.dailyMinutes[today] ?? 0;
      return {
        ...prev,
        totalPracticeSeconds: prev.totalPracticeSeconds + seconds,
        dailyMinutes: {
          ...prev.dailyMinutes,
          [today]: Number((prevMins + seconds / 60).toFixed(2)),
        },
      };
    });
  }, []);

  const recordRecentScore = useCallback((scoreId: string) => {
    setStats((prev) => ({
      ...prev,
      recentScoreIds: [scoreId, ...prev.recentScoreIds.filter((id) => id !== scoreId)].slice(0, 8),
    }));
  }, []);

  return useMemo(
    () => ({
      customScores,
      favoriteIds,
      collections,
      beautifier,
      stats,
      setBeautifier,
      addCustomScore,
      deleteCustomScore,
      toggleFavorite,
      createCollection,
      toggleScoreInCollection,
      recordPracticeNote,
      recordWaitModeResult,
      recordSightReading,
      addPracticeSeconds,
      recordRecentScore,
    }),
    [
      customScores,
      favoriteIds,
      collections,
      beautifier,
      stats,
      addCustomScore,
      deleteCustomScore,
      toggleFavorite,
      createCollection,
      toggleScoreInCollection,
      recordPracticeNote,
      recordWaitModeResult,
      recordSightReading,
      addPracticeSeconds,
      recordRecentScore,
    ]
  );
}

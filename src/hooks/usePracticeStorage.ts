import { useState, useEffect, useCallback } from 'react';
import {
  BeautifierSettings,
  PracticeStats,
  Score,
  ScoreCollection,
} from '../types/music';
import { DEFAULT_BEAUTIFIER_SETTINGS } from '../themes/presets';

const KEYS = {
  CUSTOM_SCORES: 'cadenza_custom_scores_v1',
  FAVORITES: 'cadenza_favorites_v4',
  COLLECTIONS: 'cadenza_collections_v4',
  BEAUTIFIER: 'cadenza_beautifier_v1',
  STATS: 'cadenza_stats_v1',
};

const DEFAULT_COLLECTIONS: ScoreCollection[] = [
  {
    id: 'col-ghibli',
    name: '宫崎骏与久石让官方精校',
    description: '千与千寻、哈尔的移动城堡、天空之城、魔女宅急便、龙猫、幽灵公主、红猪、风之谷全曲',
    scoreIds: [
      'ghibli-always-with-me',
      'ghibli-merry-go-round',
      'ghibli-laputa',
      'ghibli-ocean-view',
      'ghibli-path-of-wind',
      'ghibli-sanpo',
      'ghibli-ashitaka-san',
      'ghibli-bygone-days',
      'ghibli-white-dragon',
      'ghibli-nausicaa',
    ],
    accentColor: '#39775F',
  },
  {
    id: 'col-anime',
    name: '二次元与动漫精校神曲',
    description: '你的名字、四月是你的谎言、鬼灭之刃、东京喰种、火影、EVA、紫罗兰、化物语、千本樱、东方、Deemo、原神',
    scoreIds: [
      'anime-yumetourou',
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
    ],
    accentColor: '#CA5B77',
  },
  {
    id: 'col-cine',
    name: '电影、新古典与爵士大师',
    description: 'Yiruma、梦中的婚礼、星际穿越、艾奥迪、帕萨卡利亚与乔普林经典',
    scoreIds: [
      'cine-river-flows',
      'cine-mariage-damour',
      'cine-cornfield-chase',
      'cine-experience',
      'cine-passacaglia',
      'jazz-maple-leaf-rag',
      'jazz-entertainer',
    ],
    accentColor: '#54BDF2',
  },
  {
    id: 'col-classical',
    name: '古典原典全曲馆',
    description: '巴赫、贝多芬、莫扎特、肖邦、德彪西、萨蒂、帕赫贝尔与舒伯特完整原典',
    scoreIds: [
      'bach-prelude-c-full',
      'beethoven-fur-elise-full',
      'beethoven-moonlight-full',
      'mozart-turkish-march-full',
      'mozart-sonata-16-full',
      'chopin-nocturne-op9-2',
      'chopin-prelude-op28-4',
      'debussy-clair-de-lune',
      'satie-gymnopedie-1',
      'pachelbel-canon-full',
      'schubert-moment-musical-3',
      'bach-minuet-g',
    ],
    accentColor: '#C48B3B',
  },
  {
    id: 'col-beginner',
    name: '入门启蒙与每日基本功',
    description: '含标准 1–5 指法与舒缓优美的入门精校曲目',
    scoreIds: [
      'beethoven-ode-to-joy',
      'bach-minuet-g',
      'hanon-no-1',
      'beethoven-fur-elise-full',
      'satie-gymnopedie-1',
      'chopin-prelude-op28-4',
      'ghibli-ashitaka-san',
      'anime-good-night-liyue',
      'anime-sadness-sorrow',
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
      'ghibli-always-with-me',
      'ghibli-merry-go-round',
      'ghibli-laputa',
      'anime-yumetourou',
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

  return {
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
  };
}

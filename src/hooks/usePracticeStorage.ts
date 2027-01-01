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
  FAVORITES: 'cadenza_favorites_v3',
  COLLECTIONS: 'cadenza_collections_v3',
  BEAUTIFIER: 'cadenza_beautifier_v1',
  STATS: 'cadenza_stats_v1',
};

const DEFAULT_COLLECTIONS: ScoreCollection[] = [
  {
    id: 'col-ghibli',
    name: '宫崎骏与久石让完整版',
    description: '千与千寻、天空之城、哈尔、龙猫、菊次郎的夏天、幽灵公主、波妞全曲',
    scoreIds: [
      'ghibli-always-with-me',
      'ghibli-one-summers-day',
      'ghibli-laputa',
      'ghibli-promise-world',
      'ghibli-summer',
      'ghibli-totoro',
      'ghibli-path-of-wind',
      'ghibli-mononoke',
      'ghibli-ponyo',
    ],
    accentColor: '#39775F',
  },
  {
    id: 'col-anime',
    name: '二次元与动漫完整神曲',
    description: '你的名字、四月是你的谎言、鬼灭之刃、东京喰种、CLANNAD、火影、紫罗兰、刀剑、Deemo',
    scoreIds: [
      'anime-yumetourou',
      'anime-hikaru-nara',
      'anime-watashi-no-uso',
      'anime-tanjirou',
      'anime-gurenge',
      'anime-unravel',
      'anime-dango',
      'anime-angel-beats',
      'anime-sadness-sorrow',
      'anime-sincerely',
      'anime-crossing-field',
      'anime-marigold',
    ],
    accentColor: '#CA5B77',
  },
  {
    id: 'col-cine',
    name: '电影、新古典与爵士大师',
    description: 'Yiruma、坂本龙一、克莱德曼、艾奥迪与赫比·汉考克完整演奏版',
    scoreIds: [
      'cine-river-flows',
      'cine-kiss-the-rain',
      'cine-merry-christmas',
      'cine-energy-flow',
      'cine-mariage-damour',
      'cine-adeline',
      'cine-i-giorni',
      'jazz-dolphin-dance',
    ],
    accentColor: '#54BDF2',
  },
  {
    id: 'col-classical',
    name: '古典原典全曲馆',
    description: '巴赫、贝多芬、莫扎特、肖邦、舒伯特、帕赫贝尔完整原典乐章',
    scoreIds: [
      'bach-prelude-c-full',
      'beethoven-fur-elise-full',
      'beethoven-moonlight-full',
      'mozart-turkish-march-full',
      'chopin-etude-tristesse-full',
      'schubert-moment-musical-3',
      'pachelbel-canon-full',
      'bach-minuet-g',
    ],
    accentColor: '#C48B3B',
  },
  {
    id: 'col-beginner',
    name: '入门启蒙与每日基本功',
    description: '含完整规范 1–5 指法标注与温柔慢板曲目',
    scoreIds: [
      'beethoven-ode-to-joy',
      'bach-minuet-g',
      'hanon-no-1',
      'anime-watashi-no-uso',
      'anime-sadness-sorrow',
      'ghibli-mononoke',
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
  recentScoreIds: ['bach-prelude-c'],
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
      'ghibli-laputa',
      'anime-yumetourou',
      'anime-hikaru-nara',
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

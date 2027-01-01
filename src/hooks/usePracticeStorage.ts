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
  FAVORITES: 'cadenza_favorites_v2',
  COLLECTIONS: 'cadenza_collections_v2',
  BEAUTIFIER: 'cadenza_beautifier_v1',
  STATS: 'cadenza_stats_v1',
};

const DEFAULT_COLLECTIONS: ScoreCollection[] = [
  {
    id: 'col-ghibli',
    name: '宫崎骏与久石让精选',
    description: '千与千寻、天空之城、哈尔的移动城堡、龙猫等治愈神曲',
    scoreIds: [
      'ghibli-always-with-me',
      'ghibli-one-summers-day',
      'ghibli-laputa',
      'ghibli-howl-waltz',
      'ghibli-path-of-wind',
      'ghibli-summer',
      'ghibli-ocean-view',
    ],
    accentColor: '#39775F',
  },
  {
    id: 'col-anime',
    name: '二次元与动漫名曲',
    description: '你的名字、铃芽之旅、四月是你的谎言、未闻花名、秒速五厘米、CLANNAD',
    scoreIds: [
      'anime-sparkle',
      'anime-katawaredoki',
      'anime-suzume',
      'anime-hikaru-nara',
      'anime-secret-base',
      'anime-5cm',
      'anime-dango',
    ],
    accentColor: '#CA5B77',
  },
  {
    id: 'col-cine-cn',
    name: '国风、电影与爵士治愈',
    description: '你的心河、天使爱美丽、茉莉花、彩云追月、晴天物语与深夜爵士',
    scoreIds: [
      'cine-river-flows',
      'cine-amelie',
      'cn-jasmine-flower',
      'cn-colorful-clouds',
      'pop-sunny-courtyard',
      'jazz-midnight-cafe',
    ],
    accentColor: '#54BDF2',
  },
  {
    id: 'col-classical',
    name: '古典大师与月光夜曲',
    description: '巴赫、德彪西、肖邦、萨蒂与贝多芬传世钢琴经典',
    scoreIds: [
      'bach-prelude-c',
      'debussy-clair-de-lune',
      'chopin-nocturne-eb',
      'satie-gymnopedie-1',
      'beethoven-fur-elise',
      'chopin-prelude-em',
      'beethoven-moonlight-1',
      'pachelbel-canon-d',
    ],
    accentColor: '#C48B3B',
  },
  {
    id: 'col-beginner',
    name: '零基础启蒙与每日基本功',
    description: '五指手位友好、搭配简谱唱名轻松上手与哈农练指',
    scoreIds: [
      'anime-dango',
      'cn-jasmine-flower',
      'mozart-twinkle',
      'beethoven-ode-to-joy',
      'bach-minuet-g',
      'hanon-no-1',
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
      'anime-sparkle',
      'bach-prelude-c',
      'satie-gymnopedie-1',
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

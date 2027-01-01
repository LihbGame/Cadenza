import React, { useMemo, useRef, useState } from 'react';
import { Score, ScoreCategory, ScoreCollection } from '../types/music';
import { VisualPreset } from '../themes/presets';
import {
  parseAbcNotation,
  parseDesktopFilePayload,
  parseUploadedScoreFile,
  SAMPLE_ABC_TEMPLATE,
} from '../data/scoreParsers';
import {
  Download,
  FileMusic,
  FolderPlus,
  Heart,
  Music2,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface ScoreLibraryModalProps {
  preset: VisualPreset;
  allScores: Score[];
  activeScoreId: string;
  favoriteIds: string[];
  collections: ScoreCollection[];
  onSelectScore: (score: Score) => void;
  onToggleFavorite: (scoreId: string) => void;
  onImportScore: (score: Score) => void;
  onDeleteCustomScore: (scoreId: string) => void;
  onCreateCollection: (name: string, desc: string, scoreIds?: string[]) => void;
  onToggleScoreInCollection: (collectionId: string, scoreId: string) => void;
  onClose: () => void;
}

type GenreGroupId =
  | 'All'
  | 'Ghibli'
  | 'Anime'
  | 'Cinematic'
  | 'Chinese'
  | 'Jazz'
  | 'ClassicalGroup'
  | 'Etude';

const GENRE_FILTERS: Array<{ id: GenreGroupId; label: string; match: (cat: ScoreCategory) => boolean }> = [
  { id: 'All', label: '全部风格', match: () => true },
  { id: 'Ghibli', label: '宫崎骏·久石让', match: (c) => c === 'Ghibli' },
  { id: 'Anime', label: '二次元·动漫', match: (c) => c === 'Anime' },
  { id: 'Cinematic', label: '电影·新古典', match: (c) => c === 'Cinematic' },
  { id: 'Chinese', label: '国风', match: (c) => c === 'Chinese' },
  { id: 'Jazz', label: '爵士大师', match: (c) => c === 'Jazz' },
  {
    id: 'ClassicalGroup',
    label: '古典·浪漫原典',
    match: (c) => c === 'Baroque' || c === 'Classical' || c === 'Romantic' || c === 'Impressionist',
  },
  { id: 'Etude', label: '练指法', match: (c) => c === 'Etude' },
];

const CATEGORY_BADGE_MAP: Record<ScoreCategory, { label: string; color: string }> = {
  Ghibli: { label: '宫崎骏', color: '#2F8A68' },
  Anime: { label: '二次元', color: '#C8537B' },
  Cinematic: { label: '影视流行', color: '#3978B5' },
  Chinese: { label: '国风', color: '#B85C3A' },
  Jazz: { label: '爵士', color: '#6E5BB2' },
  Baroque: { label: '巴洛克', color: '#9E7334' },
  Classical: { label: '古典', color: '#8A6738' },
  Romantic: { label: '浪漫派', color: '#9B4B6C' },
  Impressionist: { label: '印象派', color: '#4A7D8C' },
  Etude: { label: '基本功', color: '#48607A' },
  Imported: { label: '导入', color: '#3E7C67' },
  Custom: { label: '自定义', color: '#87639E' },
};

export const ScoreLibraryModal: React.FC<ScoreLibraryModalProps> = ({
  preset,
  allScores,
  activeScoreId,
  favoriteIds,
  collections,
  onSelectScore,
  onToggleFavorite,
  onImportScore,
  onDeleteCustomScore,
  onCreateCollection,
  onToggleScoreInCollection,
  onClose,
}) => {
  const [tab, setTab] = useState<'browse' | 'import'>('browse');
  const [filterScope, setFilterScope] = useState<string>('all');
  const [genreFilter, setGenreFilter] = useState<GenreGroupId>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [abcInput, setAbcInput] = useState(SAMPLE_ABC_TEMPLATE);
  const [importStatus, setImportStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [newColName, setNewColName] = useState('');
  const [showNewColForm, setShowNewColForm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Translucent frosted glass colors tailored to light vs dark presets (never a harsh opaque wall!)
  const glassBackdrop = preset.isDark ? 'rgba(6, 9, 18, 0.34)' : 'rgba(26, 22, 18, 0.16)';
  const glassShellBg = preset.isDark ? 'rgba(15, 22, 38, 0.72)' : 'rgba(255, 252, 246, 0.74)';
  const glassSidebarBg = preset.isDark ? 'rgba(10, 15, 28, 0.46)' : 'rgba(246, 241, 232, 0.50)';
  const glassCardBg = preset.isDark ? 'rgba(22, 31, 52, 0.64)' : 'rgba(255, 253, 249, 0.68)';
  const glassControlBg = preset.isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.64)';
  const glassBorder = preset.isDark ? 'rgba(190, 212, 250, 0.18)' : 'rgba(128, 102, 72, 0.18)';

  const filteredScores = useMemo(() => {
    const activeGenre = GENRE_FILTERS.find((g) => g.id === genreFilter) ?? GENRE_FILTERS[0];
    return allScores.filter((score) => {
      if (filterScope === 'favorites' && !favoriteIds.includes(score.id)) return false;
      if (filterScope === 'custom' && !score.isCustom) return false;
      if (filterScope !== 'all' && filterScope !== 'favorites' && filterScope !== 'custom') {
        const col = collections.find((c) => c.id === filterScope);
        if (col && !col.scoreIds.includes(score.id)) return false;
      }
      if (!activeGenre.match(score.category)) return false;
      if (difficultyFilter !== 'All' && score.difficulty !== difficultyFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${score.title} ${score.subtitle ?? ''} ${score.composer} ${score.category} ${score.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allScores, filterScope, favoriteIds, collections, genreFilter, difficultyFilter, searchQuery]);

  const handleFileImport = async (file: File | undefined) => {
    if (!file) return;
    setImportStatus(null);
    try {
      const score = await parseUploadedScoreFile(file);
      onImportScore(score);
      setImportStatus({
        type: 'ok',
        msg: `成功收藏《${score.title}》（${score.notes.length} 个音符），已自动应用美化五线谱！`,
      });
      onSelectScore(score);
    } catch (err) {
      setImportStatus({
        type: 'err',
        msg: err instanceof Error ? err.message : '导入失败，请检查文件格式。',
      });
    }
  };

  const handleCreateFromAbc = () => {
    setImportStatus(null);
    try {
      const score = parseAbcNotation(abcInput);
      onImportScore(score);
      onSelectScore(score);
      setImportStatus({
        type: 'ok',
        msg: `已将《${score.title}》转换为美化乐谱并加入个人收藏！`,
      });
      onClose();
    } catch (err) {
      setImportStatus({
        type: 'err',
        msg: err instanceof Error ? err.message : 'ABC 语法解析失败。',
      });
    }
  };

  const handleDesktopFilePick = async () => {
    if (!window.cadenzaDesktop) {
      fileInputRef.current?.click();
      return;
    }
    setImportStatus(null);
    try {
      const payload = await window.cadenzaDesktop.openScoreDialog();
      if (!payload) return;
      const score = parseDesktopFilePayload(payload);
      onImportScore(score);
      setImportStatus({
        type: 'ok',
        msg: `成功收藏《${score.title}》（${score.notes.length} 个音符），已自动应用美化五线谱！`,
      });
      onSelectScore(score);
      onClose();
    } catch (err) {
      setImportStatus({
        type: 'err',
        msg: err instanceof Error ? err.message : '导入失败，请检查文件格式。',
      });
    }
  };

  const handleExportJson = async (score: Score, e: React.MouseEvent) => {
    e.stopPropagation();
    const content = JSON.stringify(score, null, 2);
    const fileName = `${score.title.replace(/\s+/g, '_')}.cadenza.json`;
    if (window.cadenzaDesktop) {
      await window.cadenzaDesktop.saveFileDialog({
        defaultName: fileName,
        content,
        filters: [{ name: 'Cadenza JSON 乐谱', extensions: ['json'] }],
      });
      return;
    }
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 backdrop-blur-md transition-all"
      style={{ backgroundColor: glassBackdrop }}
      onClick={onClose}
    >
      <div
        className="animate-soft-in relative flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl backdrop-blur-2xl"
        style={{
          backgroundColor: glassShellBg,
          border: `1px solid ${glassBorder}`,
          boxShadow: preset.isDark
            ? '0 32px 80px -16px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.08)'
            : '0 28px 70px -18px rgba(48,34,18,0.28), inset 0 1px 0 rgba(255,255,255,0.75)',
          color: preset.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div
          className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-6 py-4"
          style={{ borderBottom: `1px solid ${glassBorder}` }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
              style={{ backgroundColor: preset.accentSoft, color: preset.accent }}
            >
              <FileMusic className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                className="text-xl font-bold leading-tight truncate"
                style={{ fontFamily: preset.titleFont }}
              >
                乐谱收藏馆 · Score Atelier
              </h2>
              <p className="text-xs leading-snug mt-0.5 truncate" style={{ color: preset.textSecondary }}>
                收录 {allScores.length} 首宫崎骏、二次元、国风、电影爵士与古典名曲 · 支持导入 MIDI / MusicXML / ABC
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex rounded-xl p-1"
              style={{ backgroundColor: glassControlBg, border: `1px solid ${glassBorder}` }}
            >
              <button
                type="button"
                onClick={() => setTab('browse')}
                className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer"
                style={{
                  backgroundColor: tab === 'browse' ? preset.accent : 'transparent',
                  color: tab === 'browse' ? preset.accentContrast : preset.textSecondary,
                }}
              >
                曲库与歌单 ({allScores.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('import')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer"
                style={{
                  backgroundColor: tab === 'import' ? preset.accent : 'transparent',
                  color: tab === 'import' ? preset.accentContrast : preset.textSecondary,
                }}
              >
                <Upload className="h-3.5 w-3.5" />
                收集 / 导入乐谱
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-xl transition hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
              style={{ color: preset.textSecondary }}
              title="关闭"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        {tab === 'browse' ? (
          <div className="flex flex-1 min-h-0 overflow-hidden">
            {/* Left Frosted Sidebar: Collections */}
            <div
              className="hidden md:flex w-60 shrink-0 flex-col overflow-y-auto p-4 space-y-1.5"
              style={{
                backgroundColor: glassSidebarBg,
                borderRight: `1px solid ${glassBorder}`,
              }}
            >
              <div
                className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider"
                style={{ color: preset.textMuted }}
              >
                曲库索引
              </div>
              {[
                { id: 'all', label: '全部曲目', count: allScores.length },
                { id: 'favorites', label: '我喜欢的乐谱', count: favoriteIds.length },
                { id: 'custom', label: '我导入 / 创作的', count: allScores.filter((s) => s.isCustom).length },
              ].map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setFilterScope(nav.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer"
                  style={{
                    backgroundColor: filterScope === nav.id ? preset.accentSoft : 'transparent',
                    color: filterScope === nav.id ? preset.accent : preset.textPrimary,
                  }}
                >
                  <span className="truncate">{nav.label}</span>
                  <span className="shrink-0 font-mono text-[10.5px] opacity-70">{nav.count}</span>
                </button>
              ))}

              <div className="pt-4 px-2 pb-1 flex items-center justify-between">
                <span
                  className="text-[10.5px] font-semibold uppercase tracking-wider"
                  style={{ color: preset.textMuted }}
                >
                  精选主题歌单
                </span>
                <button
                  type="button"
                  onClick={() => setShowNewColForm((v) => !v)}
                  className="rounded p-0.5 hover:opacity-80 cursor-pointer"
                  style={{ color: preset.accent }}
                  title="新建乐谱收藏集"
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                </button>
              </div>

              {showNewColForm && (
                <div
                  className="rounded-xl p-2.5 space-y-2"
                  style={{ backgroundColor: glassCardBg, border: `1px solid ${glassBorder}` }}
                >
                  <input
                    type="text"
                    value={newColName}
                    onChange={(e) => setNewColName(e.target.value)}
                    placeholder="输入新歌单名称..."
                    className="w-full rounded-lg px-2.5 py-1.5 text-xs outline-none"
                    style={{ backgroundColor: glassControlBg, color: preset.textPrimary }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newColName.trim()) {
                        onCreateCollection(newColName.trim(), '个人整理的练琴曲集');
                        setNewColName('');
                        setShowNewColForm(false);
                      }
                    }}
                    className="w-full rounded-lg py-1.5 text-[11px] font-semibold cursor-pointer"
                    style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                  >
                    创建歌单
                  </button>
                </div>
              )}

              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => {
                    setFilterScope(col.id);
                    setGenreFilter('All');
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer"
                  style={{
                    backgroundColor: filterScope === col.id ? preset.accentSoft : 'transparent',
                    color: filterScope === col.id ? preset.accent : preset.textPrimary,
                  }}
                  title={col.description}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: col.accentColor }}
                    />
                    <span className="truncate">{col.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10.5px] opacity-70">{col.scoreIds.length}</span>
                </button>
              ))}
            </div>

            {/* Right Main Score Grid */}
            <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
              {/* Filter Bar: Genre Pills + Search + Difficulty (Cleanly separated rows, ZERO crowding!) */}
              <div
                className="shrink-0 space-y-2.5 px-5 py-3.5"
                style={{ borderBottom: `1px solid ${glassBorder}` }}
              >
                {/* Row 1: Style / Genre Quick Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {GENRE_FILTERS.map((g) => {
                    const active = genreFilter === g.id;
                    const count = allScores.filter((s) => g.match(s.category)).length;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setGenreFilter(g.id);
                          if (filterScope !== 'all' && filterScope !== 'favorites') {
                            setFilterScope('all');
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer"
                        style={{
                          backgroundColor: active ? preset.accent : glassControlBg,
                          color: active ? preset.accentContrast : preset.textPrimary,
                          border: `1px solid ${active ? preset.accent : glassBorder}`,
                        }}
                      >
                        <span>{g.label}</span>
                        <span className="font-mono text-[10px] opacity-75">{count}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Row 2: Search Input + Difficulty Pills */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div
                    className="flex items-center gap-2 rounded-xl px-3 py-1.5 flex-1 min-w-[200px] max-w-sm"
                    style={{ backgroundColor: glassControlBg, border: `1px solid ${glassBorder}` }}
                  >
                    <Search className="h-3.5 w-3.5 shrink-0" style={{ color: preset.textMuted }} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="搜索曲名、动画、作曲家或标签（如：千与千寻 / 你的名字 / 肖邦）..."
                      className="w-full bg-transparent text-xs outline-none"
                      style={{ color: preset.textPrimary }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    {(['All', 'Beginner', 'Elementary', 'Intermediate', 'Advanced'] as const).map((diff) => {
                      const labels: Record<string, string> = {
                        All: '全部难度',
                        Beginner: '启蒙',
                        Elementary: '初级',
                        Intermediate: '中级',
                        Advanced: '进阶',
                      };
                      const active = difficultyFilter === diff;
                      return (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => setDifficultyFilter(diff)}
                          className="rounded-full px-2.5 py-1 text-[11px] font-medium transition cursor-pointer"
                          style={{
                            backgroundColor: active ? preset.accentSoft : 'transparent',
                            color: active ? preset.accent : preset.textSecondary,
                            border: `1px solid ${active ? preset.accent : glassBorder}`,
                          }}
                        >
                          {labels[diff]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Cards Grid (Spacious, ZERO negative margins, ZERO text clipping/occlusion!) */}
              <div className="flex-1 overflow-y-auto p-5">
                {filteredScores.length === 0 ? (
                  <div
                    className="flex h-52 flex-col items-center justify-center text-center"
                    style={{ color: preset.textMuted }}
                  >
                    <Music2 className="h-9 w-9 mb-2 opacity-40" />
                    <p className="text-sm">当前筛选下还没有匹配乐谱</p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterScope('all');
                        setGenreFilter('All');
                        setDifficultyFilter('All');
                        setSearchQuery('');
                      }}
                      className="mt-3 rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer"
                      style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                    >
                      重置筛选查看全部 {allScores.length} 首乐谱
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {filteredScores.map((score) => {
                      const isActive = score.id === activeScoreId;
                      const isFav = favoriteIds.includes(score.id);
                      const catBadge = CATEGORY_BADGE_MAP[score.category] ?? {
                        label: score.category,
                        color: preset.accent,
                      };

                      return (
                        <div
                          key={score.id}
                          onClick={() => {
                            onSelectScore(score);
                            onClose();
                          }}
                          className="group relative flex flex-col overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 cursor-pointer"
                          style={{
                            backgroundColor: glassCardBg,
                            border: `1.5px solid ${isActive ? preset.accent : glassBorder}`,
                            boxShadow: isActive
                              ? `0 0 0 3px ${preset.accentSoft}`
                              : '0 6px 20px -10px rgba(0,0,0,0.12)',
                            contentVisibility: 'auto',
                            containIntrinsicSize: '0 228px',
                          }}
                        >
                          {/* Dedicated Non-Shrinking Artwork Header Strip */}
                          <div className="relative h-20 w-full shrink-0 overflow-hidden">
                            <img
                              src={score.coverArt || './art/hero-atelier.jpg'}
                              alt={score.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                            />
                            <div
                              className="absolute inset-0"
                              style={{
                                background:
                                  'linear-gradient(180deg, rgba(10,12,18,0.28) 0%, rgba(10,12,18,0.06) 55%, rgba(10,12,18,0.34) 100%)',
                              }}
                            />

                            {/* Clean Top-Left Category + Grade Badges */}
                            <div className="absolute top-2.5 left-3 flex items-center gap-1.5">
                              <span
                                className="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold text-white shadow-sm"
                                style={{ backgroundColor: `${catBadge.color}EE` }}
                              >
                                {catBadge.label}
                              </span>
                              <span className="rounded-full bg-black/62 px-2 py-0.5 text-[10.5px] font-medium text-white/95">
                                {score.grade}
                              </span>
                            </div>

                            {/* Clean Top-Right Action Buttons */}
                            <div className="absolute top-2 right-2.5 flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => void handleExportJson(score, e)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/58 text-white/90 transition hover:bg-black/80 cursor-pointer"
                                title="导出乐谱 JSON"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleFavorite(score.id);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/58 transition hover:bg-black/80 cursor-pointer"
                                style={{ color: isFav ? '#FF6B8B' : '#FFFFFF' }}
                                title={isFav ? '取消收藏' : '收藏'}
                              >
                                <Heart className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
                              </button>
                              {score.isCustom && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteCustomScore(score.id);
                                  }}
                                  className="flex h-7 w-7 items-center justify-center rounded-full bg-black/58 text-rose-300 transition hover:bg-rose-600 hover:text-white cursor-pointer"
                                  title="删除自定义乐谱"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Spacious Content Area (Zero Negative Margin — Crystal Clear Typography!) */}
                          <div className="flex flex-1 flex-col gap-2 px-4 pt-3 pb-3.5">
                            {/* Title + Play Orb */}
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <h3
                                  className="text-base font-bold leading-snug break-words"
                                  style={{ fontFamily: preset.titleFont, color: preset.textPrimary }}
                                >
                                  {score.title}
                                </h3>
                                {score.subtitle && (
                                  <p
                                    className="mt-0.5 text-[11.5px] leading-snug truncate"
                                    style={{ color: preset.textSecondary }}
                                  >
                                    {score.subtitle}
                                  </p>
                                )}
                              </div>
                              <span
                                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm transition group-hover:scale-110"
                                style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                              >
                                <Play className="h-3.5 w-3.5 translate-x-[1px]" />
                              </span>
                            </div>

                            {/* Composer & Musical Meta Row */}
                            <div
                              className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]"
                              style={{ color: preset.textMuted }}
                            >
                              <span className="font-medium" style={{ color: preset.textSecondary }}>
                                {score.composer}
                              </span>
                              <span>·</span>
                              <span className="font-mono">
                                {score.keySignature} 调 · {score.timeSignature[0]}/{score.timeSignature[1]} · {score.bpm} BPM
                                {score.durationSec
                                  ? ` · ${Math.floor(score.durationSec / 60)}:${String(score.durationSec % 60).padStart(2, '0')}`
                                  : ''}
                              </span>
                            </div>

                            {/* Unobstructed Description */}
                            <p
                              className="text-xs leading-relaxed line-clamp-2"
                              style={{ color: preset.textSecondary }}
                            >
                              {score.description}
                            </p>

                            {/* Bottom Footer: Tags & Add-to-Collection */}
                            <div
                              className="mt-auto flex items-center justify-between gap-2 pt-2"
                              style={{ borderTop: `1px solid ${glassBorder}` }}
                            >
                              <div className="flex flex-wrap items-center gap-1 min-w-0">
                                {score.tags.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-md px-1.5 py-0.5 text-[10px] whitespace-nowrap"
                                    style={{
                                      backgroundColor: glassControlBg,
                                      color: preset.textSecondary,
                                      border: `1px solid ${glassBorder}`,
                                    }}
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>

                              {collections.length > 0 && (
                                <select
                                  value=""
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    if (e.target.value) {
                                      onToggleScoreInCollection(e.target.value, score.id);
                                    }
                                  }}
                                  className="shrink-0 w-[96px] rounded-lg px-1.5 py-1 text-[10.5px] outline-none cursor-pointer"
                                  style={{
                                    backgroundColor: glassControlBg,
                                    color: preset.textSecondary,
                                    border: `1px solid ${glassBorder}`,
                                  }}
                                >
                                  <option value="">+ 加入歌单</option>
                                  {collections.map((c) => (
                                    <option
                                      key={c.id}
                                      value={c.id}
                                      style={{ backgroundColor: preset.paperBg, color: preset.textPrimary }}
                                    >
                                      {c.scoreIds.includes(score.id) ? '✓ ' : '+ '}
                                      {c.name}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Import & Compose Tab */
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {importStatus && (
              <div
                className="rounded-2xl px-4 py-3 text-xs font-medium"
                style={{
                  backgroundColor:
                    importStatus.type === 'ok' ? 'rgba(44, 140, 104, 0.16)' : 'rgba(217, 67, 98, 0.16)',
                  border: `1px solid ${importStatus.type === 'ok' ? '#2C8C68' : '#D94362'}`,
                  color: importStatus.type === 'ok' ? '#2C8C68' : '#D94362',
                }}
              >
                {importStatus.msg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* File Upload Dropzone */}
              <div
                className="flex flex-col justify-between rounded-2xl p-6 text-center"
                style={{
                  backgroundColor: glassCardBg,
                  border: `2px dashed ${glassBorder}`,
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleFileImport(e.dataTransfer.files?.[0]);
                }}
              >
                <div>
                  <div
                    className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: preset.accentSoft, color: preset.accent }}
                  >
                    <Upload className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-semibold">导入本地乐谱文件</h3>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: preset.textSecondary }}>
                    将乐谱文件拖放至此或使用系统窗口选取，自动识别左右手声部、节拍调号，并用你选择的 Cadenza 预设即时美化显示与自动弹奏。
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2 font-mono text-[11px]">
                    {['.mid / .midi', '.musicxml / .xml', '.abc', '.json'].map((ext) => (
                      <span
                        key={ext}
                        className="rounded-full px-2.5 py-1"
                        style={{
                          backgroundColor: glassControlBg,
                          border: `1px solid ${glassBorder}`,
                          color: preset.textSecondary,
                        }}
                      >
                        {ext}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".mid,.midi,.xml,.musicxml,.abc,.txt,.json"
                    className="hidden"
                    onChange={(e) => void handleFileImport(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => void handleDesktopFilePick()}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold shadow-sm transition hover:scale-[1.02] cursor-pointer"
                    style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                  >
                    <Plus className="h-4 w-4" />
                    选择乐谱文件并美化导入
                  </button>
                </div>
              </div>

              {/* ABC Quick Score Editor */}
              <div
                className="flex flex-col rounded-2xl p-5"
                style={{
                  backgroundColor: glassCardBg,
                  border: `1px solid ${glassBorder}`,
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" style={{ color: preset.accent }} />
                    <h3 className="text-sm font-semibold">ABC 快捷乐谱收录 / 创作器</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAbcInput(SAMPLE_ABC_TEMPLATE)}
                    className="text-[11px] underline cursor-pointer"
                    style={{ color: preset.accent }}
                  >
                    重置《绿袖子》示例
                  </button>
                </div>
                <p className="mb-2.5 text-[11px] leading-relaxed" style={{ color: preset.textSecondary }}>
                  直接粘贴网上收集的 ABC 乐谱文本（如 abcnotation.com），即可一键排版美化、保存至曲库并自动演奏！
                </p>
                <textarea
                  value={abcInput}
                  onChange={(e) => setAbcInput(e.target.value)}
                  rows={10}
                  className="flex-1 rounded-xl p-3 font-mono text-xs leading-relaxed outline-none resize-none"
                  style={{
                    backgroundColor: glassControlBg,
                    border: `1px solid ${glassBorder}`,
                    color: preset.textPrimary,
                  }}
                />
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleCreateFromAbc}
                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition hover:scale-[1.02] cursor-pointer"
                    style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    生成美化乐谱并收藏
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

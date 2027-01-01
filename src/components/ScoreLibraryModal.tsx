import React, { useMemo, useRef, useState } from 'react';
import { Score, ScoreCollection } from '../types/music';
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
  const [filterScope, setFilterScope] = useState<string>('all'); // 'all' | 'favorites' | 'custom' | collectionId
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [abcInput, setAbcInput] = useState(SAMPLE_ABC_TEMPLATE);
  const [importStatus, setImportStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [newColName, setNewColName] = useState('');
  const [showNewColForm, setShowNewColForm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredScores = useMemo(() => {
    return allScores.filter((score) => {
      if (filterScope === 'favorites' && !favoriteIds.includes(score.id)) return false;
      if (filterScope === 'custom' && !score.isCustom) return false;
      if (filterScope !== 'all' && filterScope !== 'favorites' && filterScope !== 'custom') {
        const col = collections.find((c) => c.id === filterScope);
        if (col && !col.scoreIds.includes(score.id)) return false;
      }
      if (difficultyFilter !== 'All' && score.difficulty !== difficultyFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${score.title} ${score.subtitle ?? ''} ${score.composer} ${score.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allScores, filterScope, favoriteIds, collections, difficultyFilter, searchQuery]);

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="animate-soft-in relative flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl shadow-2xl"
        style={{
          backgroundColor: preset.surfaceElevated,
          border: `1px solid ${preset.surfaceBorder}`,
          color: preset.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
          style={{ borderBottom: `1px solid ${preset.surfaceBorder}` }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl"
              style={{ backgroundColor: preset.accentSoft, color: preset.accent }}
            >
              <FileMusic className="h-5 w-5" />
            </div>
            <div>
              <h2
                className="text-xl font-bold leading-tight"
                style={{ fontFamily: preset.titleFont }}
              >
                乐谱收藏馆 · Score Atelier
              </h2>
              <p className="text-xs" style={{ color: preset.textMuted }}>
                精选古典典藏乐谱、个人歌单整理，支持导入 MIDI / MusicXML / ABC 并自动美化排版
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="inline-flex rounded-xl p-1"
              style={{ backgroundColor: preset.appBg, border: `1px solid ${preset.surfaceBorder}` }}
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
                浏览与收藏 ({allScores.length})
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
              className="flex h-8 w-8 items-center justify-center rounded-xl transition hover:opacity-80 cursor-pointer"
              style={{ color: preset.textMuted }}
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        {tab === 'browse' ? (
          <div className="flex flex-1 min-h-0 overflow-hidden">
            {/* Left Sidebar: Collections */}
            <div
              className="hidden md:flex w-56 shrink-0 flex-col overflow-y-auto p-4 space-y-1.5"
              style={{
                backgroundColor: preset.appBg,
                borderRight: `1px solid ${preset.surfaceBorder}`,
              }}
            >
              <div className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: preset.textMuted }}>
                乐谱库视图
              </div>
              {[
                { id: 'all', label: '全部曲库', count: allScores.length },
                { id: 'favorites', label: '我喜欢的乐谱', count: favoriteIds.length },
                { id: 'custom', label: '我导入/创作的', count: allScores.filter((s) => s.isCustom).length },
              ].map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setFilterScope(nav.id)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer"
                  style={{
                    backgroundColor: filterScope === nav.id ? preset.accentSoft : 'transparent',
                    color: filterScope === nav.id ? preset.accent : preset.textPrimary,
                  }}
                >
                  <span>{nav.label}</span>
                  <span className="font-mono text-[10.5px] opacity-65">{nav.count}</span>
                </button>
              ))}

              <div className="pt-4 px-2 pb-1 flex items-center justify-between">
                <span className="text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: preset.textMuted }}>
                  主题曲集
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
                <div className="rounded-xl p-2 space-y-1.5" style={{ backgroundColor: preset.surfaceElevated, border: `1px solid ${preset.surfaceBorder}` }}>
                  <input
                    type="text"
                    value={newColName}
                    onChange={(e) => setNewColName(e.target.value)}
                    placeholder="输入曲集名称..."
                    className="w-full rounded-lg px-2 py-1 text-xs outline-none"
                    style={{ backgroundColor: preset.appBg, color: preset.textPrimary }}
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
                    className="w-full rounded-lg py-1 text-[11px] font-semibold cursor-pointer"
                    style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                  >
                    创建曲集
                  </button>
                </div>
              )}

              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setFilterScope(col.id)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer"
                  style={{
                    backgroundColor: filterScope === col.id ? preset.accentSoft : 'transparent',
                    color: filterScope === col.id ? preset.accent : preset.textPrimary,
                  }}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: col.accentColor }} />
                    <span className="truncate">{col.name}</span>
                  </span>
                  <span className="font-mono text-[10.5px] opacity-65">{col.scoreIds.length}</span>
                </button>
              ))}
            </div>

            {/* Main Score Grid */}
            <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
              {/* Search & Difficulty Filter Bar */}
              <div
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3"
                style={{ borderBottom: `1px solid ${preset.surfaceBorder}` }}
              >
                <div
                  className="flex items-center gap-2 rounded-xl px-3 py-1.5 flex-1 max-w-xs"
                  style={{ backgroundColor: preset.appBg, border: `1px solid ${preset.surfaceBorder}` }}
                >
                  <Search className="h-3.5 w-3.5" style={{ color: preset.textMuted }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索曲目、作曲家或技巧标签..."
                    className="w-full bg-transparent text-xs outline-none"
                    style={{ color: preset.textPrimary }}
                  />
                </div>

                <div className="flex items-center gap-1">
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
                          backgroundColor: active ? preset.accent : preset.appBg,
                          color: active ? preset.accentContrast : preset.textSecondary,
                          border: `1px solid ${preset.surfaceBorder}`,
                        }}
                      >
                        {labels[diff]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cards */}
              <div className="flex-1 overflow-y-auto p-5">
                {filteredScores.length === 0 ? (
                  <div className="flex h-48 flex-col items-center justify-center text-center" style={{ color: preset.textMuted }}>
                    <Music2 className="h-8 w-8 mb-2 opacity-40" />
                    <p className="text-sm">当前筛选下还没有乐谱</p>
                    <button
                      type="button"
                      onClick={() => setTab('import')}
                      className="mt-3 rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer"
                      style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                    >
                      立即导入或创作一首乐谱
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredScores.map((score) => {
                      const isActive = score.id === activeScoreId;
                      const isFav = favoriteIds.includes(score.id);
                      return (
                        <div
                          key={score.id}
                          onClick={() => {
                            onSelectScore(score);
                            onClose();
                          }}
                          className="group relative flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 cursor-pointer"
                          style={{
                            backgroundColor: preset.appBg,
                            border: `1.5px solid ${isActive ? preset.accent : preset.surfaceBorder}`,
                            boxShadow: isActive ? `0 0 0 3px ${preset.accentSoft}` : 'none',
                          }}
                        >
                          {/* Artwork Header Strip */}
                          <div className="relative h-24 w-full overflow-hidden">
                            <img
                              src={score.coverArt || './art/hero-atelier.jpg'}
                              alt={score.title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div
                              className="absolute inset-0"
                              style={{
                                background: `linear-gradient(180deg, rgba(0,0,0,0.08) 0%, ${preset.appBg} 98%)`,
                              }}
                            />
                            <div className="absolute top-2.5 left-3 flex items-center gap-1.5">
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md"
                                style={{
                                  backgroundColor: 'rgba(18, 18, 22, 0.62)',
                                  color: '#FFFDF8',
                                }}
                              >
                                {score.grade}
                              </span>
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-mono backdrop-blur-md"
                                style={{
                                  backgroundColor: 'rgba(18, 18, 22, 0.52)',
                                  color: '#F5E8CE',
                                }}
                              >
                                {score.keySignature} · {score.bpm} BPM
                              </span>
                            </div>

                            <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => handleExportJson(score, e)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white/90 backdrop-blur-md hover:bg-black/65 cursor-pointer"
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
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45 backdrop-blur-md hover:bg-black/65 cursor-pointer"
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
                                  className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-rose-300 backdrop-blur-md hover:bg-rose-600 hover:text-white cursor-pointer"
                                  title="删除自定义乐谱"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Card Info */}
                          <div className="flex flex-1 flex-col px-4 pb-3.5 -mt-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3
                                  className="text-base font-bold leading-snug"
                                  style={{ fontFamily: preset.titleFont }}
                                >
                                  {score.title}
                                </h3>
                                <p className="text-[11px]" style={{ color: preset.textSecondary }}>
                                  {score.composer}
                                </p>
                              </div>
                              <span
                                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition group-hover:scale-110"
                                style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                              >
                                <Play className="h-3.5 w-3.5 translate-x-[1px]" />
                              </span>
                            </div>

                            <p
                              className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed"
                              style={{ color: preset.textSecondary }}
                            >
                              {score.description}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 pt-1">
                              <div className="flex flex-wrap gap-1">
                                {score.tags.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-md px-1.5 py-0.5 text-[10px]"
                                    style={{
                                      backgroundColor: preset.surfaceElevated,
                                      color: preset.textMuted,
                                      border: `1px solid ${preset.surfaceBorder}`,
                                    }}
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>

                              {/* Add to current custom collection quick toggle */}
                              {collections.length > 0 && (
                                <select
                                  value=""
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    if (e.target.value) {
                                      onToggleScoreInCollection(e.target.value, score.id);
                                    }
                                  }}
                                  className="rounded-md px-1.5 py-0.5 text-[10px] outline-none cursor-pointer"
                                  style={{
                                    backgroundColor: preset.surfaceElevated,
                                    color: preset.textMuted,
                                    border: `1px solid ${preset.surfaceBorder}`,
                                  }}
                                >
                                  <option value="">+ 加入曲集</option>
                                  {collections.map((c) => (
                                    <option key={c.id} value={c.id}>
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
                    importStatus.type === 'ok' ? 'rgba(44, 140, 104, 0.14)' : 'rgba(217, 67, 98, 0.14)',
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
                  backgroundColor: preset.appBg,
                  border: `2px dashed ${preset.surfaceBorder}`,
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
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: preset.textSecondary }}>
                    将乐谱文件拖放至此，自动识别左右手声部、节拍调号，并用你选择的 Cadenza 预设即时美化显示与自动弹奏。
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2 font-mono text-[11px]">
                    {['.mid / .midi', '.musicxml / .xml', '.abc', '.json'].map((ext) => (
                      <span
                        key={ext}
                        className="rounded-full px-2.5 py-1"
                        style={{
                          backgroundColor: preset.surfaceElevated,
                          border: `1px solid ${preset.surfaceBorder}`,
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
                  backgroundColor: preset.appBg,
                  border: `1px solid ${preset.surfaceBorder}`,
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
                <p className="mb-2.5 text-[11px]" style={{ color: preset.textMuted }}>
                  直接粘贴网上收集的 ABC 乐谱文本（如 abcnotation.com），即可一键排版美化、保存至曲库并自动演奏！
                </p>
                <textarea
                  value={abcInput}
                  onChange={(e) => setAbcInput(e.target.value)}
                  rows={10}
                  className="flex-1 rounded-xl p-3 font-mono text-xs leading-relaxed outline-none resize-none"
                  style={{
                    backgroundColor: preset.surfaceElevated,
                    border: `1px solid ${preset.surfaceBorder}`,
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

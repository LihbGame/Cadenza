export type Hand = 'right' | 'left';

export type Difficulty = 'Beginner' | 'Elementary' | 'Intermediate' | 'Advanced';

export type ScoreCategory =
  | 'Ghibli'
  | 'Anime'
  | 'Cinematic'
  | 'Chinese'
  | 'WorldPop'
  | 'Jazz'
  | 'Baroque'
  | 'Classical'
  | 'Romantic'
  | 'Impressionist'
  | 'Etude'
  | 'Imported'
  | 'Custom';

export interface ScoreNote {
  id: string;
  midi: number;
  startBeat: number; // Quarter-note beats from 0
  durationBeats: number; // Written notation duration in quarter-note beats
  soundDurationBeats?: number; // Extended acoustic sustain duration (when MIDI CC64 pedal holds past note-off)
  hand: Hand;
  isMelody?: boolean; // Explicit lead staff folded into the piano part.
  velocity?: number; // 0.1 - 1.0
  finger?: 1 | 2 | 3 | 4 | 5;
  dynamic?: 'pp' | 'p' | 'mp' | 'mf' | 'f' | 'ff';
  articulation?: 'staccato' | 'accent' | 'tenuto';
  pedal?: 'down' | 'up';
  tie?: boolean;
  lyric?: string;
}

export interface Score {
  id: string;
  title: string;
  subtitle?: string;
  composer: string;
  era?: string;
  category: ScoreCategory;
  difficulty: Difficulty;
  grade: string;
  bpm: number;
  timeSignature: [number, number];
  keySignature: string;
  description: string;
  practiceTips: string[];
  recommendedPreset?: PresetId;
  coverArt?: string;
  tags: string[];
  notes: ScoreNote[];
  totalBeats: number;
  noteCount?: number;
  durationSec?: number;
  isCustom?: boolean;
  createdAt?: number;
}

export type PresetId = 'parchment' | 'nocturne' | 'botanical' | 'sakura' | 'bauhaus';

export type NoteLabelMode = 'none' | 'pitch' | 'solfege' | 'jianpu';

export type NoteheadStyle = 'classic' | 'petal' | 'hand-coded' | 'pitch-rainbow';

export interface BeautifierSettings {
  presetId: PresetId;
  zoom: number;
  measuresPerLine: 'auto' | 2 | 3 | 4;
  showFingerings: boolean;
  noteLabelMode: NoteLabelMode;
  noteheadStyle: NoteheadStyle;
  showDynamics: boolean;
  showMeasureNumbers: boolean;
  showArtworkVignette: boolean;
  showPaperTexture: boolean;
}

export type PianoTimbre =
  | 'concert-grand'
  | 'bright-grand'
  | 'felt-upright'
  | 'warm-salon'
  | 'electric-rhodes'
  | 'music-box';

export type KeyboardRange = '37' | '61' | '88';

export type HandMode = 'both' | 'right' | 'left' | 'accompany-lh' | 'accompany-rh';

export type PerformanceMode = 'expressive' | 'strict';

export type StageLayout = 'split' | 'sheet-focus' | 'waterfall-stage';

export type ActiveNoteSource = 'auto-rh' | 'auto-lh' | 'user' | 'guide' | 'hint';

export interface ActiveNoteVisual {
  midi: number;
  source: ActiveNoteSource;
  velocity: number;
  finger?: number;
  startedAt: number;
}

export interface LoopRange {
  enabled: boolean;
  startMeasure: number; // 1-indexed inclusive
  endMeasure: number; // 1-indexed inclusive
  tempoPyramid: boolean;
  pyramidStartPct: number; // e.g., 65
  pyramidTargetPct: number; // e.g., 100
  pyramidStepPct: number; // e.g., 5
  completedLoops: number;
}

export interface MetronomeConfig {
  enabled: boolean;
  bpm: number;
  beatsPerBar: number;
  subdivision: 1 | 2 | 3 | 4; // Quarter, Eighth, Triplet, Sixteenth
  volume: number;
  syncWithScore: boolean;
}

export interface ScoreCollection {
  id: string;
  name: string;
  description: string;
  scoreIds: string[];
  accentColor: string;
}

export interface PracticeStats {
  totalPracticeSeconds: number;
  notesPlayed: number;
  waitModeHits: number;
  waitModeAttempts: number;
  sightReadingBestStreak: number;
  sightReadingTotalCorrect: number;
  dailyMinutes: Record<string, number>;
  recentScoreIds: string[];
}

export interface TechniqueCard {
  id: string;
  title: string;
  titleEn: string;
  category: 'Posture' | 'Fingering' | 'Rhythm' | 'Sight-Reading' | 'Deliberate Practice' | 'Pedaling';
  summary: string;
  keyPrinciples: string[];
  commonMistake: string;
  proTip: string;
  artwork: string;
  accentColor: string;
  actionLabel: string;
  actionConfig: {
    scoreId?: string;
    openLabTab?: 'metronome' | 'sight-reading' | 'scales' | 'routine';
    tempoPct?: number;
    waitMode?: boolean;
    loopMeasures?: [number, number];
    subdivision?: 1 | 2 | 3 | 4;
    scaleRoot?: number;
    scalePatternId?: string;
  };
}

import { TechniqueCard } from '../types/music';

export const TECHNIQUE_CARDS: TechniqueCard[] = [
  {
    id: 'arm-weight',
    title: '自然手型与手臂重力传导',
    titleEn: 'Curved Posture & Arm-Weight Transfer',
    category: 'Posture',
    summary:
      '真正饱满圆润的钢琴音色并非靠手指“用力砸键”，而是将肩臂的自然重力通过放松的手腕与拱形掌关节顺滑传导至指尖。',
    keyPrinciples: [
      '手指自然弯曲如轻握一只温热茶杯，指掌关节（第一、第三关节）稳固支撑不塌陷。',
      '手腕与琴键大致齐平，弹完强音后手腕立刻微松“卸力”，避免前臂酸胀僵硬。',
      '练习“落滚 (Drop-and-Roll)”：柔和下沉弹下第一个音，顺势将重量滚移到下一个手指。',
    ],
    commonMistake: '手指伸直平拍琴键、或弹奏时肩膀耸起导致音色尖锐干硬。',
    proTip: '试试用慢速弹奏《吉诺佩蒂第一号》：在每个长音落键后感受手腕轻轻“呼吸”放松。',
    artwork: './art/technique-hands.jpg',
    accentColor: '#B87D2E',
    actionLabel: '在《那个夏天》体验柔音控键',
    actionConfig: {
      scoreId: 'ghibli-one-summers-day',
      tempoPct: 80,
    },
  },
  {
    id: 'deliberate-pyramid',
    title: '刻意练习：断点孤立与慢练阶梯',
    titleEn: 'Deliberate Practice & Tempo Pyramid',
    category: 'Deliberate Practice',
    summary:
      '钢琴教育学核心铁律：永远不要为了修正一个小节的失误而从头重弹整首曲子。锁定卡壳的 2–4 小节，用“慢练阶梯”彻底攻克肌肉记忆。',
    keyPrinciples: [
      '“即停即修”法则：一出现错音或卡顿立即停止，分析是识谱、指法还是手腕紧张导致。',
      '设定 A-B 段落循环，在 60%–70% 慢速下连续零失误弹奏 3 遍，再以 +5% 阶梯递增速度。',
      '变节奏攻克法：将均匀的十六分音符改为“长-短”附点节奏练一遍，再反过来“短-长”练一遍。',
    ],
    commonMistake: '每天盲目从头到尾弹 10 遍，结果错的地方被肌肉记忆加深了 10 遍。',
    proTip: '立即为《C大调前奏曲》第 5–8 小节开启 A-B 循环 + 慢练阶梯，每次循环自动平滑提速！',
    artwork: './art/hero-atelier.jpg',
    accentColor: '#2E6E8E',
    actionLabel: '启动 A-B 慢练阶梯实战',
    actionConfig: {
      scoreId: 'bach-prelude-c-full',
      tempoPct: 70,
      loopMeasures: [5, 8],
    },
  },
  {
    id: 'fingering-thumb-under',
    title: '指法编排与穿指跨指法则',
    titleEn: 'Fingering Choreography & Thumb-Under',
    category: 'Fingering',
    summary:
      '固定、符合人体工学的指法是流畅高速弹奏的路线图。尤其是“穿指（大指从 3/4 指下方提前穿过）”决定音阶是否如丝绸般连贯。',
    keyPrinciples: [
      '大指永远“提前准备”：当右手弹到 2 指时，大指已悄悄向掌心内侧预移，而不是最后一刻才猛翻手腕。',
      '黄金规律：短小的大指尽量少落黑键，把黑键交给较长的 2、3、4 指。',
      '一旦确定指法便严格遵守，中途随意更换指法会破坏大脑运动皮层的自动化记忆。',
    ],
    commonMistake: '穿指时肘部大幅向外甩动或手腕剧烈上下颠簸，导致音阶出现明显“重音疙瘩”。',
    proTip: '进入「音阶与和弦实验室」查看大调音阶标准 1-2-3-1-2-3-4-5 指法灯效并跟弹！',
    artwork: './art/technique-hands.jpg',
    accentColor: '#39775F',
    actionLabel: '打开音阶指法实验室',
    actionConfig: {
      openLabTab: 'scales',
      scaleRoot: 0,
      scalePatternId: 'major-scale',
    },
  },
  {
    id: 'hand-independence',
    title: '双手独立与分层协调训练',
    titleEn: 'Hand Independence & Layering Method',
    category: 'Fingering',
    summary:
      '所谓的“双手独立”本质是高阶协同。在双手合奏前，必须让每只手先拥有独立的节奏稳定感与清晰声部意识。',
    keyPrinciples: [
      '先分手练熟：使用底部声部切换，分别练到单手能够稳定跟着节拍器流畅演奏。',
      '伴奏合奏法：让 Cadenza 自动弹奏左手伴奏，你专注演奏右手旋律（随后再互换角色）。',
      '巴洛克复调练习时，刻意听清两只手“谁强谁弱、谁连谁断”的立体对话感。',
    ],
    commonMistake: '单手还不熟就急于双手硬合，导致双手互相拉扯节奏、越弹越焦虑。',
    proTip: '在《G大调小步舞曲》中开启「跟随等待模式」逐步建立左右手默契！',
    artwork: './art/theme-botanical.jpg',
    accentColor: '#C86D4B',
    actionLabel: '进入《小步舞曲》跟随练习',
    actionConfig: {
      scoreId: 'bach-minuet-g',
      tempoPct: 80,
      waitMode: true,
    },
  },
  {
    id: 'metronome-subdivision',
    title: '智能节拍器细分与内在律动',
    titleEn: 'Metronome Subdivisions & Internal Pulse',
    category: 'Rhythm',
    summary:
      '不要把节拍器当成冰冷的监工，而要把它当成韵律校准仪。遇到慢板或三连音时，开启“八分/三连音细分”能让长音不再拖拍抢拍。',
    keyPrinciples: [
      '慢曲必开细分：如《月光奏鸣曲》开启三连音细分，让每一拍内的三个音均匀如钟表齿轮。',
      '二对三复合节奏口诀：将一拍细分为 6 份，右手落 1、4，左手落 1、3、5，默念“Nice cup of tea”。',
      '先跟着节拍器大声数拍并轻拍节奏，再把手放上琴键。',
    ],
    commonMistake: '只听大拍子却忽略长音内部时值，导致休止符和附点节奏总是提前抢进。',
    proTip: '打开「智能细分节拍器」，体验可视化摆锤与四分/八分/三连音/十六分自由切换。',
    artwork: './art/theme-nocturne.jpg',
    accentColor: '#6C62AD',
    actionLabel: '启动智能细分节拍器',
    actionConfig: {
      openLabTab: 'metronome',
      subdivision: 3,
    },
  },
  {
    id: 'sight-reading-chunking',
    title: '视奏心法：提前看谱与音型块识别',
    titleEn: 'Sight-Reading Look-Ahead & Pattern Chunking',
    category: 'Sight-Reading',
    summary:
      '视奏高手从不“逐个字母拼读音符”，而是像阅读整句话一样，将音阶、三度音程、三和弦转位瞬间识别为一个视觉整体。',
    keyPrinciples: [
      '眼睛永远“超前”双手 1–2 拍：像开车看前方路况，而不是死盯车头。',
      '建立“音程锚点”：牢记高音谱表第二线 G4、低音谱表第四线 F3 与中央 C4，其余音按线间距离推算。',
      '视奏时绝不回头重弹：宁可漏掉一个伴奏音，也要保住稳定的节拍向前推进。',
    ],
    commonMistake: '每弹一个音就低头看一次手，抬头后又找不到谱面看到哪一行了。',
    proTip: '每天只需 5 分钟「视奏闪电训练」，快速提升高音/低音谱表瞬时反应速度！',
    artwork: './art/theme-sakura.jpg',
    accentColor: '#CA5B77',
    actionLabel: '开始 5 分钟视奏闪电训练',
    actionConfig: {
      openLabTab: 'sight-reading',
    },
  },
];

// Interactive Scale, Chord & Arpeggio Patterns for the Scale Lab
export interface ScalePattern {
  id: string;
  name: string;
  nameEn: string;
  category: 'Scale' | 'Chord' | 'Arpeggio';
  intervals: number[]; // Semitones relative to root
  rhFingers: Array<1 | 2 | 3 | 4 | 5>;
  lhFingers: Array<1 | 2 | 3 | 4 | 5>;
  playMode: 'sequence' | 'chord';
  tip: string;
}

export const SCALE_PATTERNS: ScalePattern[] = [
  {
    id: 'major-scale',
    name: '自然大调音阶 (1个八度)',
    nameEn: 'Major Scale',
    category: 'Scale',
    intervals: [0, 2, 4, 5, 7, 9, 11, 12],
    rhFingers: [1, 2, 3, 1, 2, 3, 4, 5],
    lhFingers: [5, 4, 3, 2, 1, 3, 2, 1],
    playMode: 'sequence',
    tip: '右手上行在 3 指后大指提前穿指；左手上行在 1 指后 3 指柔和跨指。',
  },
  {
    id: 'natural-minor',
    name: '自然小调音阶',
    nameEn: 'Natural Minor Scale',
    category: 'Scale',
    intervals: [0, 2, 3, 5, 7, 8, 10, 12],
    rhFingers: [1, 2, 3, 1, 2, 3, 4, 5],
    lhFingers: [5, 4, 3, 2, 1, 3, 2, 1],
    playMode: 'sequence',
    tip: '感受降三级、降六级带来的柔和忧郁色彩，保持八个音连贯歌唱。',
  },
  {
    id: 'harmonic-minor',
    name: '和声小调音阶',
    nameEn: 'Harmonic Minor Scale',
    category: 'Scale',
    intervals: [0, 2, 3, 5, 7, 8, 11, 12],
    rhFingers: [1, 2, 3, 1, 2, 3, 4, 5],
    lhFingers: [5, 4, 3, 2, 1, 3, 2, 1],
    playMode: 'sequence',
    tip: '注意第六级到升第七级之间的增二度大跨步，3 指到 4 指需手腕微微顺移放松。',
  },
  {
    id: 'major-pentatonic',
    name: '中国五声音阶 (宫商角徵羽)',
    nameEn: 'Major Pentatonic',
    category: 'Scale',
    intervals: [0, 2, 4, 7, 9, 12],
    rhFingers: [1, 2, 3, 1, 2, 5],
    lhFingers: [5, 4, 3, 2, 1, 1],
    playMode: 'sequence',
    tip: '极富东方诗意与即兴美感，任意组合这些音都能弹出清澈和谐的旋律。',
  },
  {
    id: 'blues-scale',
    name: '布鲁斯蓝调音阶',
    nameEn: 'Blues Scale',
    category: 'Scale',
    intervals: [0, 3, 5, 6, 7, 10, 12],
    rhFingers: [1, 2, 3, 4, 1, 3, 4],
    lhFingers: [5, 3, 2, 1, 3, 2, 1],
    playMode: 'sequence',
    tip: '重点突出降五级蓝调音（Blue Note），带有一点摇摆律动（Swing）更有味道。',
  },
  {
    id: 'major-arpeggio',
    name: '大三和弦琶音 (2个八度上行)',
    nameEn: 'Major Triad Arpeggio',
    category: 'Arpeggio',
    intervals: [0, 4, 7, 12, 16, 19, 24],
    rhFingers: [1, 2, 3, 1, 2, 3, 5],
    lhFingers: [5, 4, 2, 1, 4, 2, 1],
    playMode: 'sequence',
    tip: '琶音的关键是“手腕画水平弧线”顺滑带过，切忌僵硬撑开手掌硬够。',
  },
  {
    id: 'minor-arpeggio',
    name: '小三和弦琶音',
    nameEn: 'Minor Triad Arpeggio',
    category: 'Arpeggio',
    intervals: [0, 3, 7, 12, 15, 19, 24],
    rhFingers: [1, 2, 3, 1, 2, 3, 5],
    lhFingers: [5, 4, 2, 1, 4, 2, 1],
    playMode: 'sequence',
    tip: '常用于浪漫派左手伴奏织体（如贝多芬、肖邦），练习时聆听音浪的连绵起伏。',
  },
  {
    id: 'major-triad',
    name: '大三和弦 (原位)',
    nameEn: 'Major Triad',
    category: 'Chord',
    intervals: [0, 4, 7],
    rhFingers: [1, 3, 5],
    lhFingers: [5, 3, 1],
    playMode: 'chord',
    tip: '三个手指同时整齐触键，感受掌心如穹顶般稳固支撑，音色明亮温暖。',
  },
  {
    id: 'maj7-chord',
    name: '大七和弦 (爵士/印象派色彩)',
    nameEn: 'Major 7th Chord',
    category: 'Chord',
    intervals: [0, 4, 7, 11],
    rhFingers: [1, 2, 3, 5],
    lhFingers: [5, 3, 2, 1],
    playMode: 'chord',
    tip: '萨蒂《吉诺佩蒂》与现代治愈系钢琴的灵魂和声，柔奏时极具梦幻空灵感。',
  },
  {
    id: 'dom7-chord',
    name: '属七和弦 (强烈解决倾向)',
    nameEn: 'Dominant 7th Chord',
    category: 'Chord',
    intervals: [0, 4, 7, 10],
    rhFingers: [1, 2, 3, 5],
    lhFingers: [5, 3, 2, 1],
    playMode: 'chord',
    tip: '内含三全音张力，在古典乐章终止式中最常出现并倾向解决回主和弦。',
  },
];

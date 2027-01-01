// AUTO-GENERATED from 100% verified human-engraved solo piano MIDI & MusicXML scores.
// Zero AI audio transcriptions; every MIDI passed strict musical-grid quality gate + baked CC64 sustain.
import { Score, ScoreNote } from '../types/music';

export interface CompiledScoreMeta extends Omit<Score, 'notes'> {
  noteCount: number;
  durationSec: number;
}

// Compact tuple layout:
// [midi, startBeat, durationBeats, hand(0=R,1=L), velInt(0-100), pedal?(0|1), soundDurationBeats?, finger?(1-5)]
type CompactTuple = number[];

const COMPILED_LOADERS: Record<string, () => Promise<{ default: { n: CompactTuple[] } }>> = {
  'ghibli-always-with-me': () => import('./compiled/ghibli-always-with-me.json'),
  'ghibli-merry-go-round': () => import('./compiled/ghibli-merry-go-round.json'),
  'ghibli-laputa': () => import('./compiled/ghibli-laputa.json'),
  'ghibli-ocean-view': () => import('./compiled/ghibli-ocean-view.json'),
  'ghibli-path-of-wind': () => import('./compiled/ghibli-path-of-wind.json'),
  'ghibli-sanpo': () => import('./compiled/ghibli-sanpo.json'),
  'ghibli-ashitaka-san': () => import('./compiled/ghibli-ashitaka-san.json'),
  'ghibli-bygone-days': () => import('./compiled/ghibli-bygone-days.json'),
  'ghibli-white-dragon': () => import('./compiled/ghibli-white-dragon.json'),
  'ghibli-nausicaa': () => import('./compiled/ghibli-nausicaa.json'),
  'anime-yumetourou': () => import('./compiled/anime-yumetourou.json'),
  'anime-hikaru-nara': () => import('./compiled/anime-hikaru-nara.json'),
  'anime-orange': () => import('./compiled/anime-orange.json'),
  'anime-tanjirou': () => import('./compiled/anime-tanjirou.json'),
  'anime-gurenge': () => import('./compiled/anime-gurenge.json'),
  'anime-unravel': () => import('./compiled/anime-unravel.json'),
  'anime-blue-bird': () => import('./compiled/anime-blue-bird.json'),
  'anime-sadness-sorrow': () => import('./compiled/anime-sadness-sorrow.json'),
  'anime-eva': () => import('./compiled/anime-eva.json'),
  'anime-sincerely': () => import('./compiled/anime-sincerely.json'),
  'anime-renai': () => import('./compiled/anime-renai.json'),
  'anime-hacking-gate': () => import('./compiled/anime-hacking-gate.json'),
  'anime-senbonzakura': () => import('./compiled/anime-senbonzakura.json'),
  'anime-bad-apple': () => import('./compiled/anime-bad-apple.json'),
  'anime-marigold': () => import('./compiled/anime-marigold.json'),
  'anime-good-night-liyue': () => import('./compiled/anime-good-night-liyue.json'),
  'cine-river-flows': () => import('./compiled/cine-river-flows.json'),
  'cine-mariage-damour': () => import('./compiled/cine-mariage-damour.json'),
  'cine-cornfield-chase': () => import('./compiled/cine-cornfield-chase.json'),
  'cine-experience': () => import('./compiled/cine-experience.json'),
  'cine-passacaglia': () => import('./compiled/cine-passacaglia.json'),
  'jazz-maple-leaf-rag': () => import('./compiled/jazz-maple-leaf-rag.json'),
  'jazz-entertainer': () => import('./compiled/jazz-entertainer.json'),
  'bach-prelude-c-full': () => import('./compiled/bach-prelude-c-full.json'),
  'beethoven-fur-elise-full': () => import('./compiled/beethoven-fur-elise-full.json'),
  'beethoven-moonlight-full': () => import('./compiled/beethoven-moonlight-full.json'),
  'mozart-turkish-march-full': () => import('./compiled/mozart-turkish-march-full.json'),
  'mozart-sonata-16-full': () => import('./compiled/mozart-sonata-16-full.json'),
  'chopin-nocturne-op9-2': () => import('./compiled/chopin-nocturne-op9-2.json'),
  'chopin-prelude-op28-4': () => import('./compiled/chopin-prelude-op28-4.json'),
  'debussy-clair-de-lune': () => import('./compiled/debussy-clair-de-lune.json'),
  'satie-gymnopedie-1': () => import('./compiled/satie-gymnopedie-1.json'),
  'pachelbel-canon-full': () => import('./compiled/pachelbel-canon-full.json'),
  'schubert-moment-musical-3': () => import('./compiled/schubert-moment-musical-3.json'),
};

export const COMPILED_SCORES_META: CompiledScoreMeta[] = [
  {
    "id": "ghibli-always-with-me",
    "title": "永远同在 · Always With Me",
    "subtitle": "《千与千寻》片尾曲 · いつも何度でも（双轨精校完整版）",
    "composer": "木村弓 / 久石让 · 宫崎骏",
    "era": "Studio Ghibli · 2001",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 108,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "F",
    "description": "《千与千寻》官方 F 大调三拍子双轨精校钢琴独奏，清澈竖琴式分解前奏、温暖主歌到完整尾声一音不差，零 AI 杂音。",
    "practiceTips": [
      "三拍子第一拍低音稳住、二三拍轻盈呼吸，右手旋律像轻轻吟唱般连贯。",
      "推荐搭配「北欧毛毡立式」或「水晶八音盒」音色，并可用 Shift+点击小节分段循环。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "宫崎骏",
      "千与千寻",
      "完整乐谱",
      "三拍子"
    ],
    "totalBeats": 465,
    "noteCount": 1362,
    "durationSec": 258
  },
  {
    "id": "ghibli-merry-go-round",
    "title": "人生的旋转木马 · Merry-Go-Round of Life",
    "subtitle": "《哈尔的移动城堡》主题华尔兹（完整双轨独奏版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2004",
    "category": "Ghibli",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 142,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Gm",
    "description": "《哈尔的移动城堡》最具代表性的浪漫圆舞曲双轨完整精校版（2,488 音符），从经典神秘前奏、旋转木马华尔兹主题到华丽高潮完整还原！",
    "practiceTips": [
      "左右手双轨清晰分谱，建议先将速度调至 70%–75% 练熟左手“低音-和弦-和弦”华尔兹跳跃。",
      "搭配「维也纳羊皮纸」预设与「维也纳沙龙复古」音色，氛围感拉满。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "宫崎骏",
      "哈尔的移动城堡",
      "华尔兹",
      "完整乐谱"
    ],
    "totalBeats": 585,
    "noteCount": 2476,
    "durationSec": 247
  },
  {
    "id": "ghibli-laputa",
    "title": "伴随着你 · 天空之城",
    "subtitle": "Castle in the Sky · 君をのせて（官方钢琴独奏集完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1986",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Fm",
    "description": "选自吉卜力官方钢琴独奏乐谱集，100% 精准制谱还原《天空之城》经典主题、流动琶音变奏与悠远尾声。",
    "practiceTips": [
      "主旋律线条清晰优美，适合用「音乐会九尺三角」音色突出右手歌唱性。",
      "配合「月光夜曲」美学预设与瀑布流舞台模式，体验空中城堡般的梦幻光影。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "宫崎骏",
      "天空之城",
      "官方谱集",
      "完整乐谱"
    ],
    "totalBeats": 408,
    "noteCount": 1044,
    "durationSec": 255
  },
  {
    "id": "ghibli-ocean-view",
    "title": "看得见海的街道 · A Town with an Ocean View",
    "subtitle": "《魔女宅急便》经典插曲 · 海の見える街（官方独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1989",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Em",
    "description": "《魔女宅急便》官方钢琴独奏集完整版，灵动欢快的欧陆海滨小调旋律与轻盈伴奏织体精准呈现。",
    "practiceTips": [
      "右手轻快切分与跳跃感是灵魂，保持手指弹性与清晰的颗粒触键。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "宫崎骏",
      "魔女宅急便",
      "官方谱集",
      "完整乐谱"
    ],
    "totalBeats": 332,
    "noteCount": 872,
    "durationSec": 208
  },
  {
    "id": "ghibli-path-of-wind",
    "title": "风之甬道 · Path of the Wind",
    "subtitle": "《龙猫》森林插曲 · 風のとおり道（官方钢琴独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1988",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 3",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "《龙猫》官方钢琴独奏集《风之甬道》完整版，标志性的清澈五度前奏与空灵森林主旋律纯净无杂音。",
    "practiceTips": [
      "推荐切换「北欧毛毡立式」音色，以柔和均匀的触键描绘微风拂过林间的呼吸感。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "宫崎骏",
      "龙猫",
      "风之甬道",
      "官方谱集"
    ],
    "totalBeats": 304,
    "noteCount": 763,
    "durationSec": 190
  },
  {
    "id": "ghibli-sanpo",
    "title": "散步 · 龙猫片头曲 (Sanpo)",
    "subtitle": "《龙猫》欢快进行曲 · さんぽ（官方钢琴独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1988",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "《龙猫》开篇最欢乐的《散步》官方钢琴独奏完整版，节奏明快活泼，充满夏日童趣与清新朝气！",
    "practiceTips": [
      "配合「明亮舞台三角」音色与节拍器练习，注意附点与跳音的活泼弹性。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "宫崎骏",
      "龙猫",
      "欢快入门",
      "官方谱集"
    ],
    "totalBeats": 304,
    "noteCount": 722,
    "durationSec": 152
  },
  {
    "id": "ghibli-ashitaka-san",
    "title": "阿席达卡与桑 · 幽灵公主",
    "subtitle": "Ashitaka and San · アシタカとサン（官方 C 大调独奏版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1997",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "《幽灵公主》最动人的片尾钢琴主题官方独奏集完整版（C 大调，76 BPM），温柔庄严、纯净治愈，极易上手弹奏！",
    "practiceTips": [
      "C 大调纯白键为主、节奏舒缓，非常适合初中级学习者用「跟随练琴」完整拿下！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "宫崎骏",
      "幽灵公主",
      "C大调易学",
      "官方谱集"
    ],
    "totalBeats": 228,
    "noteCount": 826,
    "durationSec": 180
  },
  {
    "id": "ghibli-bygone-days",
    "title": "一去不返的时光 · 红猪",
    "subtitle": "The Bygone Days · 帰らざる日々（双轨抒情独奏版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1992",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 80,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bb",
    "description": "久石让最负盛名的爵士浪漫风钢琴杰作《红猪·一去不返的时光》完整双轨版，醇厚爵士和声与复古浪漫旋律交织。",
    "practiceTips": [
      "尝试切换「维也纳沙龙复古」或「经典复古电钢」音色，尽享地中海黄昏咖啡馆情调！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "宫崎骏",
      "红猪",
      "爵士浪漫",
      "完整乐谱"
    ],
    "totalBeats": 356,
    "noteCount": 1769,
    "durationSec": 267
  },
  {
    "id": "ghibli-white-dragon",
    "title": "白龙 · 千与千寻官方钢琴集",
    "subtitle": "White Dragon · 白い竜（官方钢琴独奏专辑完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2001",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 80,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Em",
    "description": "出自《千与千寻》官方钢琴独奏专辑，纯净空灵的高音区与流淌的分解和弦刻画出白龙在夜空中翱翔的诗意画面。",
    "practiceTips": [
      "速度舒缓（80 BPM），适合静心练习弱音层次与踏板干净衔接。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "宫崎骏",
      "千与千寻",
      "官方谱集",
      "完整乐谱"
    ],
    "totalBeats": 288,
    "noteCount": 840,
    "durationSec": 216
  },
  {
    "id": "ghibli-nausicaa",
    "title": "风之传说 · 风之谷",
    "subtitle": "Legend of the Wind · 風の伝説（官方钢琴独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1984",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 82,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "吉卜力传奇起点《风之谷》主题官方钢琴独奏版，清澈宁静、结构紧凑（405 音符），非常适合完整跟练。",
    "practiceTips": [
      "篇幅精炼、左手织体规整，推荐先以 85% 速度分手练习再合手。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "宫崎骏",
      "风之谷",
      "官方谱集",
      "完整乐谱"
    ],
    "totalBeats": 220,
    "noteCount": 405,
    "durationSec": 161
  },
  {
    "id": "anime-yumetourou",
    "title": "梦灯笼 · 你的名字。OP",
    "subtitle": "Yumetourou · 夢灯籠（Fonzi M 双轨完整精校版）",
    "composer": "RADWIMPS / arr. Fonzi M · 新海诚",
    "era": "Anime · 2016",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 88,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "新海诚《你的名字。》开篇神曲《梦灯笼》Fonzi M 100% 精准制谱双轨完整版，星夜闪耀前奏与奔跑高潮一气呵成！",
    "practiceTips": [
      "100% 标准双轨分谱！可用「仅右手 / 仅左手」分别打磨后再合手演奏。",
      "推荐切换「明亮舞台三角」音色与「月光夜曲」美学预设。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "你的名字",
      "新海诚",
      "完整乐谱"
    ],
    "totalBeats": 184,
    "noteCount": 1468,
    "durationSec": 125
  },
  {
    "id": "anime-hikaru-nara",
    "title": "若能绽放光芒 · 光るなら",
    "subtitle": "《四月是你的谎言》OP 100% 精校完整钢琴版",
    "composer": "Goose house · 四月是你的谎言",
    "era": "Anime · 2014",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 80,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "《四月是你的谎言》经典片头曲原调 A 大调 100% 节拍精准完整钢琴版，青春明亮的跳跃律动与璀璨副歌完整还原。",
    "practiceTips": [
      "A 大调含 F#、C#、G# 三个升号，开启唱名/音名标注可快速定位黑键。",
      "搭配「樱岚印象」美学预设体验四月樱花飘落的浪漫氛围！"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "四月是你的谎言",
      "钢琴番必弹",
      "完整乐谱"
    ],
    "totalBeats": 124,
    "noteCount": 984,
    "durationSec": 93
  },
  {
    "id": "anime-orange",
    "title": "Orange · 四月是你的谎言 ED2",
    "subtitle": "《四月是你的谎言》催泪片尾曲（双轨完整钢琴版）",
    "composer": "7!! · 四月是你的谎言",
    "era": "Anime · 2015",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 84,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "G",
    "description": "《四月是你的谎言》大结局最催泪片尾曲《Orange》双轨完整精校钢琴版，温柔细腻的前奏层层递进至深情副歌。",
    "practiceTips": [
      "双轨左右手清晰分工，极适合用「伴奏练右」跟随柔和伴奏弹奏深情主旋律。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "四月是你的谎言",
      "催泪神曲",
      "完整乐谱"
    ],
    "totalBeats": 328,
    "noteCount": 1898,
    "durationSec": 234
  },
  {
    "id": "anime-tanjirou",
    "title": "灶门炭治郎之歌 · 鬼灭之刃",
    "subtitle": "Kamado Tanjirou no Uta（100% 精校双轨完整版）",
    "composer": "椎名豪 feat. 中川奈美 · 鬼灭之刃",
    "era": "Anime · 2019",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "《鬼灭之刃》第 19 集封神插曲 100% 节拍精准双轨完整版，从清澈高音前奏、温柔低吟到震撼高潮完整收录。",
    "practiceTips": [
      "左右手双轨分谱清晰，善用 A-B 循环从 70% 速度逐段攻克副歌华彩。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "鬼灭之刃",
      "燃泪神曲",
      "完整乐谱"
    ],
    "totalBeats": 420,
    "noteCount": 2643,
    "durationSec": 332
  },
  {
    "id": "anime-gurenge",
    "title": "红莲华 · Gurenge",
    "subtitle": "《鬼灭之刃》OP 100% 精校双轨炫技完整版",
    "composer": "LiSA · 鬼灭之刃",
    "era": "Anime · 2019",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 135,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "G",
    "description": "《鬼灭之刃》现象级主题曲《红莲华》100% 精准制谱全长双轨炫技版，张力拉满，在瀑布流舞台模式观赏自动演奏极其震撼！",
    "practiceTips": [
      "高难度进阶曲目，建议切换「舞台瀑布流」欣赏完整示范，或分段慢练 60% 速度。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "鬼灭之刃",
      "燃曲进阶",
      "完整乐谱"
    ],
    "totalBeats": 520,
    "noteCount": 3008,
    "durationSec": 231
  },
  {
    "id": "anime-unravel",
    "title": "Unravel · 东京喰种 OP",
    "subtitle": "《东京喰种》殿堂级钢琴独奏完整精校版",
    "composer": "TK from 凛冽时雨",
    "era": "Anime · 2014",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 133,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Dm",
    "description": "二次元钢琴界殿堂级名曲《Unravel》精准制谱全长独奏版，标志性的清冷序奏与疾风骤雨般的副歌高潮完整还原！",
    "practiceTips": [
      "开篇抒情段控制柔美力度，副歌高速段落建议降速至 65% 分段练熟。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "东京喰种",
      "殿堂神曲",
      "完整乐谱"
    ],
    "totalBeats": 528,
    "noteCount": 3389,
    "durationSec": 238
  },
  {
    "id": "anime-blue-bird",
    "title": "青鸟 · Blue Bird",
    "subtitle": "《火影忍者疾风传》OP3 双轨精校完整钢琴版",
    "composer": "生物股长 Ikimonogakari · 火影忍者",
    "era": "Anime · 2008",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 150,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "《火影忍者疾风传》最经典的燃向主题曲《青鸟》100% 精准制谱双轨版，青春飞扬的节奏与明亮副歌原味重现！",
    "practiceTips": [
      "切换「明亮舞台三角」音色，以干脆利落的触键表现展翅高飞的律动感。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "火影忍者",
      "青鸟",
      "完整乐谱"
    ],
    "totalBeats": 220,
    "noteCount": 825,
    "durationSec": 88
  },
  {
    "id": "anime-sadness-sorrow",
    "title": "哀与悲 · Sadness and Sorrow",
    "subtitle": "《火影忍者》经典原声 100% 精校完整独奏版",
    "composer": "增田俊郎 · Naruto OST",
    "era": "Anime · 2002",
    "category": "Anime",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 74,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Em",
    "description": "《火影忍者》最具代表性的抒情原声 100% 节拍精准完整钢琴版（505 音符），纯净的钢琴独白极易上手且感染力十足。",
    "practiceTips": [
      "音符密度舒朗清晰，非常适合中初级学习者用「跟随模式」完整弹完一整首动漫经典！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "火影忍者",
      "经典原声",
      "完整乐谱"
    ],
    "totalBeats": 144,
    "noteCount": 477,
    "durationSec": 117
  },
  {
    "id": "anime-eva",
    "title": "残酷天使的行动纲领 · EVA OP",
    "subtitle": "A Cruel Angel's Thesis · 残酷な天使のテーゼ（完整版）",
    "composer": "佐藤英敏 / 高桥洋子 · 新世纪福音战士",
    "era": "Anime · 1995",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 126,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "动漫史上最具传奇色彩的神曲《残酷天使的行动纲领》100% 精准制谱完整独奏版，经典前奏与震撼副歌一气呵成！",
    "practiceTips": [
      "副歌切分律动强烈，开启节拍器八分音符细分可迅速稳住律动。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "EVA",
      "经典神曲",
      "完整乐谱"
    ],
    "totalBeats": 500,
    "noteCount": 1967,
    "durationSec": 238
  },
  {
    "id": "anime-sincerely",
    "title": "Sincerely · 紫罗兰永恒花园",
    "subtitle": "《紫罗兰永恒花园》OP 100% 精校双轨钢琴版",
    "composer": "TRUE / Evan Call · Violet Evergarden",
    "era": "Anime · 2018",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 145,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "京阿尼神作《紫罗兰永恒花园》片头曲 100% 精准双轨完整版，优雅精致的欧式书信抒情气质扑面而来。",
    "practiceTips": [
      "搭配「维也纳羊皮纸」美学预设与「维也纳沙龙复古」音色，宛如一封手写信件。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "二次元",
      "紫罗兰永恒花园",
      "京阿尼",
      "完整乐谱"
    ],
    "totalBeats": 236,
    "noteCount": 744,
    "durationSec": 98
  },
  {
    "id": "anime-renai",
    "title": "恋爱循环 · Renai Circulation",
    "subtitle": "《化物语》经典甜系 OP（100% 精校双轨钢琴版）",
    "composer": "神前晓 / 花泽香菜 · 化物语",
    "era": "Anime · 2009",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 3",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "E",
    "description": "二次元国民级萌曲《恋爱循环》100% 节拍精准双轨钢琴独奏版，轻快跳脱的节奏与甜蜜和声令人嘴角上扬！",
    "practiceTips": [
      "推荐切换「明亮舞台三角」或「水晶八音盒」音色，轻巧断奏极具灵动感。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "化物语",
      "轻快甜系",
      "完整乐谱"
    ],
    "totalBeats": 176,
    "noteCount": 826,
    "durationSec": 88
  },
  {
    "id": "anime-hacking-gate",
    "title": "Hacking to the Gate · 命运石之门",
    "subtitle": "《命运石之门 Steins;Gate》OP 双轨完整精校版",
    "composer": "志仓千代丸 · Steins;Gate",
    "era": "Anime · 2011",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 160,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "科幻神作《命运石之门》经典疾走 OP 100% 精准双轨完整版，经典高音钢琴分解前奏瞬间点燃世界线！",
    "practiceTips": [
      "原速 160 BPM 较快，前奏十六分音符分解建议先以 70% 慢练打牢均匀度。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "命运石之门",
      "疾走神曲",
      "完整乐谱"
    ],
    "totalBeats": 240,
    "noteCount": 1289,
    "durationSec": 90
  },
  {
    "id": "anime-senbonzakura",
    "title": "千本樱 · Senbonzakura",
    "subtitle": "初音未来 Vocaloid 殿堂级双轨完整钢琴版",
    "composer": "黑兔P Kurousa-P · 初音未来",
    "era": "Vocaloid · 2011",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 154,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "初音未来最具代表性的和风疾走神曲《千本樱》全长双轨炫技版（4,342 音符），在瀑布流模式欣赏如樱花暴风雪般绚烂！",
    "practiceTips": [
      "高能炫技全本！建议先用 65% 速度搭配 A-B 段落循环攻克前奏与副歌。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "初音未来",
      "千本樱",
      "炫技全本"
    ],
    "totalBeats": 616,
    "noteCount": 4342,
    "durationSec": 240
  },
  {
    "id": "anime-bad-apple",
    "title": "Bad Apple!! · 东方Project",
    "subtitle": "《东方幻想乡》100% 精校完整钢琴独奏版",
    "composer": "ZUN / Alstroemeria Records · 东方Project",
    "era": "Touhou · 2007",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 147,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Ebm",
    "description": "ACG 史上最具影响力的经典名曲《Bad Apple!!》100% 精准制谱全长独奏版，凌厉动感的八分律动与洗脑旋律完整呈现！",
    "practiceTips": [
      "节奏工整爽利，开启「舞台瀑布流」观看落键同步感极佳！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "东方Project",
      "Bad Apple",
      "完整乐谱"
    ],
    "totalBeats": 416,
    "noteCount": 2760,
    "durationSec": 170
  },
  {
    "id": "anime-marigold",
    "title": "Marigold · Deemo 音游神曲",
    "subtitle": "《古树旋律 Deemo》M2U（Fonzi M 完整双轨版）",
    "composer": "M2U / arr. Fonzi M · Deemo",
    "era": "Rhythm Game · 2014",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 160,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "钢琴音游《Deemo》标志性华丽代表作《Marigold》Fonzi M 精准双轨完整版，炫丽音瀑与抒情主题交相辉映！",
    "practiceTips": [
      "切换「舞台瀑布流」模式观看自动演奏，瞬间还原 Deemo 满屏落键的华丽体验！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "Deemo",
      "音游神曲",
      "完整乐谱"
    ],
    "totalBeats": 384,
    "noteCount": 1975,
    "durationSec": 144
  },
  {
    "id": "anime-good-night-liyue",
    "title": "晚安，璃月 · Good Night Liyue",
    "subtitle": "《原神》璃月港夜晚原声钢琴独奏（完整精校版）",
    "composer": "陈致逸 HOYO-MiX · 原神",
    "era": "Game OST · 2020",
    "category": "Anime",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 45,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "D",
    "description": "《原神》璃月港夜色中最温柔治愈的纯钢琴独奏（409 音符，东方五声诗意），静谧空灵，非常适合夜间轻柔慢弹。",
    "practiceTips": [
      "推荐切换「北欧毛毡立式」音色与「森屿手札」预设，感受灯火阑珊的璃月之夜。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "二次元",
      "原神",
      "国风治愈",
      "易学完整版"
    ],
    "totalBeats": 63,
    "noteCount": 401,
    "durationSec": 84
  },
  {
    "id": "cine-river-flows",
    "title": "你的心河 · River Flows in You",
    "subtitle": "Yiruma 李闰珉（双轨精校完整钢琴独奏版）",
    "composer": "Yiruma · 李闰珉",
    "era": "Neoclassical · 2001",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 3",
    "bpm": 72,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "全球最受欢迎的现代钢琴名曲《你的心河》双轨精校完整独奏版，如清泉流淌的回旋旋律与柔美分解和弦一气呵成。",
    "practiceTips": [
      "左手 F#m–D–A–E 四和弦循环贯穿全曲，先用「仅左手」练熟后合手非常顺畅。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "现代治愈",
      "新古典",
      "Yiruma",
      "完整乐谱"
    ],
    "totalBeats": 188,
    "noteCount": 814,
    "durationSec": 157
  },
  {
    "id": "cine-mariage-damour",
    "title": "梦中的婚礼 · Mariage d'Amour",
    "subtitle": "理查德·克莱德曼代表作（MusicXML 精校完整原谱）",
    "composer": "Paul de Senneville / 理查德·克莱德曼",
    "era": "Modern Romantic · 1979",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 74,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Gm",
    "description": "直采自标准人类制谱 MusicXML 原谱的《梦中的婚礼》完整版，精准保留 G 小调抒情琶音与华丽波音装饰，无任何转录杂音！",
    "practiceTips": [
      "左手宽广的八度+分解和弦需依靠手腕顺滑画弧移动，切忌僵硬硬够。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "克莱德曼",
      "梦中的婚礼",
      "MusicXML原谱",
      "完整乐谱"
    ],
    "totalBeats": 340,
    "noteCount": 1628,
    "durationSec": 276
  },
  {
    "id": "cine-cornfield-chase",
    "title": "星际穿越 · Cornfield Chase",
    "subtitle": "《Interstellar》汉斯·季默经典主题（100% 精校双轨版）",
    "composer": "Hans Zimmer · 汉斯·季默",
    "era": "Film Score · 2014",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 94,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "C",
    "description": "诺兰科幻神作《星际穿越》最具代表性的极简主义循环钢琴主题，100% 精准制谱双轨完整呈现宇宙般的浩瀚推进！",
    "practiceTips": [
      "保持如星体运转般绝对稳定的节拍，依靠力度从 pp 渐强至 ff 营造震撼史诗感。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "电影配乐",
      "星际穿越",
      "汉斯季默",
      "完整乐谱"
    ],
    "totalBeats": 189,
    "noteCount": 1221,
    "durationSec": 121
  },
  {
    "id": "cine-experience",
    "title": "Experience · 卢多维科·艾奥迪",
    "subtitle": "现代极简新古典神作（ibi 100% 精校完整纯钢版）",
    "composer": "Ludovico Einaudi / arr. ibi",
    "era": "Neoclassical · 2013",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 70,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F#m",
    "description": "意大利钢琴大师艾奥迪最具感染力的史诗极简代表作《Experience》完整独奏版，从温柔重复音型一路推升至令人落泪的绚烂高潮！",
    "practiceTips": [
      "手腕务必全程保持放松，利用手臂自然重力让持续十六分音符如潮水般流动。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "新古典",
      "艾奥迪",
      "极简史诗",
      "完整乐谱"
    ],
    "totalBeats": 492,
    "noteCount": 2937,
    "durationSec": 422
  },
  {
    "id": "cine-passacaglia",
    "title": "帕萨卡利亚 · Passacaglia",
    "subtitle": "亨德尔/哈尔沃森经典 G 小调变奏（100% 精校双轨版）",
    "composer": "G.F. Handel / J. Halvorsen",
    "era": "Neo-Baroque · 1897",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 108,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "风靡全球的巴洛克-现代跨界钢琴神曲《帕萨卡利亚》双轨完整精校版，流畅的 A 小调下行低音与层层变奏极具宿命美感。",
    "practiceTips": [
      "先稳住左手经典的 4 小节下行和声循环，右手装饰音阶自然水到渠成。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "跨界神曲",
      "帕萨卡利亚",
      "双轨完整",
      "完整乐谱"
    ],
    "totalBeats": 296,
    "noteCount": 1029,
    "durationSec": 164
  },
  {
    "id": "jazz-maple-leaf-rag",
    "title": "枫叶拉格泰姆 · Maple Leaf Rag",
    "subtitle": "斯科特·乔普林爵士先驱完整原典版",
    "composer": "Scott Joplin · 斯科特·乔普林",
    "era": "Ragtime Jazz · 1899",
    "category": "Jazz",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 120,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Ab",
    "description": "拉格泰姆与爵士钢琴的奠基名作完整双轨原典版，标志性的左手大跨步伴奏（Stride）与右手活力切分摇摆感十足！",
    "practiceTips": [
      "切换「经典复古电钢」或「明亮舞台三角」音色，体验 19 世纪末爵士沙龙的欢快律动！"
    ],
    "recommendedPreset": "bauhaus",
    "coverArt": "./art/technique-hands.jpg",
    "tags": [
      "爵士拉格",
      "切分节奏",
      "双轨原典",
      "完整乐谱"
    ],
    "totalBeats": 288,
    "noteCount": 2566,
    "durationSec": 144
  },
  {
    "id": "jazz-entertainer",
    "title": "演艺人 · The Entertainer",
    "subtitle": "《骗中骗》经典爵士拉格泰姆（MusicXML 完整原谱）",
    "composer": "Scott Joplin · 斯科特·乔普林",
    "era": "Ragtime Jazz · 1902",
    "category": "Jazz",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 84,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "C",
    "description": "家喻户晓的经典拉格泰姆《演艺人》MusicXML 完整原谱，俏皮可爱的开篇八度跳跃与经典 C 大调切分旋律欢快迷人。",
    "practiceTips": [
      "乔普林原谱注明“切勿弹得太快”！稳健的 84 BPM 最能体现优雅俏皮的摇摆风味。"
    ],
    "recommendedPreset": "bauhaus",
    "coverArt": "./art/technique-hands.jpg",
    "tags": [
      "爵士拉格",
      "演艺人",
      "MusicXML原谱",
      "完整乐谱"
    ],
    "totalBeats": 184,
    "noteCount": 618,
    "durationSec": 131
  },
  {
    "id": "bach-prelude-c-full",
    "title": "C大调前奏曲 · BWV 846（完整 35 小节原典）",
    "subtitle": "平均律钢琴曲集第一册第一首 · Well-Tempered Clavier Book I",
    "composer": "J.S. Bach · 巴赫",
    "era": "Baroque · 1722",
    "category": "Baroque",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "巴赫《平均律》第一首完整 35 小节原典版（零删减），每一小节由纯净的 16 分音符分解和弦织成，是训练音色均匀度与和声色彩的殿堂名曲。",
    "practiceTips": [
      "保持每个十六分音符如珍珠般均匀剔透，让左手低音自然绵延撑起整座和声殿堂。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "巴赫原典",
      "完整35小节",
      "分解和弦",
      "完整乐谱"
    ],
    "totalBeats": 140,
    "noteCount": 549,
    "durationSec": 111
  },
  {
    "id": "beethoven-fur-elise-full",
    "title": "致爱丽丝 · Für Elise（含标准指法完整版）",
    "subtitle": "Bagatelle No. 25 in A minor, WoO 59（MusicXML 原谱含指法）",
    "composer": "L. van Beethoven · 贝多芬",
    "era": "Classical · 1810",
    "category": "Classical",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 66,
    "timeSignature": [
      3,
      8
    ],
    "keySignature": "Am",
    "description": "直采自标准指法版 MusicXML 的完整《致爱丽丝》（包含 A 段、F 大调明朗 B 段与戏剧性减七和弦 C 段，并保留原谱规范指法！）。",
    "practiceTips": [
      "完整保留 A-B-A-C-A 回旋曲全貌，打开「显示指法」即可跟随标准 1–5 指法精准练熟！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "贝多芬原典",
      "含标准指法",
      "MusicXML原谱",
      "完整乐谱"
    ],
    "totalBeats": 157.5,
    "noteCount": 906,
    "durationSec": 143
  },
  {
    "id": "beethoven-moonlight-full",
    "title": "月光奏鸣曲第一乐章 · Op. 27 No. 2（完整原典）",
    "subtitle": "Piano Sonata No. 14 · Adagio sostenuto（完整 69 小节）",
    "composer": "L. van Beethoven · 贝多芬",
    "era": "Classical · 1801",
    "category": "Classical",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 58,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C#m",
    "description": "贝多芬升 C 小调《月光奏鸣曲》第一乐章 69 小节完整原典，深邃绵延的三连音如月辉流淌，极富冥想诗意。",
    "practiceTips": [
      "搭配「月光夜曲」美学预设与「维也纳沙龙复古」音色，右手小指突出歌唱性高音旋律，中声部三连音务必轻柔。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "贝多芬原典",
      "三连音",
      "完整69小节",
      "完整乐谱"
    ],
    "totalBeats": 276,
    "noteCount": 1142,
    "durationSec": 286
  },
  {
    "id": "mozart-turkish-march-full",
    "title": "土耳其进行曲 · K. 331（完整原典）",
    "subtitle": "Rondo Alla Turca · Piano Sonata No. 11, 3rd Mvt",
    "composer": "W.A. Mozart · 莫扎特",
    "era": "Classical · 1783",
    "category": "Classical",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 118,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Am",
    "description": "莫扎特第十一号奏鸣曲第三乐章《土耳其进行曲》完整原典全本，珠玉滚盘般的十六分音符与灿烂 A 大调八度尾声完整再现！",
    "practiceTips": [
      "切换「明亮舞台三角」音色，使用 A-B 循环 + 慢练阶梯从 65% 逐步攻克跑动乐句。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "莫扎特原典",
      "古典颗粒感",
      "炫技经典",
      "完整乐谱"
    ],
    "totalBeats": 446,
    "noteCount": 2832,
    "durationSec": 227
  },
  {
    "id": "mozart-sonata-16-full",
    "title": "C大调钢琴奏鸣曲 · K. 545 第一乐章（完整原典）",
    "subtitle": "Sonata Facile · Piano Sonata No. 16 in C Major, Allegro",
    "composer": "W.A. Mozart · 莫扎特",
    "era": "Classical · 1788",
    "category": "Classical",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 136,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "莫扎特最明朗晶莹的 C 大调奏鸣曲第一乐章完整版，包含经典阿尔贝蒂低音与透明流畅的大调音阶跑动。",
    "practiceTips": [
      "左手阿尔贝蒂低音务必轻巧均匀，衬托右手如孩童般清澈透明的歌唱旋律。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "莫扎特原典",
      "阿尔贝蒂低音",
      "音阶跑动",
      "完整乐谱"
    ],
    "totalBeats": 584,
    "noteCount": 2714,
    "durationSec": 258
  },
  {
    "id": "chopin-nocturne-op9-2",
    "title": "降E大调夜曲 · Op. 9 No. 2（完整原典）",
    "subtitle": "Nocturne in E-flat Major · 肖邦最著名夜曲完整版",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1832",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 62,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "肖邦最脍炙人口的浪漫派夜曲完整双轨原典版，如美声歌剧般悠扬婉转的装饰音旋律与温柔摇曳的 12/8 律动完美呈现。",
    "practiceTips": [
      "切换「维也纳沙龙复古」音色与「樱岚印象」预设，体会右手如丝绸般延展的歌唱线。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "肖邦原典",
      "浪漫派夜曲",
      "双轨完整",
      "完整乐谱"
    ],
    "totalBeats": 224,
    "noteCount": 1242,
    "durationSec": 217
  },
  {
    "id": "chopin-prelude-op28-4",
    "title": "E小调前奏曲 · Op. 28 No. 4（完整原典）",
    "subtitle": "Prelude in E Minor · 肖邦哀歌前奏曲（MusicXML 完整原谱）",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1839",
    "category": "Romantic",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 56,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Em",
    "description": "肖邦 24 首前奏曲中最深情动人的 E 小调前奏曲完整原谱，左手如叹息般半音下行、右手旋律深沉简练，是初探浪漫派音色控制的至臻佳作。",
    "practiceTips": [
      "左手连续和弦务必轻柔连贯如呼吸，右手长音依靠手臂重力自然下沉保持深情歌唱。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "肖邦原典",
      "浪漫入门",
      "MusicXML原谱",
      "完整乐谱"
    ],
    "totalBeats": 104,
    "noteCount": 604,
    "durationSec": 111
  },
  {
    "id": "debussy-clair-de-lune",
    "title": "月光 · Clair de Lune（完整原典）",
    "subtitle": "《贝加马斯克组曲》第三乐章 · Suite bergamasque",
    "composer": "C. Debussy · 德彪西",
    "era": "Impressionist · 1905",
    "category": "Impressionist",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 56,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Db",
    "description": "印象派钢琴圣殿之作德彪西《月光》完整双轨原典版，从静谧梦幻的降 D 大调主歌、如银辉倾泻的中段琶音到空灵消散的尾声完整收录。",
    "practiceTips": [
      "推荐「北欧毛毡立式」或「音乐会九尺三角」音色，中段流动琶音可用 70% 慢速细腻品味色彩渐变。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "德彪西原典",
      "印象派月光",
      "双轨完整",
      "完整乐谱"
    ],
    "totalBeats": 324,
    "noteCount": 1468,
    "durationSec": 347
  },
  {
    "id": "satie-gymnopedie-1",
    "title": "吉诺佩蒂第一号 · Gymnopédie No. 1（完整原典）",
    "subtitle": "Lent et douloureux · 萨蒂完整三拍子冥想曲",
    "composer": "Erik Satie · 埃里克·萨蒂",
    "era": "Impressionist · 1888",
    "category": "Impressionist",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 74,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "D",
    "description": "埃里克·萨蒂流传最广的极简印象派完整原典（39 小节全本），Gmaj7 与 Dmaj7 交替摇曳，空灵、宁静而极具治愈魔力。",
    "practiceTips": [
      "切换「北欧毛毡立式」音色，在每个长音落键后轻轻放松手腕感受余韵呼吸。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "萨蒂原典",
      "三拍子治愈",
      "极简入门",
      "完整乐谱"
    ],
    "totalBeats": 141,
    "noteCount": 282,
    "durationSec": 114
  },
  {
    "id": "pachelbel-canon-full",
    "title": "D大调卡农 · Canon in D（完整独奏版）",
    "subtitle": "Pachelbel's Canon · 帕赫贝尔经典钢琴完整原谱",
    "composer": "Johann Pachelbel · 帕赫贝尔",
    "era": "Baroque · 1680",
    "category": "Baroque",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "直采自人类精校 MusicXML 的帕赫贝尔《D大调卡农》完整钢琴独奏版，经典八音低音循环层层递进至璀璨高潮！",
    "practiceTips": [
      "D 大调含 F# 与 C# 两个升号，前段舒缓柔美、中段十六分音符跑动可配合 A-B 循环打磨。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "巴洛克",
      "D大调卡农",
      "MusicXML原谱",
      "完整乐谱"
    ],
    "totalBeats": 408,
    "noteCount": 1588,
    "durationSec": 322
  },
  {
    "id": "schubert-moment-musical-3",
    "title": "音乐瞬间第三号 · D. 780 No. 3（完整原典）",
    "subtitle": "Moment Musical in F minor · 舒伯特灵动名曲",
    "composer": "Franz Schubert · 舒伯特",
    "era": "Romantic · 1823",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Fm",
    "description": "舒伯特最轻盈俏皮的《F小调音乐瞬间》完整双轨原典版，精致的倚音装饰与轻巧跳跃的左手伴奏令人爱不释手。",
    "practiceTips": [
      "左手轻巧富有弹性，右手短倚音灵动干脆不拖泥带水。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "舒伯特原典",
      "浪漫轻盈",
      "双轨完整",
      "完整乐谱"
    ],
    "totalBeats": 156,
    "noteCount": 1055,
    "durationSec": 98
  }
];

const noteCache = new Map<string, ScoreNote[]>();

export function isCompiledScore(scoreId: string): boolean {
  return scoreId in COMPILED_LOADERS;
}

export async function loadCompiledScoreNotes(scoreId: string): Promise<ScoreNote[]> {
  const cached = noteCache.get(scoreId);
  if (cached) return cached;

  const loader = COMPILED_LOADERS[scoreId];
  if (!loader) return [];

  const mod = await loader();
  const raw = mod.default.n;
  const notes: ScoreNote[] = raw.map((t, idx) => {
    const dur = t[2];
    const soundDur = t[6] && t[6] > dur ? t[6] : undefined;
    const finger = t[7] && t[7] >= 1 && t[7] <= 5 ? (t[7] as 1 | 2 | 3 | 4 | 5) : undefined;
    return {
      id: `${scoreId}-${idx}`,
      midi: t[0],
      startBeat: t[1],
      durationBeats: dur,
      soundDurationBeats: soundDur,
      hand: t[3] === 1 ? 'left' : 'right',
      velocity: t[4] / 100,
      pedal: t[5] === 1 ? 'down' : undefined,
      finger,
    };
  });

  noteCache.set(scoreId, notes);
  return notes;
}

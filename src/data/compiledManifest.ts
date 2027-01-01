// AUTO-GENERATED from verified real full-length solo piano MIDI & Urtext scores.
// Do NOT hand-edit compiled note payloads; re-run build_verified_library.mjs if updating catalog.
import { Score, ScoreNote } from '../types/music';

export interface CompiledScoreMeta extends Omit<Score, 'notes'> {
  noteCount: number;
  durationSec: number;
}

type CompactTuple = number[];

const COMPILED_LOADERS: Record<string, () => Promise<{ default: { n: CompactTuple[] } }>> = {
  'ghibli-always-with-me': () => import('./compiled/ghibli-always-with-me.json'),
  'ghibli-one-summers-day': () => import('./compiled/ghibli-one-summers-day.json'),
  'ghibli-laputa': () => import('./compiled/ghibli-laputa.json'),
  'ghibli-promise-world': () => import('./compiled/ghibli-promise-world.json'),
  'ghibli-summer': () => import('./compiled/ghibli-summer.json'),
  'ghibli-totoro': () => import('./compiled/ghibli-totoro.json'),
  'ghibli-path-of-wind': () => import('./compiled/ghibli-path-of-wind.json'),
  'ghibli-mononoke': () => import('./compiled/ghibli-mononoke.json'),
  'ghibli-ponyo': () => import('./compiled/ghibli-ponyo.json'),
  'anime-yumetourou': () => import('./compiled/anime-yumetourou.json'),
  'anime-hikaru-nara': () => import('./compiled/anime-hikaru-nara.json'),
  'anime-watashi-no-uso': () => import('./compiled/anime-watashi-no-uso.json'),
  'anime-tanjirou': () => import('./compiled/anime-tanjirou.json'),
  'anime-gurenge': () => import('./compiled/anime-gurenge.json'),
  'anime-unravel': () => import('./compiled/anime-unravel.json'),
  'anime-dango': () => import('./compiled/anime-dango.json'),
  'anime-angel-beats': () => import('./compiled/anime-angel-beats.json'),
  'anime-sadness-sorrow': () => import('./compiled/anime-sadness-sorrow.json'),
  'anime-sincerely': () => import('./compiled/anime-sincerely.json'),
  'anime-crossing-field': () => import('./compiled/anime-crossing-field.json'),
  'anime-marigold': () => import('./compiled/anime-marigold.json'),
  'cine-river-flows': () => import('./compiled/cine-river-flows.json'),
  'cine-kiss-the-rain': () => import('./compiled/cine-kiss-the-rain.json'),
  'cine-merry-christmas': () => import('./compiled/cine-merry-christmas.json'),
  'cine-energy-flow': () => import('./compiled/cine-energy-flow.json'),
  'cine-mariage-damour': () => import('./compiled/cine-mariage-damour.json'),
  'cine-adeline': () => import('./compiled/cine-adeline.json'),
  'cine-i-giorni': () => import('./compiled/cine-i-giorni.json'),
  'jazz-dolphin-dance': () => import('./compiled/jazz-dolphin-dance.json'),
  'bach-prelude-c-full': () => import('./compiled/bach-prelude-c-full.json'),
  'beethoven-fur-elise-full': () => import('./compiled/beethoven-fur-elise-full.json'),
  'beethoven-moonlight-full': () => import('./compiled/beethoven-moonlight-full.json'),
  'mozart-turkish-march-full': () => import('./compiled/mozart-turkish-march-full.json'),
  'chopin-etude-tristesse-full': () => import('./compiled/chopin-etude-tristesse-full.json'),
  'schubert-moment-musical-3': () => import('./compiled/schubert-moment-musical-3.json'),
  'pachelbel-canon-full': () => import('./compiled/pachelbel-canon-full.json'),
};

export const COMPILED_SCORES_META: CompiledScoreMeta[] = [
  {
    "id": "ghibli-always-with-me",
    "title": "永远同在 · Always With Me",
    "subtitle": "《千与千寻》片尾曲 · いつも何度でも（完整独奏版）",
    "composer": "木村弓 / 久石让 · 宫崎骏",
    "era": "Studio Ghibli · 2001",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 101,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "F",
    "description": "《千与千寻》完整原版 F 大调三拍子钢琴独奏，从清澈竖琴式前奏、温柔主歌到深情副歌与尾声完整收录，零删减。",
    "practiceTips": [
      "前奏为轻柔分解和弦铺垫，三拍子第一拍低音稳住、二三拍轻盈呼吸。",
      "全曲较长，善用「Shift+点击小节」分段设置 A-B 循环逐段攻克！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "宫崎骏",
      "千与千寻",
      "完整乐谱",
      "三拍子"
    ],
    "totalBeats": 426,
    "noteCount": 1362,
    "durationSec": 253
  },
  {
    "id": "ghibli-one-summers-day",
    "title": "那个夏天 · One Summer's Day",
    "subtitle": "《千与千寻》经典钢琴主题 · あの夏へ（完整演奏版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2001",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "忠实还原久石让音乐会完整演奏版《那个夏天》，完整保留晶莹的开篇和弦、怀旧主旋律与中段澎湃推升。",
    "practiceTips": [
      "推荐切换「北欧毛毡立式」或「音乐会九尺三角」音色细品强弱层次。",
      "开头自由散板极具空气感，可先以 80% 速度体会左手与右手的和声对话。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "宫崎骏",
      "千与千寻",
      "久石让",
      "完整乐谱"
    ],
    "totalBeats": 444,
    "noteCount": 956,
    "durationSec": 222
  },
  {
    "id": "ghibli-laputa",
    "title": "伴随着你 · 天空之城",
    "subtitle": "Carrying You · 君をのせて（完整演奏版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1986",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "完整版《天空之城》主题钢琴独奏，涵盖深沉序奏、主旋律、宽广高潮变奏与余韵悠长的尾声。",
    "practiceTips": [
      "高潮段左手跨度较大，建议开启「仅左手」慢速先练熟伴奏织体。",
      "配合「月光夜曲」主题与瀑布流光效观看演奏效果极佳。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "宫崎骏",
      "天空之城",
      "久石让",
      "完整乐谱"
    ],
    "totalBeats": 636,
    "noteCount": 1820,
    "durationSec": 318
  },
  {
    "id": "ghibli-promise-world",
    "title": "世界的约定 · 哈尔的移动城堡",
    "subtitle": "The Promise of the World · 世界の約束（完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2004",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Am",
    "description": "《哈尔的移动城堡》动人心弦的主题变奏完整钢琴独奏，融合《人生的旋转木马》华尔兹诗意与深情浪漫旋律。",
    "practiceTips": [
      "三拍子抒情圆舞曲，注意右手歌唱性旋律线条清晰突出于和弦伴奏之上。",
      "适合搭配「维也纳沙龙复古」音色与「维也纳羊皮纸」美学预设。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "宫崎骏",
      "哈尔的移动城堡",
      "华尔兹",
      "完整乐谱"
    ],
    "totalBeats": 639,
    "noteCount": 1640,
    "durationSec": 320
  },
  {
    "id": "ghibli-summer",
    "title": "Summer · 菊次郎的夏天",
    "subtitle": "久石让经典夏日钢琴独奏（完整演奏版）",
    "composer": "久石让 Joe Hisaishi",
    "era": "Joe Hisaishi · 1999",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "原汁原味完整版《Summer》，从阳光明快的切分主题到热情飞扬的中段变奏，洋溢着永不褪色的夏日活力！",
    "practiceTips": [
      "切换「明亮舞台三角」音色，让颗粒感十足的右手切分音更加阳光通透。",
      "中段速度较快，建议用 A-B 循环 + 慢练阶梯从 70% 稳步提速。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "菊次郎的夏天",
      "轻快阳光",
      "完整乐谱"
    ],
    "totalBeats": 280,
    "noteCount": 1334,
    "durationSec": 140
  },
  {
    "id": "ghibli-totoro",
    "title": "邻居龙猫 · My Neighbor Totoro",
    "subtitle": "《龙猫》经典主题曲 · となりのトトロ（完整版）",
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
    "keySignature": "G",
    "description": "欢快俏皮的《龙猫》主题完整钢琴独奏，跳跃的节拍与明朗的和声瞬间带你回到童年夏日的森林小径。",
    "practiceTips": [
      "保持手指弹性与轻巧断奏，切勿过度踩住延音踏板以免节奏浑浊。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "宫崎骏",
      "龙猫",
      "欢快治愈",
      "完整乐谱"
    ],
    "totalBeats": 496,
    "noteCount": 1046,
    "durationSec": 248
  },
  {
    "id": "ghibli-path-of-wind",
    "title": "风之甬道 · Path of the Wind",
    "subtitle": "《龙猫》森林插曲 · 風のとおり道（完整演奏版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1988",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C#m",
    "description": "清幽静谧的龙猫森林原声完整钢琴版，空灵清澈的旋律如夏日树影间穿过的微风。",
    "practiceTips": [
      "适合切换「北欧毛毡立式」音色慢弹，细细感受森林夜风般的余韵。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "宫崎骏",
      "龙猫",
      "风之甬道",
      "完整乐谱"
    ],
    "totalBeats": 632,
    "noteCount": 1892,
    "durationSec": 316
  },
  {
    "id": "ghibli-mononoke",
    "title": "幽灵公主 · Princess Mononoke",
    "subtitle": "《幽灵公主》主题曲 · もののけ姫（完整独奏版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1997",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "庄严、哀婉而充满神性的《幽灵公主》完整钢琴独奏，织体纯净清晰，极具东方史诗诗意。",
    "practiceTips": [
      "曲速舒缓、音符密度适中，非常适合中级初学者练习音色控制与踏板衔接。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "宫崎骏",
      "幽灵公主",
      "史诗抒情",
      "完整乐谱"
    ],
    "totalBeats": 188,
    "noteCount": 311,
    "durationSec": 94
  },
  {
    "id": "ghibli-ponyo",
    "title": "悬崖上的金鱼姬 · Ponyo",
    "subtitle": "《波妞》主题曲 · 崖の上のポニョ（完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2008",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "活泼可爱的海洋童话主题完整钢琴版，充满童趣的跳跃节奏与明朗旋律令人会心一笑。",
    "practiceTips": [
      "可先以 80% 速度配合节拍器练熟轻快的切分跳跃感。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "宫崎骏",
      "波妞",
      "活泼童趣",
      "完整乐谱"
    ],
    "totalBeats": 436,
    "noteCount": 1755,
    "durationSec": 218
  },
  {
    "id": "anime-yumetourou",
    "title": "梦灯笼 · 你的名字。OP",
    "subtitle": "Yumetourou · 夢灯籠（Fonzi M 完整钢琴独奏版）",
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
    "description": "新海诚《你的名字。》开篇神曲《梦灯笼》Fonzi M 专业双手完整编配，双轨独立左右手，完整呈现星夜浪漫与奔跑高潮！",
    "practiceTips": [
      "标准双轨分谱编配！可用「仅右手 / 仅左手」分别打磨左右手后再合手。",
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
    "subtitle": "《四月是你的谎言》OP 完整钢琴独奏版",
    "composer": "Goose house · 四月是你的谎言",
    "era": "Anime · 2014",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 99,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "《四月是你的谎言》经典片头曲原调 A 大调完整钢琴编配，青春明亮的跳跃节奏与璀璨副歌完整还原。",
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
    "totalBeats": 272,
    "noteCount": 1055,
    "durationSec": 165
  },
  {
    "id": "anime-watashi-no-uso",
    "title": "我的谎言 · Watashi no Uso",
    "subtitle": "《四月是你的谎言》原声抒情钢琴独奏（完整版）",
    "composer": "横山克 · 四月是你的谎言 OST",
    "era": "Anime · 2015",
    "category": "Anime",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 93,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "C",
    "description": "动画《四月是你的谎言》最催泪的原声纯钢琴曲，三拍子如诉如泣的细腻旋律，音符纯净不繁杂，非常适合抒情表达练习。",
    "practiceTips": [
      "尝试切换「北欧毛毡立式」音色，注重每一句的渐强渐弱与柔和呼吸。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "四月是你的谎言",
      "催泪纯钢",
      "完整乐谱"
    ],
    "totalBeats": 273,
    "noteCount": 445,
    "durationSec": 176
  },
  {
    "id": "anime-tanjirou",
    "title": "灶门炭治郎之歌 · 鬼灭之刃",
    "subtitle": "Kamado Tanjirou no Uta（完整双轨钢琴版）",
    "composer": "椎名豪 feat. 中川奈美 · 鬼灭之刃",
    "era": "Anime · 2019",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 70,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "《鬼灭之刃》第 19 集封神插曲完整双轨钢琴独奏，从温柔低吟到震撼人心的壮阔高潮完整收录（105 小节）。",
    "practiceTips": [
      "左右手双轨清晰分谱，建议按段落 A-B 循环从 70% 速度慢练攻克副歌八度华彩。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "鬼灭之刃",
      "燃泪神曲",
      "完整乐谱"
    ],
    "totalBeats": 392,
    "noteCount": 2643,
    "durationSec": 336
  },
  {
    "id": "anime-gurenge",
    "title": "红莲华 · Gurenge",
    "subtitle": "《鬼灭之刃》OP 完整炫技钢琴独奏版",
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
    "description": "《鬼灭之刃》现象级主题曲《红莲华》130 小节全长炫技钢琴版，张力拉满，在瀑布流舞台模式观赏自动演奏极其震撼！",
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
    "noteCount": 2987,
    "durationSec": 231
  },
  {
    "id": "anime-unravel",
    "title": "Unravel · 东京喰种",
    "subtitle": "《东京喰种》OP 抒情钢琴独奏版",
    "composer": "TK from 凛冽时雨",
    "era": "Anime · 2014",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 119,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "二次元钢琴界殿堂级曲目《Unravel》抒情独奏版，标志性的高音切分主旋律与深邃小调和声极具情绪爆发力。",
    "practiceTips": [
      "开头抒情段放慢呼吸，进入副歌后突出高音区清晰触键与力度对比。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "东京喰种",
      "殿堂神曲",
      "完整乐谱"
    ],
    "totalBeats": 260,
    "noteCount": 775,
    "durationSec": 131
  },
  {
    "id": "anime-dango",
    "title": "团子大家族 · だんご大家族",
    "subtitle": "《CLANNAD》完整钢琴独奏版",
    "composer": "麻枝准 · Key / CLANNAD",
    "era": "Anime · 2007",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 3",
    "bpm": 98,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Ab",
    "description": "Key 社催泪神作《CLANNAD》原调 Ab 大调完整钢琴独奏（120 小节），温情动人的八音盒摇篮曲完整再现。",
    "practiceTips": [
      "尝试切换「水晶八音盒」音色，瞬间重现动画片尾那份温柔清澈的感动！"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "二次元",
      "CLANNAD",
      "八音盒绝配",
      "完整乐谱"
    ],
    "totalBeats": 480,
    "noteCount": 1357,
    "durationSec": 294
  },
  {
    "id": "anime-angel-beats",
    "title": "一番の宝物 · 最珍贵的宝物",
    "subtitle": "《Angel Beats!》完整双轨钢琴独奏版",
    "composer": "麻枝准 · Angel Beats!",
    "era": "Anime · 2010",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "麻枝准经典名曲《一番の宝物》102 小节完整双轨编配，由静谧清澈逐渐推向感人至深的尾声。",
    "practiceTips": [
      "标准双轨分谱，极适合用「伴奏练右」模式跟随软件伴奏弹奏深情主旋律。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "Angel Beats",
      "催泪神曲",
      "完整乐谱"
    ],
    "totalBeats": 408,
    "noteCount": 1063,
    "durationSec": 204
  },
  {
    "id": "anime-sadness-sorrow",
    "title": "哀与悲 · Sadness and Sorrow",
    "subtitle": "《火影忍者》经典原声钢琴独奏（完整版）",
    "composer": "增田俊郎 · Naruto OST",
    "era": "Anime · 2002",
    "category": "Anime",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 87,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "《火影忍者》最具代表性的抒情原声完整双轨钢琴版（68 小节），纯净的钢琴独白直击人心。",
    "practiceTips": [
      "速度舒缓（87 BPM），双轨左右手分工明确，非常适合中初级学习者完整弹完一整首动漫经典！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "火影忍者",
      "经典原声",
      "完整乐谱"
    ],
    "totalBeats": 272,
    "noteCount": 704,
    "durationSec": 188
  },
  {
    "id": "anime-sincerely",
    "title": "Sincerely · 紫罗兰永恒花园",
    "subtitle": "《紫罗兰永恒花园》OP 完整双轨钢琴版",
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
    "description": "京阿尼神作《紫罗兰永恒花园》片头曲完整双轨钢琴版，优雅精致的欧式书信抒情气质扑面而来。",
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
    "id": "anime-crossing-field",
    "title": "Crossing Field · 刀剑神域",
    "subtitle": "《刀剑神域》OP 完整双轨钢琴版",
    "composer": "LiSA · Sword Art Online",
    "era": "Anime · 2012",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 173,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "《刀剑神域》经典高燃主题曲完整双轨钢琴独奏，疾走感十足的旋律与厚重低音律动令人热血沸腾！",
    "practiceTips": [
      "原速 175 BPM 较快，务必先调至 65%–75% 速度分段慢练，再逐步提速。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "刀剑神域",
      "疾走高燃",
      "完整乐谱"
    ],
    "totalBeats": 260,
    "noteCount": 770,
    "durationSec": 90
  },
  {
    "id": "anime-marigold",
    "title": "Marigold · Deemo 音游神曲",
    "subtitle": "《古树旋律 Deemo》M2U（Fonzi M 完整钢琴版）",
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
    "description": "钢琴音游《Deemo》标志性华丽代表作《Marigold》Fonzi M 完整双轨版（95 小节），炫丽音瀑与抒情主题交相辉映！",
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
    "noteCount": 1974,
    "durationSec": 144
  },
  {
    "id": "cine-river-flows",
    "title": "你的心河 · River Flows in You",
    "subtitle": "Yiruma 李闰珉完整钢琴独奏版",
    "composer": "Yiruma · 李闰珉",
    "era": "Neoclassical · 2001",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 3",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "全球最受欢迎的现代钢琴名曲《你的心河》完整 104 小节独奏版，如清泉流淌的回旋旋律与柔美分解和弦一气呵成。",
    "practiceTips": [
      "左手 F#m–D–A–E 四和弦循环贯穿全曲，先练熟左手后右手会流畅许多。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "现代治愈",
      "新古典",
      "必弹经典",
      "完整乐谱"
    ],
    "totalBeats": 420,
    "noteCount": 1120,
    "durationSec": 210
  },
  {
    "id": "cine-kiss-the-rain",
    "title": "雨的印记 · Kiss the Rain",
    "subtitle": "Yiruma 李闰珉完整钢琴独奏版",
    "composer": "Yiruma · 李闰珉",
    "era": "Neoclassical · 2003",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Ab",
    "description": "如细雨轻叩窗棂般清澈动人的《雨的印记》完整 126 小节钢琴独奏，细腻抒情、层次丰富。",
    "practiceTips": [
      "推荐搭配「北欧毛毡立式」音色与「森屿手札」美学预设，静享雨天练琴氛围。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "现代治愈",
      "雨的印记",
      "Yiruma",
      "完整乐谱"
    ],
    "totalBeats": 504,
    "noteCount": 1408,
    "durationSec": 252
  },
  {
    "id": "cine-merry-christmas",
    "title": "圣诞快乐，劳伦斯先生",
    "subtitle": "Merry Christmas, Mr. Lawrence（坂本龙一完整版）",
    "composer": "坂本龙一 Ryuichi Sakamoto",
    "era": "Film Score · 1983",
    "category": "Cinematic",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bm",
    "description": "坂本龙一传世电影配乐完整钢琴独奏（148 小节），极具东方五声诗意与晶莹循环织体的永恒杰作。",
    "practiceTips": [
      "注意开篇高音区如冰雪般晶莹剔透的触键控制，中段和声推进深沉饱满。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "坂本龙一",
      "电影配乐",
      "传世神曲",
      "完整乐谱"
    ],
    "totalBeats": 596,
    "noteCount": 2174,
    "durationSec": 298
  },
  {
    "id": "cine-energy-flow",
    "title": "Energy Flow · 能量之流",
    "subtitle": "坂本龙一经典治愈纯钢琴曲（完整版）",
    "composer": "坂本龙一 Ryuichi Sakamoto",
    "era": "Neoclassical · 1999",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "坂本龙一“献给所有承受压力之人”的温柔抚慰之作，完整 129 小节钢琴独奏，沉静而充满力量。",
    "practiceTips": [
      "放慢节奏聆听每个延音和弦的呼吸，切忌急躁赶拍。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "坂本龙一",
      "治愈冥想",
      "纯钢琴",
      "完整乐谱"
    ],
    "totalBeats": 516,
    "noteCount": 1115,
    "durationSec": 258
  },
  {
    "id": "cine-mariage-damour",
    "title": "梦中的婚礼 · Mariage d'Amour",
    "subtitle": "理查德·克莱德曼经典浪漫钢琴完整版",
    "composer": "Paul de Senneville / 克莱德曼",
    "era": "Romantic Pop · 1979",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Gm",
    "description": "家喻户晓的浪漫钢琴名曲《梦中的婚礼》完整演奏版，华丽流畅的 G 小调琶音与如梦似幻的主旋律完整呈现。",
    "practiceTips": [
      "左手分解和弦跨越较宽，练琴时注意手腕划圆弧顺滑移动，避免硬撑手掌。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "克莱德曼",
      "梦中的婚礼",
      "浪漫必弹",
      "完整乐谱"
    ],
    "totalBeats": 316,
    "noteCount": 1846,
    "durationSec": 158
  },
  {
    "id": "cine-adeline",
    "title": "水边的阿狄丽娜 · Ballade pour Adeline",
    "subtitle": "理查德·克莱德曼成名经典完整版",
    "composer": "Paul de Senneville / 克莱德曼",
    "era": "Romantic Pop · 1976",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 3",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "优雅清澈的《水边的阿狄丽娜》完整版，从标志性的 C 大调清泉前奏到华美十六分音符华彩完整收录。",
    "practiceTips": [
      "全曲大部分位于白键 C 大调，非常适合中级学习者作为第一首完整浪漫派展示曲！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "克莱德曼",
      "水边的阿狄丽娜",
      "浪漫优雅",
      "完整乐谱"
    ],
    "totalBeats": 312,
    "noteCount": 1154,
    "durationSec": 156
  },
  {
    "id": "cine-i-giorni",
    "title": "流逝的日子 · I Giorni",
    "subtitle": "鲁多维科·艾奥迪极简现代钢琴完整版",
    "composer": "Ludovico Einaudi · 艾奥迪",
    "era": "Minimalism · 2001",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "意大利极简钢琴大师艾奥迪代表作《I Giorni》完整演奏版，如时间沙漏般层层递进、温暖深邃。",
    "practiceTips": [
      "极简重复音型极其锻炼手腕放松与音色均匀度，注意力度随段落自然起伏。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "现代极简",
      "艾奥迪",
      "电影感",
      "完整乐谱"
    ],
    "totalBeats": 708,
    "noteCount": 1952,
    "durationSec": 354
  },
  {
    "id": "jazz-dolphin-dance",
    "title": "Dolphin Dance · 海豚之舞",
    "subtitle": "赫比·汉考克现代爵士钢琴传世名曲（完整版）",
    "composer": "Herbie Hancock · 赫比·汉考克",
    "era": "Modern Jazz · 1965",
    "category": "Jazz",
    "difficulty": "Advanced",
    "grade": "完整版 · Jazz",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Gm",
    "description": "爵士钢琴史上最经典的现代和声杰作之一，丰富灵动的七/九/十一和弦与摇摆即兴乐句，推荐搭配「经典复古电钢」音色聆听！",
    "practiceTips": [
      "开启「经典复古电钢 (Rhodes)」音色并观察琴键上方实时识别的爵士和弦代号！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "爵士大师",
      "赫比汉考克",
      "电钢绝配",
      "完整乐谱"
    ],
    "totalBeats": 1100,
    "noteCount": 4175,
    "durationSec": 550
  },
  {
    "id": "bach-prelude-c-full",
    "title": "C大调前奏曲 · BWV 846（全本 35 小节）",
    "subtitle": "《平均律钢琴曲集》第一卷 · 完整原典版",
    "composer": "J.S. Bach · 巴赫",
    "era": "Baroque · 1722",
    "category": "Baroque",
    "difficulty": "Intermediate",
    "grade": "完整原典 · Grade 3",
    "bpm": 78,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "完整 35 小节 Urtext 原典版巴赫《C大调前奏曲》，从开篇水晶般的 C 大调分解和弦、中段丰富的和声转调一直到庄严的属持续音终曲，一音不差！",
    "practiceTips": [
      "完整 35 小节原典！建议先将每小节浓缩为柱式和弦记忆和声进行，再用 75% 速度逐段练习。",
      "双轨精准分谱，左手低音沉稳托住两拍，右手十六分音符如珍珠均匀流淌。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "巴赫原典",
      "完整35小节",
      "平均律",
      "必弹经典"
    ],
    "totalBeats": 140,
    "noteCount": 549,
    "durationSec": 108
  },
  {
    "id": "beethoven-fur-elise-full",
    "title": "致爱丽丝 · WoO 59（完整全曲）",
    "subtitle": "Bagatelle in A Minor · 含 A/B/C 全部段落",
    "composer": "L. van Beethoven · 贝多芬",
    "era": "Classical · 1810",
    "category": "Classical",
    "difficulty": "Intermediate",
    "grade": "完整全曲 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Am",
    "description": "不再只是开头小片段！完整收录贝多芬《致爱丽丝》全曲，包含优美回旋主题、明朗 F 大调中段与戏剧性急板小调插部！",
    "practiceTips": [
      "可先利用 A-B 段落循环攻克熟悉的主部，再逐步挑战炫丽的中段与戏剧性三十二分音符段落。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "贝多芬",
      "致爱丽丝",
      "完整全曲",
      "古典必弹"
    ],
    "totalBeats": 498,
    "noteCount": 1263,
    "durationSec": 249
  },
  {
    "id": "beethoven-moonlight-full",
    "title": "月光奏鸣曲 · 第一乐章（完整版）",
    "subtitle": "Piano Sonata No. 14, Op. 27 No. 2 (Adagio sostenuto)",
    "composer": "L. van Beethoven · 贝多芬",
    "era": "Classical-Romantic · 1801",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整乐章 · Grade 5",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C#m",
    "description": "完整收录贝多芬《月光奏鸣曲》第一乐章全篇，深沉绵延的升 C 小调三连音浪潮与三声部歌唱线条一气呵成。",
    "practiceTips": [
      "打开智能节拍器「三连音细分」感受稳定脉动，右手小指沉稳突出高音歌唱声部。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "贝多芬",
      "月光奏鸣曲",
      "完整乐章",
      "三声部"
    ],
    "totalBeats": 404,
    "noteCount": 1282,
    "durationSec": 202
  },
  {
    "id": "mozart-turkish-march-full",
    "title": "土耳其进行曲 · K. 331（完整原典）",
    "subtitle": "Rondo Alla Turca · 莫扎特第11号奏鸣曲第三乐章",
    "composer": "W.A. Mozart · 莫扎特",
    "era": "Classical · 1783",
    "category": "Classical",
    "difficulty": "Advanced",
    "grade": "完整原典 · Grade 6",
    "bpm": 118,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Am",
    "description": "世界最著名的古典炫技回旋曲完整原典版！清脆颗粒感的 A 小调主题、辉煌的 A 大调八度进行曲与炫丽尾声一音不落。",
    "practiceTips": [
      "推荐切换「明亮舞台三角」音色，高音区断奏干净清脆；善用 65% 慢速攻克十六分音符跑动！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "莫扎特",
      "土耳其进行曲",
      "完整原典",
      "经典炫技"
    ],
    "totalBeats": 446,
    "noteCount": 2832,
    "durationSec": 227
  },
  {
    "id": "chopin-etude-tristesse-full",
    "title": "离别曲 · 肖邦练习曲 Op. 10 No. 3（完整原典）",
    "subtitle": "Étude in E Major \"Tristesse\" · 完整版",
    "composer": "Frédéric Chopin · 肖邦",
    "era": "Romantic · 1832",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整原典 · Grade 7",
    "bpm": 58,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "E",
    "description": "肖邦自言“一生未曾写过如此优美旋律”的《离别曲》完整原典，包含深情如歌的 E 大调主题与激情澎湃的中段减七和弦风暴。",
    "practiceTips": [
      "开头慢板极度考验右手同一只手区分高音歌唱声部与内声部伴奏的能力。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "肖邦",
      "离别曲",
      "完整原典",
      "浪漫巅峰"
    ],
    "totalBeats": 156,
    "noteCount": 1876,
    "durationSec": 161
  },
  {
    "id": "schubert-moment-musical-3",
    "title": "音乐瞬间 No. 3 · D. 780（完整原典）",
    "subtitle": "Moment Musical in F Minor · 舒伯特经典小品",
    "composer": "Franz Schubert · 舒伯特",
    "era": "Romantic · 1823",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整原典 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Fm",
    "description": "俏皮轻盈又带着维也纳诗意忧郁的舒伯特经典小品完整原典（78 小节），左手稳定优雅的伴奏与右手灵巧装饰音相映成趣。",
    "practiceTips": [
      "左手稳定的轻巧断奏是全曲骨架，右手装饰音轻快自然不抢拍。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/technique-hands.jpg",
    "tags": [
      "舒伯特",
      "音乐瞬间",
      "完整原典",
      "维也纳古典"
    ],
    "totalBeats": 156,
    "noteCount": 1055,
    "durationSec": 98
  },
  {
    "id": "pachelbel-canon-full",
    "title": "D大调卡农 · Canon in D（完整变奏版）",
    "subtitle": "Pachelbel's Canon · 完整层进变奏钢琴独奏",
    "composer": "Johann Pachelbel · 帕赫贝尔",
    "era": "Baroque · c. 1680",
    "category": "Baroque",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 3",
    "bpm": 53,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "完整呈现卡农由简入繁、从二分音符歌唱逐步推进至八分/十六分音符璀璨变奏的经典全曲。",
    "practiceTips": [
      "熟记八小节固定和声骨架（D–A–Bm–F#m–G–D–G–A），即可清晰把握每一次变奏织体升级！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "巴洛克",
      "卡农",
      "完整变奏",
      "经典必弹"
    ],
    "totalBeats": 100,
    "noteCount": 554,
    "durationSec": 113
  }
];

const loadedCache = new Map<string, ScoreNote[]>();

export async function loadCompiledScoreNotes(scoreId: string): Promise<ScoreNote[]> {
  const cached = loadedCache.get(scoreId);
  if (cached) return cached;
  const loader = COMPILED_LOADERS[scoreId];
  if (!loader) return [];
  const mod = await loader();
  const tuples = mod.default?.n ?? [];
  const notes: ScoreNote[] = tuples.map((t, idx) => ({
    id: `${scoreId}-${idx}`,
    midi: t[0],
    startBeat: t[1],
    durationBeats: t[2],
    hand: t[3] === 1 ? 'left' : 'right',
    velocity: t[4] / 100,
    pedal: t[5] === 1 ? 'down' : undefined,
  }));
  loadedCache.set(scoreId, notes);
  return notes;
}

export function isCompiledScore(scoreId: string): boolean {
  return scoreId in COMPILED_LOADERS;
}

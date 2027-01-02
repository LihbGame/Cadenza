// Lazy-loaded piano scores, including transcriptions from supplied sheet music.
import { Score, ScoreNote } from '../types/music';

export interface CompiledScoreMeta extends Omit<Score, 'notes'> {
  noteCount: number;
  durationSec: number;
}

// Compact tuple layout:
// [midi, startBeat, durationBeats, part(0=R,1=L,2=lead on R), velInt(0-100), pedal?(0|1), soundDurationBeats?, finger?(1-5)]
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
  'ghibli-summer': () => import('./compiled/ghibli-summer.json'),
  'ghibli-one-summers-day': () => import('./compiled/ghibli-one-summers-day.json'),
  'ghibli-name-of-life': () => import('./compiled/ghibli-name-of-life.json'),
  'ghibli-waltz-of-chihiro': () => import('./compiled/ghibli-waltz-of-chihiro.json'),
  'ghibli-dragon-boy': () => import('./compiled/ghibli-dragon-boy.json'),
  'ghibli-boiler-mushi': () => import('./compiled/ghibli-boiler-mushi.json'),
  'ghibli-promise-of-world': () => import('./compiled/ghibli-promise-of-world.json'),
  'ghibli-the-rain': () => import('./compiled/ghibli-the-rain.json'),
  'ghibli-spring': () => import('./compiled/ghibli-spring.json'),
  'ghibli-ponyo': () => import('./compiled/ghibli-ponyo.json'),
  'ghibli-mother-of-sea': () => import('./compiled/ghibli-mother-of-sea.json'),
  'ghibli-tonari-no-totoro': () => import('./compiled/ghibli-tonari-no-totoro.json'),
  'ghibli-innocent': () => import('./compiled/ghibli-innocent.json'),
  'ghibli-pigeons-and-boy': () => import('./compiled/ghibli-pigeons-and-boy.json'),
  'ghibli-gondoa': () => import('./compiled/ghibli-gondoa.json'),
  'ghibli-sheeta-decision': () => import('./compiled/ghibli-sheeta-decision.json'),
  'ghibli-moonlight-clouds': () => import('./compiled/ghibli-moonlight-clouds.json'),
  'ghibli-on-a-clear-day': () => import('./compiled/ghibli-on-a-clear-day.json'),
  'ghibli-departure-kiki': () => import('./compiled/ghibli-departure-kiki.json'),
  'ghibli-starting-job': () => import('./compiled/ghibli-starting-job.json'),
  'ghibli-heartbroken-kiki': () => import('./compiled/ghibli-heartbroken-kiki.json'),
  'ghibli-nausicaa-requiem': () => import('./compiled/ghibli-nausicaa-requiem.json'),
  'ghibli-faraway-days': () => import('./compiled/ghibli-faraway-days.json'),
  'ghibli-bird-man': () => import('./compiled/ghibli-bird-man.json'),
  'ghibli-mehve': () => import('./compiled/ghibli-mehve.json'),
  'ghibli-princess-mononoke': () => import('./compiled/ghibli-princess-mononoke.json'),
  'ghibli-mononoke-medley': () => import('./compiled/ghibli-mononoke-medley.json'),
  'ghibli-journey-west': () => import('./compiled/ghibli-journey-west.json'),
  'ghibli-eboshi': () => import('./compiled/ghibli-eboshi.json'),
  'ghibli-adriatic-sea': () => import('./compiled/ghibli-adriatic-sea.json'),
  'ghibli-trap-of-clouds': () => import('./compiled/ghibli-trap-of-clouds.json'),
  'ghibli-medley': () => import('./compiled/ghibli-medley.json'),
  'anime-inuyasha-affections': () => import('./compiled/anime-inuyasha-affections.json'),
  'anime-inuyasha-fukai-mori': () => import('./compiled/anime-inuyasha-fukai-mori.json'),
  'anime-mitsuha-theme': () => import('./compiled/anime-mitsuha-theme.json'),
  'anime-yoasobi-racing': () => import('./compiled/anime-yoasobi-racing.json'),
  'anime-oshi-no-ko-idol': () => import('./compiled/anime-oshi-no-ko-idol.json'),
  'anime-chainsaw-kickback': () => import('./compiled/anime-chainsaw-kickback.json'),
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
  'anime-guilty-crown-my-dearest': () => import('./compiled/anime-guilty-crown-my-dearest.json'),
  'anime-guilty-crown-euterpe': () => import('./compiled/anime-guilty-crown-euterpe.json'),
  'anime-kabaneri-ninelie': () => import('./compiled/anime-kabaneri-ninelie.json'),
  'anime-railgun': () => import('./compiled/anime-railgun.json'),
  'anime-angel-beats-op': () => import('./compiled/anime-angel-beats-op.json'),
  'anime-angel-beats-brave-song': () => import('./compiled/anime-angel-beats-brave-song.json'),
  'anime-air-tori-no-uta': () => import('./compiled/anime-air-tori-no-uta.json'),
  'anime-clannad-toki': () => import('./compiled/anime-clannad-toki.json'),
  'anime-clannad-mag-mell': () => import('./compiled/anime-clannad-mag-mell.json'),
  'anime-sao-crossing-field': () => import('./compiled/anime-sao-crossing-field.json'),
  'anime-aot-jiyuu': () => import('./compiled/anime-aot-jiyuu.json'),
  'anime-conan-secret': () => import('./compiled/anime-conan-secret.json'),
  'anime-digimon-butterfly': () => import('./compiled/anime-digimon-butterfly.json'),
  'anime-kaguya-chika': () => import('./compiled/anime-kaguya-chika.json'),
  'anime-ngnl-this-game': () => import('./compiled/anime-ngnl-this-game.json'),
  'anime-fairy-tail': () => import('./compiled/anime-fairy-tail.json'),
  'anime-sailor-moon': () => import('./compiled/anime-sailor-moon.json'),
  'anime-arcane-guyongzhe': () => import('./compiled/anime-arcane-guyongzhe.json'),
  'cine-river-flows': () => import('./compiled/cine-river-flows.json'),
  'cine-mariage-damour': () => import('./compiled/cine-mariage-damour.json'),
  'cine-cornfield-chase': () => import('./compiled/cine-cornfield-chase.json'),
  'cine-experience': () => import('./compiled/cine-experience.json'),
  'cine-passacaglia': () => import('./compiled/cine-passacaglia.json'),
  'cine-truth-that-you-leave': () => import('./compiled/cine-truth-that-you-leave.json'),
  'cine-amelie-comptine': () => import('./compiled/cine-amelie-comptine.json'),
  'cn-qinghuaci': () => import('./compiled/cn-qinghuaci.json'),
  'cn-jasmine': () => import('./compiled/cn-jasmine.json'),
  'cn-purple-bamboo': () => import('./compiled/cn-purple-bamboo.json'),
  'cn-defend-yellow-river': () => import('./compiled/cn-defend-yellow-river.json'),
  'cine-la-la-land': () => import('./compiled/cine-la-la-land.json'),
  'cine-pirates': () => import('./compiled/cine-pirates.json'),
  'cine-skyfall': () => import('./compiled/cine-skyfall.json'),
  'cine-someone-like-you': () => import('./compiled/cine-someone-like-you.json'),
  'cine-minecraft-wet-hands': () => import('./compiled/cine-minecraft-wet-hands.json'),
  'cine-bella-ciao': () => import('./compiled/cine-bella-ciao.json'),
  'cine-ff7-main': () => import('./compiled/cine-ff7-main.json'),
  'cine-zelda-lullaby': () => import('./compiled/cine-zelda-lullaby.json'),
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
  'chopin-fantaisie-impromptu': () => import('./compiled/chopin-fantaisie-impromptu.json'),
  'chopin-ballade-1': () => import('./compiled/chopin-ballade-1.json'),
  'chopin-nocturne-20': () => import('./compiled/chopin-nocturne-20.json'),
  'chopin-revolutionary': () => import('./compiled/chopin-revolutionary.json'),
  'chopin-raindrop': () => import('./compiled/chopin-raindrop.json'),
  'chopin-minute-waltz': () => import('./compiled/chopin-minute-waltz.json'),
  'chopin-waltz-op64-2': () => import('./compiled/chopin-waltz-op64-2.json'),
  'chopin-waltz-a-minor': () => import('./compiled/chopin-waltz-a-minor.json'),
  'chopin-etude-tristesse': () => import('./compiled/chopin-etude-tristesse.json'),
  'liszt-liebestraum-3': () => import('./compiled/liszt-liebestraum-3.json'),
  'liszt-la-campanella': () => import('./compiled/liszt-la-campanella.json'),
  'liszt-consolation-3': () => import('./compiled/liszt-consolation-3.json'),
  'schumann-traumerei': () => import('./compiled/schumann-traumerei.json'),
  'rachmaninoff-moment-4': () => import('./compiled/rachmaninoff-moment-4.json'),
  'schubert-serenade': () => import('./compiled/schubert-serenade.json'),
  'schubert-ave-maria': () => import('./compiled/schubert-ave-maria.json'),
  'schubert-impromptu-gb': () => import('./compiled/schubert-impromptu-gb.json'),
  'brahms-hungarian-5': () => import('./compiled/brahms-hungarian-5.json'),
  'tchaikovsky-swan-lake': () => import('./compiled/tchaikovsky-swan-lake.json'),
  'tchaikovsky-sugar-plum': () => import('./compiled/tchaikovsky-sugar-plum.json'),
  'grieg-mountain-king': () => import('./compiled/grieg-mountain-king.json'),
  'bizet-carmen': () => import('./compiled/bizet-carmen.json'),
  'rimsky-bumblebee': () => import('./compiled/rimsky-bumblebee.json'),
  'beethoven-pathetique-2': () => import('./compiled/beethoven-pathetique-2.json'),
  'beethoven-moonlight-3': () => import('./compiled/beethoven-moonlight-3.json'),
  'mozart-twinkle-var': () => import('./compiled/mozart-twinkle-var.json'),
  'mozart-lacrimosa': () => import('./compiled/mozart-lacrimosa.json'),
  'bach-invention-1': () => import('./compiled/bach-invention-1.json'),
  'bach-prelude-c-minor': () => import('./compiled/bach-prelude-c-minor.json'),
  'bach-air-g-string': () => import('./compiled/bach-air-g-string.json'),
  'debussy-arabesque-1': () => import('./compiled/debussy-arabesque-1.json'),
  'satie-gnossienne-1': () => import('./compiled/satie-gnossienne-1.json'),
  'trad-greensleeves': () => import('./compiled/trad-greensleeves.json'),
  'trad-carol-bells': () => import('./compiled/trad-carol-bells.json'),
  'cn-pingfan-zhilu': () => import('./compiled/cn-pingfan-zhilu.json'),
  'cn-dayu-haitang': () => import('./compiled/cn-dayu-haitang.json'),
  'cn-baihualin': () => import('./compiled/cn-baihualin.json'),
  'cn-shengru-xiahua': () => import('./compiled/cn-shengru-xiahua.json'),
  'cn-qingtian': () => import('./compiled/cn-qingtian.json'),
  'cn-yequ': () => import('./compiled/cn-yequ.json'),
  'cn-pugongying': () => import('./compiled/cn-pugongying.json'),
  'cn-secret-jay': () => import('./compiled/cn-secret-jay.json'),
  'cn-moon-heart': () => import('./compiled/cn-moon-heart.json'),
  'cn-shinian': () => import('./compiled/cn-shinian.json'),
  'cn-brightest-star': () => import('./compiled/cn-brightest-star.json'),
  'cn-chengdu': () => import('./compiled/cn-chengdu.json'),
  'cn-lanlianhua': () => import('./compiled/cn-lanlianhua.json'),
  'cn-xiulian-aiqing': () => import('./compiled/cn-xiulian-aiqing.json'),
  'cn-xiaoxingyun': () => import('./compiled/cn-xiaoxingyun.json'),
  'cn-hongdou': () => import('./compiled/cn-hongdou.json'),
  'cn-xiaochou': () => import('./compiled/cn-xiaochou.json'),
  'cn-qifengle': () => import('./compiled/cn-qifengle.json'),
  'cn-kangding': () => import('./compiled/cn-kangding.json'),
  'world-jp-merry-christmas': () => import('./compiled/world-jp-merry-christmas.json'),
  'world-jp-sakura': () => import('./compiled/world-jp-sakura.json'),
  'world-kr-kiss-the-rain': () => import('./compiled/world-kr-kiss-the-rain.json'),
  'world-uk-let-it-be': () => import('./compiled/world-uk-let-it-be.json'),
  'world-uk-imagine': () => import('./compiled/world-uk-imagine.json'),
  'world-uk-viva-la-vida': () => import('./compiled/world-uk-viva-la-vida.json'),
  'world-uk-scarborough-fair': () => import('./compiled/world-uk-scarborough-fair.json'),
  'world-uk-auld-lang-syne': () => import('./compiled/world-uk-auld-lang-syne.json'),
  'world-us-golden-hour': () => import('./compiled/world-us-golden-hour.json'),
  'world-us-piano-man': () => import('./compiled/world-us-piano-man.json'),
  'world-us-counting-stars': () => import('./compiled/world-us-counting-stars.json'),
  'world-us-amazing-grace': () => import('./compiled/world-us-amazing-grace.json'),
  'world-fr-plaisir-damour': () => import('./compiled/world-fr-plaisir-damour.json'),
  'world-fr-thais-meditation': () => import('./compiled/world-fr-thais-meditation.json'),
  'world-ru-katyusha': () => import('./compiled/world-ru-katyusha.json'),
  'world-ru-kalinka': () => import('./compiled/world-ru-kalinka.json'),
  'world-ru-korobeiniki': () => import('./compiled/world-ru-korobeiniki.json'),
  'world-it-nuvole-bianche': () => import('./compiled/world-it-nuvole-bianche.json'),
  'world-it-tarantella': () => import('./compiled/world-it-tarantella.json'),
  'world-it-santa-lucia': () => import('./compiled/world-it-santa-lucia.json'),
  'world-ar-por-una-cabeza': () => import('./compiled/world-ar-por-una-cabeza.json'),
  'world-es-romance-anonimo': () => import('./compiled/world-es-romance-anonimo.json'),
  'world-es-albeniz-tango': () => import('./compiled/world-es-albeniz-tango.json'),
  'world-latin-despacito': () => import('./compiled/world-latin-despacito.json'),
  'world-mx-cielito-lindo': () => import('./compiled/world-mx-cielito-lindo.json'),
  'world-ca-hallelujah': () => import('./compiled/world-ca-hallelujah.json'),
  'world-se-dancing-queen': () => import('./compiled/world-se-dancing-queen.json'),
  'world-no-morning-mood': () => import('./compiled/world-no-morning-mood.json'),
  'world-ie-danny-boy': () => import('./compiled/world-ie-danny-boy.json'),
  'world-at-blue-danube': () => import('./compiled/world-at-blue-danube.json'),
  'world-at-silent-night': () => import('./compiled/world-at-silent-night.json'),
  'world-de-brahms-lullaby': () => import('./compiled/world-de-brahms-lullaby.json'),
  'world-cz-going-home': () => import('./compiled/world-cz-going-home.json'),
  'world-au-waltzing-matilda': () => import('./compiled/world-au-waltzing-matilda.json'),
  'world-nz-wellerman': () => import('./compiled/world-nz-wellerman.json'),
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
    "subtitle": "Castle in the Sky · 空から降ってきた少女（交响主题钢琴独奏版）",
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
    "id": "ghibli-summer",
    "title": "Summer · 菊次郎的夏天",
    "subtitle": "久石让经典夏日钢琴独奏（100% 精校完整版）",
    "composer": "久石让 Joe Hisaishi",
    "era": "Joe Hisaishi · 1999",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 112,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "100% 节拍网格精校版《菊次郎的夏天 · Summer》，明朗阳光的切分主题与雀跃中段变奏一音不差，彻底告别 AI 杂音！",
    "practiceTips": [
      "切换「明亮舞台三角」音色，让颗粒感十足的右手切分音更加通透灿烂！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "菊次郎的夏天",
      "轻快阳光",
      "完整乐谱"
    ],
    "totalBeats": 220,
    "noteCount": 1253,
    "durationSec": 118
  },
  {
    "id": "ghibli-one-summers-day",
    "title": "那个夏天 · One Summer's Day",
    "subtitle": "《千与千寻》开篇钢琴主题 · あの夏へ（双轨 88 键音乐会完整版）",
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
    "keySignature": "C",
    "description": "久石让最具代表性的钢琴独奏名曲《那个夏天（あの夏へ）》双轨精校完整版（937 音符，A1–E6 全音域），精准还原空灵四度和声引子、清澈主歌与深情高潮！",
    "practiceTips": [
      "开篇标志性的四度柱式和弦要像微风轻触水面般通透，切忌敲击过重。",
      "推荐「音乐会九尺三角」音色配合「森林手账」预设，体会盛夏午后的温暖与乡愁。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "千与千寻",
      "代表作",
      "完整乐谱"
    ],
    "totalBeats": 276,
    "noteCount": 936,
    "durationSec": 207
  },
  {
    "id": "ghibli-name-of-life",
    "title": "生命之名 · The Name of Life",
    "subtitle": "《千与千寻》· いのちの名前（乐谱玩家 392469）",
    "composer": "久石让 Joe Hisaishi",
    "era": "Studio Ghibli · 2001",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "Grade 5",
    "bpm": 90,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "根据乐谱玩家制谱的三行谱转录，共 76 小节。独立旋律与钢琴高音谱合并在右手声部，钢琴低音谱保留在左手声部。",
    "practiceTips": [
      "前奏四小节，第 5 小节休止半拍后旋律进入。第 34 小节主题再现时，留意右手和弦与旋律的层次。",
      "搭配「月光夜曲」预设与「北欧毛毡立式」音色，极富诗意与沉浸感。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "久石让",
      "千与千寻",
      "生命之名",
      "钢琴改编"
    ],
    "totalBeats": 304,
    "noteCount": 1539,
    "durationSec": 203
  },
  {
    "id": "ghibli-waltz-of-chihiro",
    "title": "千寻的华尔兹 · Waltz of Chihiro",
    "subtitle": "《千与千寻》圆舞曲 · 千尋のワルツ（官方精校 G 大调独奏）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2001",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 96,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "G",
    "description": "《千与千寻》中温柔轻盈的 G 大调三拍子华尔兹官方精校版，篇幅精炼优美，非常适合初级到中级演奏者完整掌握。",
    "practiceTips": [
      "保持三拍子优雅的“强-弱-弱”律动，左手低音稳健、右手如圆舞般自然呼吸。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "千与千寻",
      "华尔兹",
      "易学经典"
    ],
    "totalBeats": 117,
    "noteCount": 362,
    "durationSec": 73
  },
  {
    "id": "ghibli-dragon-boy",
    "title": "龙少年 · Dragon Boy",
    "subtitle": "《千与千寻》官方钢琴独奏专辑 · 竜の少年（完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2001",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 108,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "出自《千与千寻》官方钢琴独奏专辑，东方五声调式与灵动节奏勾勒出白龙穿梭于神秘汤屋云海间的飒爽身姿。",
    "practiceTips": [
      "高音区颗粒清晰且富有张力，注意段落间的力度对比与节奏稳定。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "久石让",
      "千与千寻",
      "官方谱集",
      "完整乐谱"
    ],
    "totalBeats": 232,
    "noteCount": 530,
    "durationSec": 129
  },
  {
    "id": "ghibli-boiler-mushi",
    "title": "锅炉爷爷 · Boiler Mushi",
    "subtitle": "《千与千寻》经典配乐 · ボイラー虫（精校钢琴独奏）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2001",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 116,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "极具画面感与幽默韵律的《锅炉爷爷》精校独奏版（1,257 音符），俏皮的半音阶与稳健的机械低音律动还原煤炭精灵忙碌的汤屋锅炉房！",
    "practiceTips": [
      "左手稳定的节拍感就像锅炉运转的韵律，右手跳音轻巧灵动、切忌拖泥带水。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "久石让",
      "千与千寻",
      "俏皮律动",
      "完整乐谱"
    ],
    "totalBeats": 292,
    "noteCount": 1257,
    "durationSec": 151
  },
  {
    "id": "ghibli-promise-of-world",
    "title": "世界的约定 · The Promise of the World",
    "subtitle": "《哈尔的移动城堡》主题抒情曲 · 世界の約束（三拍子完整精校版）",
    "composer": "木村弓 / 久石让 · 宫崎骏",
    "era": "Studio Ghibli · 2004",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Bb",
    "description": "《哈尔的移动城堡》最温柔催泪的片尾主题曲《世界的约定》完整三拍子精校版（1,207 音符），悠扬哀婉的圆舞曲旋律娓娓道来永恒誓言。",
    "practiceTips": [
      "与《人生的旋转木马》同源主题动机，建议用柔和的歌唱性触键与「北欧毛毡立式」音色演绎。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "久石让",
      "哈尔的移动城堡",
      "世界的约定",
      "完整乐谱"
    ],
    "totalBeats": 423,
    "noteCount": 1167,
    "durationSec": 264
  },
  {
    "id": "ghibli-the-rain",
    "title": "雨 · The Rain",
    "subtitle": "《菊次郎的夏天》经典悲情独奏（双轨 88 键音乐会完整版）",
    "composer": "久石让 Joe Hisaishi",
    "era": "Joe Hisaishi · 1999",
    "category": "Ghibli",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "《菊次郎的夏天》中与《Summer》齐名的灵魂名曲《The Rain》双轨音乐会完整版（1,419 音符，C#1–D6 宽广音域），如雨滴倾泻般深沉克制又撕心裂肺。",
    "practiceTips": [
      "高潮段左手跨越宽广、右手旋律饱满，建议用 Shift+点击小节分段攻克织体层叠。",
      "极推荐搭配「月光夜曲」美学预设与「音乐会九尺三角」音色！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "久石让",
      "菊次郎的夏天",
      "The Rain",
      "音乐会完整版"
    ],
    "totalBeats": 428,
    "noteCount": 1416,
    "durationSec": 338
  },
  {
    "id": "ghibli-spring",
    "title": "Spring · 春日物语",
    "subtitle": "久石让经典钢琴独奏名曲（100% 精校完整版）",
    "composer": "久石让 Joe Hisaishi",
    "era": "Joe Hisaishi · 2005",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 88,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "久石让极具生命力的经典独奏《Spring》100% 网格精校完整版（1,117 音符，A1–D7 全音域），清泉般跃动的主题与渐进绽放的和声充满春日希望！",
    "practiceTips": [
      "保持轻快透亮的颗粒感，中段情绪层层推进时注意左右手平衡与踏板换气清晰。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "久石让",
      "Spring",
      "钢琴物语",
      "完整乐谱"
    ],
    "totalBeats": 244,
    "noteCount": 1117,
    "durationSec": 166
  },
  {
    "id": "ghibli-ponyo",
    "title": "悬崖上的金鱼姬 · Ponyo on the Cliff by the Sea",
    "subtitle": "《悬崖上的金鱼姬》欢快主题曲 · 崖の上のポニョ（精校完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2008",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 124,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "家喻户晓的《悬崖上的金鱼姬》主题曲 100% 网格精校钢琴独奏版，轻快活泼的“波妞波妞波妞鱼宝宝”旋律瞬间点亮海边童趣！",
    "practiceTips": [
      "F 大调轻快明朗，双手配合规整易上手，适合开启「明亮舞台三角」音色欢快弹奏！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "悬崖上的金鱼姬",
      "波妞",
      "欢快入门"
    ],
    "totalBeats": 168,
    "noteCount": 614,
    "durationSec": 81
  },
  {
    "id": "ghibli-mother-of-sea",
    "title": "海之母亲 · Mother of the Sea",
    "subtitle": "《悬崖上的金鱼姬》抒情主题 · 海のおかあさん（双轨三拍子完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 2008",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 80,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Ab",
    "description": "《悬崖上的金鱼姬》中圣洁宽广的《海之母亲》双轨精校完整版（C2–C6 宽广音域），三拍子摇篮曲般温柔托起蔚蓝深海的母爱与宁静。",
    "practiceTips": [
      "速度从容（80 BPM），三拍子伴奏如海浪轻缓起伏，右手旋律要连贯饱满。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "久石让",
      "悬崖上的金鱼姬",
      "摇篮曲",
      "完整乐谱"
    ],
    "totalBeats": 171,
    "noteCount": 621,
    "durationSec": 128
  },
  {
    "id": "ghibli-tonari-no-totoro",
    "title": "邻家的龙猫 · My Neighbor Totoro",
    "subtitle": "《龙猫》经典片尾主题曲 · となりのトトロ（精校完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1988",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 125,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "《龙猫》最经典的片尾同名主题曲《邻家的龙猫（となりのトトロ）》100% 网格精校完整版（1,379 音符），欢快跳跃的副歌与明亮和声重现童年奇遇！",
    "practiceTips": [
      "节奏明快爽朗，注意切分音的重音弹性，建议先用 80% 速度顺畅合手。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "龙猫",
      "同名主题曲",
      "完整乐谱"
    ],
    "totalBeats": 356,
    "noteCount": 1379,
    "durationSec": 171
  },
  {
    "id": "ghibli-innocent",
    "title": "Innocent · 天空之城（钢琴物语版）",
    "subtitle": "《Piano Stories Best '88-'08》久石让官方独奏精选版",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Piano Stories · 2008",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "收录于久石让《Piano Stories Best '88-'08》的《天空之城》经典独奏改编版，相比原声更富钢琴室乐的优雅深邃与诗意留白。",
    "practiceTips": [
      "细品每个乐句末端的柔和渐弱与空间感，推荐使用「音乐会九尺三角」或「北欧毛毡立式」。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "久石让",
      "天空之城",
      "Piano Stories",
      "完整乐谱"
    ],
    "totalBeats": 252,
    "noteCount": 518,
    "durationSec": 158
  },
  {
    "id": "ghibli-pigeons-and-boy",
    "title": "鸽子与少年 · Pigeons and a Boy",
    "subtitle": "《天空之城》晨光小号主题 · ハトと少年（官方 6/8 独奏版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1986",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 108,
    "timeSignature": [
      6,
      8
    ],
    "keySignature": "C",
    "description": "巴鲁在矿镇屋顶吹响晨光小号的经典插曲《鸽子与少年》官方钢琴独奏集完整版，6/8 拍清脆明快，充满微风与鸽群翱翔的自由朝气！",
    "practiceTips": [
      "以每小节两大拍（附点四分音符）来感受 6/8 拍的明快律动，右手旋律清亮挺拔。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "天空之城",
      "官方谱集",
      "6/8拍"
    ],
    "totalBeats": 258,
    "noteCount": 731,
    "durationSec": 143
  },
  {
    "id": "ghibli-gondoa",
    "title": "贡多亚的回忆 · Memories of Gondoa",
    "subtitle": "《天空之城》抒情插曲 · ゴンドアの思い出（官方独奏集完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1986",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 66,
    "timeSignature": [
      6,
      8
    ],
    "keySignature": "C",
    "description": "《天空之城》中令无数影迷难忘的《贡多亚的回忆》官方钢琴独奏完整版，宁静深沉的抒情旋律带着淡淡忧伤与故乡怀念。",
    "practiceTips": [
      "速度沉静（66 BPM），注重音色温暖度与和声色彩的自然过渡。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "久石让",
      "天空之城",
      "官方谱集",
      "抒情慢板"
    ],
    "totalBeats": 216,
    "noteCount": 748,
    "durationSec": 196
  },
  {
    "id": "ghibli-sheeta-decision",
    "title": "希达的决心 · Sheeta's Decision",
    "subtitle": "《天空之城》经典插曲 · シータの決意（官方独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1986",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "《天空之城》经典插曲《希达的决心》官方钢琴独奏版，清冽坚定的 c 小调主题短小精悍，非常适合完整跟练。",
    "practiceTips": [
      "旋律源自《伴随着你》核心动机，注意左手伴奏平稳支撑右手坚定线条。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "久石让",
      "天空之城",
      "官方谱集",
      "易学经典"
    ],
    "totalBeats": 164,
    "noteCount": 289,
    "durationSec": 103
  },
  {
    "id": "ghibli-moonlight-clouds",
    "title": "月光下的云海 · Moonlight Sea of Clouds",
    "subtitle": "《天空之城》夜空抒情曲 · 月光の雲海（官方独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1986",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 56,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "《天空之城》夜航云海的静谧插曲官方钢琴独奏版，如银色月光洒在无垠云层之上，极适合深夜慢速沉心弹奏。",
    "practiceTips": [
      "缓慢从容地倾听每个和弦的泛音衰减，推荐使用「水晶八音盒」或「北欧毛毡立式」音色。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "久石让",
      "天空之城",
      "夜曲慢板",
      "官方谱集"
    ],
    "totalBeats": 72,
    "noteCount": 257,
    "durationSec": 77
  },
  {
    "id": "ghibli-on-a-clear-day",
    "title": "晴朗的一天 · On a Clear Day",
    "subtitle": "《魔女宅急便》开篇主题 · 晴れた日に（官方 D 大调三拍子独奏）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1989",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 132,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "D",
    "description": "《魔女宅急便》开场草坪微风与收音机伴随的《晴朗的一天》官方钢琴独奏集完整版，D 大调三拍子清新明丽、轻松愉悦！",
    "practiceTips": [
      "三拍子如微风轻拂草地般轻盈自然，是练习优美小圆舞曲节奏感的绝佳教材。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "魔女宅急便",
      "三拍子",
      "官方谱集"
    ],
    "totalBeats": 255,
    "noteCount": 502,
    "durationSec": 116
  },
  {
    "id": "ghibli-departure-kiki",
    "title": "启程 · Departure (旅立ち)",
    "subtitle": "《魔女宅急便》飞向远方 · 旅立ち（官方 C 大调独奏集完整版）",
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
    "keySignature": "C",
    "description": "琪琪骑上扫帚告别家乡飞向星空的《启程（旅立ち）》官方钢琴独奏完整版（826 音符），C 大调明亮飞扬，充满少女启程闯荡世界的憧憬与勇气！",
    "practiceTips": [
      "开篇清脆音型与中段展翅高飞般的主题形成鲜明色彩层次，注意流畅连贯。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "魔女宅急便",
      "C大调",
      "官方谱集"
    ],
    "totalBeats": 228,
    "noteCount": 825,
    "durationSec": 143
  },
  {
    "id": "ghibli-starting-job",
    "title": "开始工作 · Starting the Job",
    "subtitle": "《魔女宅急便》面包店华尔兹 · 仕事はじめ（官方独奏集完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1989",
    "category": "Ghibli",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 156,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "《魔女宅急便》中最欢脱俏皮的《开始工作（仕事はじめ）》官方独奏完整版（1,604 音符），充满手风琴式欧陆集市风情与跃动活力！",
    "practiceTips": [
      "原曲轻快灵动，建议先降至 75% 速度练熟右手华丽跑动与左手弹性伴奏。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "久石让",
      "魔女宅急便",
      "欢快炫技",
      "官方谱集"
    ],
    "totalBeats": 388,
    "noteCount": 1596,
    "durationSec": 149
  },
  {
    "id": "ghibli-heartbroken-kiki",
    "title": "伤心的琪琪 · Heartbroken Kiki",
    "subtitle": "《魔女宅急便》温柔小品 · 傷心のキキ（精校 a 小调三拍子）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1989",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 2",
    "bpm": 88,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Am",
    "description": "《魔女宅急便》中安静细腻的 a 小调三拍子抒情小品，几乎全白键、织体纯净清澈，极适合初学者完整体验久石让的叙事魅力！",
    "practiceTips": [
      "白键为主、结构规整，放慢呼吸温柔弹出淡淡的成长烦恼与疗愈感。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "久石让",
      "魔女宅急便",
      "白键入门",
      "三拍子"
    ],
    "totalBeats": 102,
    "noteCount": 240,
    "durationSec": 70
  },
  {
    "id": "ghibli-nausicaa-requiem",
    "title": "风之谷安魂曲 · Nausicaä Requiem",
    "subtitle": "《风之谷》王蟲与娜乌西卡 · ナウシカ・レクイエム（音乐会进阶完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1984",
    "category": "Ghibli",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 7",
    "bpm": 70,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Cm",
    "description": "久石让早期最具震撼力的《风之谷安魂曲》音乐会进阶完整版（2,693 音符），从纯真童声“啦啦啦”主题层层推向史诗级浪漫变奏！",
    "practiceTips": [
      "全曲织体丰满宏大，建议分段利用 Shift+点击小节循环攻克华彩琶音段落。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "久石让",
      "风之谷",
      "音乐会进阶",
      "完整乐谱"
    ],
    "totalBeats": 417,
    "noteCount": 2693,
    "durationSec": 357
  },
  {
    "id": "ghibli-faraway-days",
    "title": "遥远的日子 · Faraway Days (风之谷)",
    "subtitle": "《风之谷》娜乌西卡钢琴主题 · はるかな地へ（88 键精校完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1984",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 84,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bm",
    "description": "《风之谷》标志性的空灵钢琴主题《遥远的日子》完整版（1,519 音符，D2–D6 音域），晶莹重复的钟声高音引出深远辽阔的宿命旋律。",
    "practiceTips": [
      "开篇同音重复要轻巧均匀，像遥远记忆中的风铃声，再用饱满和声展开主旋律。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "久石让",
      "风之谷",
      "经典主题",
      "完整乐谱"
    ],
    "totalBeats": 400,
    "noteCount": 1518,
    "durationSec": 286
  },
  {
    "id": "ghibli-bird-man",
    "title": "鸟之人 · The Bird Man",
    "subtitle": "《风之谷》片尾主题 · 鳥の人（官方钢琴独奏集完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1984",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "《风之谷》终幕希望之歌《鸟之人》官方钢琴独奏完整版（756 音符），阔朗昂扬的和弦进行描绘蓝衣人翱翔金色草原的壮美画卷。",
    "practiceTips": [
      "右手旋律宽广舒展，推荐使用「音乐会九尺三角」弹出明亮辽阔的史诗感。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "风之谷",
      "官方谱集",
      "完整乐谱"
    ],
    "totalBeats": 328,
    "noteCount": 756,
    "durationSec": 205
  },
  {
    "id": "ghibli-mehve",
    "title": "滑翔翼 · Mehve (メーヴェ)",
    "subtitle": "《风之谷》御风飞翔主题（官方钢琴独奏集完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1984",
    "category": "Ghibli",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 128,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bb",
    "description": "娜乌西卡乘白色滑翔翼御风而行的动感名曲《Mehve》官方钢琴独奏完整版（2,106 音符），疾风般的连绵织体酣畅淋漓！",
    "practiceTips": [
      "左手持续推进的流动音型需要松弛手腕配合，建议先用 75% 速度稳定律动。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "久石让",
      "风之谷",
      "动感进阶",
      "官方谱集"
    ],
    "totalBeats": 644,
    "noteCount": 2106,
    "durationSec": 302
  },
  {
    "id": "ghibli-princess-mononoke",
    "title": "幽灵公主主题曲 · Princess Mononoke",
    "subtitle": "《幽灵公主》同名主题歌 · もののけ姫（官方钢琴编配完整版）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1997",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "《幽灵公主》最经典的同名主题曲《もののけ姫》完整精校版（745 音符），空灵苍凉的旋律线条与庄严和声完美再现太古森林的神秘气韵。",
    "practiceTips": [
      "右手主旋律如男高音般纯净通透，注意长音时值完整与和声沉静铺垫。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "久石让",
      "幽灵公主",
      "同名主题曲",
      "完整乐谱"
    ],
    "totalBeats": 264,
    "noteCount": 675,
    "durationSec": 165
  },
  {
    "id": "ghibli-mononoke-medley",
    "title": "幽灵公主钢琴组曲 · Princess Mononoke Medley",
    "subtitle": "《阿席达卡战记》×《幽灵公主》×《阿席达卡与桑》史诗联奏完整版",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1997",
    "category": "Ghibli",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "串联《阿席达卡战记》《幽灵公主》《阿席达卡与桑》三大史诗主题的钢琴独奏组曲完整版（1,709 音符），气势恢宏又深情动人！",
    "practiceTips": [
      "乐曲横跨壮阔史诗与细腻抒情段落，注意用强弱对比塑造管弦乐般的立体层次。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "久石让",
      "幽灵公主",
      "史诗组曲",
      "完整乐谱"
    ],
    "totalBeats": 484,
    "noteCount": 1708,
    "durationSec": 382
  },
  {
    "id": "ghibli-journey-west",
    "title": "向西启程 · Journey to the West",
    "subtitle": "《幽灵公主》阿席达卡启程 · 旅立ち〜西へ（官方钢琴独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1997",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "阿席达卡骑着亚克路奔赴西方寻求命运答案的《向西启程》官方钢琴独奏版，坚定而苍茫的节拍充满史诗旅途张力。",
    "practiceTips": [
      "稳健的低音行进象征奔腾的步伐，右手旋律要弹出宽广厚重的叙事感。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "久石让",
      "幽灵公主",
      "官方谱集",
      "完整乐谱"
    ],
    "totalBeats": 164,
    "noteCount": 431,
    "durationSec": 103
  },
  {
    "id": "ghibli-eboshi",
    "title": "黑帽大人 · Lady Eboshi",
    "subtitle": "《幽灵公主》达达拉城主题 · エボシ御前（官方独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1997",
    "category": "Ghibli",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 73,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "《幽灵公主》中兼具威严与温柔的《黑帽大人》官方钢琴独奏版，东方调式韵味十足，结构凝练优美。",
    "practiceTips": [
      "速度沉稳（73 BPM），着重刻画厚实低音与清澈高音之间的戏剧对比。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "久石让",
      "幽灵公主",
      "官方谱集",
      "东方调式"
    ],
    "totalBeats": 140,
    "noteCount": 264,
    "durationSec": 115
  },
  {
    "id": "ghibli-adriatic-sea",
    "title": "飞向亚得里亚海 · To the Adriatic Sea",
    "subtitle": "《红猪》蔚蓝海空圆舞曲 · アドリアの海へ（官方 3/4 独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1992",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Bb",
    "description": "《红猪》中优雅复古的地中海三拍子名曲《飞向亚得里亚海》官方钢琴独奏完整版，宛如红色水上飞机掠过碧海晴空！",
    "practiceTips": [
      "搭配「维也纳沙龙复古」音色与「维也纳羊皮纸」预设，感受黄金年代的浪漫航空情怀。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "久石让",
      "红猪",
      "三拍子",
      "官方谱集"
    ],
    "totalBeats": 165,
    "noteCount": 510,
    "durationSec": 103
  },
  {
    "id": "ghibli-trap-of-clouds",
    "title": "云海陷阱 · Doom - Trap of Clouds",
    "subtitle": "《红猪》复古爵士小品 · 雲の罠（官方钢琴独奏集）",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · 1992",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "《红猪》极具戏剧色彩与复古和声魅力的《云海陷阱》官方钢琴独奏版，短小精致、氛围感十足。",
    "practiceTips": [
      "留意半音和声色彩变化，触键保持清晰利落。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "久石让",
      "红猪",
      "官方谱集",
      "爵士色彩"
    ],
    "totalBeats": 104,
    "noteCount": 325,
    "durationSec": 65
  },
  {
    "id": "ghibli-medley",
    "title": "吉卜力钢琴经典联奏 · Studio Ghibli Piano Medley",
    "subtitle": "《哈尔》×《千寻》×《天空之城》×《龙猫》×《魔女》6 分钟全景独奏",
    "composer": "久石让 Joe Hisaishi · 宫崎骏",
    "era": "Studio Ghibli · Anthology",
    "category": "Ghibli",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 116,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Bb",
    "description": "6 分钟超长沉浸式《吉卜力钢琴经典联奏》100% 网格精校版（2,058 音符，A1–Eb6 全音域），一曲畅游久石让与宫崎骏最动人的旋律银河！",
    "practiceTips": [
      "全曲巧妙衔接多部经典电影主题，极适合作为音乐会压轴表演或完整跟弹享受！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "久石让",
      "宫崎骏",
      "经典联奏",
      "6分钟完整版"
    ],
    "totalBeats": 630,
    "noteCount": 2058,
    "durationSec": 326
  },
  {
    "id": "anime-inuyasha-affections",
    "title": "穿越时空的思念 · 犬夜叉",
    "subtitle": "Affections Touching Across Time · 時代を越える想い（精校完整版）",
    "composer": "和田薰 Kaoru Wada · 犬夜叉",
    "era": "Anime · 2001",
    "category": "Anime",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 74,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Gm",
    "description": "《犬夜叉》传世催泪配乐《穿越时空的思念》精校完整钢琴独奏版，如清风拂过千年时光的古风小调旋律纯净动人，极易上手弹奏。",
    "practiceTips": [
      "推荐切换「北欧毛毡立式」或「音乐会九尺三角」音色，以温柔歌唱性连奏表现跨越五百年的深情。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "犬夜叉",
      "穿越时空的思念",
      "催泪经典"
    ],
    "totalBeats": 140,
    "noteCount": 477,
    "durationSec": 114
  },
  {
    "id": "anime-inuyasha-fukai-mori",
    "title": "深邃森林 · Fukai Mori (犬夜叉 ED2)",
    "subtitle": "《犬夜叉》杀生丸经典片尾曲 · 深い森（双轨精校完整版）",
    "composer": "Do As Infinity · 犬夜叉",
    "era": "Anime · 2001",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 81,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Em",
    "description": "《犬夜叉》人气最高的片尾曲《深邃森林》100% 精准双轨完整版（1,616 音符），苍凉辽阔的前奏与深情副歌完美再现！",
    "practiceTips": [
      "左右手双轨清晰分谱，可用「伴奏练右」模式沉浸式演练副歌旋律。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "犬夜叉",
      "深邃森林",
      "双轨完整"
    ],
    "totalBeats": 320,
    "noteCount": 1614,
    "durationSec": 237
  },
  {
    "id": "anime-mitsuha-theme",
    "title": "三叶的主题曲 · 你的名字。",
    "subtitle": "Mitsuha's Theme · 三葉のテーマ（官方原版双轨钢琴）",
    "composer": "RADWIMPS · 新海诚",
    "era": "Anime · 2016",
    "category": "Anime",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 64,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "新海诚《你的名字。》最纯净催泪的官方原版纯钢琴曲《三叶的主题曲》（99% 节拍精准双轨），清澈温柔、直抵心底！",
    "practiceTips": [
      "C 大调且速度舒缓（64 BPM），切换「北欧毛毡立式」音色，极适合初学者完整学会整首新海诚原声！"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "你的名字",
      "新海诚",
      "官方原版"
    ],
    "totalBeats": 244,
    "noteCount": 712,
    "durationSec": 229
  },
  {
    "id": "anime-yoasobi-racing",
    "title": "向夜晚奔去 · 夜に駆ける (YOASOBI)",
    "subtitle": "Racing Into The Night（双轨精校完整钢琴版）",
    "composer": "Ayase / YOASOBI",
    "era": "J-Pop / ACG · 2019",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 130,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "YOASOBI 现象级神曲《夜に駆ける》双轨全长完整版（2,947 音符），灵动跳跃的钢琴前奏、都市律动与转调副歌完整呈现！",
    "practiceTips": [
      "节奏明快灵动，建议开启「明亮舞台三角」音色，用 70% 慢速攻克切分与升调副歌。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "YOASOBI",
      "夜に駆ける",
      "双轨完整"
    ],
    "totalBeats": 560,
    "noteCount": 2946,
    "durationSec": 258
  },
  {
    "id": "anime-oshi-no-ko-idol",
    "title": "偶像 · Idol (我推的孩子 OP)",
    "subtitle": "《我推的孩子》YOASOBI 100% 精校完整钢琴版",
    "composer": "Ayase / YOASOBI · 我推的孩子",
    "era": "Anime · 2023",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 165,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "G#m",
    "description": "席卷全球的《我推的孩子》主题曲《Idol》100% 精准制谱钢琴独奏版，从神秘哥特和弦前奏到华丽璀璨的偶像副歌燃爆全场！",
    "practiceTips": [
      "原速 165 BPM 极具张力，推荐先用「舞台瀑布流」欣赏完整落键，再以 70% 速度分段练习。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "我推的孩子",
      "YOASOBI",
      "热门新番"
    ],
    "totalBeats": 216,
    "noteCount": 1104,
    "durationSec": 79
  },
  {
    "id": "anime-chainsaw-kickback",
    "title": "KICK BACK · 电锯人 OP (米津玄师)",
    "subtitle": "《链锯人 Chainsaw Man》米津玄师 100% 精校钢琴版",
    "composer": "米津玄师 Kenshi Yonezu · 电锯人",
    "era": "Anime · 2022",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 102,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C#m",
    "description": "米津玄师为《电锯人》打造的狂放神曲《KICK BACK》100% 节拍精准钢琴版，极具冲击力的低音贝斯律动与洗脑副歌一气呵成！",
    "practiceTips": [
      "左手重低音切分极具摇滚律动感，可配合「明亮舞台三角」或「经典复古电钢」音色演奏。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "米津玄师",
      "电锯人",
      "高燃节奏"
    ],
    "totalBeats": 124,
    "noteCount": 759,
    "durationSec": 73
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
    "title": "若能绽放光芒 · 光るなら (Animenz 完整版)",
    "subtitle": "《四月是你的谎言》OP Animenz 全长音乐会独奏版",
    "composer": "Goose house / arr. Animenz · 四月是你的谎言",
    "era": "Anime · 2014",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 82,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "《四月是你的谎言》片头曲 Animenz 殿堂级全长完整钢琴编配（3,315 音符，99% 精校），璀璨华丽的樱花音瀑与激昂副歌一气呵成！",
    "practiceTips": [
      "A 大调含 F#、C#、G# 三个升号，Animenz 炫技全本推荐在瀑布流模式欣赏或 65% 慢速分段攻克！"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "四月是你的谎言",
      "Animenz",
      "完整乐谱"
    ],
    "totalBeats": 428,
    "noteCount": 3315,
    "durationSec": 313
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
    "bpm": 132,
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
    "noteCount": 3421,
    "durationSec": 240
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
    "keySignature": "F",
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
    "keySignature": "Ebm",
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
    "bpm": 90,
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
    "totalBeats": 126,
    "noteCount": 401,
    "durationSec": 84
  },
  {
    "id": "anime-guilty-crown-my-dearest",
    "title": "My Dearest · 罪恶王冠 OP1 (Animenz)",
    "subtitle": "《罪恶王冠》supercell（Animenz 完整音乐会独奏版）",
    "composer": "ryo (supercell) / arr. Animenz · 罪恶王冠",
    "era": "Anime · 2011",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 118,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "二次元钢琴史诗名篇 Animenz《My Dearest》全长精校双轨版（4,997 音符），如交响乐般波澜壮阔的八度华彩与深情歌唱交织！",
    "practiceTips": [
      "标准左右手分轨，极适合在「舞台瀑布流」全屏欣赏真实三角钢琴采样演绎！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "罪恶王冠",
      "Animenz",
      "史诗全本"
    ],
    "totalBeats": 640,
    "noteCount": 4989,
    "durationSec": 325
  },
  {
    "id": "anime-guilty-crown-euterpe",
    "title": "Euterpe · 罪恶王冠 (祈祷之歌)",
    "subtitle": "《罪恶王冠》EGOIST 经典插曲（双轨抒情完整版）",
    "composer": "ryo (supercell) / EGOIST · 罪恶王冠",
    "era": "Anime · 2011",
    "category": "Anime",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 91,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Eb",
    "description": "《罪恶王冠》空灵圣洁的三拍子经典插曲《Euterpe》双轨精校完整版（99% 节拍精准），如花瓣般柔美清澈，极易上手弹奏。",
    "practiceTips": [
      "三拍子柔情吟唱，推荐搭配「北欧毛毡立式」音色细品温柔起伏。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "罪恶王冠",
      "EGOIST",
      "抒情易学"
    ],
    "totalBeats": 279,
    "noteCount": 668,
    "durationSec": 184
  },
  {
    "id": "anime-kabaneri-ninelie",
    "title": "ninelie · 甲铁城的卡巴内瑞 ED (Theishter)",
    "subtitle": "Aimer with chelly / 泽野弘之（Theishter 完整钢琴版）",
    "composer": "泽野弘之 / arr. Theishter · 甲铁城",
    "era": "Anime · 2016",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "泽野弘之携手 Aimer 打造的殿堂级片尾曲《ninelie》Theishter 全长精校钢琴版（2,717 音符），如星雨倾泻的华丽分解织体令人沉醉！",
    "practiceTips": [
      "前奏高音琶音晶莹剔透，可先将速度调至 75% 体会流动的和声推进。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "泽野弘之",
      "Theishter",
      "完整乐谱"
    ],
    "totalBeats": 440,
    "noteCount": 2717,
    "durationSec": 275
  },
  {
    "id": "anime-railgun",
    "title": "Only My Railgun · 某科学的超电磁炮 OP",
    "subtitle": "fripSide 经典燃曲（100% 精校完整钢琴版）",
    "composer": "八木沼悟志 (fripSide) · 超电磁炮",
    "era": "Anime · 2009",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 142,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "G#m",
    "description": "B站镇站之宝《Only My Railgun》100% 精准制谱钢琴独奏版，经典前奏与燃爆全场的疾走副歌原味重现！",
    "practiceTips": [
      "切换「明亮舞台三角」音色，突出十六分音符的爽利颗粒感与电磁律动！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "超电磁炮",
      "镇站神曲",
      "完整乐谱"
    ],
    "totalBeats": 216,
    "noteCount": 926,
    "durationSec": 91
  },
  {
    "id": "anime-angel-beats-op",
    "title": "My Soul, Your Beats! · Angel Beats! OP",
    "subtitle": "《Angel Beats!》麻枝准经典钢琴前奏神曲（双轨完整版）",
    "composer": "麻枝准 / Lia · Key / Angel Beats!",
    "era": "Anime · 2010",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 145,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "动漫史最具辨识度的纯钢琴前奏名曲《My Soul, Your Beats!》100% 精准双轨版，清澈高音如星辰坠落般惊艳！",
    "practiceTips": [
      "开篇标志性的钢琴前奏双轨分明，建议先用「仅右手」练熟清澈的颗粒触键。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "Angel Beats",
      "麻枝准",
      "钢琴前奏神曲"
    ],
    "totalBeats": 216,
    "noteCount": 687,
    "durationSec": 89
  },
  {
    "id": "anime-angel-beats-brave-song",
    "title": "Brave Song · Angel Beats! ED",
    "subtitle": "《Angel Beats!》麻枝准经典片尾曲（双轨完整全本）",
    "composer": "麻枝准 / 多田葵 · Key / Angel Beats!",
    "era": "Anime · 2010",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 126,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "《Angel Beats!》最感人至深的片尾曲《Brave Song》100% 精准双轨全本（2,603 音符），深情大气、层次丰满。",
    "practiceTips": [
      "全长双轨编配，适合配合「维也纳沙龙复古」音色细腻表达渐变情感。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "Angel Beats",
      "麻枝准",
      "双轨完整"
    ],
    "totalBeats": 656,
    "noteCount": 2599,
    "durationSec": 312
  },
  {
    "id": "anime-air-tori-no-uta",
    "title": "鸟之诗 · Tori no Uta (AIR OP)",
    "subtitle": "《AIR》ACGN 国歌级主题曲 · 鳥の詩（双轨精校完整版）",
    "composer": "折户伸治 / 麻枝准 · Key / AIR",
    "era": "Anime · 2000",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "被誉为“ACG 国歌”的 Key 社传世名曲《鸟之诗》双轨精校完整版，澄澈蓝天般开阔抒情的旋律百听不厌！",
    "practiceTips": [
      "左右手双轨清晰分谱，副歌旋律宽广动人，注意踏板随和声干净换踩。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "二次元",
      "AIR",
      "鸟之诗",
      "ACG国歌"
    ],
    "totalBeats": 328,
    "noteCount": 969,
    "durationSec": 164
  },
  {
    "id": "anime-clannad-toki",
    "title": "时之刻曲 · CLANNAD ~After Story~ OP",
    "subtitle": "Toki wo Kizamu Uta · 時を刻む唄（双轨精校完整版）",
    "composer": "麻枝准 / Lia · Key / CLANNAD",
    "era": "Anime · 2008",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 136,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "G",
    "description": "催泪神作《CLANNAD ~After Story~》开篇钢琴神曲《时之刻曲》100% 精准双轨版，晶莹剔透的钢琴主题瞬间唤醒回忆！",
    "practiceTips": [
      "开篇清冷纯净的高音区极其动人，可先以 80% 速度细腻控制双手平衡。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "CLANNAD",
      "麻枝准",
      "催泪神曲"
    ],
    "totalBeats": 200,
    "noteCount": 633,
    "durationSec": 88
  },
  {
    "id": "anime-clannad-mag-mell",
    "title": "Mag Mell · CLANNAD OP (钢琴之森版)",
    "subtitle": "《CLANNAD》第一季经典主题曲（双轨完整钢琴版）",
    "composer": "eufonius / 麻枝准 · Key / CLANNAD",
    "era": "Anime · 2007",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 135,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "《CLANNAD》第一季经典主题曲《Mag Mell》100% 精准双轨全本（1,848 音符），如春日樱花大道般温暖明媚！",
    "practiceTips": [
      "搭配「樱岚印象」美学预设，轻盈流畅的右手旋律极具春日气息。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "CLANNAD",
      "春日樱花",
      "双轨完整"
    ],
    "totalBeats": 608,
    "noteCount": 1844,
    "durationSec": 270
  },
  {
    "id": "anime-sao-crossing-field",
    "title": "Crossing Field · 刀剑神域 OP1",
    "subtitle": "《刀剑神域 SAO》LiSA 精校完整钢琴版",
    "composer": "渡辺翔 / LiSA · Sword Art Online",
    "era": "Anime · 2012",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 176,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Dm",
    "description": "《刀剑神域》经典燃向片头曲《Crossing Field》精校完整钢琴版（1,283 音符），高能疾走节奏与标志性高音前奏完整重现！",
    "practiceTips": [
      "原速 176 BPM 极快，练习时务必先降至 65%–70% 配合 A-B 循环打磨。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "刀剑神域",
      "LiSA",
      "高燃进阶"
    ],
    "totalBeats": 264,
    "noteCount": 1283,
    "durationSec": 90
  },
  {
    "id": "anime-aot-jiyuu",
    "title": "自由之翼 · 进击的巨人 OP2",
    "subtitle": "Jiyuu no Tsubasa · 自由の翼（100% 精校全本钢琴版）",
    "composer": "Linked Horizon · 进击的巨人",
    "era": "Anime · 2013",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 157,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bm",
    "description": "《进击的巨人》气势恢宏的进行曲神作《自由之翼》100% 精准制谱全本（3,410 音符），震撼磅礴、热血沸腾！",
    "practiceTips": [
      "推荐切换「音乐会九尺三角」音色与「舞台瀑布流」，体验交响诗般的钢琴震撼！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "进击的巨人",
      "史诗燃曲",
      "完整乐谱"
    ],
    "totalBeats": 648,
    "noteCount": 3410,
    "durationSec": 248
  },
  {
    "id": "anime-conan-secret",
    "title": "Secret of My Heart · 名侦探柯南 ED9",
    "subtitle": "《名侦探柯南》仓木麻衣经典片尾曲（双轨完整版）",
    "composer": "大野爱果 / 仓木麻衣 · 名侦探柯南",
    "era": "Anime · 2000",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bb",
    "description": "《名侦探柯南》最具童年回忆的经典片尾曲《Secret of My Heart》100% 精准双轨全本（1,780 音符），温柔律动百听不厌！",
    "practiceTips": [
      "双轨编配规整清晰，非常适合用「伴奏练右」重温柯南经典旋律。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "二次元",
      "名侦探柯南",
      "仓木麻衣",
      "童年经典"
    ],
    "totalBeats": 380,
    "noteCount": 1778,
    "durationSec": 190
  },
  {
    "id": "anime-digimon-butterfly",
    "title": "Butter-Fly · 数码宝贝 OP",
    "subtitle": "《数码宝贝大冒险》和田光司永恒燃曲（100% 精校钢琴版）",
    "composer": "千绵伟功 / 和田光司 · 数码宝贝",
    "era": "Anime · 1999",
    "category": "Anime",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 140,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "陪伴一代人成长的《数码宝贝》主题曲《Butter-Fly》100% 节拍精准钢琴版，响起前奏瞬间点燃无限大的梦想！",
    "practiceTips": [
      "织体简洁明快（489 音符），初中级学习者也能轻松弹响这段热血童年！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "二次元",
      "数码宝贝",
      "Butter-Fly",
      "童年神曲"
    ],
    "totalBeats": 164,
    "noteCount": 489,
    "durationSec": 70
  },
  {
    "id": "anime-kaguya-chika",
    "title": "书记舞 · 辉夜大小姐想让我告白 ED",
    "subtitle": "Chikatto Chika Chika · チカっとチカ千花っ♡（双轨完整版）",
    "composer": "小原好美 · 辉夜大小姐想让我告白",
    "era": "Anime · 2019",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 92,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "风靡全网的藤原千花《书记舞》100% 精准双轨完整钢琴版（1,100 音符），欢快俏皮、充满元气！",
    "practiceTips": [
      "搭配「明亮舞台三角」或「水晶钢片琴」音色，轻快跳跃感十足！"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "二次元",
      "辉夜大小姐",
      "书记舞",
      "双轨完整"
    ],
    "totalBeats": 132,
    "noteCount": 1100,
    "durationSec": 86
  },
  {
    "id": "anime-ngnl-this-game",
    "title": "This Game · 游戏人生 OP",
    "subtitle": "《No Game No Life》铃木木乃美（双轨精校完整版）",
    "composer": "若林充 / 铃木木乃美 · 游戏人生",
    "era": "Anime · 2014",
    "category": "Anime",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 147,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "E",
    "description": "动画《游戏人生》超人气钢琴摇滚神曲《This Game》双轨精校完整版（1,488 音符），极具辨识度的炫丽钢琴前奏震撼人心！",
    "practiceTips": [
      "经典高速钢琴前奏，善用 A-B 段落循环 + 慢练阶梯从 65% 逐步攻克！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "二次元",
      "游戏人生",
      "钢琴摇滚",
      "双轨完整"
    ],
    "totalBeats": 288,
    "noteCount": 1488,
    "durationSec": 118
  },
  {
    "id": "anime-fairy-tail",
    "title": "妖精的尾巴主旋律 · Fairy Tail Main Theme",
    "subtitle": "《妖精的尾巴》高梨康治经典凯尔特燃曲（双轨完整版）",
    "composer": "高梨康治 · 妖精的尾巴",
    "era": "Anime · 2009",
    "category": "Anime",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 108,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "G",
    "description": "《妖精的尾巴》最具代表性的凯尔特风情主旋律双轨钢琴独奏（100% 精准制谱），热血又温暖，极易上手！",
    "practiceTips": [
      "篇幅精炼、双轨清晰，适合作为中初级进阶的完整动漫独奏曲目。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "二次元",
      "妖精的尾巴",
      "双轨完整",
      "易学经典"
    ],
    "totalBeats": 168,
    "noteCount": 438,
    "durationSec": 93
  },
  {
    "id": "anime-sailor-moon",
    "title": "月光传说 · 美少女战士 OP",
    "subtitle": "Moonlight Densetsu · ムーンライト伝説（100% 精校完整版）",
    "composer": "小诸铁矢 · 美少女战士",
    "era": "Anime · 1992",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 140,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "永恒的二次元怀旧经典《美少女战士·月光传说》100% 精准完整钢琴版（1,233 音符），浪漫神秘的经典旋律瞬间梦回童年！",
    "practiceTips": [
      "搭配「月光夜曲」美学预设，轻盈流畅的左手律动衬托华丽主旋律。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "美少女战士",
      "怀旧经典",
      "完整乐谱"
    ],
    "totalBeats": 388,
    "noteCount": 1227,
    "durationSec": 166
  },
  {
    "id": "anime-arcane-guyongzhe",
    "title": "孤勇者 · 英雄联盟：双城之战",
    "subtitle": "《英雄联盟：双城之战》中文主题曲（双轨精校完整版）",
    "composer": "钱雷 / 陈奕迅 · 英雄联盟动画",
    "era": "Animation · 2021",
    "category": "Anime",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 65,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "B",
    "description": "《双城之战》现象级主题曲《孤勇者》100% 精准双轨钢琴全本（1,744 音符），从深沉独白到高燃合唱层次震撼！",
    "practiceTips": [
      "标准双轨分谱，副歌厚重和弦可用手臂重力自然下沉弹出饱满共鸣。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "二次元",
      "双城之战",
      "孤勇者",
      "双轨完整"
    ],
    "totalBeats": 268,
    "noteCount": 1744,
    "durationSec": 247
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
    "id": "cine-truth-that-you-leave",
    "title": "The Truth That You Leave · 高至豪",
    "subtitle": "Pianoboy 高至豪国民级治愈钢琴名曲（精校完整版）",
    "composer": "Pianoboy 高至豪",
    "era": "Neoclassical · 2005",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bb",
    "description": "华语最具代表性的治愈系钢琴名曲《The Truth That You Leave》完整精校版（1,516 音符，98% 网格精准），经典循环伴奏如雨丝般温柔绵延！",
    "practiceTips": [
      "先稳住左手 4 小节经典琶音循环，右手旋律自然流畅如倾诉般动人。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "现代治愈",
      "高至豪",
      "必弹经典",
      "完整乐谱"
    ],
    "totalBeats": 224,
    "noteCount": 1516,
    "durationSec": 177
  },
  {
    "id": "cine-amelie-comptine",
    "title": "另一个夏天的童谣 · 天使爱美丽",
    "subtitle": "Comptine d'un autre été: L'après-midi（100% 精校完整版）",
    "composer": "Yann Tiersen · 扬·提尔森",
    "era": "Film Score · 2001",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 100,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Em",
    "description": "法国经典电影《天使爱美丽》传世钢琴插曲 100% 精准完整独奏版，如巴黎午后阳光般浪漫灵动、百弹不厌！",
    "practiceTips": [
      "左手 Em–G–Bm–D 四和弦波浪贯穿全曲，搭配「北欧毛毡立式」或「维也纳沙龙复古」极具法式浪漫！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "电影配乐",
      "天使爱美丽",
      "法式浪漫",
      "完整乐谱"
    ],
    "totalBeats": 212,
    "noteCount": 1017,
    "durationSec": 127
  },
  {
    "id": "cn-qinghuaci",
    "title": "青花瓷 · 国风钢琴独奏",
    "subtitle": "中国风经典旋律（100% 精校双轨完整钢琴版）",
    "composer": "周杰伦 · 国风经典",
    "era": "Chinese Style · 2007",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "天青色等烟雨！100% 节拍精准双轨完整版《青花瓷》钢琴独奏（1,355 音符），古典五声韵味与清雅分解伴奏浑然天成。",
    "practiceTips": [
      "高音区如青花瓷釉色般清亮剔透，推荐搭配「音乐会九尺三角」或「水晶钢片琴」试弹！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "国风经典",
      "青花瓷",
      "五声音阶",
      "双轨完整"
    ],
    "totalBeats": 416,
    "noteCount": 1352,
    "durationSec": 260
  },
  {
    "id": "cn-jasmine",
    "title": "茉莉花 · 中国经典民歌",
    "subtitle": "Jasmine Flower · 江苏经典《好一朵美丽的茉莉花》钢琴独奏版",
    "composer": "中国传统民歌 · 江南经典",
    "era": "Chinese Folk",
    "category": "Chinese",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 88,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "家喻户晓的中国江苏民歌《茉莉花》（好一朵美丽的茉莉花）标准钢琴独奏版。包含典雅温润的主题呈示与璀璨华丽的八度变奏尾声，如江南水乡般婉转灵动。",
    "practiceTips": [
      "C 大调纯白键极易上手！第一段轻柔歌唱，第二段八度变奏保持手腕松弛、高音明亮清澈。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "国风经典",
      "茉莉花",
      "入门易学",
      "五声音阶"
    ],
    "totalBeats": 148,
    "noteCount": 533,
    "durationSec": 101
  },
  {
    "id": "cn-purple-bamboo",
    "title": "紫竹调 · 江南丝竹名曲",
    "subtitle": "Purple Bamboo Melody · 传统国风钢琴独奏（100% 精校版）",
    "composer": "中国江南传统名曲",
    "era": "Chinese Folk",
    "category": "Chinese",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 96,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "C",
    "description": "江南丝竹代表作《紫竹调》纯正 C 大调五声钢琴独奏（100% 精准制谱），婉转清丽如水乡竹影微风。",
    "practiceTips": [
      "纯白键为主、篇幅精巧，适合每日视奏或轻松解压弹奏。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "国风经典",
      "紫竹调",
      "C大调入门",
      "江南丝竹"
    ],
    "totalBeats": 106,
    "noteCount": 411,
    "durationSec": 66
  },
  {
    "id": "cn-defend-yellow-river",
    "title": "保卫黄河 · 黄河大合唱",
    "subtitle": "Defend the Yellow River · 冼星海《黄河大合唱》经典钢琴版",
    "composer": "冼星海 · 中国经典",
    "era": "Chinese Classic · 1939",
    "category": "Chinese",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 132,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "G",
    "description": "冼星海不朽名作《黄河大合唱》第七乐章《保卫黄河》标准钢琴独奏版（G 大调 2/4 拍进行曲），完整呈现“风在吼、马在叫”至“保卫全中国”的昂扬齐奏与八度高潮！",
    "practiceTips": [
      "G 大调 2/4 拍进行曲！左手采用利落断奏模仿行军鼓点，第二段八度齐奏果断有力、气势磅礴。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "国风经典",
      "黄河大合唱",
      "进行曲",
      "完整乐谱"
    ],
    "totalBeats": 136,
    "noteCount": 450,
    "durationSec": 62
  },
  {
    "id": "cine-la-la-land",
    "title": "米娅与塞巴斯蒂安 · 爱乐之城",
    "subtitle": "Mia & Sebastian's Theme ·《爱乐之城》完整抒情钢琴独奏版",
    "composer": "Justin Hurwitz · 爱乐之城",
    "era": "Film Score · 2016",
    "category": "Cinematic",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 82,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "A",
    "description": "奥斯卡最佳配乐《爱乐之城》最动人的三拍子钢琴主题，轻盈梦幻的华尔兹与深情浪漫的爵士色彩交织！",
    "practiceTips": [
      "搭配「维也纳沙龙复古」音色与「月光夜曲」主题，重现洛杉矶星空下的浪漫独奏。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "电影配乐",
      "爱乐之城",
      "三拍子华尔兹",
      "浪漫经典"
    ],
    "totalBeats": 108,
    "noteCount": 297,
    "durationSec": 79
  },
  {
    "id": "cine-pirates",
    "title": "加勒比海盗 · He's a Pirate",
    "subtitle": "《加勒比海盗》克劳斯·巴德尔特 / 汉斯·季默（100% 精校版）",
    "composer": "Klaus Badelt / Hans Zimmer · 加勒比海盗",
    "era": "Film Score · 2003",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 168,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Dm",
    "description": "影史最燃冒险配乐《加勒比海盗 · He's a Pirate》100% 精准制谱钢琴独奏版（1,185 音符），乘风破浪的澎湃律动停不下来！",
    "practiceTips": [
      "三拍子疾驰律动极具气势，建议先调至 75% 速度练熟左手强拍低音跃动。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "电影配乐",
      "加勒比海盗",
      "汉斯季默",
      "高燃经典"
    ],
    "totalBeats": 273,
    "noteCount": 985,
    "durationSec": 98
  },
  {
    "id": "cine-skyfall",
    "title": "Skyfall · 007 大破天幕杀机",
    "subtitle": "Adele 奥斯卡最佳电影主题曲（主旋律 + 完整钢琴独奏版）",
    "composer": "Adele / Paul Epworth · 007",
    "era": "Film & Pop · 2012",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "Adele 斩获奥斯卡的 007 主题曲《Skyfall》精校完整钢琴版（1,200 音符），标志性的神秘 C 小调和弦与宏大副歌张力十足！",
    "practiceTips": [
      "75 BPM 稳健深沉，推荐「音乐会九尺三角」音色表现低音区的磅礴厚度。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "电影配乐",
      "Adele",
      "007",
      "深沉大气"
    ],
    "totalBeats": 344,
    "noteCount": 1543,
    "durationSec": 272
  },
  {
    "id": "cine-someone-like-you",
    "title": "Someone Like You · Adele",
    "subtitle": "Adele 经典抒情金曲（A 大调主旋律 + 标志性分解和弦完整版）",
    "composer": "Adele / Dan Wilson",
    "era": "Pop Ballad · 2011",
    "category": "Cinematic",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 68,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "全球传唱度最高的钢琴流行抒情经典《Someone Like You》100% 精准双轨版（1,476 音符），如流水般温柔连绵的 A 大调分解和弦！",
    "practiceTips": [
      "A 大调原调！左手分解和弦与低音根音保持轻柔均匀，右手清晰唱出副歌高音旋律线。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "流行经典",
      "Adele",
      "分解和弦",
      "双轨完整"
    ],
    "totalBeats": 128,
    "noteCount": 697,
    "durationSec": 113
  },
  {
    "id": "cine-minecraft-wet-hands",
    "title": "Wet Hands · 我的世界 (C418)",
    "subtitle": "《Minecraft》最治愈纯钢琴原声（100% 精校完整版）",
    "composer": "C418 (Daniel Rosenfeld) · Minecraft",
    "era": "Game OST · 2011",
    "category": "Cinematic",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 78,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "《我的世界》最温暖怀旧的纯钢琴原声《Wet Hands》100% 精准制谱版，极简纯净、治愈解压，零基础也能快速完整弹出！",
    "practiceTips": [
      "搭配「北欧毛毡立式」音色，每一颗音符都像方块世界黄昏的余晖一样温柔。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "游戏原声",
      "我的世界",
      "极简治愈",
      "新手必弹"
    ],
    "totalBeats": 104,
    "noteCount": 231,
    "durationSec": 80
  },
  {
    "id": "cine-bella-ciao",
    "title": "啊朋友再见 · Bella Ciao",
    "subtitle": "《纸钞屋》经典意大利民歌（MusicXML 完整原谱）",
    "composer": "意大利经典民歌",
    "era": "Folk & Film",
    "category": "Cinematic",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 124,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "风靡全球的意大利经典旋律《Bella Ciao》直采 MusicXML 原谱，左手稳健进行曲节拍与朗朗上口的小调主旋律极易上手！",
    "practiceTips": [
      "A 小调清晰好认，适合配合节拍器练习轻快明朗的欧洲民谣律动。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "电影热曲",
      "世界民歌",
      "MusicXML原谱",
      "易学经典"
    ],
    "totalBeats": 152,
    "noteCount": 753,
    "durationSec": 74
  },
  {
    "id": "cine-ff7-main",
    "title": "最终幻想 VII 主题曲 · Final Fantasy VII",
    "subtitle": "植松伸夫游戏音乐史诗（100% 精校钢琴独奏版）",
    "composer": "植松伸夫 Nobuo Uematsu · Final Fantasy VII",
    "era": "Game OST · 1997",
    "category": "Cinematic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "游戏配乐史不朽丰碑《最终幻想 VII》主旋律 100% 精准制谱钢琴独奏版（836 音符），从温柔星河前奏一路升华为壮阔冒险诗篇！",
    "practiceTips": [
      "搭配「音乐会九尺三角」音色与「月光夜曲」预设，感受植松伸夫笔下的辽阔史诗感。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "游戏原声",
      "最终幻想",
      "植松伸夫",
      "完整乐谱"
    ],
    "totalBeats": 228,
    "noteCount": 834,
    "durationSec": 143
  },
  {
    "id": "cine-zelda-lullaby",
    "title": "塞尔达的摇篮曲 · Zelda's Lullaby",
    "subtitle": "《塞尔达传说》近藤浩治永恒主题（100% 精校钢琴版）",
    "composer": "近藤浩治 Koji Kondo · The Legend of Zelda",
    "era": "Game OST · 1991",
    "category": "Cinematic",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 90,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "G",
    "description": "任天堂传奇系列《塞尔达传说》最深入人心的三拍子主题《塞尔达的摇篮曲》100% 精准制谱钢琴独奏，如海拉鲁星夜般温柔圣洁！",
    "practiceTips": [
      "推荐切换「北欧毛毡立式」或「水晶钢片琴」音色，细腻勾勒温柔梦幻的三拍子摇曳。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "游戏原声",
      "塞尔达传说",
      "三拍子治愈",
      "完整乐谱"
    ],
    "totalBeats": 240,
    "noteCount": 511,
    "durationSec": 160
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
    "subtitle": "《骗中骗》经典爵士拉格泰姆（完整四段原谱精校版）",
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
    "totalBeats": 304,
    "noteCount": 2597,
    "durationSec": 217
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
      12,
      8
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
    "totalBeats": 228,
    "noteCount": 1242,
    "durationSec": 221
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
      9,
      8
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
  },
  {
    "id": "chopin-fantaisie-impromptu",
    "title": "幻想即兴曲 · Op. 66（肖邦完整原典）",
    "subtitle": "Fantaisie-Impromptu in C# Minor · 浪漫派炫技名篇",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1834",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 7",
    "bpm": 132,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C#m",
    "description": "肖邦最具戏剧张力的传世名作《幻想即兴曲》完整双轨原典版（3,014 音符），疾风骤雨般的四对三复节奏与如梦似幻的降 D 大调中段完整收录！",
    "practiceTips": [
      "前段为经典的右手 4 音对左手 3 音复节奏，建议在「练琴实验室」或 60% 慢速分段体会双手交错律动。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "肖邦原典",
      "幻想即兴曲",
      "浪漫巅峰",
      "双轨完整"
    ],
    "totalBeats": 552,
    "noteCount": 3014,
    "durationSec": 251
  },
  {
    "id": "chopin-ballade-1",
    "title": "第一叙事曲 · G小调 Op. 23（肖邦完整原谱）",
    "subtitle": "Ballade No. 1 in G Minor ·《钢琴家》《四月是你的谎言》镇馆神作",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1835",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · 音乐会级",
    "bpm": 160,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Gm",
    "description": "浪漫派钢琴史诗巅峰肖邦《G小调第一叙事曲》MusicXML 完整原谱，从深沉悲壮的序奏、如歌主题到震撼灵魂的急板尾声完整呈现！",
    "practiceTips": [
      "电影《钢琴家》与《四月是你的谎言》最终回圣曲！建议搭配「音乐会九尺三角」音色完整聆听与分段精研。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "肖邦原典",
      "第一叙事曲",
      "MusicXML原谱",
      "音乐会级"
    ],
    "totalBeats": 1464,
    "noteCount": 5007,
    "durationSec": 549
  },
  {
    "id": "chopin-nocturne-20",
    "title": "升C小调夜曲（遗作）· No. 20（肖邦原谱）",
    "subtitle": "Nocturne in C# Minor, Op. posth. ·《钢琴家》经典开篇",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1830",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 62,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C#m",
    "description": "电影《钢琴家》最动人的灵魂之曲《升C小调遗作夜曲》MusicXML 完整原谱，哀婉高贵的旋律与尾声如星尘洒落的快速音阶美到窒息！",
    "practiceTips": [
      "推荐切换「维也纳沙龙复古」音色，右手如小提琴般绵长歌唱，左手分解和弦温柔托底。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "肖邦原典",
      "钢琴家配乐",
      "MusicXML原谱",
      "夜曲经典"
    ],
    "totalBeats": 248,
    "noteCount": 1002,
    "durationSec": 240
  },
  {
    "id": "chopin-revolutionary",
    "title": "革命练习曲 · Op. 10 No. 12（肖邦完整原典）",
    "subtitle": "Étude in C Minor \"Revolutionary\" · 澎湃左手音浪经典",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1831",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 7",
    "bpm": 148,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "肖邦最慷慨激昂的《革命练习曲》完整双轨原典版（2,082 音符），左手如狂风怒涛般的十六分音符音阶与右手英雄式八度和弦震撼全场！",
    "practiceTips": [
      "左手耐力与手腕旋转的终极试金石，建议开启「仅左手」从 60% 慢速开始练稳颗粒感。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "肖邦原典",
      "革命练习曲",
      "双轨完整",
      "炫技名篇"
    ],
    "totalBeats": 336,
    "noteCount": 2082,
    "durationSec": 136
  },
  {
    "id": "chopin-raindrop",
    "title": "雨滴前奏曲 · Op. 28 No. 15（肖邦完整原典）",
    "subtitle": "Prelude in D-flat Major \"Raindrop\" · 降D大调抒情诗",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1838",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 74,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Db",
    "description": "肖邦《24首前奏曲》中最宏大著名的《雨滴》完整双轨原典（1,518 音符），贯穿全曲的柔和滴答低音从晴朗温柔推向阴沉雷雨再归于宁静。",
    "practiceTips": [
      "重复的降 A 音如窗外均匀细雨，务必用极轻柔且稳定的触键控制层次！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "肖邦原典",
      "雨滴前奏曲",
      "双轨完整",
      "抒情必弹"
    ],
    "totalBeats": 356,
    "noteCount": 1517,
    "durationSec": 289
  },
  {
    "id": "chopin-minute-waltz",
    "title": "小狗圆舞曲 · Op. 64 No. 1（肖邦完整原典）",
    "subtitle": "Waltz in D-flat Major \"Minute Waltz\" · 灵动旋转华尔兹",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1847",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 208,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Db",
    "description": "肖邦最俏皮轻盈的《小狗圆舞曲》完整双轨原典（1,370 音符），如小狗追逐自己尾巴般旋转飞舞的八分音符充满灵动喜悦！",
    "practiceTips": [
      "切换「明亮舞台三角」音色，右手保持羽毛般轻盈流畅，中段旋律放缓呼吸如歌般展开。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "肖邦原典",
      "小狗圆舞曲",
      "华尔兹",
      "双轨完整"
    ],
    "totalBeats": 420,
    "noteCount": 1370,
    "durationSec": 121
  },
  {
    "id": "chopin-waltz-op64-2",
    "title": "升C小调圆舞曲 · Op. 64 No. 2（肖邦原谱）",
    "subtitle": "Waltz in C# Minor · 优雅忧郁的沙龙圆舞曲",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1847",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 126,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "C#m",
    "description": "肖邦最受欢迎的抒情圆舞曲之一，MusicXML 完整原谱收录哀婉主题、疾走旋转段与明朗降 D 大调三声中部！",
    "practiceTips": [
      "三拍子沙龙圆舞曲典范，搭配「维也纳沙龙复古」音色韵味绝佳。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "肖邦原典",
      "圆舞曲",
      "MusicXML原谱",
      "经典考级"
    ],
    "totalBeats": 576,
    "noteCount": 1866,
    "durationSec": 274
  },
  {
    "id": "chopin-waltz-a-minor",
    "title": "A小调圆舞曲 · B. 150（肖邦入门必弹原谱）",
    "subtitle": "Waltz in A Minor, Op. posth. · 零黑键调号浪漫入门首选",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1843",
    "category": "Romantic",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 118,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Am",
    "description": "最适合作为人生第一首肖邦作品的《A小调遗作圆舞曲》（MusicXML 完整原谱），无升降调号、优雅动人又富含浪漫派装饰音精华！",
    "practiceTips": [
      "先练熟左手规律的“低音-和弦-和弦”三拍子舞步，再加入右手优雅的歌唱与短琶音装饰。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "肖邦入门",
      "零调号",
      "MusicXML原谱",
      "必弹经典"
    ],
    "totalBeats": 168,
    "noteCount": 615,
    "durationSec": 85
  },
  {
    "id": "chopin-etude-tristesse",
    "title": "离别曲 · Op. 10 No. 3（肖邦完整原典）",
    "subtitle": "Étude in E Major \"Tristesse\" · 肖邦自评最美旋律",
    "composer": "F. Chopin · 肖邦",
    "era": "Romantic · 1832",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 44,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "E",
    "description": "肖邦曾感叹“一生从未写过比这更美的旋律”的《离别曲》完整双轨原典版（1,932 音符），深情如歌的 E 大调主题与激烈中段完整还原。",
    "practiceTips": [
      "注意右手同时承担高音旋律与中声部切分伴奏，小指与无名指需自然突出清晰歌唱线。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "肖邦原典",
      "离别曲",
      "双轨完整",
      "最美旋律"
    ],
    "totalBeats": 156,
    "noteCount": 1876,
    "durationSec": 213
  },
  {
    "id": "liszt-liebestraum-3",
    "title": "爱之梦第三号 · Liebestraum No. 3（李斯特原典）",
    "subtitle": "S. 541 No. 3 in A-flat Major · 浪漫派传世情诗",
    "composer": "Franz Liszt · 李斯特",
    "era": "Romantic · 1850",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 112,
    "timeSignature": [
      6,
      4
    ],
    "keySignature": "Ab",
    "description": "李斯特最具浪漫情怀的《爱之梦第三号》完整双轨原典（1,923 音符），从温柔绵长的降 A 大调咏叹到星瀑般璀璨的双华彩段完整呈现！",
    "practiceTips": [
      "搭配真实采样「音乐会九尺三角」音色，细品中音区大拇指交错托起的深情主旋律。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "李斯特原典",
      "爱之梦",
      "双轨完整",
      "浪漫必听"
    ],
    "totalBeats": 594,
    "noteCount": 1900,
    "durationSec": 318
  },
  {
    "id": "liszt-la-campanella",
    "title": "钟 · La Campanella（李斯特帕格尼尼大练习曲）",
    "subtitle": "Grandes études de Paganini No. 3 · 炫技钢琴之巅",
    "composer": "Franz Liszt / N. Paganini · 李斯特",
    "era": "Romantic · 1851",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · 音乐会级",
    "bpm": 100,
    "timeSignature": [
      6,
      8
    ],
    "keySignature": "G#m",
    "description": "世界钢琴炫技巅峰代表作《钟》完整双轨原典版（4,375 音符），标志性的高音清脆钟声大跳、连绵颤音与雷霆尾声令人叹为观止！",
    "practiceTips": [
      "切换「舞台瀑布流」全屏观赏真实 88 键采样三角钢琴演绎《钟》的超高音大跳，视觉与听觉双震撼！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "李斯特原典",
      "炫技巅峰",
      "大跳钟声",
      "双轨完整"
    ],
    "totalBeats": 450,
    "noteCount": 4150,
    "durationSec": 270
  },
  {
    "id": "liszt-consolation-3",
    "title": "安慰曲第三号 · Consolation No. 3（李斯特原典）",
    "subtitle": "S. 172 No. 3 in D-flat Major · 圣洁温柔的夜曲诗篇",
    "composer": "Franz Liszt · 李斯特",
    "era": "Romantic · 1850",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 62,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Db",
    "description": "李斯特最静谧动人的抒情小品《安慰曲第三号》100% 精准双轨原典（1,029 音符），如摇篮曲般宽广流淌的降 D 大调琶音安抚人心。",
    "practiceTips": [
      "推荐「北欧毛毡立式」或「维也纳沙龙复古」音色，右手长音轻柔连贯如微光倾洒。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "李斯特原典",
      "安慰曲",
      "治愈抒情",
      "双轨完整"
    ],
    "totalBeats": 244,
    "noteCount": 1029,
    "durationSec": 236
  },
  {
    "id": "schumann-traumerei",
    "title": "梦幻曲 · Träumerei（舒曼童年情景）",
    "subtitle": "Kinderszenen Op. 15 No. 7 · 最温润的童年回忆",
    "composer": "Robert Schumann · 舒曼",
    "era": "Romantic · 1838",
    "category": "Romantic",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 60,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "舒曼《童年情景》中最家喻户晓的《梦幻曲》双轨完整原典（339 音符），纯真柔和的 F 大调四声部和声如童年午后暖阳般令人动容。",
    "practiceTips": [
      "篇幅精炼而声部考究，用「维也纳沙龙复古」音色细心聆听每一个温暖和声的呼吸。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "舒曼原典",
      "梦幻曲",
      "童年情景",
      "经典必弹"
    ],
    "totalBeats": 100,
    "noteCount": 339,
    "durationSec": 100
  },
  {
    "id": "rachmaninoff-moment-4",
    "title": "E小调音乐瞬间 · Op. 16 No. 4（拉赫玛尼诺夫）",
    "subtitle": "Moment Musical in E Minor, Presto · 狂风暴雨般的俄派浪漫",
    "composer": "S. Rachmaninoff · 拉赫玛尼诺夫",
    "era": "Late Romantic · 1896",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · 音乐会级",
    "bpm": 98,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Em",
    "description": "拉赫玛尼诺夫最具爆发力的名作《音乐瞬间第四号》99% 精准双轨全本（2,766 音符），左手排山倒海的六连音浪潮席卷整个 88 键键盘！",
    "practiceTips": [
      "极富俄派史诗张力，推荐用「音乐会九尺三角」音色与 88 键瀑布流欣赏震撼音浪！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "拉赫玛尼诺夫",
      "俄派史诗",
      "炫技名篇",
      "双轨完整"
    ],
    "totalBeats": 268,
    "noteCount": 2765,
    "durationSec": 164
  },
  {
    "id": "schubert-serenade",
    "title": "小夜曲 · Ständchen（舒伯特 / 李斯特）",
    "subtitle": "Schwanengesang D. 957 No. 4 · 传世古典浪漫小夜曲",
    "composer": "F. Schubert / arr. F. Liszt · 舒伯特",
    "era": "Romantic · 1828",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 78,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Dm",
    "description": "舒伯特声乐套曲《天鹅之歌》中最动人的《小夜曲》，经李斯特改编为钢琴独奏（MusicXML 完整原谱），如月下轻声倾诉般婉转迷人。",
    "practiceTips": [
      "三拍子吉他拨弦式左手伴奏轻巧均匀，右手连音与回声模仿层次分明！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "舒伯特",
      "李斯特改编",
      "小夜曲",
      "MusicXML原谱"
    ],
    "totalBeats": 246,
    "noteCount": 1484,
    "durationSec": 189
  },
  {
    "id": "schubert-ave-maria",
    "title": "圣母颂 · Ave Maria（舒伯特钢琴独奏版）",
    "subtitle": "Ellens dritter Gesang, D. 839 · 圣洁宁静的古典圣歌",
    "composer": "Franz Schubert · 舒伯特",
    "era": "Romantic · 1825",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 36,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bb",
    "description": "舒伯特传世圣洁名曲《圣母颂》完整钢琴独奏 MusicXML 原谱，如竖琴般柔和流动的六连音伴奏托起澄澈高洁的歌唱主旋律。",
    "practiceTips": [
      "伴奏声部轻如流水、切勿盖过主旋律，推荐搭配「音乐会九尺三角」并适当调高音乐厅混响。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "舒伯特",
      "圣母颂",
      "MusicXML原谱",
      "治愈圣洁"
    ],
    "totalBeats": 68,
    "noteCount": 614,
    "durationSec": 113
  },
  {
    "id": "schubert-impromptu-gb",
    "title": "降G大调即兴曲 · Op. 90 No. 3（舒伯特原典）",
    "subtitle": "Impromptu in G-flat Major, D. 899 No. 3 · 如天鹅绒般圣洁抒情",
    "composer": "Franz Schubert · 舒伯特",
    "era": "Romantic · 1827",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Gb",
    "description": "浪漫派钢琴史上最柔美崇高的诗篇之一——舒伯特《降G大调即兴曲》100% 精准完整原典（2,730 音符），绵延不绝的流水琶音与深情长歌宛如天籁！",
    "practiceTips": [
      "推荐切换「音乐会九尺三角」或「维也纳沙龙复古」音色，右手小指稳住天鹅绒般连绵的高音歌唱线。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "舒伯特原典",
      "即兴曲",
      "浪漫抒情",
      "完整乐谱"
    ],
    "totalBeats": 688,
    "noteCount": 2581,
    "durationSec": 344
  },
  {
    "id": "brahms-hungarian-5",
    "title": "匈牙利舞曲第五号 · Hungarian Dance No. 5",
    "subtitle": "勃拉姆斯最负盛名的吉普赛狂想舞曲（双轨完整版）",
    "composer": "Johannes Brahms · 勃拉姆斯",
    "era": "Romantic · 1869",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 124,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Gm",
    "description": "热情奔放、家喻户晓的勃拉姆斯《匈牙利舞曲第五号》99% 精准双轨完整版（1,203 音符），快慢交替的吉普赛舞步极富戏剧活力！",
    "practiceTips": [
      "切换「明亮舞台三角」音色，突出重音切分与鲜明的快慢对比。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "勃拉姆斯",
      "匈牙利舞曲",
      "热情奔放",
      "双轨完整"
    ],
    "totalBeats": 204,
    "noteCount": 1203,
    "durationSec": 99
  },
  {
    "id": "tchaikovsky-swan-lake",
    "title": "天鹅湖主题 · Swan Lake（柴可夫斯基）",
    "subtitle": "Op. 20 Scene · 芭蕾舞剧永恒经典（MusicXML 完整原谱）",
    "composer": "P.I. Tchaikovsky · 柴可夫斯基",
    "era": "Romantic · 1876",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bm",
    "description": "柴可夫斯基传世芭蕾舞剧《天鹅湖》最经典的悲情主题 MusicXML 完整钢琴独奏版，优雅而富有宿命张力的旋律瞬间浮现湖畔画面！",
    "practiceTips": [
      "如歌的颤音与宽广琶音伴奏相得益彰，适合重点练习渐强推升至高潮的力度控制。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "柴可夫斯基",
      "天鹅湖",
      "MusicXML原谱",
      "经典名曲"
    ],
    "totalBeats": 108,
    "noteCount": 326,
    "durationSec": 85
  },
  {
    "id": "tchaikovsky-sugar-plum",
    "title": "糖梅仙子之舞 · 胡桃夹子（柴可夫斯基）",
    "subtitle": "Dance of the Sugar Plum Fairy · 钢片琴绝配童话名曲",
    "composer": "P.I. Tchaikovsky · 柴可夫斯基",
    "era": "Romantic · 1892",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 76,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Em",
    "description": "《胡桃夹子》最具魔幻色彩的《糖梅仙子之舞》MusicXML 原谱！快切换底部「水晶钢片琴 · 八音盒」真实采样音色，瞬间还原柴可夫斯基原版配器！",
    "practiceTips": [
      "强烈推荐切换「水晶钢片琴 · 八音盒」音色试听！保持指尖轻巧灵动的断奏颗粒感。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "柴可夫斯基",
      "胡桃夹子",
      "钢片琴绝配",
      "MusicXML原谱"
    ],
    "totalBeats": 106,
    "noteCount": 1097,
    "durationSec": 84
  },
  {
    "id": "grieg-mountain-king",
    "title": "在山魔王的宫殿里 · 培尔·金特（格里格）",
    "subtitle": "In the Hall of the Mountain King · 渐强加速悬疑神曲",
    "composer": "Edvard Grieg · 格里格",
    "era": "Romantic · 1875",
    "category": "Romantic",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 138,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bm",
    "description": "格里格戏剧配乐《培尔·金特》中最著名的《在山魔王的宫殿里》双轨完整版（1,453 音符），从神秘轻巧的低音潜行一路狂飙至雷鸣高潮！",
    "practiceTips": [
      "开篇务必用极轻的断奏（pp）悄悄入场，为后段层层爆发的强音留足对比空间！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "格里格",
      "交响名曲",
      "趣味炫酷",
      "双轨完整"
    ],
    "totalBeats": 352,
    "noteCount": 1453,
    "durationSec": 153
  },
  {
    "id": "bizet-carmen",
    "title": "卡门序曲 · Carmen Overture（比才）",
    "subtitle": "西班牙斗牛士进行曲与热情舞曲（100% 精校双轨版）",
    "composer": "Georges Bizet · 比才",
    "era": "Romantic · 1875",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 116,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "A",
    "description": "歌剧《卡门》炽热欢腾的序曲与斗牛士主题 100% 精准双轨钢琴独奏版（1,888 音符），光彩夺目、节奏酣畅！",
    "practiceTips": [
      "明亮干脆的触键最能表现西班牙烈日下的欢快队列感！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "比才",
      "卡门",
      "歌剧经典",
      "双轨完整"
    ],
    "totalBeats": 320,
    "noteCount": 1888,
    "durationSec": 166
  },
  {
    "id": "rimsky-bumblebee",
    "title": "野蜂飞舞 · Flight of the Bumblebee",
    "subtitle": "里姆斯基-科萨科夫 / 拉赫玛尼诺夫经典半音炫技",
    "composer": "N. Rimsky-Korsakov · 里姆斯基-科萨科夫",
    "era": "Romantic · 1900",
    "category": "Romantic",
    "difficulty": "Advanced",
    "grade": "完整版 · 炫技级",
    "bpm": 144,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Am",
    "description": "世界最著名的极速半音阶炫技名曲《野蜂飞舞》双轨完整版（1,139 音符），如蜂群穿梭花丛般绵密疾走，在瀑布流舞台观看极为过瘾！",
    "practiceTips": [
      "半音阶手指独立性的顶级试炼！练琴时可降至 50%–60% 速度配合 A-B 循环打牢均匀度。"
    ],
    "recommendedPreset": "bauhaus",
    "coverArt": "./art/technique-hands.jpg",
    "tags": [
      "半音阶炫技",
      "野蜂飞舞",
      "极速名曲",
      "双轨完整"
    ],
    "totalBeats": 202,
    "noteCount": 1134,
    "durationSec": 84
  },
  {
    "id": "beethoven-pathetique-2",
    "title": "悲怆奏鸣曲第二乐章 · Op. 13（贝多芬原典）",
    "subtitle": "Sonata No. 8 \"Pathétique\", Adagio cantabile · 传世温柔慢板",
    "composer": "L. van Beethoven · 贝多芬",
    "era": "Classical · 1798",
    "category": "Classical",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 44,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Ab",
    "description": "贝多芬最深情温柔的《悲怆奏鸣曲》第二乐章完整双轨原典（1,629 音符），如歌般宽广宁静的降 A 大调旋律治愈了一代又一代听众。",
    "practiceTips": [
      "右手需同时把高音旋律弹得浑厚歌唱，把同手内声部十六分音符控制得极轻柔！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "贝多芬原典",
      "悲怆第二乐章",
      "温柔慢板",
      "双轨完整"
    ],
    "totalBeats": 146,
    "noteCount": 1629,
    "durationSec": 199
  },
  {
    "id": "beethoven-moonlight-3",
    "title": "月光奏鸣曲第三乐章 · Op. 27 No. 2（贝多芬原谱）",
    "subtitle": "Presto agitato · 暴风骤雨般的激昂终章（MusicXML 原谱）",
    "composer": "L. van Beethoven · 贝多芬",
    "era": "Classical · 1801",
    "category": "Classical",
    "difficulty": "Advanced",
    "grade": "完整版 · 音乐会级",
    "bpm": 162,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C#m",
    "description": "贝多芬《月光奏鸣曲》震撼乐史的第三乐章 MusicXML 完整原谱，疾风电闪般的升 C 小调分解琶音与雷霆双强音极具爆发力！",
    "practiceTips": [
      "打开「舞台瀑布流」欣赏真实采样三角钢琴演绎《月光第三乐章》的狂澜音浪！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "贝多芬原典",
      "月光第三乐章",
      "MusicXML原谱",
      "音乐会级"
    ],
    "totalBeats": 820,
    "noteCount": 4900,
    "durationSec": 304
  },
  {
    "id": "mozart-twinkle-var",
    "title": "小星星变奏曲 · K. 265（莫扎特完整原谱）",
    "subtitle": "12 Variations on \"Ah vous dirai-je, Maman\" · 主题与十二变奏",
    "composer": "W.A. Mozart · 莫扎特",
    "era": "Classical · 1781",
    "category": "Classical",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 112,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "C",
    "description": "莫扎特最富童趣与古典智慧的《小星星主题与变奏》MusicXML 完整原谱，从纯真主题一路展开为珠玉滚盘的跑动、三连音、小调抒情与华丽终曲！",
    "practiceTips": [
      "极佳的古典技巧百科全书！善用 A-B 循环逐个变奏攻克，每次练熟一个变奏成就感满满。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "莫扎特原典",
      "小星星变奏曲",
      "MusicXML原谱",
      "古典必学"
    ],
    "totalBeats": 684,
    "noteCount": 3168,
    "durationSec": 366
  },
  {
    "id": "mozart-lacrimosa",
    "title": "落泪之日 · 安魂曲 Lacrimosa（莫扎特）",
    "subtitle": "Requiem in D Minor, K. 626 · 庄严凄美的古典绝唱",
    "composer": "W.A. Mozart · 莫扎特",
    "era": "Classical · 1791",
    "category": "Classical",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 62,
    "timeSignature": [
      12,
      8
    ],
    "keySignature": "Dm",
    "description": "莫扎特生命最后谱写的《安魂曲 · Lacrimosa》完整钢琴独奏 MusicXML 原谱，如叹息般起伏的摇曳伴奏与庄严悲悯的渐强合唱直击灵魂。",
    "practiceTips": [
      "速度庄重舒缓，非常适合练习深沉宏大的渐强层次与厚重和弦触键。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "莫扎特",
      "安魂曲",
      "MusicXML原谱",
      "史诗庄严"
    ],
    "totalBeats": 180,
    "noteCount": 694,
    "durationSec": 174
  },
  {
    "id": "bach-invention-1",
    "title": "C大调第一号二部创意曲 · BWV 772（巴赫原典）",
    "subtitle": "Two-Part Invention No. 1 in C Major · 复调黄金教科书",
    "composer": "J.S. Bach · 巴赫",
    "era": "Baroque · 1723",
    "category": "Baroque",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 84,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "每位钢琴学习者必学的复调圣经——巴赫《第一号二部创意曲》100% 精准双轨原典版（458 音符），左右手卡农式追逐对话趣味盎然！",
    "practiceTips": [
      "用「仅右手 / 仅左手」分别把两个独立声部练出清晰歌唱性，再合手聆听巴洛克复调之美！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "巴赫原典",
      "二部创意曲",
      "复调必学",
      "双轨完整"
    ],
    "totalBeats": 88,
    "noteCount": 457,
    "durationSec": 63
  },
  {
    "id": "bach-prelude-c-minor",
    "title": "C小调前奏曲 · BWV 847（巴赫平均律）",
    "subtitle": "Well-Tempered Clavier Book I, No. 2 · 疾走旋风巴洛克",
    "composer": "J.S. Bach · 巴赫",
    "era": "Baroque · 1722",
    "category": "Baroque",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 112,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Cm",
    "description": "巴赫《平均律第一册》第二首 C 小调前奏曲 MusicXML 完整原谱，充满现代摇滚律动感与戏剧性急板冲刺的巴洛克杰作！",
    "practiceTips": [
      "双手持续十六分音符同步跑动，是锻炼十指颗粒均匀度与内驱节奏感的顶级良药。"
    ],
    "recommendedPreset": "bauhaus",
    "coverArt": "./art/technique-hands.jpg",
    "tags": [
      "巴赫原典",
      "平均律",
      "MusicXML原谱",
      "颗粒跑动"
    ],
    "totalBeats": 152,
    "noteCount": 1093,
    "durationSec": 81
  },
  {
    "id": "bach-air-g-string",
    "title": "G弦上的咏叹调 · Air on the G String（巴赫）",
    "subtitle": "Orchestral Suite No. 3, BWV 1068 · 优雅高贵的巴洛克慢板",
    "composer": "J.S. Bach · 巴赫",
    "era": "Baroque · 1731",
    "category": "Baroque",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 58,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "G",
    "description": "巴赫流传最广的宁静杰作《G弦上的咏叹调》钢琴独奏 MusicXML 完整原谱，优雅绵长的高音旋律与沉稳行进的低音线条宛如时间静止。",
    "practiceTips": [
      "推荐切换「维也纳沙龙复古」音色，注重右手长音连贯歌唱与左手稳健均匀的行进低音。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "巴赫",
      "G弦上的咏叹调",
      "MusicXML原谱",
      "优雅治愈"
    ],
    "totalBeats": 148,
    "noteCount": 446,
    "durationSec": 153
  },
  {
    "id": "debussy-arabesque-1",
    "title": "第一号阿拉伯风舞曲 · Arabesque No. 1（德彪西）",
    "subtitle": "Deux Arabesques, L. 66 No. 1 · 如溪水微光的印象派仙曲",
    "composer": "Claude Debussy · 德彪西",
    "era": "Impressionist · 1891",
    "category": "Impressionist",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 108,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "E",
    "description": "德彪西最明媚空灵的印象派经典《第一号阿拉伯风舞曲》100% 精准双轨原典（1,448 音符），如清晨日光洒在涟漪水面的流动三连音美不胜收！",
    "practiceTips": [
      "切换「北欧毛毡立式」或「音乐会九尺三角」音色，体会三对二轻盈摇曳的水光波动。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "德彪西原典",
      "阿拉伯风",
      "印象派仙曲",
      "双轨完整"
    ],
    "totalBeats": 424,
    "noteCount": 1444,
    "durationSec": 236
  },
  {
    "id": "satie-gnossienne-1",
    "title": "玄秘曲第一号 · Gnossienne No. 1（萨蒂）",
    "subtitle": "Lent · 神秘东方调式的极简印象派经典（MusicXML 原谱）",
    "composer": "Erik Satie · 埃里克·萨蒂",
    "era": "Impressionist · 1890",
    "category": "Impressionist",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 100,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Fm",
    "description": "埃里克·萨蒂最具神秘气质的《玄秘曲第一号》MusicXML 完整原谱，增二度异域旋律与极简轻盈的伴奏令人瞬间沉浸在法式深夜氛围中。",
    "practiceTips": [
      "极适合初学者尝试！搭配「北欧毛毡立式」音色，轻柔细腻的倚音最具神秘呼吸感。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "萨蒂原典",
      "玄秘曲",
      "MusicXML原谱",
      "极简入门"
    ],
    "totalBeats": 324,
    "noteCount": 822,
    "durationSec": 194
  },
  {
    "id": "trad-greensleeves",
    "title": "绿袖子 · Greensleeves（英格兰古典民谣）",
    "subtitle": "流传五百年的优雅小调古典名曲（MusicXML 完整原谱）",
    "composer": "英格兰传统名曲 · 16世纪",
    "era": "Renaissance · 1580",
    "category": "Classical",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 92,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Am",
    "description": "流传近五百年的英格兰名曲《绿袖子》优美入门钢琴版（MusicXML 完整原谱），温柔优雅的三拍子旋律极易上手且极具古典韵味。",
    "practiceTips": [
      "非常适合新手入门练习三拍子歌唱旋律与左手温柔分解和弦！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "世界名曲",
      "绿袖子",
      "新手友好",
      "MusicXML原谱"
    ],
    "totalBeats": 99,
    "noteCount": 172,
    "durationSec": 65
  },
  {
    "id": "trad-carol-bells",
    "title": "钟声颂歌 · Carol of the Bells",
    "subtitle": "经典四音循环冬日颂歌（MusicXML 完整钢琴独奏版）",
    "composer": "Mykola Leontovych · 传统名曲",
    "era": "Classical Folk · 1914",
    "category": "Classical",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 152,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Dm",
    "description": "家喻户晓的冬日四音循环神曲《钟声颂歌》MusicXML 完整独奏版，如银铃层层叠响般灵动激昂，极富节日仪式感！",
    "practiceTips": [
      "尝试用「水晶钢片琴 · 八音盒」或「明亮舞台三角」音色演奏，钟声颗粒感无比清脆！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "世界名曲",
      "钟声颂歌",
      "MusicXML原谱",
      "三拍子循环"
    ],
    "totalBeats": 195,
    "noteCount": 661,
    "durationSec": 77
  },
  {
    "id": "cn-pingfan-zhilu",
    "title": "平凡之路 · The Ordinary Road",
    "subtitle": "《后会无期》主题曲 · 华语摇滚民谣神曲（完整钢琴独奏版）",
    "composer": "朴树 · 中国华语经典",
    "era": "Chinese Pop · 2014",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 84,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "朴树代表作《平凡之路》专业精校钢琴独奏完整版（A大调/升F小调，84 BPM），标志性的沉稳八分音符行进节奏与洒脱副歌旋律层层推进，还原“我曾经跨过山和大海”的辽阔与释然。",
    "practiceTips": [
      "左手持续稳健的八分/四分柱式律动是全曲前进的引擎，切忌抢拍。",
      "右手旋律在主歌低回克制、进入副歌时饱满歌唱，推荐搭配「音乐会九尺三角」音色。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "中国",
      "朴树",
      "平凡之路",
      "华语流行"
    ],
    "totalBeats": 420,
    "noteCount": 2297,
    "durationSec": 300
  },
  {
    "id": "cn-dayu-haitang",
    "title": "大鱼 · Big Fish（《大鱼海棠》印象曲）",
    "subtitle": "周深代表作 · 国风唯美抒情钢琴独奏完整版",
    "composer": "钱雷 / 周深 · 《大鱼海棠》",
    "era": "Chinese OST · 2016",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 70,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bbm",
    "description": "国漫经典《大鱼海棠》印象曲《大鱼》完整精校钢琴独奏（降B小调，70 BPM），如海浪起伏的流动琶音托起空灵缠绵的东方五声旋律，直至高潮吟唱荡气回肠。",
    "practiceTips": [
      "黑键较多的降B小调反而贴合手型自然弧度，用指腹贴键弹奏连贯歌唱性。",
      "配合「月光夜曲」美学预设与「北欧毛毡立式」音色，仿佛置身海天相接的梦幻世界。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "中国",
      "大鱼海棠",
      "周深",
      "国风动漫"
    ],
    "totalBeats": 360,
    "noteCount": 1465,
    "durationSec": 309
  },
  {
    "id": "cn-baihualin",
    "title": "白桦林 · Birch Forest",
    "subtitle": "朴树俄罗斯风情民谣 · 经典三拍子钢琴独奏",
    "composer": "朴树 · 中国民谣经典",
    "era": "Chinese Folk Pop · 1999",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 119,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Em",
    "description": "朴树早期最具诗意的叙事名曲《白桦林》完整三拍子钢琴独奏（E小调，119 BPM），融合俄式手风琴圆舞曲韵律与淡淡忧伤的叙事旋律。",
    "practiceTips": [
      "三拍子第一拍低音稳住、二三拍轻盈呼吸，突出叙事感与手风琴般的摇曳律动。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "中国",
      "朴树",
      "白桦林",
      "三拍子"
    ],
    "totalBeats": 435,
    "noteCount": 1913,
    "durationSec": 219
  },
  {
    "id": "cn-shengru-xiahua",
    "title": "生如夏花 · Born Like Summer Flowers",
    "subtitle": "朴树泰戈尔诗意代表作（完整钢琴独奏版）",
    "composer": "朴树 · 中国流行经典",
    "era": "Chinese Pop · 2003",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 105,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "灵感源自泰戈尔诗句的《生如夏花》精校钢琴独奏完整版（A大调，105 BPM），梦幻异域色彩的和声与炽热奔放的副歌张力十足。",
    "practiceTips": [
      "注意主歌轻盈流动与副歌热烈推进的力度对比，保持左手节奏稳定。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "中国",
      "朴树",
      "生如夏花",
      "华语经典"
    ],
    "totalBeats": 496,
    "noteCount": 2184,
    "durationSec": 283
  },
  {
    "id": "cn-qingtian",
    "title": "晴天 · Sunny Day",
    "subtitle": "周杰伦青春校园经典（G 大调完整钢琴独奏版）",
    "composer": "周杰伦 Jay Chou · 华语流行",
    "era": "Chinese Pop · 2003",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 69,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "G",
    "description": "华语乐坛传唱度最高的青春记忆《晴天》G大调完整精校独奏，清澈的吉他式分解和弦化为指尖流淌的钢琴织体，温柔怀旧。",
    "practiceTips": [
      "经典 Em–C–G–D 四和弦循环非常友好，适合用「明亮舞台三角」弹出阳光透明感。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "中国",
      "周杰伦",
      "晴天",
      "华语流行"
    ],
    "totalBeats": 304,
    "noteCount": 2181,
    "durationSec": 264
  },
  {
    "id": "cn-yequ",
    "title": "夜曲 · Nocturne",
    "subtitle": "周杰伦致敬肖邦经典（F 小调完整钢琴独奏版）",
    "composer": "周杰伦 Jay Chou · 华语流行",
    "era": "Chinese Pop · 2005",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 87,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Fm",
    "description": "《十一月的肖邦》开篇主打《夜曲》完整钢琴独奏（F小调，87 BPM），古典钢琴前奏与细腻说唱旋律线巧妙融合，极具夜色氛围。",
    "practiceTips": [
      "前奏如肖邦夜曲般克制优美，副歌注意密集十六分音符的清晰颗粒与节奏稳健。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "中国",
      "周杰伦",
      "夜曲",
      "古典流行"
    ],
    "totalBeats": 324,
    "noteCount": 1866,
    "durationSec": 223
  },
  {
    "id": "cn-pugongying",
    "title": "蒲公英的约定 · Dandelion's Promise",
    "subtitle": "周杰伦治愈抒情钢琴名曲（双轨 100% 网格精校版）",
    "composer": "周杰伦 Jay Chou · 华语流行",
    "era": "Chinese Pop · 2007",
    "category": "Chinese",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 68,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "周杰伦最受欢迎的钢琴抒情名曲《蒲公英的约定》C大调双轨纯钢琴精校版，全白键友好、旋律纯净如初恋校园午后，极适合初中级完整拿下！",
    "practiceTips": [
      "C 大调无升降号、68 BPM 舒缓温柔，非常适合用「跟随练琴」与「北欧毛毡立式」音色完整学会！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "中国",
      "周杰伦",
      "蒲公英的约定",
      "易学经典"
    ],
    "totalBeats": 276,
    "noteCount": 821,
    "durationSec": 244
  },
  {
    "id": "cn-secret-jay",
    "title": "不能说的秘密 · Secret",
    "subtitle": "周杰伦同名电影主题曲（G 大调完整钢琴独奏）",
    "composer": "周杰伦 Jay Chou · 华语电影",
    "era": "Chinese Film · 2007",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 72,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "G",
    "description": "电影《不能说的秘密》同名主题曲完整钢琴独奏，经典钢琴分解前奏与情绪饱满的副歌交织出穿越时空的校园浪漫。",
    "practiceTips": [
      "留意踏板在每小节和声变换处干净换气，让抒情线条澄澈通透。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "中国",
      "周杰伦",
      "不能说的秘密",
      "影视金曲"
    ],
    "totalBeats": 356,
    "noteCount": 2356,
    "durationSec": 297
  },
  {
    "id": "cn-moon-heart",
    "title": "月亮代表我的心 · The Moon Represents My Heart",
    "subtitle": "华语世界传唱度最高的经典情歌（完整钢琴独奏）",
    "composer": "翁清溪 / 邓丽君 · 华语经典",
    "era": "Chinese Classic · 1977",
    "category": "Chinese",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 72,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "E",
    "description": "享誉海内外的华语永恒金曲《月亮代表我的心》精校钢琴独奏（E大调，72 BPM），温柔真挚的旋律线条跨越半个世纪依旧直击人心。",
    "practiceTips": [
      "速度舒缓优雅，重点练习右手连奏（Legato）的歌唱呼吸感与左手柔和琶音烘托。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "中国",
      "邓丽君",
      "月亮代表我的心",
      "传世经典"
    ],
    "totalBeats": 268,
    "noteCount": 1309,
    "durationSec": 223
  },
  {
    "id": "cn-shinian",
    "title": "十年 · Ten Years",
    "subtitle": "陈奕迅经典代表作（降A大调完整钢琴独奏）",
    "composer": "陈小霞 / 陈奕迅 · 华语经典",
    "era": "Chinese Pop · 2003",
    "category": "Chinese",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 124,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Ab",
    "description": "陈奕迅最具代表性的抒情金曲《十年》完整钢琴独奏，沉静克制的低吟与副歌深沉的释怀在黑白键上缓缓流淌。",
    "practiceTips": [
      "降A大调音色温润深沉，推荐搭配「维也纳沙龙复古」或「北欧毛毡立式」音色。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "中国",
      "陈奕迅",
      "十年",
      "华语流行"
    ],
    "totalBeats": 408,
    "noteCount": 1392,
    "durationSec": 197
  },
  {
    "id": "cn-brightest-star",
    "title": "夜空中最亮的星 · Brightest Star in the Night Sky",
    "subtitle": "逃跑计划代表作 · 励志华语摇滚完整钢琴版",
    "composer": "逃跑计划 Escape Plan · 中国摇滚",
    "era": "Chinese Rock · 2011",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 108,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "B",
    "description": "逃跑计划经典名曲《夜空中最亮的星》精校钢琴独奏（B大调，108 BPM），从静谧星空下的轻声祈祷一路铺陈至热血沸腾的全场大合唱高潮。",
    "practiceTips": [
      "B 大调五个黑键非常符合手指自然长度，副歌可适度加强左手八度根音烘托气势。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "中国",
      "逃跑计划",
      "夜空中最亮的星",
      "华语流行"
    ],
    "totalBeats": 436,
    "noteCount": 1606,
    "durationSec": 242
  },
  {
    "id": "cn-chengdu",
    "title": "成都 · Chengdu",
    "subtitle": "赵雷民谣代表作 · 温暖摇曳六拍子韵律完整版",
    "composer": "赵雷 · 中国当代民谣",
    "era": "Chinese Folk · 2016",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 61,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "赵雷现象级民谣《成都》完整精校钢琴独奏（降E大调，摇曳三连音律动），细雨绵绵的玉林小酒馆夜色在温暖的分解和弦中徐徐展开。",
    "practiceTips": [
      "全曲采用温柔的 12/8 三连音摇曳律动，弹奏时保持均匀的“1-2-3”律动感切忌生硬。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "中国",
      "赵雷",
      "成都",
      "华语民谣"
    ],
    "totalBeats": 336,
    "noteCount": 1971,
    "durationSec": 330
  },
  {
    "id": "cn-lanlianhua",
    "title": "蓝莲花 · Blue Lotus",
    "subtitle": "许巍自由摇滚代表作（完整钢琴独奏版）",
    "composer": "许巍 · 中国摇滚经典",
    "era": "Chinese Rock · 2002",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 90,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "许巍最广为传唱的公路摇滚名曲《蓝莲花》完整钢琴独奏，清澈开阔的和声与坚定自由的旋律唱出“没有什么能够阻挡，你对自由的向往”。",
    "practiceTips": [
      "保持清亮舒展的触键与平稳呼吸，让副歌高音线条自然绽放。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "中国",
      "许巍",
      "蓝莲花",
      "华语经典"
    ],
    "totalBeats": 404,
    "noteCount": 1435,
    "durationSec": 269
  },
  {
    "id": "cn-xiulian-aiqing",
    "title": "修炼爱情 · Practice Love",
    "subtitle": "林俊杰深情钢琴流行经典（新加坡/华语）",
    "composer": "林俊杰 JJ Lin · 华语流行",
    "era": "Mandopop · 2013",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 68,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Eb",
    "description": "新加坡华语金曲天王林俊杰代表作《修炼爱情》完整精校钢琴独奏（降E大调，68 BPM），细腻动人的钢琴织体极具情绪感染力。",
    "practiceTips": [
      "抒情慢板曲目，注意右手的强弱渐进（Crescendo）与左手延音踏板的清晰过渡。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "中国",
      "新加坡",
      "林俊杰",
      "修炼爱情"
    ],
    "totalBeats": 324,
    "noteCount": 1723,
    "durationSec": 286
  },
  {
    "id": "cn-xiaoxingyun",
    "title": "小幸运 · A Little Happiness",
    "subtitle": "《我的少女时代》主题曲 · C 大调易学完整版",
    "composer": "JerryC / 田馥甄 · 华语影视",
    "era": "Mandopop · 2015",
    "category": "Chinese",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 79,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "风靡全亚洲的青春电影主题曲《小幸运》C大调完整钢琴独奏（79 BPM），结构清晰、白键为主，从清澈钢琴前奏到感人至深的副歌完整收录。",
    "practiceTips": [
      "C 大调纯白键极易视奏，建议结合「简谱 123」模式轻松上手！"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "中国",
      "田馥甄",
      "小幸运",
      "C大调易学"
    ],
    "totalBeats": 344,
    "noteCount": 1407,
    "durationSec": 261
  },
  {
    "id": "cn-hongdou",
    "title": "红豆 · Red Bean",
    "subtitle": "王菲传世经典情歌（C 大调完整钢琴独奏）",
    "composer": "柳重言 / 王菲 · 华语经典",
    "era": "Chinese Pop · 1998",
    "category": "Chinese",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 112,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "王菲经典名曲《红豆》C大调精校钢琴独奏，行云流水般的优美旋律与温柔和声诠释“细水长流”的东方深情。",
    "practiceTips": [
      "C 大调非常适合初中级演奏者练习抒情歌唱触键与柔和踏板控制。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "中国",
      "王菲",
      "红豆",
      "华语经典"
    ],
    "totalBeats": 468,
    "noteCount": 1579,
    "durationSec": 251
  },
  {
    "id": "cn-xiaochou",
    "title": "消愁 · Xiao Chou",
    "subtitle": "毛不易诗意民谣代表作（F 小调抒情钢琴独奏）",
    "composer": "毛不易 · 中国当代民谣",
    "era": "Chinese Folk Pop · 2017",
    "category": "Chinese",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 55,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Fm",
    "description": "毛不易现象级走心民谣《消愁》完整钢琴独奏，低沉深邃的 F 小调与缓缓倾诉的“八杯酒”乐段沉静而富于力量。",
    "practiceTips": [
      "55 BPM 慢板如娓娓道来，搭配「北欧毛毡立式」音色极具深夜独白氛围。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "中国",
      "毛不易",
      "消愁",
      "华语民谣"
    ],
    "totalBeats": 164,
    "noteCount": 945,
    "durationSec": 179
  },
  {
    "id": "cn-qifengle",
    "title": "起风了 · The Wind Rises",
    "subtitle": "中日跨界国民金曲（高桥优作曲 / 买辣椒也用券 · 精校钢琴版）",
    "composer": "高桥优 / 买辣椒也用券 · 中日流行",
    "era": "Asian Pop · 2018",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 76,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "风靡华语与日本乐坛的治愈金曲《起风了》（原曲高桥优《ヤキモチ》）完整精校钢琴独奏（C大调，76 BPM），清澈明快的前奏到澎湃动人的副歌完整呈现。",
    "practiceTips": [
      "副歌十六分音符流动密集，建议先以 75% 速度分段慢练，再逐步提速至原速。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "中国",
      "日本",
      "起风了",
      "华语流行"
    ],
    "totalBeats": 344,
    "noteCount": 1949,
    "durationSec": 272
  },
  {
    "id": "cn-kangding",
    "title": "康定情歌 · Kangding Love Song",
    "subtitle": "入选联合国教科文组织的中国西南经典民歌",
    "composer": "中国四川传统民歌 · 经典改编",
    "era": "Chinese Folk",
    "category": "Chinese",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 116,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "享誉全球的中国民歌代表作《康定情歌》欢快钢琴独奏版，灵动奔放的五声音阶与富有舞蹈感的伴奏织体展现川西高原热情风貌。",
    "practiceTips": [
      "注意附点与切分节奏的跳跃弹性，用明亮清脆的颗粒触键表现欢快民族风情。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "中国",
      "康定情歌",
      "中国民歌",
      "五声调式"
    ],
    "totalBeats": 360,
    "noteCount": 2131,
    "durationSec": 186
  },
  {
    "id": "world-jp-merry-christmas",
    "title": "圣诞快乐，劳伦斯先生 · Merry Christmas Mr. Lawrence",
    "subtitle": "日本配乐大师坂本龙一传世钢琴杰作（双轨精校完整版）",
    "composer": "坂本龙一 Ryuichi Sakamoto · 日本",
    "era": "Japan · 1983",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 72,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "日本殿堂级作曲家坂本龙一最负盛名的钢琴独奏《圣诞快乐，劳伦斯先生》双轨精校完整版，空灵清冽的五声回环主题如冬雪落于心湖，跨越国界感动世界。",
    "practiceTips": [
      "开篇标志性的高低音交织织体要弹出水晶般的清透与克制，随后中段情绪层层叠加。",
      "极度推荐搭配「月光夜曲」预设与「北欧毛毡立式」或「音乐会九尺三角」音色！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "日本",
      "坂本龙一",
      "传世名曲",
      "世界名曲"
    ],
    "totalBeats": 388,
    "noteCount": 1376,
    "durationSec": 323
  },
  {
    "id": "world-jp-sakura",
    "title": "樱花谣 · Sakura Sakura（日本传统古谣）",
    "subtitle": "日本最具代表性的都节音阶传统名曲（钢琴改编版）",
    "composer": "日本传统古谣 · 江户时代",
    "era": "Japan Traditional",
    "category": "WorldPop",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 74,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "家喻户晓的日本传统名曲《樱花谣（さくらさくら）》，独特的日本“都节音阶”勾勒出春日樱花纷飞的静谧雅致意境。",
    "practiceTips": [
      "节奏舒缓优美、极具东方禅意，推荐搭配「樱岚印象」预设与「水晶钢片琴」或「北欧毛毡」音色！"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "日本",
      "樱花谣",
      "传统名曲",
      "新手友好"
    ],
    "totalBeats": 84,
    "noteCount": 440,
    "durationSec": 68
  },
  {
    "id": "world-kr-kiss-the-rain",
    "title": "雨的印记 · Kiss the Rain",
    "subtitle": "韩国钢琴家李闰珉 Yiruma 唯美代表作（双轨含踏板完整版）",
    "composer": "Yiruma 李闰珉 · 韩国",
    "era": "South Korea · 2003",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 64,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Ab",
    "description": "韩国新世纪钢琴大师 Yiruma 最具代表性的治愈杰作《雨的印记（Kiss the Rain）》原调双轨完整版（含 208 处真实延音踏板），晶莹雨滴般的高音与温柔绵延的降A大调琵音令人沉醉。",
    "practiceTips": [
      "前奏标志性的三音上行弱起要轻盈通透，后半段转入 A 大调时情绪明亮升华。",
      "推荐搭配「森屿手札」预设与「北欧毛毡立式」音色，聆听窗外细雨般的浪漫！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "韩国",
      "Yiruma",
      "雨的印记",
      "治愈钢琴"
    ],
    "totalBeats": 272,
    "noteCount": 1061,
    "durationSec": 255
  },
  {
    "id": "world-uk-let-it-be",
    "title": "顺其自然 · Let It Be",
    "subtitle": "英国披头士乐队 The Beatles 传世钢琴圣歌（C 大调双轨版）",
    "composer": "Paul McCartney / The Beatles · 英国",
    "era": "UK Pop Rock · 1970",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 68,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "英国传奇乐队披头士（The Beatles）最具治愈力的不朽名曲《Let It Be》C大调纯钢琴双轨完整版，经典 C–G–Am–F 温暖柱式和弦开篇即触动心弦。",
    "practiceTips": [
      "全白键 C 大调结构极其清晰，非常适合钢琴初学者作为第一首完整欧美流行弹唱/独奏曲！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "英国",
      "披头士",
      "Let It Be",
      "欧美经典"
    ],
    "totalBeats": 128,
    "noteCount": 579,
    "durationSec": 113
  },
  {
    "id": "world-uk-imagine",
    "title": "想象 · Imagine",
    "subtitle": "约翰·列侬传世和平颂歌（C 大调经典钢琴原编版）",
    "composer": "John Lennon · 英国",
    "era": "UK Classic Pop · 1971",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 74,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "约翰·列侬写给全人类的和平圣歌《Imagine》C大调完整钢琴独奏（保留 156 处真实延音踏板），标志性的 C–Cmaj7–F 交替钢琴织体与纯朴旋律温暖而坚定。",
    "practiceTips": [
      "左手伴奏保持沉稳均匀的摇篮律动，小指与拇指交替弹奏经典装饰尾音。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "英国",
      "约翰列侬",
      "Imagine",
      "欧美经典"
    ],
    "totalBeats": 224,
    "noteCount": 1065,
    "durationSec": 182
  },
  {
    "id": "world-uk-viva-la-vida",
    "title": "生命万岁 · Viva La Vida",
    "subtitle": "英国酷玩乐队 Coldplay 史诗流行代表作（双轨完整版）",
    "composer": "Coldplay 酷玩乐队 · 英国",
    "era": "UK Pop Rock · 2008",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 138,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Ab",
    "description": "英国天团 Coldplay 格莱美年度歌曲《Viva La Vida》完整钢琴独奏（降A大调，138 BPM），标志性的切分弦乐律动化作铿锵有力的双手柱式和弦，气势恢宏！",
    "practiceTips": [
      "经典 3+3+2 切分重音是全曲灵魂，建议开启「明亮舞台三角」音色与节拍器练稳律动！"
    ],
    "recommendedPreset": "bauhaus",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "英国",
      "Coldplay",
      "Viva La Vida",
      "欧美流行"
    ],
    "totalBeats": 560,
    "noteCount": 2533,
    "durationSec": 243
  },
  {
    "id": "world-uk-scarborough-fair",
    "title": "斯卡布罗集市 · Scarborough Fair",
    "subtitle": "英格兰经典多利亚调式古民谣（独奏精校版）",
    "composer": "英格兰传统民谣 · 英国",
    "era": "England Traditional",
    "category": "WorldPop",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 72,
    "timeSignature": [
      6,
      8
    ],
    "keySignature": "Dm",
    "description": "流传数百年、因《毕业生》享誉全球的英格兰民谣《斯卡布罗集市》纯净钢琴独奏，略带神秘忧郁的多利亚调式旋律轻柔动人，零负担入门必弹。",
    "practiceTips": [
      "篇幅精炼优美，非常适合新手练习 6/8 拍舒缓流畅的歌唱线条。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "英国",
      "英格兰",
      "斯卡布罗集市",
      "新手友好"
    ],
    "totalBeats": 69,
    "noteCount": 199,
    "durationSec": 58
  },
  {
    "id": "world-uk-auld-lang-syne",
    "title": "友谊地久天长 · Auld Lang Syne",
    "subtitle": "苏格兰传世民谣 · 全世界共同传唱的惜别颂歌",
    "composer": "Robert Burns / 苏格兰传统民谣 · 英国",
    "era": "Scotland Traditional · 1788",
    "category": "WorldPop",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "F",
    "description": "苏格兰诗人彭斯整理传世、享誉全球的《友谊地久天长》纯净钢琴独奏（F大调），温暖庄重的五声音阶旋律寄托着跨越时空的深厚情谊。",
    "practiceTips": [
      "经典五声旋律朗朗上口，注意附点四分音符的宽广呼吸感与温和踏板衔接。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "英国",
      "苏格兰",
      "友谊地久天长",
      "新手友好"
    ],
    "totalBeats": 132,
    "noteCount": 388,
    "durationSec": 83
  },
  {
    "id": "world-us-golden-hour",
    "title": "金色时刻 · Golden Hour",
    "subtitle": "JVKE 席卷全球的现象级钢琴流行神曲（纯钢琴完整版）",
    "composer": "JVKE · 美国",
    "era": "US Modern Pop · 2022",
    "category": "WorldPop",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 94,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "E",
    "description": "美国新生代音乐人 JVKE 爆红全球的现代钢琴神曲《Golden Hour》完整纯钢琴版（E大调，3/4 拍，94 BPM），如落日余晖倾泻般璀璨炫技的急速分解琶音极具视听震撼力！",
    "practiceTips": [
      "开篇高速十六分琶音切忌僵硬，先降速至 65% 用手腕画圈带动手指均匀跑动！",
      "极推荐开启「瀑布流粒子舞台」与「月光夜曲」预设感受满屏金色星雨！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "美国",
      "JVKE",
      "Golden Hour",
      "现代流行"
    ],
    "totalBeats": 324,
    "noteCount": 2474,
    "durationSec": 207
  },
  {
    "id": "world-us-piano-man",
    "title": "钢琴师 · Piano Man",
    "subtitle": "比利·乔尔 Billy Joel 美国经典三拍子酒吧钢琴名曲",
    "composer": "Billy Joel 比利·乔尔 · 美国",
    "era": "US Classic Pop · 1973",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 147,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "C",
    "description": "美国“钢琴先生”Billy Joel 不朽代表作《Piano Man》C大调完整三拍子钢琴版，经典的下行低音线与欢快浪漫的圆舞曲摇摆感完美还原周六夜晚的纽约钢琴吧！",
    "practiceTips": [
      "左手标志性的 C–B–A–G–F–E–D–G 阶梯下行低音非常迷人，推荐用「维也纳沙龙复古」音色弹奏！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "美国",
      "Billy Joel",
      "Piano Man",
      "欧美经典"
    ],
    "totalBeats": 816,
    "noteCount": 2239,
    "durationSec": 333
  },
  {
    "id": "world-us-counting-stars",
    "title": "数星星 · Counting Stars",
    "subtitle": "OneRepublic 全球热单（完整音乐会钢琴改编版）",
    "composer": "Ryan Tedder / OneRepublic · 美国",
    "era": "US Pop Rock · 2013",
    "category": "WorldPop",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 6",
    "bpm": 120,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C#m",
    "description": "美国流行摇滚乐队 OneRepublic 破十亿播放神曲《Counting Stars》完整音乐会级钢琴独奏（升C小调，120 BPM），动感切分节拍与澎湃高潮畅快淋漓。",
    "practiceTips": [
      "全曲能量充沛，建议使用 A–B 循环先攻克副歌的双手密集切分配合。"
    ],
    "recommendedPreset": "bauhaus",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "美国",
      "OneRepublic",
      "Counting Stars",
      "欧美流行"
    ],
    "totalBeats": 512,
    "noteCount": 3657,
    "durationSec": 256
  },
  {
    "id": "world-us-amazing-grace",
    "title": "奇异恩典 · Amazing Grace",
    "subtitle": "享誉世界的经典三拍子福音颂歌（零基础友好独奏）",
    "composer": "John Newton / 欧美传统名曲 · 英美",
    "era": "US / UK Traditional",
    "category": "WorldPop",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 85,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "G",
    "description": "传唱两个多世纪的经典圣咏名曲《奇异恩典（Amazing Grace）》G大调纯净钢琴独奏，宽广宁静的五声音阶旋律充满温暖与希望。",
    "practiceTips": [
      "右手五声音阶优美易记，非常适合初学阶段练习优雅的三拍子弱起与连奏。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "美国",
      "英国",
      "奇异恩典",
      "新手友好"
    ],
    "totalBeats": 99,
    "noteCount": 190,
    "durationSec": 70
  },
  {
    "id": "world-fr-plaisir-damour",
    "title": "爱的喜悦 · Plaisir d'amour",
    "subtitle": "法国传世香颂名曲 · 《堕入爱河》旋律之源（含踏板精校版）",
    "composer": "J.-P.-É. Martini 马蒂尼 · 法国",
    "era": "France Chanson · 1784",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 54,
    "timeSignature": [
      6,
      8
    ],
    "keySignature": "F",
    "description": "法国最著名的经典香颂与浪漫情歌《爱的喜悦（Plaisir d'amour）》精校钢琴独奏（含 168 处真实踏板），亦是猫王名曲《Can't Help Falling in Love》的灵感原曲，优雅隽永。",
    "practiceTips": [
      "6/8 拍如塞纳河微风般优雅摇曳，以温柔的歌唱触键展现法式古典香颂韵味。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "法国",
      "香颂",
      "爱的喜悦",
      "浪漫经典"
    ],
    "totalBeats": 171,
    "noteCount": 847,
    "durationSec": 190
  },
  {
    "id": "world-fr-thais-meditation",
    "title": "泰伊思冥想曲 · Méditation de Thaïs",
    "subtitle": "法国歌剧浪漫瑰宝 · 如泣如诉的抒情钢琴独奏",
    "composer": "Jules Massenet 马斯内 · 法国",
    "era": "France Romantic · 1894",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 66,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "法国作曲家马斯内歌剧《泰伊思》中最负盛名的间奏曲《冥想曲》完整钢琴独奏（含 152 处踏板），如小提琴弓弦般绵长深情的高音旋律令人屏息。",
    "practiceTips": [
      "左手分解和弦如竖琴轻抚般均匀轻柔，右手主旋律要突出绵长的歌唱线条。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "法国",
      "马斯内",
      "泰伊思冥想曲",
      "世界名曲"
    ],
    "totalBeats": 288,
    "noteCount": 915,
    "durationSec": 262
  },
  {
    "id": "world-ru-katyusha",
    "title": "喀秋莎 · Katyusha（Катюша）",
    "subtitle": "俄罗斯传世经典名曲（D 小调钢琴独奏完整版）",
    "composer": "Matvey Blanter 勃兰切尔 · 俄罗斯",
    "era": "Russia · 1938",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 108,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Dm",
    "description": "享誉世界的俄罗斯不朽名曲《喀秋莎（Катюша）》D小调钢琴独奏完整版，明快昂扬的斯拉夫小调旋律与铿锵有力的进行曲伴奏交织出梨花盛开的河岸画卷。",
    "practiceTips": [
      "左手进行曲式低音交替要干净利落，右手旋律清脆饱满、富有歌唱与律动感！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "俄罗斯",
      "喀秋莎",
      "世界名曲",
      "斯拉夫风情"
    ],
    "totalBeats": 168,
    "noteCount": 799,
    "durationSec": 93
  },
  {
    "id": "world-ru-kalinka",
    "title": "卡林卡 · Kalinka（Калинка）",
    "subtitle": "俄罗斯最具代表性的民族欢快舞曲（钢琴独奏版）",
    "composer": "Ivan Larionov / 俄罗斯传统名曲",
    "era": "Russia · 1860",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 148,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "Am",
    "description": "风靡全球的俄罗斯欢快名曲《卡林卡（雪球花）》精校钢琴独奏，舒缓悠扬的抒情乐段与越转越快的炽热双拍子舞曲形成绝妙反差，气氛瞬间点燃！",
    "practiceTips": [
      "副歌跳音与快速跑动非常考验手指颗粒感，建议先用 75% 速度练稳再加速冲刺！"
    ],
    "recommendedPreset": "bauhaus",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "俄罗斯",
      "卡林卡",
      "俄罗斯民歌",
      "欢快舞曲"
    ],
    "totalBeats": 328,
    "noteCount": 729,
    "durationSec": 133
  },
  {
    "id": "world-ru-korobeiniki",
    "title": "货郎（俄罗斯方块主题）· Korobeiniki",
    "subtitle": "俄罗斯百年民谣 · 全球家喻户晓的经典小调舞曲",
    "composer": "俄罗斯传统民谣 · 19世纪",
    "era": "Russia Folk · 1861",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 144,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Gm",
    "description": "原为俄罗斯 19 世纪传统民谣《货郎（Коробейники）》，后成为《俄罗斯方块》经典主题曲享誉世界！明快魔性的小调旋律极富节奏趣味。",
    "practiceTips": [
      "G 小调结构清晰、节奏规整，开启「明亮舞台三角」音色弹奏超级解压！"
    ],
    "recommendedPreset": "bauhaus",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "俄罗斯",
      "俄罗斯方块",
      "货郎",
      "经典游戏"
    ],
    "totalBeats": 128,
    "noteCount": 463,
    "durationSec": 53
  },
  {
    "id": "world-it-nuvole-bianche",
    "title": "白云 · Nuvole Bianche",
    "subtitle": "意大利现代钢琴大师艾奥迪最负盛名的疗愈杰作（双轨完整版）",
    "composer": "Ludovico Einaudi 卢多维科·艾奥迪 · 意大利",
    "era": "Italy Neoclassical · 2004",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 96,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Fm",
    "description": "意大利作曲家卢多维科·艾奥迪享誉全球的新古典巅峰名曲《白云（Nuvole Bianche）》双轨 100% 网格精校完整版，如云卷云舒的极简循环织体温柔治愈灵魂。",
    "practiceTips": [
      "全曲核心在于情绪的自然呼吸与层次铺陈，切忌机械敲击重复音型。",
      "推荐搭配「森屿手札」预设与「北欧毛毡立式」音色，享受极致的冥想沉浸感！"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "意大利",
      "艾奥迪",
      "Nuvole Bianche",
      "新古典"
    ],
    "totalBeats": 596,
    "noteCount": 1750,
    "durationSec": 373
  },
  {
    "id": "world-it-tarantella",
    "title": "那不勒斯塔兰泰拉 · Tarantella Napoletana",
    "subtitle": "意大利南部最具代表性的欢快民间旋转舞曲",
    "composer": "意大利那不勒斯传统名曲",
    "era": "Italy Traditional",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 184,
    "timeSignature": [
      6,
      8
    ],
    "keySignature": "Am",
    "description": "一响起便让人置身那不勒斯阳光广场的意大利传统舞曲《塔兰泰拉（Tarantella Napoletana）》，疾驰旋转的轻快旋律洋溢着地中海的热情与幽默。",
    "practiceTips": [
      "保持轻巧的指尖弹性与欢快的律动感，可用「慢练提速阶梯」从 70% 稳步提速。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "意大利",
      "塔兰泰拉",
      "地中海风情",
      "传统舞曲"
    ],
    "totalBeats": 264,
    "noteCount": 958,
    "durationSec": 86
  },
  {
    "id": "world-it-santa-lucia",
    "title": "桑塔露琪亚 · Santa Lucia",
    "subtitle": "意大利那不勒斯传世船歌（三拍子钢琴改编版）",
    "composer": "Teodoro Cottrau · 意大利那不勒斯",
    "era": "Italy Canzone · 1849",
    "category": "WorldPop",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 96,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "C",
    "description": "传唱世界的意大利那不勒斯船歌《桑塔露琪亚》，C大调三拍子摇曳如夜色海面上的小舟，明亮阳光、零负担上手。",
    "practiceTips": [
      "C 大调三拍子船歌律动非常舒展，重点体会“强-弱-弱”的海浪摇荡感。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "意大利",
      "桑塔露琪亚",
      "船歌",
      "新手友好"
    ],
    "totalBeats": 126,
    "noteCount": 529,
    "durationSec": 79
  },
  {
    "id": "world-ar-por-una-cabeza",
    "title": "一步之遥 · Por Una Cabeza",
    "subtitle": "阿根廷探戈歌王卡洛斯·加德尔不朽名曲（《闻香识女人》）",
    "composer": "Carlos Gardel 卡洛斯·加德尔 · 阿根廷",
    "era": "Argentina Tango · 1935",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 118,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "A",
    "description": "享誉全球的阿根廷探戈神曲《一步之遥（Por Una Cabeza）》纯钢琴独奏精校版（A大调，含 66 处踏板），《闻香识女人》《真实的谎言》经典配乐，优雅魅惑、张力拉满！",
    "practiceTips": [
      "左手探戈切分哈巴涅拉低音要果断干脆，右手旋律则如丝绸般妩媚滑行，刚柔并济！",
      "推荐切换「维也纳沙龙复古」音色与「维也纳羊皮纸」预设！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "阿根廷",
      "探戈",
      "一步之遥",
      "电影名曲"
    ],
    "totalBeats": 258,
    "noteCount": 841,
    "durationSec": 131
  },
  {
    "id": "world-es-romance-anonimo",
    "title": "爱的罗曼史 · Romance Anónimo",
    "subtitle": "西班牙百年浪漫名曲（《禁忌的游戏》主题 · 完整版）",
    "composer": "西班牙传统浪漫名曲",
    "era": "Spain Traditional · 19th C.",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 104,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "Em",
    "description": "西班牙最负盛名的浪漫名曲《爱的罗曼史（Romance Anónimo）》完整三拍子三连音版（含 E 小调忧郁 A 段与 E 大调温暖 B 段），如安达卢西亚月夜般深情款款。",
    "practiceTips": [
      "保持三连音分解和弦如流水般均匀柔和，同时让最高音旋律清晰浮现！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "西班牙",
      "爱的罗曼史",
      "浪漫名曲",
      "三连音"
    ],
    "totalBeats": 240,
    "noteCount": 780,
    "durationSec": 138
  },
  {
    "id": "world-es-albeniz-tango",
    "title": "西班牙探戈 · España Tango Op.165 No.2",
    "subtitle": "西班牙民族乐派大师阿尔贝尼兹经典钢琴小品",
    "composer": "Isaac Albéniz 阿尔贝尼兹 · 西班牙",
    "era": "Spain Romantic · 1890",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 64,
    "timeSignature": [
      2,
      4
    ],
    "keySignature": "D",
    "description": "西班牙民族乐派巨匠阿尔贝尼兹最受欢迎的钢琴珍品《D大调探戈》，慵懒迷人的哈巴涅拉律动与细腻装饰音尽显伊比利亚半岛贵族风情。",
    "practiceTips": [
      "节奏不必死板，可略带摇曳的弹性速度（Rubato），让低音切分轻巧富有呼吸感。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "西班牙",
      "阿尔贝尼兹",
      "西班牙探戈",
      "钢琴名曲"
    ],
    "totalBeats": 126,
    "noteCount": 673,
    "durationSec": 118
  },
  {
    "id": "world-latin-despacito",
    "title": "慢慢来 · Despacito",
    "subtitle": "波多黎各拉丁流行全球现象级热单（双轨钢琴改编版）",
    "composer": "Luis Fonsi / Daddy Yankee · 波多黎各/拉丁美洲",
    "era": "Latin Pop · 2017",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 5",
    "bpm": 176,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Bm",
    "description": "打破全球播放纪录的拉丁流行神曲《Despacito》B小调双轨钢琴独奏版，热情奔放的雷鬼顿（Reggaetón）切分律动与抓耳副歌在琴键上焕发别样魅力！",
    "practiceTips": [
      "双轨清晰划分旋律与拉丁切分低音，建议先用 80% 速度体会副歌切分律动再提速。"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "拉丁美洲",
      "波多黎各",
      "Despacito",
      "拉丁流行"
    ],
    "totalBeats": 736,
    "noteCount": 2396,
    "durationSec": 251
  },
  {
    "id": "world-mx-cielito-lindo",
    "title": "美丽的天空 · Cielito Lindo",
    "subtitle": "墨西哥国宝级传统欢快民歌（三拍子钢琴改编版）",
    "composer": "Quirino Mendoza y Cortés · 墨西哥",
    "era": "Mexico Traditional · 1882",
    "category": "WorldPop",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 146,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "C",
    "description": "墨西哥最具代表性的国民欢乐名曲《美丽的天空（Cielito Lindo）》，“Ay, ay, ay, ay, canta y no llores（歌唱吧，别哭泣）”的灿烂三拍子旋律风靡全球！",
    "practiceTips": [
      "C 大调欢快流畅、极易上手，用弹性轻快的触键展现墨西哥嘉年华的阳光活力！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/theme-ghibli.jpg",
    "tags": [
      "墨西哥",
      "拉丁美洲",
      "美丽的天空",
      "新手友好"
    ],
    "totalBeats": 183,
    "noteCount": 644,
    "durationSec": 75
  },
  {
    "id": "world-ca-hallelujah",
    "title": "哈利路亚 · Hallelujah",
    "subtitle": "加拿大吟游诗人莱昂纳德·科恩不朽名曲（完整钢琴独奏）",
    "composer": "Leonard Cohen 莱昂纳德·科恩 · 加拿大",
    "era": "Canada Classic · 1984",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 93,
    "timeSignature": [
      6,
      8
    ],
    "keySignature": "C",
    "description": "加拿大传奇词曲诗人莱昂纳德·科恩传世神曲《Hallelujah》C大调完整钢琴独奏，沉静庄严又深情婉转的和声进行被无数电影与音乐会翻唱致敬。",
    "practiceTips": [
      "C 大调和声进行（C–Am–F–G–E7–Am）经典流畅，非常适合练习歌唱性分句与层次起伏。"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "加拿大",
      "Leonard Cohen",
      "Hallelujah",
      "欧美经典"
    ],
    "totalBeats": 420,
    "noteCount": 1452,
    "durationSec": 271
  },
  {
    "id": "world-se-dancing-queen",
    "title": "舞后 · Dancing Queen",
    "subtitle": "瑞典国宝级乐队 ABBA 全球迪斯科流行经典（纯钢琴完整版）",
    "composer": "ABBA · 瑞典",
    "era": "Sweden Pop · 1976",
    "category": "WorldPop",
    "difficulty": "Advanced",
    "grade": "完整版 · Grade 5",
    "bpm": 100,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "A",
    "description": "瑞典传奇组合 ABBA 享誉世界的巅峰金曲《Dancing Queen》完整钢琴独奏版（A大调，100 BPM），标志性的璀璨下行滑奏引子与华丽和声瞬间点亮舞池！",
    "practiceTips": [
      "开篇华丽的下行音阶引子要流畅晶莹，中段保持富有弹性的迪斯科律动感！"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "瑞典",
      "北欧",
      "ABBA",
      "Dancing Queen"
    ],
    "totalBeats": 388,
    "noteCount": 2500,
    "durationSec": 233
  },
  {
    "id": "world-no-morning-mood",
    "title": "培尔·金特：晨景 · Morning Mood",
    "subtitle": "挪威民族乐派大师格里格最唯美的北欧日出画卷（钢琴独奏）",
    "composer": "Edvard Grieg 爱德华·格里格 · 挪威",
    "era": "Norway Romantic · 1875",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 84,
    "timeSignature": [
      6,
      8
    ],
    "keySignature": "E",
    "description": "挪威音乐之父格里格《培尔·金特》第一组曲开篇《晨景》钢琴独奏完整版，柔和明澈的五声田园主题仿佛北欧峡湾上冉冉升起的金色晨曦。",
    "practiceTips": [
      "开篇极弱（pp）轻柔起奏，如黎明微光逐渐洒满大地般层层展开音量层次。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "挪威",
      "北欧",
      "格里格",
      "晨景"
    ],
    "totalBeats": 261,
    "noteCount": 1449,
    "durationSec": 186
  },
  {
    "id": "world-ie-danny-boy",
    "title": "丹尼男孩 · Oh Danny Boy（伦敦德里小调）",
    "subtitle": "爱尔兰最感人至深的国宝级思乡名曲（独奏精校版）",
    "composer": "爱尔兰传统名曲 · Londonderry Air",
    "era": "Ireland Traditional",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 64,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "C",
    "description": "享誉世界的爱尔兰灵魂之歌《丹尼男孩（伦敦德里小调）》精校钢琴独奏，宽广深情的大跳旋律线饱含凯尔特翡翠岛的眷恋与温柔。",
    "practiceTips": [
      "旋律乐句宽广深沉，像人声歌唱般自然延长最高音并细腻收尾。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "爱尔兰",
      "凯尔特",
      "丹尼男孩",
      "世界名曲"
    ],
    "totalBeats": 132,
    "noteCount": 431,
    "durationSec": 124
  },
  {
    "id": "world-at-blue-danube",
    "title": "蓝色多瑙河 · The Blue Danube",
    "subtitle": "奥地利圆舞曲之王约翰·施特劳斯 Op.314（维也纳原典多圆舞曲完整钢琴版）",
    "composer": "Johann Strauss II 小约翰·施特劳斯 · 奥地利",
    "era": "Austria Waltz · 1867",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 162,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "D",
    "description": "基于维也纳布莱特科普夫（Breitkopf & Härtel）权威原典总谱改编的《蓝色多瑙河》Op. 314 钢琴独奏组曲，完整收录第 1、2、3 圆舞曲、主题再现与璀璨尾声，D 大调辉煌奏响金色大厅！",
    "practiceTips": [
      "D 大调维也纳华尔兹！左手第一拍低音沉稳，第二、三拍和弦轻巧上扬，搭配「维也纳羊皮纸」预设绝配！"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "奥地利",
      "维也纳",
      "蓝色多瑙河",
      "圆舞曲"
    ],
    "totalBeats": 522,
    "noteCount": 1735,
    "durationSec": 193
  },
  {
    "id": "world-at-silent-night",
    "title": "平安夜 · Silent Night（Stille Nacht）",
    "subtitle": "奥地利萨尔茨堡诞生的世界冬日颂歌（三拍子钢琴版）",
    "composer": "Franz Xaver Gruber 格鲁伯 · 奥地利",
    "era": "Austria · 1818",
    "category": "WorldPop",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 88,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "C",
    "description": "1818 年诞生于奥地利小镇、入选人类非物质文化遗产的《平安夜（Stille Nacht）》C大调纯净三拍子钢琴版，圣洁宁静、零基础友好。",
    "practiceTips": [
      "切换「水晶钢片琴 · 八音盒」或「北欧毛毡立式」音色，营造静谧温暖的冬夜氛围！"
    ],
    "recommendedPreset": "nocturne",
    "coverArt": "./art/theme-nocturne.jpg",
    "tags": [
      "奥地利",
      "平安夜",
      "冬日颂歌",
      "新手友好"
    ],
    "totalBeats": 96,
    "noteCount": 292,
    "durationSec": 65
  },
  {
    "id": "world-de-brahms-lullaby",
    "title": "勃拉姆斯摇篮曲 · Wiegenlied (Lullaby)",
    "subtitle": "德国浪漫主义最温柔的传世催眠曲（F 大调易学独奏）",
    "composer": "Johannes Brahms 勃拉姆斯 · 德国",
    "era": "Germany · 1868",
    "category": "WorldPop",
    "difficulty": "Beginner",
    "grade": "完整版 · Grade 2",
    "bpm": 80,
    "timeSignature": [
      3,
      4
    ],
    "keySignature": "F",
    "description": "全世界最耳熟能详的德国古典小品《勃拉姆斯摇篮曲（Wiegenlied Op.49 No.4）》纯净独奏版，轻柔起伏的切分摇篮节奏温暖抚慰心灵。",
    "practiceTips": [
      "篇幅精巧、F 大调仅一个降 B，非常适合新手作为第一首浪漫派完整曲目！"
    ],
    "recommendedPreset": "sakura",
    "coverArt": "./art/theme-sakura.jpg",
    "tags": [
      "德国",
      "勃拉姆斯",
      "摇篮曲",
      "新手友好"
    ],
    "totalBeats": 99,
    "noteCount": 200,
    "durationSec": 74
  },
  {
    "id": "world-cz-going-home",
    "title": "念故乡 · Going Home（《新世界交响曲》第二乐章）",
    "subtitle": "捷克作曲大师德沃夏克《自新大陆》念故乡乐章（纯净钢琴独奏版）",
    "composer": "Antonín Dvořák 德沃夏克 · 捷克",
    "era": "Czech · 1893",
    "category": "WorldPop",
    "difficulty": "Intermediate",
    "grade": "完整版 · Grade 4",
    "bpm": 56,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Db",
    "description": "捷克音乐大师德沃夏克《第九交响曲“自新世界”》第二乐章完整钢琴独奏，著名旋律后被填词为《念故乡》传遍亚洲与世界，庄严而饱含游子深情。",
    "practiceTips": [
      "慢板极重音色厚度与连贯性，用沉稳的臂重下键弹出管弦乐般的深沉共鸣。"
    ],
    "recommendedPreset": "parchment",
    "coverArt": "./art/hero-atelier.jpg",
    "tags": [
      "捷克",
      "德沃夏克",
      "念故乡",
      "世界名曲"
    ],
    "totalBeats": 196,
    "noteCount": 566,
    "durationSec": 210
  },
  {
    "id": "world-au-waltzing-matilda",
    "title": "丛林流浪 · Waltzing Matilda",
    "subtitle": "澳大利亚最负盛名的国民传统民歌（独奏精校版）",
    "composer": "Christina Macpherson / Banjo Paterson · 澳大利亚",
    "era": "Australia Traditional · 1895",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 92,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "D",
    "description": "被誉为澳大利亚“非官方国歌”的传奇民谣《丛林流浪（Waltzing Matilda）》纯净钢琴独奏版，明朗洒脱的节奏勾勒出广袤澳洲内陆的自由气息。",
    "practiceTips": [
      "D 大调轻快明朗，附点节奏富有澳洲乡村步伐的弹性与幽默感。"
    ],
    "recommendedPreset": "botanical",
    "coverArt": "./art/theme-botanical.jpg",
    "tags": [
      "澳大利亚",
      "大洋洲",
      "丛林流浪",
      "世界民谣"
    ],
    "totalBeats": 128,
    "noteCount": 518,
    "durationSec": 83
  },
  {
    "id": "world-nz-wellerman",
    "title": "威勒曼船歌 · Wellerman",
    "subtitle": "新西兰百年捕鲸船员号子 · 席卷全球的魔性海洋民谣",
    "composer": "新西兰传统海洋号子 · 19世纪",
    "era": "New Zealand Sea Shanty",
    "category": "WorldPop",
    "difficulty": "Elementary",
    "grade": "完整版 · Grade 3",
    "bpm": 168,
    "timeSignature": [
      4,
      4
    ],
    "keySignature": "Am",
    "description": "源自 19 世纪新西兰、近年来在短视频与全球乐坛掀起热潮的经典海员号子《Wellerman》钢琴独奏版，铿锵有力的海洋号子节奏一秒上头！",
    "practiceTips": [
      "A 小调全白键友好，重点把握强拍重音与海员号子整齐划一的律动感！"
    ],
    "recommendedPreset": "bauhaus",
    "coverArt": "./art/theme-anime.jpg",
    "tags": [
      "新西兰",
      "大洋洲",
      "Wellerman",
      "流行热曲"
    ],
    "totalBeats": 196,
    "noteCount": 612,
    "durationSec": 70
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
      isMelody: t[3] === 2 || undefined,
      velocity: t[4] / 100,
      pedal: t[5] === 1 ? 'down' : undefined,
      finger,
    };
  });

  noteCache.set(scoreId, notes);
  return notes;
}

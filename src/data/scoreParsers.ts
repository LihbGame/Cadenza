import { Score, ScoreNote } from '../types/music';
import { DesktopFilePayload } from '../types/desktop';
import { noteNameToMidi } from '../utils/musicTheory';

/**
 * Multi-format score importer supporting:
 * 1. Standard MIDI Files (.mid / .midi) — Binary SMF Format 0 & 1 parser
 * 2. MusicXML (.xml / .musicxml) — Standard music notation XML parser
 * 3. ABC Notation (.abc or raw text) — Lightweight text sheet notation
 * 4. Cadenza JSON (.json) — Native format with full metadata & fingerings
 */

export function parseDesktopFilePayload(payload: DesktopFilePayload): Score {
  const name = payload.fileName.toLowerCase();
  const baseTitle = payload.fileName.replace(/\.[^/.]+$/, '');

  if (payload.isBinary || name.endsWith('.mid') || name.endsWith('.midi')) {
    const binaryStr = atob(payload.data);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return parseMidiBuffer(bytes.buffer, baseTitle);
  }
  if (name.endsWith('.json')) {
    return parseCadenzaJson(payload.data, baseTitle);
  }
  if (name.endsWith('.xml') || name.endsWith('.musicxml')) {
    return parseMusicXml(payload.data, baseTitle);
  }
  if (name.endsWith('.abc') || name.endsWith('.txt')) {
    return parseAbcNotation(payload.data, baseTitle);
  }
  throw new Error('暂不支持该文件格式。请导入 .mid / .musicxml / .xml / .abc / .json 乐谱文件。');
}

export async function parseUploadedScoreFile(file: File): Promise<Score> {
  const name = file.name.toLowerCase();
  const baseTitle = file.name.replace(/\.[^/.]+$/, '');

  if (name.endsWith('.mid') || name.endsWith('.midi')) {
    const buffer = await file.arrayBuffer();
    return parseMidiBuffer(buffer, baseTitle);
  }

  const text = await file.text();
  if (name.endsWith('.json')) {
    return parseCadenzaJson(text, baseTitle);
  }
  if (name.endsWith('.xml') || name.endsWith('.musicxml')) {
    return parseMusicXml(text, baseTitle);
  }
  if (name.endsWith('.abc') || name.endsWith('.txt')) {
    return parseAbcNotation(text, baseTitle);
  }

  throw new Error('暂不支持该文件格式。请导入 .mid / .musicxml / .xml / .abc / .json 乐谱文件。');
}

export function parseCadenzaJson(raw: string, fallbackTitle = '导入乐谱'): Score {
  const data = JSON.parse(raw);
  if (!Array.isArray(data.notes) || data.notes.length === 0) {
    throw new Error('JSON 乐谱中未找到有效的音符列表 (notes)。');
  }
  const notes: ScoreNote[] = data.notes.map((n: Partial<ScoreNote>, idx: number) => ({
    id: n.id ?? `imp-${idx}`,
    midi: typeof n.midi === 'number' ? n.midi : 60,
    startBeat: typeof n.startBeat === 'number' ? n.startBeat : idx,
    durationBeats: typeof n.durationBeats === 'number' ? Math.max(0.125, n.durationBeats) : 1,
    hand: n.hand === 'left' ? 'left' : 'right',
    velocity: typeof n.velocity === 'number' ? n.velocity : 0.75,
    finger: n.finger,
    dynamic: n.dynamic,
    pedal: n.pedal,
  }));
  const maxBeat = notes.reduce((acc, n) => Math.max(acc, n.startBeat + n.durationBeats), 4);
  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: data.title || fallbackTitle,
    subtitle: data.subtitle || 'Imported Score',
    composer: data.composer || '自定义收藏',
    era: data.era || 'Custom Collection',
    category: 'Imported',
    difficulty: data.difficulty || 'Intermediate',
    grade: data.grade || 'Custom',
    bpm: typeof data.bpm === 'number' ? data.bpm : 96,
    timeSignature: Array.isArray(data.timeSignature) ? data.timeSignature : [4, 4],
    keySignature: data.keySignature || 'C',
    description: data.description || '从 Cadenza JSON 导入的个人收藏乐谱。',
    practiceTips: Array.isArray(data.practiceTips)
      ? data.practiceTips
      : ['建议先以 75% 速度熟悉段落，再使用 A-B 循环攻克难点。'],
    coverArt: './art/hero-atelier.jpg',
    tags: Array.isArray(data.tags) ? data.tags : ['导入乐谱', '个人收藏'],
    notes,
    totalBeats: Math.ceil(maxBeat / 4) * 4,
    isCustom: true,
    createdAt: Date.now(),
  };
}

// ---------- Binary Standard MIDI File (SMF) Parser ----------
export function parseMidiBuffer(buffer: ArrayBuffer, title = 'Imported MIDI'): Score {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let pos = 0;

  const readStr = (len: number) => {
    let s = '';
    for (let i = 0; i < len; i++) s += String.fromCharCode(bytes[pos++]);
    return s;
  };
  const readU16 = () => {
    const v = view.getUint16(pos, false);
    pos += 2;
    return v;
  };
  const readU32 = () => {
    const v = view.getUint32(pos, false);
    pos += 4;
    return v;
  };
  const readVLQ = () => {
    let val = 0;
    while (pos < bytes.length) {
      const b = bytes[pos++];
      val = (val << 7) | (b & 0x7f);
      if ((b & 0x80) === 0) break;
    }
    return val;
  };

  if (readStr(4) !== 'MThd') {
    throw new Error('无效的 MIDI 文件头 (缺少 MThd)。');
  }
  const headerLen = readU32();
  const format = readU16();
  const numTracks = readU16();
  const division = readU16();
  pos = 8 + headerLen;

  const ticksPerBeat = division & 0x8000 ? 480 : division || 480;
  let bpm = 100;
  let timeSignature: [number, number] = [4, 4];

  interface RawNote {
    midi: number;
    startTick: number;
    endTick: number;
    velocity: number;
    trackIdx: number;
  }
  const rawNotes: RawNote[] = [];

  for (let trk = 0; trk < numTracks && pos < bytes.length; trk++) {
    const chunkId = readStr(4);
    const chunkLen = readU32();
    const trackEnd = Math.min(bytes.length, pos + chunkLen);
    if (chunkId !== 'MTrk') {
      pos = trackEnd;
      continue;
    }

    let tick = 0;
    let runningStatus = 0;
    const activeStarts = new Map<string, { startTick: number; velocity: number }>();

    while (pos < trackEnd) {
      tick += readVLQ();
      if (pos >= trackEnd) break;
      let status = bytes[pos];
      if (status < 0x80) {
        status = runningStatus;
      } else {
        pos++;
        if (status < 0xf0) runningStatus = status;
      }

      if (status === 0xff) {
        // Meta event
        const metaType = bytes[pos++];
        const metaLen = readVLQ();
        if (metaType === 0x51 && metaLen === 3 && bpm === 100) {
          const microPerBeat = (bytes[pos] << 16) | (bytes[pos + 1] << 8) | bytes[pos + 2];
          if (microPerBeat > 0) bpm = Math.round(60000000 / microPerBeat);
        } else if (metaType === 0x58 && metaLen >= 2) {
          timeSignature = [bytes[pos], Math.pow(2, bytes[pos + 1])];
        }
        pos += metaLen;
      } else if (status === 0xf0 || status === 0xf7) {
        const len = readVLQ();
        pos += len;
      } else {
        const eventType = status & 0xf0;
        const channel = status & 0x0f;
        const d1 = bytes[pos++];
        const d2 = eventType !== 0xc0 && eventType !== 0xd0 ? bytes[pos++] : 0;

        if (channel === 9) continue; // skip percussion channel

        if (eventType === 0x90 && d2 > 0) {
          const key = `${channel}-${d1}`;
          activeStarts.set(key, { startTick: tick, velocity: d2 / 127 });
        } else if (eventType === 0x80 || (eventType === 0x90 && d2 === 0)) {
          const key = `${channel}-${d1}`;
          const start = activeStarts.get(key);
          if (start) {
            rawNotes.push({
              midi: d1,
              startTick: start.startTick,
              endTick: Math.max(start.startTick + Math.floor(ticksPerBeat / 8), tick),
              velocity: start.velocity,
              trackIdx: trk,
            });
            activeStarts.delete(key);
          }
        }
      }
    }
    pos = trackEnd;
  }

  if (rawNotes.length === 0) {
    throw new Error('未能从该 MIDI 文件中解析出钢琴音符。');
  }

  // Normalize start to beat 0 and limit ultra-long MIDIs gracefully to first 128 measures
  const minTick = rawNotes.reduce((m, n) => Math.min(m, n.startTick), Infinity);
  const quantize = (beats: number) => Math.round(beats * 12) / 12;

  const trackPitchAvg = new Map<number, { sum: number; count: number }>();
  for (const rn of rawNotes) {
    const entry = trackPitchAvg.get(rn.trackIdx) ?? { sum: 0, count: 0 };
    entry.sum += rn.midi;
    entry.count += 1;
    trackPitchAvg.set(rn.trackIdx, entry);
  }
  const hasTwoPianoTracks = format === 1 && trackPitchAvg.size === 2;
  const sortedTracks = Array.from(trackPitchAvg.entries()).sort(
    (a, b) => b[1].sum / b[1].count - a[1].sum / a[1].count
  );
  const rhTrackId = sortedTracks[0]?.[0];

  const notes: ScoreNote[] = rawNotes
    .filter((rn) => rn.midi >= 21 && rn.midi <= 108)
    .map((rn, idx) => {
      const startBeat = quantize((rn.startTick - minTick) / ticksPerBeat);
      const durationBeats = Math.max(0.25, quantize((rn.endTick - rn.startTick) / ticksPerBeat));
      const hand: 'right' | 'left' = hasTwoPianoTracks
        ? rn.trackIdx === rhTrackId
          ? 'right'
          : 'left'
        : rn.midi >= 60
          ? 'right'
          : 'left';
      return {
        id: `midi-${idx}`,
        midi: rn.midi,
        startBeat,
        durationBeats: Math.min(durationBeats, 8),
        hand,
        velocity: Math.max(0.35, Math.min(0.95, rn.velocity)),
      };
    })
    .filter((n) => n.startBeat < 256)
    .sort((a, b) => a.startBeat - b.startBeat || a.midi - b.midi);

  const beatsPerBar = timeSignature[0] * (4 / timeSignature[1]);
  const maxBeat = notes.reduce((acc, n) => Math.max(acc, n.startBeat + n.durationBeats), beatsPerBar);

  return {
    id: `midi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    subtitle: `MIDI Import · ${notes.length} notes`,
    composer: 'MIDI 导入曲目',
    era: 'Imported MIDI',
    category: 'Imported',
    difficulty: 'Intermediate',
    grade: 'MIDI',
    bpm: Math.max(40, Math.min(200, bpm)),
    timeSignature,
    keySignature: 'C',
    description: `成功从标准 MIDI 文件解析（共 ${notes.length} 个音符），已自动划分左右手声部并应用美化排版。`,
    practiceTips: [
      '系统已按音域/音轨自动分配左右手声部，可点击不同美学预设随时切换纸张与音符风格。',
      '可开启「跟随等待模式」或 A-B 循环逐段慢练。',
    ],
    coverArt: './art/theme-nocturne.jpg',
    tags: ['MIDI导入', '个人收藏'],
    notes,
    totalBeats: Math.ceil(maxBeat / beatsPerBar) * beatsPerBar,
    isCustom: true,
    createdAt: Date.now(),
  };
}

// ---------- MusicXML (.xml / .musicxml) Parser ----------
export function parseMusicXml(xmlText: string, fallbackTitle = 'Imported MusicXML'): Score {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  if (doc.querySelector('parsererror')) {
    throw new Error('MusicXML 文件格式解析失败，请确认是有效的未压缩 .xml / .musicxml 文件。');
  }

  const title =
    doc.querySelector('work-title')?.textContent?.trim() ||
    doc.querySelector('movement-title')?.textContent?.trim() ||
    fallbackTitle;
  const composer =
    doc.querySelector('creator[type="composer"]')?.textContent?.trim() || 'MusicXML 导入';

  let divisions = 1;
  let bpm = 92;
  let timeSignature: [number, number] = [4, 4];
  let keySignature = 'C';
  const fifthsToKey: Record<number, string> = {
    '-4': 'Ab',
    '-3': 'Eb',
    '-2': 'Bb',
    '-1': 'F',
    0: 'C',
    1: 'G',
    2: 'D',
    3: 'A',
    4: 'E',
  };

  const soundTempo = doc.querySelector('sound[tempo]')?.getAttribute('tempo');
  if (soundTempo && !Number.isNaN(Number(soundTempo))) {
    bpm = Math.round(Number(soundTempo));
  }

  const notes: ScoreNote[] = [];
  const firstPart = doc.querySelector('part');
  if (!firstPart) {
    throw new Error('MusicXML 中未找到乐器声部 (<part>)。');
  }

  let measureStartBeat = 0;
  const measures = Array.from(firstPart.querySelectorAll('measure'));

  measures.forEach((measure) => {
    const divEl = measure.querySelector('attributes > divisions');
    if (divEl?.textContent) {
      divisions = Math.max(1, parseInt(divEl.textContent, 10));
    }
    const beatsEl = measure.querySelector('attributes > time > beats');
    const beatTypeEl = measure.querySelector('attributes > time > beat-type');
    if (beatsEl?.textContent && beatTypeEl?.textContent) {
      timeSignature = [parseInt(beatsEl.textContent, 10) || 4, parseInt(beatTypeEl.textContent, 10) || 4];
    }
    const fifthsEl = measure.querySelector('attributes > key > fifths');
    if (fifthsEl?.textContent) {
      const f = parseInt(fifthsEl.textContent, 10);
      keySignature = fifthsToKey[f] ?? 'C';
    }

    let cursorBeat = measureStartBeat;
    let lastNoteStart = measureStartBeat;
    let maxMeasureEnd = measureStartBeat;

    Array.from(measure.children).forEach((child) => {
      const tag = child.tagName.toLowerCase();
      if (tag === 'backup') {
        const dur = parseInt(child.querySelector('duration')?.textContent || '0', 10);
        cursorBeat = Math.max(measureStartBeat, cursorBeat - dur / divisions);
      } else if (tag === 'forward') {
        const dur = parseInt(child.querySelector('duration')?.textContent || '0', 10);
        cursorBeat += dur / divisions;
      } else if (tag === 'note') {
        const isChord = Boolean(child.querySelector('chord'));
        const isRest = Boolean(child.querySelector('rest'));
        const durRaw = parseInt(child.querySelector('duration')?.textContent || String(divisions), 10);
        const durBeats = Math.max(0.125, durRaw / divisions);
        const start = isChord ? lastNoteStart : cursorBeat;

        if (!isRest) {
          const step = child.querySelector('pitch > step')?.textContent?.trim() || 'C';
          const alter = parseInt(child.querySelector('pitch > alter')?.textContent || '0', 10);
          const octave = parseInt(child.querySelector('pitch > octave')?.textContent || '4', 10);
          const baseMidi = noteNameToMidi(`${step}${octave}`);
          const midi = baseMidi + alter;
          const staff = parseInt(child.querySelector('staff')?.textContent || '0', 10);
          const hand: 'right' | 'left' = staff === 2 ? 'left' : staff === 1 ? 'right' : midi >= 60 ? 'right' : 'left';
          const fingerRaw = parseInt(child.querySelector('notations > technical > fingering')?.textContent || '0', 10);
          const finger = fingerRaw >= 1 && fingerRaw <= 5 ? (fingerRaw as 1 | 2 | 3 | 4 | 5) : undefined;

          notes.push({
            id: `xml-${notes.length}`,
            midi: Math.max(21, Math.min(108, midi)),
            startBeat: Number(start.toFixed(4)),
            durationBeats: Number(durBeats.toFixed(4)),
            hand,
            finger,
            velocity: hand === 'right' ? 0.76 : 0.62,
          });
        }

        if (!isChord) {
          lastNoteStart = start;
          cursorBeat += durBeats;
        }
        maxMeasureEnd = Math.max(maxMeasureEnd, start + durBeats);
      }
    });

    const barLen = timeSignature[0] * (4 / timeSignature[1]);
    measureStartBeat += Math.max(barLen, Math.round((maxMeasureEnd - measureStartBeat) * 4) / 4);
  });

  if (notes.length === 0) {
    throw new Error('未能从该 MusicXML 文件解析到音符。');
  }

  return {
    id: `xml-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    subtitle: `MusicXML · ${notes.length} notes`,
    composer,
    era: 'MusicXML Score',
    category: 'Imported',
    difficulty: 'Intermediate',
    grade: 'MusicXML',
    bpm: Math.max(40, Math.min(200, bpm)),
    timeSignature,
    keySignature,
    description: `已从 MusicXML 精确解析 ${notes.length} 个音符并转换为 Cadenza 美学五线谱。`,
    practiceTips: ['已保留谱面左右手与指法标注，可直接启用自动弹奏与美化预设。'],
    coverArt: './art/hero-atelier.jpg',
    tags: ['MusicXML', '个人收藏'],
    notes,
    totalBeats: Math.max(4, Math.ceil(measureStartBeat)),
    isCustom: true,
    createdAt: Date.now(),
  };
}

// ---------- ABC Notation Parser (.abc or pasted text) ----------
export function parseAbcNotation(abcText: string, fallbackTitle = 'ABC 乐谱作品'): Score {
  const lines = abcText.split(/\r?\n/);
  let title = fallbackTitle;
  let composer = 'ABC 乐谱收藏';
  let timeSignature: [number, number] = [4, 4];
  let keySignature = 'C';
  let defaultLen = 0.5; // L:1/8 -> 0.5 quarter-note beats
  let bpm = 96;
  const musicLines: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%')) continue;
    if (/^[A-Za-z]:/.test(line)) {
      const key = line[0].toUpperCase();
      const val = line.slice(2).trim();
      if (key === 'T') title = val || title;
      else if (key === 'C') composer = val || composer;
      else if (key === 'M') {
        if (val === 'C') timeSignature = [4, 4];
        else if (val === 'C|') timeSignature = [2, 2];
        else {
          const parts = val.split('/').map((n) => parseInt(n, 10));
          if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
            timeSignature = [parts[0], parts[1]];
          }
        }
      } else if (key === 'L') {
        const parts = val.split('/').map((n) => parseInt(n, 10));
        if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
          defaultLen = (parts[0] / parts[1]) * 4;
        }
      } else if (key === 'Q') {
        const m = val.match(/(\d+)\s*$/);
        if (m) bpm = Math.max(40, Math.min(200, parseInt(m[1], 10)));
      } else if (key === 'K') {
        const cleanK = val.replace(/\s*(maj|major)/i, '').replace(/\s*minor/i, 'm').trim();
        if (cleanK) keySignature = cleanK;
      }
    } else {
      musicLines.push(line);
    }
  }

  const keyAccidentals: Record<string, number> = {
    G: 1, Em: 1, D: 2, Bm: 2, A: 3, E: 4, F: -1, Dm: -1, Bb: -2, Eb: -3,
  };
  const fifths = keyAccidentals[keySignature] ?? 0;
  const sharpOrder = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
  const flatOrder = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];
  const keyMap: Record<string, number> = {};
  if (fifths > 0) {
    for (let i = 0; i < fifths; i++) keyMap[sharpOrder[i]] = 1;
  } else if (fifths < 0) {
    for (let i = 0; i < -fifths; i++) keyMap[flatOrder[i]] = -1;
  }

  const musicBody = musicLines.join(' ');
  const notes: ScoreNote[] = [];
  let cursorBeat = 0;
  let i = 0;

  const parseDurationMultiplier = () => {
    let numStr = '';
    while (i < musicBody.length && /\d/.test(musicBody[i])) {
      numStr += musicBody[i++];
    }
    let mult = numStr ? parseInt(numStr, 10) : 1;
    if (musicBody[i] === '/') {
      i++;
      let denStr = '';
      while (i < musicBody.length && /\d/.test(musicBody[i])) {
        denStr += musicBody[i++];
      }
      const den = denStr ? parseInt(denStr, 10) : 2;
      mult = mult / den;
    }
    return mult;
  };

  const parseSinglePitch = (): number | null => {
    let explicitAcc: number | null = null;
    if (musicBody[i] === '^') {
      explicitAcc = 1;
      i++;
      if (musicBody[i] === '^') {
        explicitAcc = 2;
        i++;
      }
    } else if (musicBody[i] === '_') {
      explicitAcc = -1;
      i++;
      if (musicBody[i] === '_') {
        explicitAcc = -2;
        i++;
      }
    } else if (musicBody[i] === '=') {
      explicitAcc = 0;
      i++;
    }

    const ch = musicBody[i];
    if (!ch || !/[A-Ga-g]/.test(ch)) return null;
    i++;

    const isLower = ch === ch.toLowerCase();
    const letter = ch.toUpperCase();
    let octave = isLower ? 5 : 4;
    while (musicBody[i] === "'") {
      octave++;
      i++;
    }
    while (musicBody[i] === ',') {
      octave--;
      i++;
    }

    const acc = explicitAcc !== null ? explicitAcc : keyMap[letter] ?? 0;
    return noteNameToMidi(`${letter}${octave}`) + acc;
  };

  while (i < musicBody.length) {
    const ch = musicBody[i];
    if (ch === 'z' || ch === 'x') {
      i++;
      const mult = parseDurationMultiplier();
      cursorBeat += defaultLen * mult;
    } else if (ch === '[') {
      i++;
      const chordPitches: number[] = [];
      let chordMult = 1;
      while (i < musicBody.length && musicBody[i] !== ']') {
        const midi = parseSinglePitch();
        if (midi !== null) {
          chordPitches.push(midi);
          const innerMult = parseDurationMultiplier();
          if (innerMult !== 1) chordMult = innerMult;
        } else {
          i++;
        }
      }
      if (musicBody[i] === ']') i++;
      const outerMult = parseDurationMultiplier();
      const dur = defaultLen * (outerMult !== 1 ? outerMult : chordMult);
      chordPitches.forEach((midi) => {
        notes.push({
          id: `abc-${notes.length}`,
          midi,
          startBeat: Number(cursorBeat.toFixed(4)),
          durationBeats: Number(Math.max(0.125, dur).toFixed(4)),
          hand: midi >= 60 ? 'right' : 'left',
          velocity: midi >= 60 ? 0.76 : 0.62,
        });
      });
      cursorBeat += dur;
    } else if (/[\^_=A-Ga-g]/.test(ch)) {
      const midi = parseSinglePitch();
      if (midi !== null) {
        const mult = parseDurationMultiplier();
        const dur = defaultLen * mult;
        notes.push({
          id: `abc-${notes.length}`,
          midi,
          startBeat: Number(cursorBeat.toFixed(4)),
          durationBeats: Number(Math.max(0.125, dur).toFixed(4)),
          hand: midi >= 60 ? 'right' : 'left',
          velocity: midi >= 60 ? 0.76 : 0.62,
        });
        cursorBeat += dur;
      } else {
        i++;
      }
    } else {
      i++;
    }
  }

  if (notes.length === 0) {
    throw new Error('未能从 ABC 乐谱中解析出有效音符。请检查音符语法（例如 C D E F | G2 G2）。');
  }

  const beatsPerBar = timeSignature[0] * (4 / timeSignature[1]);
  const totalBeats = Math.max(beatsPerBar, Math.ceil(cursorBeat / beatsPerBar) * beatsPerBar);

  return {
    id: `abc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    subtitle: `ABC Notation · ${notes.length} notes`,
    composer,
    era: 'ABC Collection',
    category: 'Custom',
    difficulty: 'Elementary',
    grade: 'ABC',
    bpm,
    timeSignature,
    keySignature,
    description: '由 ABC 简明乐谱格式即时渲染生成的五线谱，可随时切换美学预设与自动弹奏。',
    practiceTips: ['可以随时修改 ABC 文本并重新收藏，或切换不同纸张与唱名标注进行视奏。'],
    coverArt: './art/theme-botanical.jpg',
    tags: ['ABC乐谱', '自定义创作'],
    notes,
    totalBeats,
    isCustom: true,
    createdAt: Date.now(),
  };
}

export const SAMPLE_ABC_TEMPLATE = `T: 绿袖子 · Greensleeves
C: Traditional English Melody
M: 3/4
L: 1/4
Q: 1/4=96
K: Am
A | c2 d | e3/2 f/ e | d2 B | G3/2 A/ B |
c2 A | A3/2 ^G/ A | B2 ^G | E2 A |
c2 d | e3/2 f/ e | d2 B | G3/2 A/ B |
c3/2 B/ A | ^G3/2 ^F/ ^G | A3 | A2 z |`;

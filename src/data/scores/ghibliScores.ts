import { Score } from '../../types/music';
import {
  addArpeggio2,
  addArpeggio4,
  addWaltzBar,
  buildNotes,
  NoteTuple,
} from './helpers';

// 1. 《千与千寻》Always With Me (永远同在 / いつも何度でも) — F Major, 3/4 Waltz
function buildAlwaysWithMe(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Pickup bar (beats 0..3, melody starts on beat 1.5: C5 F5 G5)
  t.push(['C5', 1.5, 0.5, 'right', 1, 0.72, 'mp']);
  t.push(['F5', 2.0, 0.5, 'right', 2, 0.74]);
  t.push(['G5', 2.5, 0.5, 'right', 3, 0.76]);

  // m2: F (beats 3..6) — A5 F5 C6 A5 G5
  addWaltzBar(t, 3, 'F2', ['C3', 'F3', 'A3']);
  t.push(['A5', 3, 1.0, 'right', 4, 0.8]);
  t.push(['F5', 4, 0.5, 'right', 2, 0.74]);
  t.push(['C6', 4.5, 0.5, 'right', 5, 0.82]);
  t.push(['A5', 5, 0.5, 'right', 4, 0.76]);
  t.push(['G5', 5.5, 0.5, 'right', 3, 0.74]);

  // m3: C/E (beats 6..9) — C6 G5 F5 D5
  addWaltzBar(t, 6, 'E2', ['C3', 'G3']);
  t.push(['C6', 6, 1.0, 'right', 5, 0.82]);
  t.push(['G5', 7, 1.0, 'right', 3, 0.76]);
  t.push(['F5', 8, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 8.5, 0.5, 'right', 1, 0.72]);

  // m4: Dm (beats 9..12) — A5 F5 E5 -
  addWaltzBar(t, 9, 'D2', ['A2', 'D3', 'F3']);
  t.push(['A5', 9, 1.0, 'right', 5, 0.8]);
  t.push(['F5', 10, 1.0, 'right', 3, 0.75]);
  t.push(['E5', 11, 1.0, 'right', 2, 0.73]);

  // m5: Am (beats 12..15) — E5 - D5 E5
  addWaltzBar(t, 12, 'A2', ['E3', 'A3', 'C4']);
  t.push(['E5', 12, 2.0, 'right', 2, 0.74]);
  t.push(['D5', 14, 0.5, 'right', 1, 0.7]);
  t.push(['E5', 14.5, 0.5, 'right', 2, 0.72]);

  // m6: Bb (beats 15..18) — F5 G5 A5
  addWaltzBar(t, 15, 'Bb2', ['F3', 'Bb3', 'D4']);
  t.push(['F5', 15, 1.0, 'right', 3, 0.78]);
  t.push(['G5', 16, 1.0, 'right', 4, 0.8]);
  t.push(['A5', 17, 1.0, 'right', 5, 0.82]);

  // m7: F/A (beats 18..21) — C6 - G5 F5
  addWaltzBar(t, 18, 'A2', ['F3', 'C4']);
  t.push(['C6', 18, 2.0, 'right', 5, 0.84, 'mf']);
  t.push(['G5', 20, 0.5, 'right', 3, 0.76]);
  t.push(['F5', 20.5, 0.5, 'right', 2, 0.74]);

  // m8: Gm7 (beats 21..24) — G5 F5 G5 A5 G5
  addWaltzBar(t, 21, 'G2', ['D3', 'F3', 'Bb3']);
  t.push(['G5', 21, 1.0, 'right', 3, 0.78]);
  t.push(['F5', 22, 0.5, 'right', 2, 0.74]);
  t.push(['G5', 22.5, 0.5, 'right', 3, 0.76]);
  t.push(['A5', 23, 0.5, 'right', 4, 0.78]);
  t.push(['G5', 23.5, 0.5, 'right', 3, 0.74]);

  // m9: C7 (beats 24..27) — G5 - C5 F5 G5
  addWaltzBar(t, 24, 'C2', ['G2', 'Bb2', 'E3']);
  t.push(['G5', 24, 1.5, 'right', 3, 0.76]);
  t.push(['C5', 25.5, 0.5, 'right', 1, 0.7]);
  t.push(['F5', 26, 0.5, 'right', 2, 0.74]);
  t.push(['G5', 26.5, 0.5, 'right', 3, 0.76]);

  // m10: F (beats 27..30) — A5 F5 C6 A5 G5
  addWaltzBar(t, 27, 'F2', ['C3', 'F3', 'A3']);
  t.push(['A5', 27, 1.0, 'right', 4, 0.8]);
  t.push(['F5', 28, 0.5, 'right', 2, 0.74]);
  t.push(['C6', 28.5, 0.5, 'right', 5, 0.82]);
  t.push(['A5', 29, 0.5, 'right', 4, 0.76]);
  t.push(['G5', 29.5, 0.5, 'right', 3, 0.74]);

  // m11: C/E (beats 30..33) — C6 G5 F5 D5
  addWaltzBar(t, 30, 'E2', ['C3', 'G3']);
  t.push(['C6', 30, 1.0, 'right', 5, 0.82]);
  t.push(['G5', 31, 1.0, 'right', 3, 0.76]);
  t.push(['F5', 32, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 32.5, 0.5, 'right', 1, 0.72]);

  // m12: Dm -> Am (beats 33..36) — A5 F5 E5 D5
  addWaltzBar(t, 33, 'D2', ['A2', 'D3', 'F3']);
  t.push(['A5', 33, 1.0, 'right', 5, 0.8]);
  t.push(['F5', 34, 1.0, 'right', 3, 0.76]);
  t.push(['E5', 35, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 35.5, 0.5, 'right', 1, 0.72]);

  // m13: Bb (beats 36..39) — F5 G5 A5
  addWaltzBar(t, 36, 'Bb2', ['F3', 'Bb3', 'D4']);
  t.push(['F5', 36, 1.0, 'right', 3, 0.76]);
  t.push(['G5', 37, 1.0, 'right', 4, 0.78]);
  t.push(['A5', 38, 1.0, 'right', 5, 0.8]);

  // m14: Gm7 (beats 39..42) — G5 F5 E5 D5
  addWaltzBar(t, 39, 'G2', ['D3', 'F3', 'Bb3']);
  t.push(['G5', 39, 1.0, 'right', 4, 0.78]);
  t.push(['F5', 40, 1.0, 'right', 3, 0.76]);
  t.push(['E5', 41, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 41.5, 0.5, 'right', 1, 0.72]);

  // m15: C7 (beats 42..45) — G5 F5 E5 G5
  addWaltzBar(t, 42, 'C2', ['G2', 'Bb2', 'E3']);
  t.push(['G5', 42, 1.0, 'right', 4, 0.76, 'mp']);
  t.push(['E5', 43, 1.0, 'right', 2, 0.74]);
  t.push(['G5', 44, 1.0, 'right', 4, 0.76]);

  // m16: F peaceful home (beats 45..48)
  t.push(['F2', 45, 3, 'left', 5, 0.62, 'p', 'down']);
  t.push(['C3', 45, 3, 'left', 2, 0.56]);
  t.push(['A3', 45, 3, 'left', 1, 0.56]);
  t.push(['F5', 45, 3, 'right', 3, 0.78]);

  return buildNotes('ghibli-always', t);
}

// 2. 《千与千寻》One Summer's Day (那个夏天 / あの夏へ) — C Major, 4/4
function buildOneSummersDay(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1-m2: Iconic floating crystalline chord motif (E5-D5-C5-B4 over Fmaj7 -> Em7)
  t.push(['F3', 0, 4, 'left', 5, 0.52, 'pp', 'down']);
  t.push(['C4', 0, 4, 'left', 2, 0.48]);
  t.push(['A4', 0, 4, 'left', 1, 0.46]);
  t.push(['E5', 0, 1, 'right', 5, 0.68]);
  t.push(['D5', 1, 1, 'right', 4, 0.66]);
  t.push(['C5', 2, 1, 'right', 3, 0.65]);
  t.push(['B4', 3, 1, 'right', 2, 0.64]);

  t.push(['E3', 4, 4, 'left', 5, 0.52, undefined, 'down']);
  t.push(['B3', 4, 4, 'left', 2, 0.48]);
  t.push(['G4', 4, 4, 'left', 1, 0.46]);
  t.push(['E5', 4, 1, 'right', 5, 0.68]);
  t.push(['D5', 5, 1, 'right', 4, 0.66]);
  t.push(['C5', 6, 1, 'right', 3, 0.65]);
  t.push(['A4', 7, 1, 'right', 1, 0.64]);

  // m3: Dm7 -> G7 (beats 8..12)
  addArpeggio2(t, 8, ['D3', 'A3', 'F4'], 0.52);
  addArpeggio2(t, 10, ['G2', 'D3', 'B3'], 0.52);
  t.push(['A4', 8, 2, 'right', 2, 0.7]);
  t.push(['B4', 10, 2, 'right', 3, 0.72]);

  // m4: Cmaj7 pause -> gentle entry (beats 12..16)
  addArpeggio4(t, 12, ['C3', 'G3', 'B3', 'E4'], 0.52);
  t.push(['C5', 12, 3, 'right', 4, 0.72]);
  t.push(['G4', 15, 1, 'right', 1, 0.68]);

  // m5: Main nostalgic theme — E5 E5 E5 E5 D5 E5 A5 G5 (beats 16..20, Fmaj7)
  addArpeggio4(t, 16, ['F2', 'C3', 'A3', 'C4'], 0.56);
  t.push(['E5', 16, 0.5, 'right', 3, 0.76, 'mp']);
  t.push(['E5', 16.5, 0.5, 'right', 3, 0.74]);
  t.push(['E5', 17, 0.5, 'right', 3, 0.76]);
  t.push(['E5', 17.5, 0.5, 'right', 3, 0.76]);
  t.push(['D5', 18, 0.5, 'right', 2, 0.74]);
  t.push(['E5', 18.5, 0.5, 'right', 3, 0.78]);
  t.push(['A5', 19, 0.5, 'right', 5, 0.82]);
  t.push(['G5', 19.5, 0.5, 'right', 4, 0.78]);

  // m6: Em7 (beats 20..24) — G5 E5 D5 - C5 D5 E5
  addArpeggio4(t, 20, ['E2', 'B2', 'G3', 'B3'], 0.56);
  t.push(['G5', 20, 1.0, 'right', 4, 0.8]);
  t.push(['E5', 21, 0.5, 'right', 3, 0.75]);
  t.push(['D5', 21.5, 1.5, 'right', 2, 0.74]);
  t.push(['C5', 23, 0.5, 'right', 1, 0.72]);
  t.push(['D5', 23.5, 0.5, 'right', 2, 0.74]);

  // m7: Dm7 (beats 24..28) — D5 D5 D5 C5 D5 G5 E5
  addArpeggio4(t, 24, ['D2', 'A2', 'F3', 'A3'], 0.56);
  t.push(['D5', 24, 0.5, 'right', 2, 0.76]);
  t.push(['D5', 24.5, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 25, 0.5, 'right', 2, 0.76]);
  t.push(['C5', 25.5, 0.5, 'right', 1, 0.74]);
  t.push(['D5', 26, 0.5, 'right', 2, 0.76]);
  t.push(['G5', 26.5, 0.5, 'right', 5, 0.8]);
  t.push(['E5', 27, 1.0, 'right', 3, 0.78]);

  // m8: Am7 -> G (beats 28..32) — E5 D5 C5 -
  addArpeggio2(t, 28, ['A2', 'E3', 'C4'], 0.56);
  addArpeggio2(t, 30, ['G2', 'D3', 'B3'], 0.56);
  t.push(['E5', 28, 1.0, 'right', 3, 0.78]);
  t.push(['D5', 29, 1.0, 'right', 2, 0.76]);
  t.push(['C5', 30, 2.0, 'right', 1, 0.74]);

  // m9: Fmaj7 (beats 32..36) — Soaring emotional peak C6 B5 A5 G5 E5
  addArpeggio4(t, 32, ['F2', 'C3', 'A3', 'E4'], 0.58);
  t.push(['C6', 32, 1.0, 'right', 5, 0.84, 'mf']);
  t.push(['B5', 33, 0.5, 'right', 4, 0.8]);
  t.push(['A5', 33.5, 0.5, 'right', 3, 0.78]);
  t.push(['G5', 34, 1.0, 'right', 2, 0.78]);
  t.push(['E5', 35, 1.0, 'right', 1, 0.76]);

  // m10: Em7 -> Am7 (beats 36..40) — A5 G5 E5 D5 C5
  addArpeggio2(t, 36, ['E2', 'B2', 'G3'], 0.58);
  addArpeggio2(t, 38, ['A2', 'E3', 'C4'], 0.56);
  t.push(['A5', 36, 1.0, 'right', 5, 0.82]);
  t.push(['G5', 37, 1.0, 'right', 4, 0.78]);
  t.push(['E5', 38, 1.0, 'right', 3, 0.76]);
  t.push(['D5', 39, 1.0, 'right', 2, 0.74]);

  // m11: Dm7 -> G7 (beats 40..44) — D5 E5 G5 D5
  addArpeggio2(t, 40, ['D2', 'A2', 'F3'], 0.54);
  addArpeggio2(t, 42, ['G2', 'D3', 'F3'], 0.54);
  t.push(['D5', 40, 1.0, 'right', 2, 0.74, 'mp']);
  t.push(['E5', 41, 1.0, 'right', 3, 0.76]);
  t.push(['G5', 42, 1.0, 'right', 5, 0.78]);
  t.push(['D5', 43, 1.0, 'right', 2, 0.72]);

  // m12: Cmaj7 nostalgic sunlit resolution (beats 44..48)
  t.push(['C2', 44, 4, 'left', 5, 0.58, 'p', 'down']);
  t.push(['G2', 44, 4, 'left', 2, 0.54]);
  t.push(['E3', 44, 4, 'left', 1, 0.52]);
  t.push(['B4', 44, 4, 'right', 2, 0.68]);
  t.push(['C5', 44, 4, 'right', 3, 0.74]);

  return buildNotes('ghibli-summerday', t);
}

// 3. 《天空之城》Carrying You (伴随着你 / 君をのせて) — A Minor, 4/4
function buildLaputa(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Pickup bar (beats 0..4, pickup A4 B4 at beats 3..4)
  t.push(['A4', 3.0, 0.5, 'right', 1, 0.72, 'mp']);
  t.push(['B4', 3.5, 0.5, 'right', 2, 0.75]);

  // m2: Am -> G (beats 4..8) — C5. B4 C5 E5
  addArpeggio2(t, 4, ['A2', 'E3', 'A3']);
  addArpeggio2(t, 6, ['G2', 'D3', 'G3']);
  t.push(['C5', 4, 1.5, 'right', 3, 0.8]);
  t.push(['B4', 5.5, 0.5, 'right', 2, 0.75]);
  t.push(['C5', 6, 1.0, 'right', 3, 0.78]);
  t.push(['E5', 7, 1.0, 'right', 5, 0.84]);

  // m3: Em (beats 8..12) — B4 - - E4
  addArpeggio4(t, 8, ['E2', 'B2', 'E3', 'G3']);
  t.push(['B4', 8, 3.0, 'right', 2, 0.78]);
  t.push(['E4', 11, 1.0, 'right', 1, 0.7]);

  // m4: F -> C (beats 12..16) — A4. G4 A4 C5
  addArpeggio2(t, 12, ['F2', 'C3', 'F3']);
  addArpeggio2(t, 14, ['C2', 'G2', 'C3']);
  t.push(['A4', 12, 1.5, 'right', 2, 0.78]);
  t.push(['G4', 13.5, 0.5, 'right', 1, 0.72]);
  t.push(['A4', 14, 1.0, 'right', 2, 0.76]);
  t.push(['C5', 15, 1.0, 'right', 4, 0.82]);

  // m5: G -> Em (beats 16..20) — G4 - - E4 E4
  addArpeggio4(t, 16, ['G2', 'D3', 'G3', 'B3']);
  t.push(['G4', 16, 3.0, 'right', 2, 0.76]);
  t.push(['E4', 19, 0.5, 'right', 1, 0.7]);
  t.push(['E4', 19.5, 0.5, 'right', 1, 0.72]);

  // m6: Dm7 -> F (beats 20..24) — F4. E4 F4 C5
  addArpeggio2(t, 20, ['D2', 'A2', 'D3']);
  addArpeggio2(t, 22, ['F2', 'C3', 'F3']);
  t.push(['F4', 20, 1.5, 'right', 2, 0.78]);
  t.push(['E4', 21.5, 0.5, 'right', 1, 0.72]);
  t.push(['F4', 22, 1.0, 'right', 2, 0.78]);
  t.push(['C5', 23, 1.0, 'right', 5, 0.84]);

  // m7: C (beats 24..28) — E4 - C5 C5 C5
  addArpeggio4(t, 24, ['C2', 'G2', 'C3', 'E3']);
  t.push(['E4', 24, 2.0, 'right', 1, 0.74]);
  t.push(['C5', 26, 0.5, 'right', 4, 0.78]);
  t.push(['C5', 26.5, 0.5, 'right', 4, 0.78]);
  t.push(['C5', 27, 1.0, 'right', 4, 0.8]);

  // m8: B7 -> E7 (beats 28..32) — B4. F#4 F#4 B4
  addArpeggio2(t, 28, ['B2', 'F#3', 'A3']);
  addArpeggio2(t, 30, ['E2', 'B2', 'G#3']);
  t.push(['B4', 28, 1.5, 'right', 4, 0.82, 'mf']);
  t.push(['F#4', 29.5, 0.5, 'right', 2, 0.74]);
  t.push(['F#4', 30, 1.0, 'right', 2, 0.76]);
  t.push(['B4', 31, 1.0, 'right', 4, 0.82]);

  // m9: E7 breath -> soaring chorus entry C5 D5 (beats 32..36)
  addArpeggio4(t, 32, ['E2', 'B2', 'E3', 'G#3']);
  t.push(['B4', 32, 2.5, 'right', 4, 0.8]);
  t.push(['C5', 34.5, 0.75, 'right', 3, 0.78]);
  t.push(['D5', 35.25, 0.75, 'right', 4, 0.82]);

  // m10: C -> G (beats 36..40) — E5. D5 E5 G5
  addArpeggio2(t, 36, ['C3', 'G3', 'C4'], 0.62);
  addArpeggio2(t, 38, ['G2', 'D3', 'B3'], 0.62);
  t.push(['E5', 36, 1.5, 'right', 3, 0.86, 'f']);
  t.push(['D5', 37.5, 0.5, 'right', 2, 0.8]);
  t.push(['E5', 38, 1.0, 'right', 3, 0.84]);
  t.push(['G5', 39, 1.0, 'right', 5, 0.88]);

  // m11: Am -> Em (beats 40..44) — D5 - G4 G4
  addArpeggio2(t, 40, ['A2', 'E3', 'C4'], 0.6);
  addArpeggio2(t, 42, ['E2', 'B2', 'G3'], 0.58);
  t.push(['D5', 40, 2.5, 'right', 4, 0.84]);
  t.push(['G4', 42.5, 0.75, 'right', 1, 0.74]);
  t.push(['G4', 43.25, 0.75, 'right', 1, 0.76]);

  // m12: F -> E7 (beats 44..48) — C5. B4 C5 D5 E5
  addArpeggio2(t, 44, ['F2', 'C3', 'A3'], 0.6);
  addArpeggio2(t, 46, ['E2', 'B2', 'G#3'], 0.6);
  t.push(['C5', 44, 1.5, 'right', 3, 0.84]);
  t.push(['B4', 45.5, 0.5, 'right', 2, 0.78]);
  t.push(['C5', 46, 0.5, 'right', 3, 0.8]);
  t.push(['D5', 46.5, 0.5, 'right', 4, 0.82]);
  t.push(['E5', 47, 1.0, 'right', 5, 0.86]);

  // m13: Am resolution (beats 48..52)
  t.push(['A2', 48, 4, 'left', 5, 0.64, 'mp', 'down']);
  t.push(['E3', 48, 4, 'left', 2, 0.58]);
  t.push(['C4', 48, 4, 'left', 1, 0.56]);
  t.push(['A4', 48, 4, 'right', 1, 0.76]);
  t.push(['E5', 48, 4, 'right', 5, 0.8]);

  return buildNotes('ghibli-laputa', t);
}

// 4. 《哈尔的移动城堡》Merry-Go-Round of Life (人生的旋转木马) — G Minor, 3/4 Waltz
function buildHowlsWaltz(): Score['notes'] {
  const t: NoteTuple[] = [];
  // Pickup bar (beats 0..3, pickup D5 on beat 2)
  t.push(['D5', 2, 1, 'right', 1, 0.74, 'mp']);

  // m2: Gm (beats 3..6) — G5 Bb5 D6
  addWaltzBar(t, 3, 'G2', ['Bb3', 'D4']);
  t.push(['G5', 3, 1, 'right', 2, 0.78]);
  t.push(['Bb5', 4, 1, 'right', 3, 0.82]);
  t.push(['D6', 5, 1, 'right', 5, 0.86]);

  // m3: Cm/G (beats 6..9) — D6 C6 Bb5 A5
  addWaltzBar(t, 6, 'G2', ['C4', 'Eb4']);
  t.push(['D6', 6, 1.5, 'right', 5, 0.84]);
  t.push(['C6', 7.5, 0.5, 'right', 4, 0.78]);
  t.push(['Bb5', 8, 0.5, 'right', 3, 0.76]);
  t.push(['A5', 8.5, 0.5, 'right', 2, 0.74]);

  // m4: Gm (beats 9..12) — Bb5 - G5
  addWaltzBar(t, 9, 'G2', ['Bb3', 'D4']);
  t.push(['Bb5', 9, 2, 'right', 3, 0.8]);
  t.push(['G5', 11, 1, 'right', 1, 0.76]);

  // m5: Cm (beats 12..15) — C6 Eb6 G6
  addWaltzBar(t, 12, 'C3', ['Eb3', 'G3', 'C4']);
  t.push(['C6', 12, 1, 'right', 2, 0.82, 'mf']);
  t.push(['Eb6', 13, 1, 'right', 3, 0.85]);
  t.push(['G6', 14, 1, 'right', 5, 0.88]);

  // m6: Cm7 -> F7 (beats 15..18) — G6 F6 Eb6 D6
  addWaltzBar(t, 15, 'F2', ['C3', 'Eb3', 'A3']);
  t.push(['G6', 15, 1.5, 'right', 5, 0.86]);
  t.push(['F6', 16.5, 0.5, 'right', 4, 0.8]);
  t.push(['Eb6', 17, 0.5, 'right', 3, 0.78]);
  t.push(['D6', 17.5, 0.5, 'right', 2, 0.76]);

  // m7: Bb (beats 18..21) — F6 - D6
  addWaltzBar(t, 18, 'Bb2', ['D3', 'F3', 'Bb3']);
  t.push(['F6', 18, 2, 'right', 5, 0.84]);
  t.push(['D6', 20, 1, 'right', 3, 0.78]);

  // m8: Eb (beats 21..24) — Eb6 D6 C6 Bb5
  addWaltzBar(t, 21, 'Eb2', ['Bb2', 'Eb3', 'G3']);
  t.push(['Eb6', 21, 1.5, 'right', 5, 0.84]);
  t.push(['D6', 22.5, 0.5, 'right', 4, 0.78]);
  t.push(['C6', 23, 0.5, 'right', 3, 0.76]);
  t.push(['Bb5', 23.5, 0.5, 'right', 2, 0.74]);

  // m9: Cm7 (beats 24..27) — C6 Bb5 A5 G5
  addWaltzBar(t, 24, 'C2', ['G2', 'Bb2', 'Eb3']);
  t.push(['C6', 24, 1.5, 'right', 4, 0.8]);
  t.push(['Bb5', 25.5, 0.5, 'right', 3, 0.76]);
  t.push(['A5', 26, 0.5, 'right', 2, 0.74]);
  t.push(['G5', 26.5, 0.5, 'right', 1, 0.72]);

  // m10: D7 (beats 27..30) — A5 - F#5
  addWaltzBar(t, 27, 'D2', ['A2', 'C3', 'F#3']);
  t.push(['A5', 27, 2, 'right', 4, 0.8, 'mp']);
  t.push(['F#5', 29, 1, 'right', 2, 0.76]);

  // m11: Gm (beats 30..33) — G5 Bb5 D6
  addWaltzBar(t, 30, 'G2', ['Bb3', 'D4']);
  t.push(['G5', 30, 1, 'right', 1, 0.8]);
  t.push(['Bb5', 31, 1, 'right', 2, 0.82]);
  t.push(['D6', 32, 1, 'right', 4, 0.86]);

  // m12: D7/F# (beats 33..36) — C6 A5 F#5
  addWaltzBar(t, 33, 'F#2', ['A2', 'C3', 'D3']);
  t.push(['C6', 33, 1, 'right', 4, 0.82]);
  t.push(['A5', 34, 1, 'right', 3, 0.78]);
  t.push(['F#5', 35, 1, 'right', 2, 0.76]);

  // m13: Gm grand flourish (beats 36..39)
  t.push(['G2', 36, 3, 'left', 5, 0.66, 'mf', 'down']);
  t.push(['D3', 36, 3, 'left', 2, 0.6]);
  t.push(['Bb3', 36, 3, 'left', 1, 0.6]);
  t.push(['G5', 36, 3, 'right', 3, 0.84]);

  return buildNotes('ghibli-howl', t);
}

// 5. 《龙猫》Path of the Wind (风之甬道 / 風のとおり道) — A Minor, 4/4
function buildPathOfTheWind(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1: Am (beats 0..4) — E5 A5 G5 E5 D5 C5 D5 E5
  addArpeggio4(t, 0, ['A2', 'E3', 'A3', 'C4'], 0.54);
  t.push(['E5', 0, 0.5, 'right', 2, 0.74, 'mp']);
  t.push(['A5', 0.5, 0.5, 'right', 5, 0.78]);
  t.push(['G5', 1, 0.5, 'right', 4, 0.76]);
  t.push(['E5', 1.5, 0.5, 'right', 2, 0.74]);
  t.push(['D5', 2, 0.5, 'right', 2, 0.72]);
  t.push(['C5', 2.5, 0.5, 'right', 1, 0.7]);
  t.push(['D5', 3, 0.5, 'right', 2, 0.72]);
  t.push(['E5', 3.5, 0.5, 'right', 3, 0.75]);

  // m2: Fmaj7 -> G (beats 4..8) — A4 - B4 C5 D5 E5
  addArpeggio2(t, 4, ['F2', 'C3', 'A3'], 0.54);
  addArpeggio2(t, 6, ['G2', 'D3', 'B3'], 0.54);
  t.push(['A4', 4, 2.0, 'right', 1, 0.74]);
  t.push(['B4', 6, 0.5, 'right', 2, 0.72]);
  t.push(['C5', 6.5, 0.5, 'right', 3, 0.74]);
  t.push(['D5', 7, 0.5, 'right', 4, 0.76]);
  t.push(['E5', 7.5, 0.5, 'right', 5, 0.78]);

  // m3: Em7 -> Am7 (beats 8..12) — G5 E5 D5 C5 B4 A4
  addArpeggio2(t, 8, ['E2', 'B2', 'G3'], 0.54);
  addArpeggio2(t, 10, ['A2', 'E3', 'C4'], 0.54);
  t.push(['G5', 8, 1.0, 'right', 5, 0.8]);
  t.push(['E5', 9, 0.5, 'right', 3, 0.74]);
  t.push(['D5', 9.5, 0.5, 'right', 2, 0.72]);
  t.push(['C5', 10, 1.0, 'right', 2, 0.74]);
  t.push(['B4', 11, 0.5, 'right', 1, 0.72]);
  t.push(['A4', 11.5, 0.5, 'right', 1, 0.7]);

  // m4: Dm7 -> E7 (beats 12..16) — B4 - - E5
  addArpeggio2(t, 12, ['D2', 'A2', 'F3'], 0.54);
  addArpeggio2(t, 14, ['E2', 'B2', 'G#3'], 0.56);
  t.push(['B4', 12, 3.0, 'right', 2, 0.74]);
  t.push(['E5', 15, 1.0, 'right', 4, 0.76]);

  // m5: Fmaj7 (beats 16..20) — C6 B5 A5 G5 E5
  addArpeggio4(t, 16, ['F2', 'C3', 'A3', 'E4'], 0.58);
  t.push(['C6', 16, 1.0, 'right', 5, 0.84, 'mf']);
  t.push(['B5', 17, 0.5, 'right', 4, 0.8]);
  t.push(['A5', 17.5, 0.5, 'right', 3, 0.78]);
  t.push(['G5', 18, 1.0, 'right', 2, 0.78]);
  t.push(['E5', 19, 1.0, 'right', 1, 0.76]);

  // m6: C -> G/B (beats 20..24) — G5 A5 G5 E5 D5
  addArpeggio2(t, 20, ['C3', 'G3', 'E4'], 0.58);
  addArpeggio2(t, 22, ['B2', 'G3', 'D4'], 0.56);
  t.push(['G5', 20, 1.0, 'right', 4, 0.8]);
  t.push(['A5', 21, 0.5, 'right', 5, 0.82]);
  t.push(['G5', 21.5, 0.5, 'right', 4, 0.78]);
  t.push(['E5', 22, 1.0, 'right', 3, 0.76]);
  t.push(['D5', 23, 1.0, 'right', 2, 0.74]);

  // m7: Dm7 -> G7 (beats 24..28) — C5 D5 E5 G5 B4
  addArpeggio2(t, 24, ['D2', 'A2', 'F3'], 0.54);
  addArpeggio2(t, 26, ['G2', 'D3', 'B3'], 0.54);
  t.push(['C5', 24, 1.0, 'right', 2, 0.76, 'mp']);
  t.push(['D5', 25, 0.5, 'right', 3, 0.74]);
  t.push(['E5', 25.5, 0.5, 'right', 4, 0.76]);
  t.push(['G5', 26, 1.0, 'right', 5, 0.78]);
  t.push(['B4', 27, 1.0, 'right', 1, 0.72]);

  // m8: Am forest echo (beats 28..32)
  t.push(['A2', 28, 4, 'left', 5, 0.6, 'p', 'down']);
  t.push(['E3', 28, 4, 'left', 2, 0.54]);
  t.push(['B3', 28, 4, 'left', 1, 0.52]);
  t.push(['A4', 28, 4, 'right', 1, 0.72]);
  t.push(['E5', 28, 4, 'right', 5, 0.76]);

  return buildNotes('ghibli-totoro', t);
}

// 6. 《菊次郎的夏天》Summer — D Major, 4/4 Bright & Joyful!
function buildSummer(): Score['notes'] {
  const t: NoteTuple[] = [];
  const addBouncyBar = (beat: number, bass: string, chord: string[]) => {
    t.push([bass, beat, 1, 'left', 5, 0.64]);
    chord.forEach((c, idx) => t.push([c, beat + 1, 0.75, 'left', ([3, 2, 1][idx] ?? 1) as 1 | 2 | 3, 0.56]));
    t.push([bass, beat + 2, 1, 'left', 5, 0.62]);
    chord.forEach((c, idx) => t.push([c, beat + 3, 0.75, 'left', ([3, 2, 1][idx] ?? 1) as 1 | 2 | 3, 0.56]));
  };

  // m1: G (beats 0..4) — A4 D5 E5 F#5 E5 D5 D5
  addBouncyBar(0, 'G2', ['B3', 'D4']);
  t.push(['A4', 0, 0.5, 'right', 1, 0.78, 'mf']);
  t.push(['D5', 0.5, 0.5, 'right', 2, 0.8]);
  t.push(['E5', 1.0, 0.5, 'right', 3, 0.82]);
  t.push(['F#5', 1.5, 0.5, 'right', 4, 0.84]);
  t.push(['E5', 2.0, 0.5, 'right', 3, 0.8]);
  t.push(['D5', 2.5, 0.5, 'right', 2, 0.78]);
  t.push(['D5', 3.0, 1.0, 'right', 2, 0.8]);

  // m2: A (beats 4..8) — A4 D5 E5 F#5 G5 F#5 E5
  addBouncyBar(4, 'A2', ['C#4', 'E4']);
  t.push(['A4', 4, 0.5, 'right', 1, 0.78]);
  t.push(['D5', 4.5, 0.5, 'right', 2, 0.8]);
  t.push(['E5', 5.0, 0.5, 'right', 3, 0.82]);
  t.push(['F#5', 5.5, 0.5, 'right', 4, 0.84]);
  t.push(['G5', 6.0, 0.5, 'right', 5, 0.86]);
  t.push(['F#5', 6.5, 0.5, 'right', 4, 0.82]);
  t.push(['E5', 7.0, 1.0, 'right', 3, 0.8]);

  // m3: F#m (beats 8..12) — F#5 A5 F#5 E5 D5 E5
  addBouncyBar(8, 'F#2', ['A3', 'C#4']);
  t.push(['F#5', 8, 0.5, 'right', 3, 0.82]);
  t.push(['A5', 8.5, 1.0, 'right', 5, 0.86]);
  t.push(['F#5', 9.5, 0.5, 'right', 3, 0.8]);
  t.push(['E5', 10.0, 0.5, 'right', 2, 0.78]);
  t.push(['D5', 10.5, 0.5, 'right', 1, 0.76]);
  t.push(['E5', 11.0, 1.0, 'right', 2, 0.8]);

  // m4: Bm (beats 12..16) — D5 - B4 A4
  addBouncyBar(12, 'B2', ['D3', 'F#3', 'B3']);
  t.push(['D5', 12, 2.5, 'right', 2, 0.8]);
  t.push(['B4', 14.5, 0.75, 'right', 1, 0.74]);
  t.push(['A4', 15.25, 0.75, 'right', 1, 0.76]);

  // m5: G (beats 16..20) — B4 D5 G5 F#5 E5 D5
  addBouncyBar(16, 'G2', ['B3', 'D4']);
  t.push(['B4', 16, 0.5, 'right', 1, 0.8, 'f']);
  t.push(['D5', 16.5, 0.5, 'right', 2, 0.82]);
  t.push(['G5', 17, 1.0, 'right', 5, 0.88]);
  t.push(['F#5', 18, 0.5, 'right', 4, 0.84]);
  t.push(['E5', 18.5, 0.5, 'right', 3, 0.82]);
  t.push(['D5', 19, 1.0, 'right', 2, 0.82]);

  // m6: A (beats 20..24) — E5 F#5 A5 G5 F#5 E5
  addBouncyBar(20, 'A2', ['C#4', 'E4']);
  t.push(['E5', 20, 0.5, 'right', 2, 0.82]);
  t.push(['F#5', 20.5, 0.5, 'right', 3, 0.84]);
  t.push(['A5', 21, 1.0, 'right', 5, 0.88]);
  t.push(['G5', 22, 0.5, 'right', 4, 0.84]);
  t.push(['F#5', 22.5, 0.5, 'right', 3, 0.82]);
  t.push(['E5', 23, 1.0, 'right', 2, 0.82]);

  // m7: G -> A7 (beats 24..28) — D5 E5 F#5 A5 E5
  addArpeggio2(t, 24, ['G2', 'D3', 'B3'], 0.62);
  addArpeggio2(t, 26, ['A2', 'E3', 'C#4'], 0.62);
  t.push(['D5', 24, 0.5, 'right', 1, 0.8]);
  t.push(['E5', 24.5, 0.5, 'right', 2, 0.82]);
  t.push(['F#5', 25, 1.0, 'right', 3, 0.84]);
  t.push(['A5', 26, 1.0, 'right', 5, 0.86]);
  t.push(['E5', 27, 1.0, 'right', 2, 0.82]);

  // m8: D sparkling finish (beats 28..32)
  t.push(['D2', 28, 4, 'left', 5, 0.68, 'mf', 'down']);
  t.push(['A2', 28, 4, 'left', 2, 0.62]);
  t.push(['F#3', 28, 4, 'left', 1, 0.6]);
  t.push(['D5', 28, 4, 'right', 1, 0.82]);
  t.push(['F#5', 28, 4, 'right', 3, 0.84]);
  t.push(['A5', 28, 4, 'right', 5, 0.86]);

  return buildNotes('ghibli-summer', t);
}

// 7. 《魔女宅急便》A Town with an Ocean View (看得见海的街道) — E Minor, 4/4
function buildOceanViewTown(): Score['notes'] {
  const t: NoteTuple[] = [];
  // m1: Em (beats 0..4) — B4 E5 F#5 G5 F#5 E5 B4
  addArpeggio4(t, 0, ['E2', 'B2', 'E3', 'G3'], 0.58);
  t.push(['B4', 0, 0.5, 'right', 1, 0.76, 'mf']);
  t.push(['E5', 0.5, 0.5, 'right', 2, 0.78]);
  t.push(['F#5', 1.0, 0.5, 'right', 3, 0.8]);
  t.push(['G5', 1.5, 1.0, 'right', 4, 0.84]);
  t.push(['F#5', 2.5, 0.5, 'right', 3, 0.78]);
  t.push(['E5', 3.0, 0.5, 'right', 2, 0.76]);
  t.push(['B4', 3.5, 0.5, 'right', 1, 0.74]);

  // m2: C -> D (beats 4..8) — C5 D5 E5 D5 C5 B4
  addArpeggio2(t, 4, ['C3', 'G3', 'E4'], 0.58);
  addArpeggio2(t, 6, ['D3', 'A3', 'F#4'], 0.58);
  t.push(['C5', 4, 0.5, 'right', 2, 0.76]);
  t.push(['D5', 4.5, 0.5, 'right', 3, 0.78]);
  t.push(['E5', 5.0, 1.0, 'right', 4, 0.82]);
  t.push(['D5', 6.0, 0.5, 'right', 3, 0.78]);
  t.push(['C5', 6.5, 0.5, 'right', 2, 0.76]);
  t.push(['B4', 7.0, 1.0, 'right', 1, 0.74]);

  // m3: Am -> B7 (beats 8..12) — A4 B4 C5 B4 A4 G4 F#4
  addArpeggio2(t, 8, ['A2', 'E3', 'C4'], 0.56);
  addArpeggio2(t, 10, ['B2', 'F#3', 'D#4'], 0.58);
  t.push(['A4', 8, 0.5, 'right', 1, 0.76]);
  t.push(['B4', 8.5, 0.5, 'right', 2, 0.78]);
  t.push(['C5', 9.0, 1.0, 'right', 3, 0.8]);
  t.push(['B4', 10.0, 0.5, 'right', 2, 0.76]);
  t.push(['A4', 10.5, 0.5, 'right', 1, 0.74]);
  t.push(['F#4', 11.0, 1.0, 'right', 2, 0.76]);

  // m4: Em (beats 12..16) — G4 - B4 E5 G5
  addArpeggio4(t, 12, ['E2', 'B2', 'E3', 'G3'], 0.56);
  t.push(['G4', 12, 2.0, 'right', 1, 0.76]);
  t.push(['B4', 14, 0.5, 'right', 2, 0.74]);
  t.push(['E5', 14.5, 0.5, 'right', 3, 0.78]);
  t.push(['G5', 15, 1.0, 'right', 5, 0.82]);

  // m5: C -> D (beats 16..20) — A5 G5 F#5 E5 F#5 D5
  addArpeggio2(t, 16, ['C3', 'G3', 'E4'], 0.6);
  addArpeggio2(t, 18, ['D3', 'A3', 'F#4'], 0.6);
  t.push(['A5', 16, 1.0, 'right', 5, 0.84]);
  t.push(['G5', 17, 0.5, 'right', 4, 0.8]);
  t.push(['F#5', 17.5, 0.5, 'right', 3, 0.78]);
  t.push(['E5', 18, 0.5, 'right', 2, 0.78]);
  t.push(['F#5', 18.5, 0.5, 'right', 3, 0.8]);
  t.push(['D5', 19, 1.0, 'right', 1, 0.78]);

  // m6: G -> Em (beats 20..24) — B5 A5 G5 F#5 E5
  addArpeggio2(t, 20, ['G2', 'D3', 'B3'], 0.6);
  addArpeggio2(t, 22, ['E2', 'B2', 'G3'], 0.58);
  t.push(['B5', 20, 1.0, 'right', 5, 0.86]);
  t.push(['A5', 21, 0.5, 'right', 4, 0.82]);
  t.push(['G5', 21.5, 0.5, 'right', 3, 0.8]);
  t.push(['F#5', 22, 1.0, 'right', 2, 0.78]);
  t.push(['E5', 23, 1.0, 'right', 1, 0.76]);

  // m7: Am7 -> B7 (beats 24..28) — E5 F#5 G5 F#5 D#5
  addArpeggio2(t, 24, ['A2', 'E3', 'C4'], 0.58);
  addArpeggio2(t, 26, ['B2', 'F#3', 'D#4'], 0.58);
  t.push(['E5', 24, 1.0, 'right', 2, 0.78, 'mp']);
  t.push(['F#5', 25, 0.5, 'right', 3, 0.78]);
  t.push(['G5', 25.5, 0.5, 'right', 4, 0.8]);
  t.push(['F#5', 26, 1.0, 'right', 3, 0.78]);
  t.push(['D#5', 27, 1.0, 'right', 2, 0.76]);

  // m8: Em seaside cadence (beats 28..32)
  t.push(['E2', 28, 4, 'left', 5, 0.64, 'p', 'down']);
  t.push(['B2', 28, 4, 'left', 2, 0.58]);
  t.push(['G3', 28, 4, 'left', 1, 0.56]);
  t.push(['E5', 28, 4, 'right', 3, 0.8]);

  return buildNotes('ghibli-kiki', t);
}

export const GHIBLI_SCORES: Score[] = [
  {
    id: 'ghibli-always-with-me',
    title: '永远同在 · Always With Me',
    subtitle: '《千与千寻》片尾主题曲 · いつも何度でも',
    composer: '木村弓 / 久石让 · 宫崎骏',
    era: 'Studio Ghibli · 2001',
    category: 'Ghibli',
    difficulty: 'Elementary',
    grade: 'Grade 2',
    bpm: 112,
    timeSignature: [3, 4],
    keySignature: 'F',
    description: '《千与千寻》最深入人心的三拍子温暖圆舞曲。清澈灵动的旋律在 F 大调中缓缓流淌，左手标准华尔兹伴奏极适合练习三拍子呼吸感。',
    practiceTips: [
      '三拍子遵循“强-弱-弱”律动：左手第一拍低音饱满稳住，第二、三拍和弦轻巧如微风。',
      '留意调号中的降 B（Bb），提前用 3 指或 4 指找准黑键位置。',
    ],
    recommendedPreset: 'botanical',
    coverArt: './art/theme-ghibli.jpg',
    tags: ['宫崎骏', '千与千寻', '三拍子圆舞曲', '治愈经典'],
    notes: buildAlwaysWithMe(),
    totalBeats: 48,
  },
  {
    id: 'ghibli-one-summers-day',
    title: '那个夏天 · One Summer\'s Day',
    subtitle: '《千与千寻》开篇钢琴主题 · あの夏へ',
    composer: '久石让 Joe Hisaishi · 宫崎骏',
    era: 'Studio Ghibli · 2001',
    category: 'Ghibli',
    difficulty: 'Intermediate',
    grade: 'Grade 3',
    bpm: 80,
    timeSignature: [4, 4],
    keySignature: 'C',
    description: '清透明澈又带着淡淡怀旧的夏日记忆。前两小节悬浮的大七和弦如阳光穿过树荫，随后进入极具歌唱性的抒情主旋律。',
    practiceTips: [
      '开篇两小节尽量用轻柔触键（pp）配踏板，营造记忆被轻轻唤醒的空气感。',
      '推荐切换「毛毡立式钢琴」音色与「森屿手札」美学预设，氛围感拉满！',
    ],
    recommendedPreset: 'botanical',
    coverArt: './art/theme-botanical.jpg',
    tags: ['宫崎骏', '久石让', '千与千寻', '夏日怀旧'],
    notes: buildOneSummersDay(),
    totalBeats: 48,
  },
  {
    id: 'ghibli-laputa',
    title: '伴随着你 · 天空之城',
    subtitle: 'Carrying You · 君をのせて',
    composer: '久石让 Joe Hisaishi · 宫崎骏',
    era: 'Studio Ghibli · 1986',
    category: 'Ghibli',
    difficulty: 'Elementary',
    grade: 'Grade 3',
    bpm: 88,
    timeSignature: [4, 4],
    keySignature: 'Am',
    description: '跨越四十年的宫崎骏灵魂旋律。忧郁而宏阔的 A 小调主歌推向 C 大调宽广副歌，非常适合练习长乐句的呼吸起伏与左手分解和弦。',
    practiceTips: [
      '第 10 小节副歌高潮处，右手小指高音 G5 可适当加力，左手分解和弦保持顺滑连贯。',
      '开启「跟随练琴」先熟悉附点节奏，再开启 80% 速度流畅通弹。',
    ],
    recommendedPreset: 'nocturne',
    coverArt: './art/theme-anime.jpg',
    tags: ['宫崎骏', '天空之城', '久石让', '必弹神曲'],
    notes: buildLaputa(),
    totalBeats: 52,
  },
  {
    id: 'ghibli-howl-waltz',
    title: '人生的旋转木马',
    subtitle: '《哈尔的移动城堡》Merry-Go-Round of Life',
    composer: '久石让 Joe Hisaishi · 宫崎骏',
    era: 'Studio Ghibli · 2004',
    category: 'Ghibli',
    difficulty: 'Intermediate',
    grade: 'Grade 4',
    bpm: 138,
    timeSignature: [3, 4],
    keySignature: 'Gm',
    description: '法式浪漫与魔幻旋转交织的 G 小调华尔兹。灵动回旋的旋律线条与跳跃的圆舞曲低音，是练习三拍子弹性节奏与黑键定位的极佳曲目。',
    practiceTips: [
      '注意 G 小调的两个降号（Bb、Eb）以及属和弦中的临时升号 F#。',
      '建议先将速度降至 75% 练熟左手低音到和弦的跳进，再逐步恢复华尔兹旋转律动！',
    ],
    recommendedPreset: 'parchment',
    coverArt: './art/hero-atelier.jpg',
    tags: ['宫崎骏', '哈尔的移动城堡', '华尔兹', '法式浪漫'],
    notes: buildHowlsWaltz(),
    totalBeats: 39,
  },
  {
    id: 'ghibli-path-of-wind',
    title: '风之甬道 · Path of the Wind',
    subtitle: '《龙猫》经典主题 · 風のとおり道',
    composer: '久石让 Joe Hisaishi · 宫崎骏',
    era: 'Studio Ghibli · 1988',
    category: 'Ghibli',
    difficulty: 'Elementary',
    grade: 'Grade 2',
    bpm: 92,
    timeSignature: [4, 4],
    keySignature: 'Am',
    description: '宛如夏日午后穿过龙猫森林的一阵清风。简洁通透的五声化旋律，无需黑键即可弹出浓浓的宫崎骏奇幻氛围。',
    practiceTips: [
      '第一小节八分音符如风铃般轻盈连贯，手腕随音高起伏画柔和波浪。',
      '适合搭配「伴奏练右」模式，先专心弹好右手灵动旋律。',
    ],
    recommendedPreset: 'botanical',
    coverArt: './art/theme-ghibli.jpg',
    tags: ['宫崎骏', '龙猫', '白键友好', '森林治愈'],
    notes: buildPathOfTheWind(),
    totalBeats: 32,
  },
  {
    id: 'ghibli-summer',
    title: 'Summer · 菊次郎的夏天',
    subtitle: '久石让经典夏日钢琴主题',
    composer: '久石让 Joe Hisaishi',
    era: 'Joe Hisaishi · 1999',
    category: 'Ghibli',
    difficulty: 'Elementary',
    grade: 'Grade 3',
    bpm: 118,
    timeSignature: [4, 4],
    keySignature: 'D',
    description: '一听就会嘴角上扬的晴朗夏天！充满弹性的切分旋律与轻快跳跃的低音，是锻炼手指弹性与节拍活力的绝佳乐曲。',
    practiceTips: [
      '左手伴奏干脆利落、少用厚重踏板，保留清脆阳光的颗粒感。',
      '注意 D 大调的 F# 与 C# 两个升号，开启「唱名/音名」可快速熟悉黑键位置。',
    ],
    recommendedPreset: 'parchment',
    coverArt: './art/theme-ghibli.jpg',
    tags: ['久石让', '轻快阳光', '夏日名曲', '节奏活力'],
    notes: buildSummer(),
    totalBeats: 32,
  },
  {
    id: 'ghibli-ocean-view',
    title: '看得见海的街道',
    subtitle: '《魔女宅急便》A Town with an Ocean View',
    composer: '久石让 Joe Hisaishi · 宫崎骏',
    era: 'Studio Ghibli · 1989',
    category: 'Ghibli',
    difficulty: 'Intermediate',
    grade: 'Grade 3',
    bpm: 104,
    timeSignature: [4, 4],
    keySignature: 'Em',
    description: '欧式海滨小镇上微风拂面的浪漫小品。优雅起伏的 E 小调旋律配以宽广流动的分解和弦，兼具温柔叙事与飞翔般的轻盈感。',
    practiceTips: [
      '注意第 3、7 小节 B7 和弦中的 D# 临时升号，它带来了极具张力的古典色彩。',
      '尝试用 A-B 循环反复打磨第 5–6 小节高音区大跳乐句。',
    ],
    recommendedPreset: 'sakura',
    coverArt: './art/theme-sakura.jpg',
    tags: ['宫崎骏', '魔女宅急便', '欧式小镇', '浪漫叙事'],
    notes: buildOceanViewTown(),
    totalBeats: 32,
  },
];

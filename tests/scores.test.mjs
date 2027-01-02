import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { BUILTIN_SCORES, isCompiledScore, loadCompiledScoreNotes } =
  await vite.ssrLoadModule('/src/data/scoreLibrary.ts');
const { buildPerformancePlan } = await vite.ssrLoadModule('/src/audio/performanceExpressor.ts');
const { PIANO_WORKLET_SOURCE } = await vite.ssrLoadModule('/src/audio/pianoWorkletSource.ts');
const lifeId = 'ghibli-name-of-life';

// Flag repetitions for review only. Pickups, cadenzas and meter changes can
// legitimately displace a phrase relative to the fixed meter in the manifest.
function findShiftedRepeat(notes, [numerator, denominator]) {
  const unit = 32 / denominator;
  const bar = unit * numerator;
  const window = 8 * bar;
  const top = new Map();
  const bass = new Map();
  for (const { midi, startBeat, hand } of notes) {
    const tick = Math.round(startBeat * 8);
    if (Math.abs(tick - startBeat * 8) > 0.05) continue;
    if (hand === 'right') top.set(tick, Math.max(top.get(tick) ?? 0, midi));
    else bass.set(tick, Math.min(bass.get(tick) ?? 128, midi));
  }

  // Require matching bass anchors on at least five of eight downbeats.
  const offsets = new Map();
  for (const [start, pitch] of bass) {
    if (start % bar || pitch > 53) continue;
    for (const [other, low] of bass) {
      const delta = other - start;
      if (pitch !== low || delta % unit === 0 || Math.abs(delta) < window) continue;
      if (!offsets.has(delta)) offsets.set(delta, []);
      offsets.get(delta).push(start);
    }
  }
  let best;
  for (const [delta, starts] of offsets) {
    for (let i = 0; i + 4 < starts.length; i++) {
      const start = starts[i];
      if (starts[i + 4] - start >= window) continue;
      const matches = [0, 0, 0];
      let count = 0;
      for (let t = start; t < start + window; t++) {
        const a = top.get(t);
        const b = top.get(t + delta);
        if (a === undefined && b === undefined) continue;
        count++;
        if (a === undefined || b === undefined) continue;
        if (a === b) matches[0]++;
        if (a - b === 12) matches[1]++;
        if (b - a === 12) matches[2]++;
      }
      const hits = Math.max(...matches);
      if (hits >= 20 && hits >= count * 0.75 && hits > (best?.hits ?? 0)) {
        best = { start: start / 8, repeat: (start + delta) / 8, hits, count };
      }
    }
  }
  return best;
}

test('The Name of Life follows all three staves of the supplied 392469 score', async () => {
  const score = BUILTIN_SCORES.find(s => s.id === lifeId);
  const notes = await loadCompiledScoreNotes(lifeId);
  assert.deepEqual([score.bpm, ...score.timeSignature, score.totalBeats], [90, 4, 4, 304]);
  const lead = notes.filter(n => n.isMelody);
  assert.equal(lead.length, 323);
  assert.equal(notes.filter(n => n.hand === 'left').length, 455);
  assert.equal(notes.filter(n => n.hand === 'right' && !n.isMelody).length, 761);
  assert.equal(lead[0].startBeat, 16.5);
  const phrase = bar => lead.filter(n => Math.floor(n.startBeat / 4) === bar - 1)
    .map(n => [n.startBeat % 4, n.midi, n.durationBeats]);
  assert.deepEqual(phrase(5), [64, 64, 64, 64, 62, 64, 69].map((m, i) => [(i + 1) / 2, m, 0.5]));
  for (let bar = 5; bar <= 8; bar++) assert.deepEqual(phrase(bar), phrase(bar + 29));
  assert.deepEqual(phrase(22).map(n => n[1]), [67, 68, 67, 69, 71]);
  for (const bar of [26, 55]) {
    const triplet = phrase(bar).slice(-3);
    assert.deepEqual(triplet.map(n => n[1]), [67, 68, 70]);
    triplet.forEach(([beat, , length], i) => {
      assert.ok(Math.abs(beat - (3 + i / 3)) < 0.00001);
      assert.ok(Math.abs(length - 1 / 3) < 0.00001);
    });
  }
  assert.deepEqual(phrase(69), [[2, 74, 4]]);
  assert.deepEqual(phrase(71), [[0, 69, 4]]);
  assert.equal(lead.at(-1).startBeat, 280);
  assert.equal(notes.filter(n => n.startBeat >= 300).length, 0);
  assert.equal(notes.filter(n => Math.abs(n.startBeat + n.durationBeats - 304) < 0.001).length, 6);

  for (const mode of ['strict', 'expressive']) {
    const plan = buildPerformancePlan(score, notes, mode, 'both');
    notes.forEach((n, i) => {
      if (!n.isMelody) return;
      assert.equal(plan.voicingRoles[i], 0);
      assert.ok(plan.vels[i] > 0);
    });
  }
});

test('Library metadata, pitch, onsets, unisons and releases agree with playback', async t => {
  assert.equal(new Set(BUILTIN_SCORES.map(s => s.id)).size, BUILTIN_SCORES.length);
  let total = 0;
  let merged = 0;
  for (const score of BUILTIN_SCORES) {
    const { id, totalBeats, noteCount, bpm, durationSec } = score;
    const notes = isCompiledScore(id) ? await loadCompiledScoreNotes(id) : score.notes;
    assert.ok(notes.length && totalBeats > 0 && bpm > 0, id);
    if (noteCount !== undefined) assert.equal(notes.length, noteCount, id);
    if (durationSec !== undefined) assert.equal(durationSec, Math.round(totalBeats * 60 / bpm), id);
    const sorted = [...notes].sort((a, b) => a.startBeat - b.startBeat || a.midi - b.midi);
    const shifted = findShiftedRepeat(sorted, score.timeSignature);
    if (shifted) t.diagnostic(JSON.stringify({ id, shifted }));
    if (id === lifeId || id === 'world-fr-thais-meditation') assert.equal(shifted, undefined);
    total += sorted.length;
    for (const mode of ['strict', 'expressive']) {
      const plan = buildPerformancePlan(score, sorted, mode, 'both');
      const last = new Map();
      for (const [i, n] of sorted.entries()) {
        const { midi, startBeat, durationBeats } = n;
        assert.ok(Number.isInteger(midi) && midi >= 21 && midi <= 108, id);
        assert.ok(startBeat >= 0 && durationBeats > 0 && startBeat + durationBeats <= totalBeats + 0.001, id);
        assert.equal(plan.midis[i], midi, id);
        assert.equal(plan.startBeats[i], Math.fround(startBeat), id);
        const prev = last.get(midi);
        if (prev?.beat === startBeat) {
          assert.equal(plan.vels[i], 0, id);
          if (mode === 'strict') merged++;
          continue;
        }
        assert.ok(plan.vels[i] > 0 && plan.vels[i] <= 1, id);
        assert.ok(!prev || prev.end <= startBeat + 0.0001, id);
        const end = startBeat + plan.acousticBeats[i];
        assert.ok(end > startBeat && end <= totalBeats + 0.0001, id);
        last.set(midi, { beat: startBeat, end });
      }
    }
  }
  t.diagnostic(JSON.stringify({ scores: BUILTIN_SCORES.length, notes: total, merged }));
});

const fixture = { category: 'Ghibli', bpm: 90, timeSignature: [4, 4], totalBeats: 64 };
const note = { midi: 60, startBeat: 0, durationBeats: 1, hand: 'right' };

test('Reject stuck baked sustains without discarding a genuine late pedal', () => {
  const notes = Array.from({ length: 32 }, (_, i) => ({
    ...note, startBeat: i * 2, midi: 60 + i % 8, soundDurationBeats: 8,
    pedal: i === 0 ? 'down' : undefined,
  }));
  const plan = buildPerformancePlan(fixture, notes, 'strict', 'both');
  assert.ok(plan.meta.autoPedalApplied);
  assert.ok(plan.acousticBeats.every(d => d <= 4));
  const coda = [{ ...note, startBeat: 60, soundDurationBeats: 3, pedal: 'down' }];
  const native = buildPerformancePlan(fixture, coda, 'strict', 'both');
  assert.ok(native.meta.hasNativePedal);
  assert.equal(native.acousticBeats[0], 3);
});

function createWorklet() {
  let processor;
  runInNewContext(PIANO_WORKLET_SOURCE, {
    sampleRate: 48000, currentTime: 0,
    AudioWorkletProcessor: class { port = { postMessage() {} }; },
    registerProcessor: (_, Processor) => { processor = new Processor(); },
  });
  return processor;
}

test('The entire score reaches the sequencer in order at both tempo settings', async () => {
  const score = BUILTIN_SCORES.find(s => s.id === lifeId);
  const notes = [...await loadCompiledScoreNotes(lifeId)]
    .sort((a, b) => a.startBeat - b.startBeat || a.midi - b.midi);
  const output = [[new Float32Array(128), new Float32Array(128)]];
  // Same-key unisons on separate staves produce a single hammer strike.
  const attacks = notes.map((n, i) => ({ n, i })).filter(({ n, i }) =>
    !i || n.startBeat !== notes[i - 1].startBeat || n.midi !== notes[i - 1].midi);
  assert.equal(attacks.length, 1459);
  for (const mode of ['strict', 'expressive']) {
    const plan = buildPerformancePlan(score, notes, mode, 'both');
    const processor = createWorklet();
    let strikes = 0;
    let frame = 0;
    processor.triggerVoice = (midi, velocity, duration, key, offset) => {
      const { n, i } = attacks[strikes++];
      assert.equal(key, 'seq-' + i);
      assert.equal(midi, n.midi);
      assert.ok(velocity > 0 && duration > 0);
      if (mode === 'strict') {
        const expected = Math.fround(n.startBeat) * 60 * 48000 / score.bpm;
        assert.ok(Math.abs(frame + offset - expected) <= 1.01);
      }
    };
    processor.handleMessage({
      ...plan, type: 'loadSequence',
      tempoBeats: plan.tempoCurve.map(p => p.beat),
      tempoFactors: plan.tempoCurve.map(p => p.factor),
      pedalBeats: plan.pedalEvents.map(p => p.beat),
      pedalStates: plan.pedalEvents.map(p => Number(p.down)),
    });
    processor.handleMessage({ type: 'startSequence', effBpm: score.bpm });
    while (processor.seqPlaying && frame < score.durationSec * 48000 * 1.5) {
      processor.process([], output);
      frame += 128;
    }
    assert.equal(processor.seqPlaying, false);
    assert.equal(processor.seqPedalDown, false);
    assert.equal(strikes, attacks.length);
  }
});

test('Unisons retain both practice parts and trigger once in normal and loop playback', () => {
  const notes = [note, { ...note, hand: 'left', durationBeats: 2 }];
  const dry = { ...fixture, category: 'Etude' };
  const plan = buildPerformancePlan(dry, notes, 'strict', 'both');
  assert.ok(plan.acousticBeats[0] > 1.9);
  for (const hand of ['left', 'right', 'accompany-lh', 'accompany-rh']) {
    const split = buildPerformancePlan(dry, notes, 'strict', hand);
    assert.ok(split.vels.every(v => v > 0));
    assert.ok(split.acousticBeats[0] > 0.9 && split.acousticBeats[1] > 1.9);
  }
  const processor = createWorklet();
  let strikes = 0;
  processor.triggerVoice = () => strikes++;
  processor.handleMessage({ ...plan, type: 'loadSequence' });
  processor.handleMessage({ type: 'startSequence', loopEnabled: true, loopStart: 0, loopEnd: 1 });
  const output = [[new Float32Array(128), new Float32Array(128)]];
  processor.process([], output);
  assert.equal(strikes, 1);
  processor.seqBeat = 0.999;
  processor.process([], output);
  assert.equal(strikes, 2);
});

test('IMSLP-audited scores preserve repaired structure, timing, hand-splits and metadata', async () => {
  const byId = id => BUILTIN_SCORES.find(s => s.id === id);
  const notesOf = async id => (isCompiledScore(id) ? loadCompiledScoreNotes(id) : byId(id).notes);

  // Inline scores: Hanon No. 1 (2/4, 30 bars, Urtext C3/C2 register) & Bach Minuet in G
  const hanon = byId('hanon-no-1');
  assert.deepEqual([...hanon.timeSignature, hanon.totalBeats], [2, 4, 60]);
  assert.equal(hanon.notes.filter(n => n.startBeat === 0).map(n => n.midi).sort((a, b) => a - b).join(','), '36,48');
  const minuet = byId('bach-minuet-g');
  assert.deepEqual(
    minuet.notes.filter(n => n.startBeat === 93 && n.hand === 'right').map(n => n.midi).sort((a, b) => a - b),
    [59, 62, 67],
  );

  // Completeness & structural repairs
  assert.equal(byId('satie-gymnopedie-1').totalBeats, 234);
  assert.equal(byId('bach-air-g-string').totalBeats, 192);
  assert.equal(byId('pachelbel-canon-full').totalBeats, 404);
  assert.equal(byId('jazz-maple-leaf-rag').totalBeats, 288);
  assert.equal(byId('tchaikovsky-sugar-plum').totalBeats, 104);
  assert.equal(byId('liszt-la-campanella').totalBeats, 447);
  assert.equal(byId('world-fr-thais-meditation').totalBeats, 284);
  assert.equal(byId('world-es-albeniz-tango').totalBeats, 124);
  assert.equal(byId('chopin-ballade-1').totalBeats, 1452);

  // Hand-split & pedal cleanup: Mozart K.545
  const k545 = await notesOf('mozart-sonata-16-full');
  const k545LhRatio = k545.filter(n => n.hand === 'left').length / k545.length;
  assert.ok(k545LhRatio >= 0.45, `K.545 LH ratio ${k545LhRatio}`);
  assert.equal(k545.filter(n => n.pedal).length, 0);

  // Minute Waltz 4-bar solo Ab4-Bb4 trill across M085-M088 (beats 252..264)
  const mw = await notesOf('chopin-minute-waltz');
  assert.ok(mw.filter(n => n.startBeat >= 252 && n.startBeat < 264).length >= 44);

  // Carmen M077-M160 RH synced back onto exact 1/16th / triplet grid
  const carmen = await notesOf('bizet-carmen');
  const carmenOffGrid = carmen.filter(n => {
    const r16 = Math.round(n.startBeat * 8) / 8;
    const r6 = Math.round(n.startBeat * 6) / 6;
    return Math.abs(n.startBeat - r16) > 0.005 && Math.abs(n.startBeat - r6) > 0.005;
  });
  assert.equal(carmenOffGrid.length, 0);

  // Sugar Plum Fairy: 8va cancelled in final bars (M049..M052 -> beats 96..103.4 loco)
  const plum = await notesOf('tchaikovsky-sugar-plum');
  assert.ok(Math.max(...plum.filter(n => n.hand === 'right' && n.startBeat >= 96).map(n => n.midi)) <= 95);

  // Blue Danube: Waltz 2A Urtext melody restored in M051-M062 & M083-M094, cadence chords on beat 0
  const danube = await notesOf('world-at-blue-danube');
  assert.ok(danube.some(n => n.hand === 'right' && n.startBeat === 156 && n.midi === 91));
  assert.ok(danube.some(n => n.hand === 'right' && n.startBeat === 252 && n.midi === 91));
  for (const beat of [144, 291, 390, 513]) {
    assert.ok(danube.filter(n => n.startBeat === beat).length >= 3, `danube cadence @${beat}`);
  }

  // Silent Night: playable LH span <= 12 semitones & full 3-beat tonic resolution
  const silent = await notesOf('world-at-silent-night');
  for (let b = 0; b <= 93; b += 3) {
    const lh = silent.filter(n => n.hand === 'left' && Math.abs(n.startBeat - b) < 0.01).map(n => n.midi);
    if (lh.length >= 2) assert.ok(Math.max(...lh) - Math.min(...lh) <= 12, `silent LH span @${b}`);
  }
  assert.ok(silent.some(n => n.hand === 'right' && n.startBeat === 93 && n.midi === 72 && n.durationBeats === 3));

  // Metadata fixes
  assert.deepEqual(byId('beethoven-moonlight-full').timeSignature, [2, 2]);
  assert.deepEqual(byId('chopin-prelude-op28-4').timeSignature, [2, 2]);
  assert.equal(byId('rachmaninoff-moment-4').bpm, 184);
  assert.ok(!byId('schubert-serenade').composer.includes('Liszt'));
  assert.ok(!byId('rimsky-bumblebee').subtitle.includes('拉赫玛尼诺夫'));
});

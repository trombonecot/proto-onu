'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. Sound made in the browser: a slow night score and the noises of an office.
const Sound = (() => {
  let ac, out, music, next = 0, bar = 0, buf; const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function start(a, o) { if (ac) return; ac = a; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.003; lim.release.value = 0.18; lim.connect(o); out = ac.createGain(); out.connect(lim); music = ac.createGain(); music.connect(lim); levels(lv[0], lv[1]); buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; } next = ac.currentTime + 0.2; }
  // the level of each part of the mix, and the small noises that need to be brought up to be heard over the score
  const MUSIC = 1.6, EFFECTS = 1.7, BOOST = { draw: 3.4, applause: 3, paper: 2.4, telex: 2.6, pick: 1.8, abstain: 2, call: 1.8, ring: 1.6, place: 1.4, yes: 1.4, no: 1.3, door: 0.8, disaster: 0.8 };
  // how loud the music and the effects are, each from 0 to 1
  let lv = [1, 1]; function levels(m, f) { lv = [m, f]; if (ac) { music.gain.value = MUSIC * m; out.gain.value = EFFECTS * f; } }
  function note(f, t, dur, vol, type = 'sine', to = out, att = 0.01) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(to); o.start(t); o.stop(t + dur + 0.05); }
  function hiss(t, dur, vol, freq, q = 1, type = 'bandpass') { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02); }
  // --- the score: D minor, slow, for a small room. Strings (three saws a little out of tune, behind a filter), a felt piano, a low bass; all of it in a long echo
  let room; const CH = [[38, 57, 62, 65], [34, 53, 58, 65], [31, 55, 58, 62], [33, 52, 57, 61], [38, 57, 62, 69], [41, 53, 60, 65], [36, 55, 60, 64], [33, 55, 61, 64]];
  const MEL = [[74, 0, 77, 76, 0, 0, 0, 69], [0, 0, 74, 0, 72, 0, 70, 0], [0, 70, 0, 0, 74, 0, 0, 0], [73, 0, 0, 69, 0, 0, 0, 0], [0, 0, 81, 0, 77, 0, 76, 0], [0, 72, 0, 0, 0, 69, 0, 0], [76, 0, 0, 0, 74, 0, 72, 0], [0, 0, 73, 0, 0, 0, 0, 0]];
  function echo() { room = ac.createConvolver(); const n = Math.floor(ac.sampleRate * 2.6), b = ac.createBuffer(2, n, ac.sampleRate); let r = 7; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) { r = (r * 16807) % 2147483647; d[i] = (r / 1073741823.5 - 1) * Math.pow(1 - i / n, 2.8); } } room.buffer = b; const g = ac.createGain(); g.gain.value = 0.22; room.connect(g); g.connect(music); }
  function strings(n, t, dur, vol, bright = 620) { const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(bright * 0.6, t); f.frequency.linearRampToValueAtTime(bright, t + dur * 0.5); f.frequency.linearRampToValueAtTime(bright * 0.5, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(2.2, dur * 0.4)); g.gain.linearRampToValueAtTime(0.0001, t + dur); f.connect(g); g.connect(music); g.connect(room); for (const d of [-7, 0, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = d; o.connect(f); o.start(t); o.stop(t + dur + 0.05); } }
  function piano(n, t, vol) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(420, t + 1.6); f.connect(music); f.connect(room); for (const [k, v, d] of [[1, 1, 3.4], [2.001, 0.34, 2], [3.004, 0.12, 1.1], [4.01, 0.05, 0.6]]) note(hz(n) * k, t, d, vol * v, 'sine', f, 0.006); }
  const drum = (t, v) => { note(46, t, 0.6, v, 'sine', music, 0.004); note(92, t, 0.12, v * 0.5, 'sine', music, 0.002); };
  // hot: 0 to 1, how close the world is to war; the drum and a clock come in with it. where: map, room, council, hall or end. rise: how far a vote has gone
  function update(hot, where = 'map', rise = 0) {
    if (!ac || ac.currentTime < next - 0.4) return; if (!room) echo(); const t = Math.max(next, ac.currentTime + 0.02), c = CH[bar % 8];
    let L = 7.2;
    if (where === 'council') { L = 3.2; strings(38, t, L + 1, 0.05, 420); strings(45 + (bar % 2), t, L + 1, 0.022, 520); drum(t, 0.3); drum(t + 0.42, 0.18); for (let i = 0; i < 4; i++) tick(t + i * L / 4, 0.03); }
    else if (where === 'hall') { L = 1.6; const up = Math.round(rise * 7); strings(38, t, L + 0.7, 0.05, 500 + 900 * rise); for (const n of [50, 57, 62]) for (let i = 0; i < 8; i++) note(hz(n + up), t + i * L / 8, 0.16, 0.012 + 0.016 * rise, 'triangle', room, 0.01); murmur(t, L, 0.10 + 0.10 * rise); if (rise > 0.5) drum(t, 0.25 * rise); }
    else if (where === 'room') { L = 4.8; strings(c[0], t, L + 1.2, 0.03, 300); for (let i = 0; i < 6; i++) { const q = t + i * L / 6; hiss(q, 0.03, i % 2 ? 0.05 : 0.07, i % 2 ? 1500 : 2300, 5); note(i % 2 ? 330 : 440, q, 0.05, 0.012, 'triangle', music, 0.002); } if (bar % 2 === 0) { piano(c[1] + 12, t + 0.1, 0.05); piano(c[2] + 12, t + L * 0.5, 0.035); } } // a clock on the wall, and very little else
    else {
      strings(c[0], t, L + 1.4, 0.055, 380); for (const n of c.slice(1)) strings(n, t + 0.1, L + 1.6, 0.017 + 0.006 * hot, 560 + 500 * hot);
      const quiet = bar % 6 === 5; if (!quiet) MEL[bar % 8].forEach((n, i) => { if (n) piano(n - (where === 'end' ? 12 : 0), t + i * L / 8, 0.075); }); piano(c[0] + 12, t, 0.05);
      if (hot > 0.55 && where === 'map') for (let i = 0; i < 4; i++) { drum(t + i * L / 4, 0.26 * hot); if (hot > 0.75) drum(t + i * L / 4 + 0.36, 0.16 * hot); } if (hot > 0.7 && where === 'map') for (let i = 0; i < 8; i++) tick(t + i * L / 8, 0.022);
    }
    next = t + L; bar++;
  }
  const tick = (t, v) => hiss(t, 0.025, v, 3800, 6);
  // eighty delegations whispering
  function murmur(t, L, v) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = 0.5; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.8; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + L * 0.4); g.gain.linearRampToValueAtTime(v * 0.6, t + L * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + L + 0.5); s.connect(f); f.connect(g); g.connect(music); s.start(t); s.stop(t + L + 0.6); }
  // a change of room does not wait for the bar to end
  let was = 'map'; function scene(w) { if (w === was || !ac) return; was = w; next = Math.min(next, ac.currentTime + 0.5); }
  const FX = {
    door: t => { note(74, t, 0.5, 0.3, 'triangle'); hiss(t, 0.12, 0.22, 240, 0.8, 'lowpass'); hiss(t + 0.16, 0.03, 0.12, 2200, 5); }, applause: t => { for (let i = 0; i < 60; i++) hiss(t + 0.02 * i + (i * 37 % 11) * 0.006, 0.035, 0.07 * (1 - i / 75), 1500 + (i * 613 % 1400), 1.6); },
    ring: t => { for (const q of [0, 3]) for (let i = 0; i < 22; i++) { note(i % 2 ? 1180 : 940, t + q + i * 0.055, 0.12, 0.05, 'triangle'); hiss(t + q + i * 0.055, 0.02, 0.02, 4200, 5); } }, call: t => { hiss(t, 0.03, 0.2, 1500, 3); note(440, t + 0.06, 0.34, 0.06); note(480, t + 0.06, 0.34, 0.06); },
    draw: t => { for (let i = 0, q = 0; i < 13; i++) { hiss(t + q, 0.02, 0.05 + i * 0.004, 2600 + i * 90, 7); q += 0.045 + i * 0.0085; } },
    pick: t => note(520, t, 0.07, 0.08, 'triangle'), place: t => { note(180, t, 0.12, 0.2, 'triangle'); hiss(t, 0.05, 0.12, 1800); }, paper: t => { hiss(t, 0.16, 0.1, 3200, 0.7); hiss(t + 0.07, 0.12, 0.07, 2400, 0.7); },
    telex: t => { for (let i = 0; i < 9; i++) hiss(t + i * 0.055, 0.03, 0.12, 2600, 4); }, plane: t => { note(82, t, 2, 0.12, 'sawtooth', out, 0.5); note(85, t, 2, 0.09, 'sawtooth', out, 0.6); }, stamp: t => { note(70, t, 0.25, 0.5, 'sine'); hiss(t, 0.09, 0.4, 500, 0.8); },
    good: t => { note(hz(62), t, 0.9, 0.1); note(hz(69), t + 0.12, 1.1, 0.1); }, bad: t => { note(hz(45), t, 1.1, 0.2, 'triangle'); note(hz(46), t, 1.1, 0.14, 'triangle'); }, yes: t => note(hz(69), t, 0.4, 0.11, 'triangle'), no: t => note(hz(50), t, 0.4, 0.14, 'triangle'), abstain: t => note(hz(57), t, 0.25, 0.05, 'triangle'), veto: t => { note(hz(38), t, 1.4, 0.35, 'triangle'); note(hz(39), t, 1.4, 0.22, 'sawtooth'); hiss(t, 0.2, 0.3, 300, 0.6); },
    gavel: t => { for (const d of [0, 0.22]) { note(210, t + d, 0.09, 0.4, 'triangle'); hiss(t + d, 0.05, 0.4, 900, 1.5); } }, disaster: t => { note(41, t, 2.6, 0.55); hiss(t, 1.8, 0.4, 120, 0.5, 'lowpass'); }, solved: t => [62, 66, 69, 74].forEach((n, i) => note(hz(n), t + i * 0.14, 1.8, 0.1)),
  };
  function play(k) { if (!ac || !FX[k]) return; const all = out; if (BOOST[k]) { out = ac.createGain(); out.gain.value = BOOST[k]; out.connect(all); } try { FX[k](ac.currentTime + 0.01); } finally { out = all; } }
  return { start, update, play, scene, levels };
})();

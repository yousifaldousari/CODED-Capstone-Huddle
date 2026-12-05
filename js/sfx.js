/* =========================================================================
   CODED Capstone Huddle — soft arcade sound effects
   Everything is synthesised with the Web Audio API (no audio files): short
   chiptune blips, kept quiet. Browsers only allow sound after a first tap,
   click or key press on the page, so the first gesture "unlocks" it.
   ========================================================================= */
(function (global) {
  'use strict';
  const CFG = (global.HUDDLE_CONFIG && global.HUDDLE_CONFIG.sound) || {};
  const KEY = 'huddle:sound';
  let ctx = null, master = null, unlocked = false;
  let enabled = (() => { try { const v = localStorage.getItem(KEY); return v === null ? CFG.enabled !== false : v === '1'; } catch (e) { return true; } })();
  const volume = typeof CFG.volume === 'number' ? CFG.volume : 0.5; // 0..1, scaled down again below
  const last = {}, listeners = [];

  function ac() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext; if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 6;
      master = ctx.createGain(); master.gain.value = 0.22 * volume;
      master.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function unlock() { if (unlocked) return; const c = ac(); if (!c) return; unlocked = true; listeners.forEach((f) => f()); }
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => global.addEventListener(e, unlock, { passive: true }));

  // one note: square/triangle/sine with a soft attack and a quick release
  function note(f, at, dur, type, gain, slideTo) {
    const c = ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, at);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain || .3, at + .012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(master); o.start(at); o.stop(at + dur + .03);
  }
  function noise(at, dur, gain, from, to) {
    const c = ctx, n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + dur);
    g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(at); s.stop(at + dur);
  }
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12); // midi → Hz

  const SOUNDS = {
    // someone joins: the classic coin
    coin: (t) => { note(N(83), t, .07, 'square', .22); note(N(88), t + .07, .28, 'square', .22); },
    // a seat is taken: two soft blips
    seat: (t) => { note(N(76), t, .06, 'triangle', .35); note(N(83), t + .07, .12, 'triangle', .35); },
    // a message pops up over someone
    pop: (t) => { note(N(79), t, .05, 'triangle', .25, N(86)); },
    // kudos: a small sparkle arpeggio
    sparkle: (t) => { [84, 88, 91, 96].forEach((m, i) => note(N(m), t + i * .055, .14, 'triangle', .22)); },
    // hype: a soft firework (whoosh + pop + shimmer)
    hype: (t) => { noise(t, .35, .12, 400, 3000); note(N(60), t + .33, .18, 'square', .12, N(48)); [91, 96, 100].forEach((m, i) => note(N(m), t + .38 + i * .05, .12, 'triangle', .12)); },
    // the OG talking: a very quiet tick
    tick: (t) => { note(N(96), t, .03, 'sine', .12); },
    // a request goes out: rising "send"
    send: (t) => { note(N(64), t, .16, 'square', .14, N(88)); note(N(91), t + .16, .07, 'triangle', .18); },
    // a request arrives on your device
    incoming: (t) => { note(N(81), t, .09, 'triangle', .3); note(N(88), t + .1, .09, 'triangle', .3); note(N(93), t + .2, .2, 'triangle', .28); },
    // replies
    ok: (t) => { [72, 76, 79, 84].forEach((m, i) => note(N(m), t + i * .07, .16, 'square', .16)); },
    maybe: (t) => { note(N(76), t, .1, 'triangle', .25); note(N(79), t + .11, .16, 'triangle', .25); },
    busy: (t) => { note(N(70), t, .12, 'square', .14); note(N(65), t + .13, .2, 'square', .14); },
    // wishes float up
    wish: (t) => { note(N(88), t, .25, 'sine', .2, N(95)); },
    // graduation finale: a tiny fanfare
    fanfare: (t) => { [[72, 0], [76, .12], [79, .24], [84, .36], [79, .54], [84, .66]].forEach(([m, d], i) => note(N(m), t + d, i === 5 ? .5 : .14, 'square', .16)); },
    // countdown beeps
    beep: (t) => { note(N(81), t, .1, 'square', .16); },
    // soft "room is alive" chime (screen only, now and then)
    chime: (t) => { const p = [72, 74, 76, 79, 81, 84]; for (let i = 0; i < 3; i++) note(N(p[Math.floor(Math.random() * p.length)] + 12), t + i * .22, .5, 'sine', .07); },
  };

  function play(name) {
    if (!enabled || !unlocked || !SOUNDS[name]) return;
    const c = ac(); if (!c) return;
    const now = c.currentTime;
    if (last[name] && now - last[name] < .12) return; // no machine-gun repeats
    last[name] = now;
    try { SOUNDS[name](now + .01); } catch (e) { /* audio is decoration only */ }
  }

  global.SFX = {
    play,
    get enabled() { return enabled; },
    get unlocked() { return unlocked; },
    set(v) { enabled = !!v; try { localStorage.setItem(KEY, enabled ? '1' : '0'); } catch (e) {} if (enabled) { unlock(); play('pop'); } listeners.forEach((f) => f()); },
    toggle() { this.set(!enabled); },
    onChange(f) { listeners.push(f); },
  };
})(window);

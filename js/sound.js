/* Lumen — sound: generative ambient music + notification bell (Web Audio, no audio files) */
(function () {
  const { S } = App;
  let ctx = null, master = null, musicBus = null, fxIn = null;

  function audio() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
    // soft "room": two feedback delays through a low-pass, mixed under the dry signal
    fxIn = ctx.createGain(); fxIn.gain.value = 0.55;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    fxIn.connect(lp);
    [[0.29, 0.42], [0.43, 0.36]].forEach(([time, fb]) => {
      const d = ctx.createDelay(1.5); d.delayTime.value = time;
      const g = ctx.createGain(); g.gain.value = fb;
      lp.connect(d); d.connect(g); g.connect(d); g.connect(master);
    });
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master); musicBus.connect(fxIn);
    return ctx;
  }
  const prefs = () => {
    const p = S.data.profile;
    return (p.sound = Object.assign({ music: false, musicVol: 0.4, notif: true, notifVol: 0.7 }, p.sound || {}));
  };

  /* ---------- Bell ---------- */
  App.bell = function (force) {
    const sp = prefs();
    if (!sp.notif && !force) return;
    const ac = audio(); if (!ac) return;
    const now = ac.currentTime, vol = 0.22 * (sp.notifVol ?? 0.7);
    // two strikes of an inharmonic bell (ding… dong)
    [[0, 1318.5], [0.32, 987.8]].forEach(([at, f0]) => {
      [[1, 1], [2.76, 0.42], [5.4, 0.2], [8.93, 0.09]].forEach(([ratio, amp]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = f0 * ratio;
        const dec = 2.4 / Math.sqrt(ratio);
        g.gain.setValueAtTime(0.0001, now + at);
        g.gain.exponentialRampToValueAtTime(vol * amp, now + at + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + at + dec);
        o.connect(g); g.connect(master); g.connect(fxIn);
        o.start(now + at); o.stop(now + at + dec + 0.05);
      });
    });
  };
  App.beep = function () { App.bell(); };

  /* ---------- Ambient music ----------
     Slow chord pads (maj7 colours) + a sparse pentatonic melody, endlessly varied. */
  const CHORDS = [
    [48, 55, 59, 64, 67], // Cmaj7
    [45, 52, 55, 60, 64], // Am7
    [41, 48, 52, 57, 60], // Fmaj7
    [43, 50, 55, 59, 62], // G6
    [40, 47, 52, 55, 59], // Em7
    [41, 48, 53, 57, 64], // Fmaj9-ish
  ];
  const ORDER = [0, 1, 2, 3, 0, 4, 5, 3];
  const PENTA = [72, 74, 76, 79, 81, 84, 86, 88];
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  let timer = null, step = 0, nextAt = 0;
  const BAR = 6.4; // seconds per chord

  function pad(midi, at, dur, vol) {
    const ac = ctx;
    [-4, 4].forEach((cents, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
      o.type = i ? 'triangle' : 'sine'; o.frequency.value = mtof(midi); o.detune.value = cents;
      f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 0.3;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol, at + dur * 0.35);
      g.gain.linearRampToValueAtTime(vol * 0.8, at + dur * 0.75);
      g.gain.linearRampToValueAtTime(0.0001, at + dur + 1.6);
      o.connect(f); f.connect(g); g.connect(musicBus);
      o.start(at); o.stop(at + dur + 1.8);
    });
  }
  function pluck(midi, at, vol) {
    const ac = ctx;
    [[1, 1], [2, 0.25], [3, 0.08]].forEach(([r, a]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = mtof(midi) * r;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol * a, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 3.2 / r);
      o.connect(g); g.connect(musicBus);
      o.start(at); o.stop(at + 3.3);
    });
  }
  function schedule() {
    const ac = ctx; if (!ac) return;
    while (nextAt < ac.currentTime + 1.5) {
      const ch = CHORDS[ORDER[step % ORDER.length]];
      ch.forEach((n, i) => pad(n, nextAt + i * 0.04, BAR, i === 0 ? 0.05 : 0.032));
      // 2–4 gentle melody notes per bar, chosen near the chord
      const count = 2 + Math.floor(Math.random() * 3);
      let last = PENTA[Math.floor(Math.random() * PENTA.length)];
      for (let k = 0; k < count; k++) {
        const at = nextAt + 0.6 + (k * BAR) / count + Math.random() * 0.4;
        const idx = Math.max(0, Math.min(PENTA.length - 1, PENTA.indexOf(last) + Math.round((Math.random() - 0.5) * 3)));
        last = PENTA[idx];
        pluck(last, at, 0.06 + Math.random() * 0.03);
      }
      nextAt += BAR; step++;
    }
  }

  const music = (App.music = {
    playing: false,
    start() {
      const ac = audio(); if (!ac) return;
      if (music.playing) return;
      music.playing = true;
      nextAt = ac.currentTime + 0.1; step = Math.floor(Math.random() * ORDER.length);
      musicBus.gain.cancelScheduledValues(ac.currentTime);
      musicBus.gain.setValueAtTime(musicBus.gain.value, ac.currentTime);
      musicBus.gain.linearRampToValueAtTime(prefs().musicVol, ac.currentTime + 3);
      schedule(); timer = setInterval(schedule, 500);
      App.updateSoundButtons && App.updateSoundButtons();
    },
    stop() {
      if (!music.playing || !ctx) return;
      music.playing = false;
      const t0 = ctx.currentTime;
      musicBus.gain.cancelScheduledValues(t0);
      musicBus.gain.setValueAtTime(musicBus.gain.value, t0);
      musicBus.gain.linearRampToValueAtTime(0, t0 + 1.5);
      setTimeout(() => { if (!music.playing) clearInterval(timer); }, 1600);
      App.updateSoundButtons && App.updateSoundButtons();
    },
    toggle() {
      const sp = prefs();
      sp.music = !music.playing;
      S.save();
      sp.music ? music.start() : music.stop();
      App.toast(App.t(sp.music ? 'musicOn' : 'musicOff'), { icon: 'music' });
    },
    setVolume(v) {
      prefs().musicVol = v; S.save();
      if (ctx && music.playing) musicBus.gain.setTargetAtTime(v, ctx.currentTime, 0.2);
    },
  });

  App.addStrings({
    musicOn: ['Calm music on', 'Musique douce activée'], musicOff: ['Music off', 'Musique coupée'],
    music: ['Background music', 'Musique de fond'], notifSound: ['Notification sound', 'Son des notifications'],
  });

  /* browsers only allow audio after a user gesture: resume the saved preference on the first one */
  const kick = () => {
    document.removeEventListener('pointerdown', kick, true);
    document.removeEventListener('keydown', kick, true);
    if (S.data && prefs().music) music.start();
  };
  document.addEventListener('pointerdown', kick, true);
  document.addEventListener('keydown', kick, true);
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !music.playing) return;
    // keep playing in background is fine on desktop; on phones the OS may suspend it anyway
  });
})();

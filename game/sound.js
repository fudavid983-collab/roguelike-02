(() => {
  'use strict';

  let context, musicTimer, step = 0;
  const score = [55, 55, 82.41, 55, 65.41, 55, 48.99, 73.42];

  function note(frequency, end, duration, volume, shape) {
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(end, now + duration);
    gain.gain.setValueAtTime(.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + .022);
    gain.gain.exponentialRampToValueAtTime(.001, now + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  function pulse() {
    const key = score[step++ % score.length];
    note(key, key, 1.1, .032, 'sine');
    note(key * 2, key * 2, .48, .012, 'triangle');
    if (step % 4 === 0) note(key * 6, key * 6, .9, .012, 'sine');
  }

  function toggle() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
      context.suspend().catch(() => {});
      return false;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    context ||= new Audio();
    context.resume().then(() => { if (musicTimer) pulse(); }).catch(() => {});
    musicTimer = setInterval(pulse, 690);
    return true;
  }

  function cue(kind) {
    if (!musicTimer) return;
    const motifs = {
      Attack: [140, 39, .24, .13, 'triangle'],
      Guard: [290, 113, .20, .10, 'triangle'],
      Signal: [390, 710, .23, .07, 'sine'],
      enemy: [100, 32, .34, .14, 'sawtooth'],
      jam: [340, 46, .44, .12, 'sawtooth'],
      travel: [160, 260, .37, .09, 'triangle'],
      won: [246, 493, .71, .10, 'sine']
    };
    note(...motifs[kind]);
  }

  globalThis.CinderSound = { toggle, cue };
})();

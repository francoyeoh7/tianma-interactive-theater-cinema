(() => {
  'use strict';

  const KEY = 'tm:mask:journey:4';
  /* Decoupled video-only (-an -bf 0 -g 12) stream + Web Audio soundtrack:
   * Physically eliminates iOS AVPlayer audio-clock flush / keyframe flashback during 1.0 -> 0.5 -> 1.0 QTE slow-mo!
   */
  const STORY_SRC = 'media/mask/story-v.mp4?v=60fps';
  const AUDIO_SRC = 'media/mask/story-a.m4a?v=bf0a';
  const asset = (name, ext) => 'media/mask/' + name + '.' + ext;

  const CHAPTERS = [
    { id: 'warehouse', title: '西仓突围', start: 0.00,  end: 13.35, poster: 'ally',     sub: '西侧仓库火拼骤起，搭档林岚正在替你撕开防线。' },
    { id: 'corridor',  title: '寒廊决断', start: 13.35, end: 30.15, poster: 'confront', sub: '冷光尽头，白面首领挡住了七号中继站唯一出口。' },
    { id: 'combat',    title: '白面激斗', start: 30.15, end: 59.60, poster: 'duel',     sub: '紧盯出招起手点，慢放时按下墨环发起连击！' },
    { id: 'aftermath', title: '假面坠地', start: 59.60, end: 62.42, poster: 'victory',  sub: '白面首领倒地，面具碎裂，撤离倒计时启动。' },
    { id: 'finale',    title: '双刃破晓', start: 62.42, end: 78.42, poster: 'ally-end', sub: '林岚突破重围凌空跃起，你们在蓝光深处汇合破局。' }
  ];
  const BY_ID = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));

  /* Frame-accurate QTE points calibrated to strike-verify.jpg:
   * Each spawns at T_strike - 0.45s at 0.5x slow-mo so golden alignment (p = 0.80, 0.90s elapsed -> +0.45s video)
   * hits the EXACT frame the protagonist executes the corresponding move!
   */
  const COMBO_QTES = [
    { at: 31.70, x: 72, y: 48, label: '回身破袭',   stamp: '背袭反杀', angle: 22,  dur: 1120 },
    { at: 33.60, x: 50, y: 50, label: '破防直拳',   stamp: '破防',     angle: -18, dur: 1120 },
    { at: 36.35, x: 56, y: 34, label: '下腰避踢',   stamp: '闪避',     angle: 16,  dur: 1120 },
    { at: 41.50, x: 62, y: 42, label: '近身反格',   stamp: '反制',     angle: -32, dur: 1120 },
    { at: 44.35, x: 36, y: 48, label: '连环重击',   stamp: '重击',     angle: -12, dur: 1120 },
    { at: 48.40, x: 48, y: 64, label: '锁颈顶膝',   stamp: '破骨',     angle: 28,  dur: 1120 },
    { at: 53.05, x: 38, y: 38, label: '倒立回旋杀', stamp: '绝杀',     angle: -38, dur: 1150 }
  ];

  const ENDING_META = {
    reunion: { title: '双刃破晓', line: '林岚凌空跃过管道击倒重甲白面，你们并肩冲出七号中继站。' },
    truth:   { title: '幕后真容', line: '带着碎裂假面里的加密芯片，林岚掩护你撕开了幕后黑手的真容。' },
    seal:    { title: '孤廊封存', line: '林岚最后回望一眼，闸门轰然闭合，白面组织的秘密永久封存。' }
  };

  const OUTER_BRUSH_SVG =
    '<svg class="mq-outer" viewBox="0 0 200 200" fill="none" aria-hidden="true">' +
      '<path d="M100 14 A86 86 0 1 1 28 54" stroke="currentColor" stroke-width="7.5" stroke-linecap="round"/>' +
      '<path d="M36 44 A86 86 0 0 1 142 25" stroke="currentColor" stroke-width="5.2" stroke-linecap="round" opacity=".92"/>' +
      '<path d="M102 22 A78 78 0 1 0 174 128" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity=".72"/>' +
      '<path d="M18 112 A84 84 0 0 0 88 186" stroke="currentColor" stroke-width="2.2" stroke-dasharray="18 9 7 11" stroke-linecap="round" opacity=".82"/>' +
      '<path d="M126 16 A89 89 0 0 1 186 86" stroke="currentColor" stroke-width="2.0" stroke-dasharray="14 8 5 9" stroke-linecap="round" opacity=".78"/>' +
    '</svg>';

  const INNER_BRUSH_SVG =
    '<svg class="mq-inner-brush" viewBox="0 0 120 120" fill="none" aria-hidden="true">' +
      '<path d="M60 9 A51 51 0 1 1 16 36" stroke="currentColor" stroke-width="5.2" stroke-linecap="round"/>' +
      '<path d="M21 29 A51 51 0 0 1 88 16" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M62 14 A46 46 0 1 0 104 72" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>' +
    '</svg>';

  const STAR_SVG =
    '<svg class="mq-star" viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
      '<path d="M32 4 L36.6 27.4 L60 32 L36.6 36.6 L32 60 L27.4 36.6 L4 32 L27.4 27.4 Z" fill="#ffffff" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M32 16 L34.2 29.8 L48 32 L34.2 34.2 L32 48 L29.8 34.2 L16 32 L29.8 29.8 Z" fill="#6b0d14"/>' +
    '</svg>';

  const EXIT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
  const GEAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/></svg>';

  let audioCtx = null;
  function sfx(kind) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      if (kind === 'align') {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(1180, now); o.frequency.exponentialRampToValueAtTime(1680, now + 0.08);
        g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.055, now + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.15);
      } else if (kind === 'hit') {
        const o1 = audioCtx.createOscillator(), g1 = audioCtx.createGain();
        o1.type = 'triangle'; o1.frequency.setValueAtTime(165, now); o1.frequency.exponentialRampToValueAtTime(40, now + 0.24);
        g1.gain.setValueAtTime(0.28, now); g1.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
        o1.connect(g1); g1.connect(audioCtx.destination); o1.start(now); o1.stop(now + 0.28);
        const o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(1920, now); o2.frequency.exponentialRampToValueAtTime(540, now + 0.16);
        g2.gain.setValueAtTime(0.065, now); g2.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);
        o2.connect(g2); g2.connect(audioCtx.destination); o2.start(now); o2.stop(now + 0.19);
      } else if (kind === 'miss') {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(125, now); o.frequency.exponentialRampToValueAtTime(52, now + 0.26);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.29);
      }
    } catch {}
  }

  function chapterAt(t) {
    for (let i = CHAPTERS.length - 1; i >= 0; i--) {
      if (t >= CHAPTERS[i].start - 0.05) return CHAPTERS[i];
    }
    return CHAPTERS[0];
  }
  const chapterDur = c => Math.max(0.1, c.end - c.start);

  let teardown = null;

  function open(root, options = {}) {
    leave();
    const fresh = () => ({
      time: 0,
      id: 'warehouse',
      phase: 'film',    // 'film' | 'end'
      path: ['warehouse'],
      seen: { warehouse: 0 },
      stance: '',       // 'stalk' | 'strike' | 'feint'
      endingChoice: '', // 'reunion' | 'truth' | 'seal'
      comboPlayed: false,
      results: []
    });

    const loadSave = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(KEY));
        return raw && typeof raw.time === 'number' ? Object.assign(fresh(), raw) : null;
      } catch {
        return null;
      }
    };

    let journey = loadSave() || fresh();
    const store = () => { try { localStorage.setItem(KEY, JSON.stringify(journey)); } catch {} };

    const abort = new AbortController();
    const listen = (el, ev, fn, opts) => el.addEventListener(ev, fn, { ...(opts || {}), signal: abort.signal });

    /* SINGLE <video> element playing media/mask/story.mp4 monotonically from 0s -> 79.1s */
    const player = document.createElement('section');
    player.className = 'mask-game';
    player.innerHTML =
      '<video playsinline webkit-playsinline preload="auto"></video>' +
      '<div class="mask-vignette" aria-hidden="true"></div>' +
      '<div class="mq-flash" aria-hidden="true"></div>' +
      '<canvas class="mq-fx" aria-hidden="true"></canvas>' +
      '<div class="mask-buf" hidden aria-hidden="true"></div>' +
      '<label class="mq-haptic" aria-hidden="true"><input type="checkbox" switch></label>' +
      '<button type="button" class="mask-exit" aria-label="退出影游">' + EXIT_SVG + '</button>' +
      '<div class="mask-combo-hud" hidden><span class="mask-combo-label">破局连击</span><div class="mask-combo-pips"></div></div>' +
      '<details class="mask-settings"><summary aria-label="设置">' + GEAR_SVG + '</summary>' +
        '<div class="mask-prefs">' +
          '<game-choice-side></game-choice-side>' +
          '<button type="button" class="mask-forget">清除观看记忆-测试</button>' +
        '</div>' +
      '</details>' +
      '<div class="mask-ui"></div>' +
      '<div class="mq-layer"></div>' +
      '<div class="mask-track"></div>';
    root.replaceChildren(player);

    const video = player.querySelector('video');
    video.muted = video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.poster = asset('ally', 'jpg');
    video.src = STORY_SRC;
    video.load();

    /* Decoupled Web Audio soundtrack synced to video.currentTime:
     * Zero hardware AVPlayer audio-clock flushing when switching 1.0x <-> 0.5x!
     */
    const filmAudio = (() => {
      let buf = null, srcNode = null, filter = null, gain = null, playing = false, rate = 1.0, disposed = false;
      function ensureCtx() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = audioCtx || new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        return audioCtx;
      }
      fetch(AUDIO_SRC).then(r => r.arrayBuffer()).then(ab => {
        if (disposed) return;
        const c = ensureCtx();
        if (!c) return;
        c.decodeAudioData(ab).then(decoded => {
          if (disposed) return;
          buf = decoded;
          if (!video.paused && !isFrozen()) start(video.currentTime, video.playbackRate || 1);
        }).catch(() => {});
      }).catch(() => {});

      function stop() {
        playing = false;
        if (srcNode) {
          try { srcNode.stop(); srcNode.disconnect(); } catch {}
          srcNode = null;
        }
      }
      function start(offset = 0, r = 1.0) {
        if (disposed || !buf) return;
        const c = ensureCtx();
        if (!c) return;
        stop();
        const off = Math.max(0, Math.min(buf.duration - 0.05, offset || 0));
        srcNode = c.createBufferSource();
        srcNode.buffer = buf;
        srcNode.playbackRate.value = r;
        filter = filter || c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = r < 0.75 ? 780 : 18000;
        gain = gain || c.createGain();
        gain.gain.value = 0.92;
        srcNode.connect(filter);
        filter.connect(gain);
        gain.connect(c.destination);
        rate = r;
        playing = true;
        try { srcNode.start(0, off); } catch { playing = false; }
      }
      function setRate(r) {
        rate = r;
        if (!playing || !srcNode || !audioCtx) return;
        const now = audioCtx.currentTime;
        srcNode.playbackRate.setTargetAtTime(r, now, 0.025);
        if (filter) filter.frequency.setTargetAtTime(r < 0.75 ? 780 : 18000, now, 0.035);
      }
      function destroy() { disposed = true; stop(); }
      return { start, stop, setRate, destroy, isPlaying: () => playing };
    })();

    const bufSpinner = player.querySelector('.mask-buf');
    const hapticLabel = player.querySelector('.mq-haptic');
    const fxCanvas = player.querySelector('.mq-fx');
    const fxCtx = fxCanvas.getContext('2d');
    const ui = player.querySelector('.mask-ui');
    const mqLayer = player.querySelector('.mq-layer');
    const railHost = player.querySelector('.mask-track');
    const comboHud = player.querySelector('.mask-combo-hud');
    const comboPips = player.querySelector('.mask-combo-pips');
    const settingsEl = player.querySelector('.mask-settings');

    function haptic(kind, fromGesture = false) {
      try {
        if (navigator.vibrate) {
          if (kind === 'hit') navigator.vibrate([30, 18, 60]);
          else if (kind === 'align') navigator.vibrate(12);
          else if (kind === 'miss') navigator.vibrate([45, 35, 45]);
          else navigator.vibrate(16);
        }
        if (fromGesture && hapticLabel) {
          hapticLabel.click();
          if (kind === 'hit') setTimeout(() => hapticLabel.click(), 45);
        }
      } catch {}
    }

    let pendingSeek = journey.phase === 'end' ? BY_ID.finale.end - 0.08 : journey.time;
    let replayId = '';
    let nodeReview = false;
    let held = false, paused = false, gateMode = ''; // '' | 'stance' | 'ending'
    let gatePausedVideo = false;
    let activeQte = null;
    let triggeredQte = new Set();
    let reviewResults = [];
    let particles = [], slashes = [], fxRaf = 0, qteRaf = 0, loopRaf = 0, lastWrite = 0, lastSubKey = '';

    /* ---------- Canvas Blade-Slash & Ink-Spark FX Engine ---------- */
    function resizeFx() {
      const r = GameViewport.rect(player);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
      if (fxCanvas.width !== w || fxCanvas.height !== h) { fxCanvas.width = w; fxCanvas.height = h; }
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnBurst(xPct, yPct, angleDeg, success) {
      resizeFx();
      const r = GameViewport.rect(player);
      const cx = (xPct / 100) * r.width, cy = (yPct / 100) * r.height;
      const now = performance.now();
      slashes.push({ cx, cy, angle: (angleDeg || -24) * Math.PI / 180, start: now, dur: success ? 440 : 300, success });
      const count = success ? 28 : 14;
      for (let i = 0; i < count; i++) {
        const spread = (Math.random() - 0.5) * Math.PI * 2;
        const speed = (success ? 150 : 80) + Math.random() * (success ? 320 : 140);
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(spread) * speed,
          vy: Math.sin(spread) * speed,
          size: success ? (2 + Math.random() * 4.5) : (2 + Math.random() * 3),
          life: 0,
          maxLife: 360 + Math.random() * 340,
          color: success ? (i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#eef795' : '#ff4d55') : '#ff3a44'
        });
      }
      if (!fxRaf) fxRaf = requestAnimationFrame(drawFx);
    }

    function drawFx(now) {
      fxRaf = 0;
      const r = GameViewport.rect(player);
      fxCtx.clearRect(0, 0, r.width, r.height);
      let alive = false;

      slashes = slashes.filter(s => now - s.start < s.dur);
      for (const s of slashes) {
        alive = true;
        const p = (now - s.start) / s.dur;
        const ease = 1 - Math.pow(1 - p, 3);
        const alpha = 1 - p;
        fxCtx.save();
        fxCtx.translate(s.cx, s.cy);
        fxCtx.beginPath();
        fxCtx.arc(0, 0, 36 + ease * (s.success ? 132 : 74), 0, Math.PI * 2);
        fxCtx.strokeStyle = s.success ? `rgba(238, 247, 149, ${(alpha * 0.94).toFixed(3)})` : `rgba(255, 62, 70, ${(alpha * 0.72).toFixed(3)})`;
        fxCtx.lineWidth = (1 - p) * (s.success ? 7 : 4);
        fxCtx.stroke();

        if (s.success) {
          fxCtx.rotate(s.angle);
          const len = 76 + ease * 215;
          const grad = fxCtx.createLinearGradient(-len, 0, len, 0);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.28, `rgba(238, 247, 149, ${(alpha * 0.95).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.72, `rgba(255, 76, 82, ${(alpha * 0.85).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255,60,60,0)');
          fxCtx.fillStyle = grad;
          fxCtx.beginPath();
          fxCtx.moveTo(-len, 0);
          fxCtx.quadraticCurveTo(0, -(13 * (1 - p * 0.5)), len, 0);
          fxCtx.quadraticCurveTo(0, 13 * (1 - p * 0.5), -len, 0);
          fxCtx.fill();
        }
        fxCtx.restore();
      }

      const nextP = [];
      for (const pt of particles) {
        pt.life += 16;
        if (pt.life >= pt.maxLife) continue;
        alive = true;
        const p = pt.life / pt.maxLife;
        pt.x += pt.vx * 0.016;
        pt.y += pt.vy * 0.016;
        pt.vx *= 0.92;
        pt.vy *= 0.92;
        fxCtx.save();
        fxCtx.globalAlpha = 1 - p;
        fxCtx.fillStyle = pt.color;
        fxCtx.beginPath();
        fxCtx.arc(pt.x, pt.y, pt.size * (1 - p * 0.5), 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
        nextP.push(pt);
      }
      particles = nextP;
      if (alive) fxRaf = requestAnimationFrame(drawFx);
    }

    function showStamp(text, xPct, yPct, cls) {
      const el = document.createElement('div');
      el.className = 'mq-stamp ' + cls;
      el.style.setProperty('--sx', xPct + '%');
      el.style.setProperty('--sy', Math.max(16, yPct - 10) + '%');
      el.textContent = text;
      mqLayer.append(el);
      setTimeout(() => el.remove(), 800);
    }

    function renderComboHud(results, show) {
      comboHud.hidden = !show;
      if (!show) return;
      comboPips.replaceChildren();
      for (let i = 0; i < COMBO_QTES.length; i++) {
        const dot = document.createElement('i');
        if (results[i] === true) dot.className = 'hit';
        else if (results[i] === false) dot.className = 'miss';
        comboPips.append(dot);
      }
    }

    /* ---------- Ink-Brush QTE Engine (Zero-Flush 0.74x Slow-Mo, Zero Mute Toggle, Full Pause Support!) ---------- */
    function isFrozen() {
      return document.hidden || held || paused || settingsEl.open || gatePausedVideo;
    }

    function clearQte() {
      cancelAnimationFrame(qteRaf);
      qteRaf = 0;
      if (activeQte?.el) activeQte.el.remove();
      activeQte = null;
      player.classList.remove('mq-bullet');
      if (video.playbackRate !== 1.0) video.playbackRate = 1.0;
      filmAudio.setRate(1.0);
    }

    function spawnQte(spec, index) {
      if (activeQte) clearQte();
      const focusBonus = (!nodeReview && journey.stance === 'feint') ? 0.08 : 0;
      /* Peak alignment at p=0.80 (~0.90s * 0.5x = +0.45s video = EXACT strike impact frame!) */
      const alignStart = 0.66 - focusBonus;
      const alignEnd = 1.06 + focusBonus * 0.4;
      const dur = spec.dur || 1120;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mq-ring';
      btn.style.setProperty('--qx', spec.x + '%');
      btn.style.setProperty('--qy', spec.y + '%');
      btn.setAttribute('aria-label', spec.label);
      btn.innerHTML =
        '<span class="mq-aura" aria-hidden="true"></span>' +
        OUTER_BRUSH_SVG +
        '<span class="mq-inner">' +
          '<span class="mq-core-bg" aria-hidden="true"></span>' +
          INNER_BRUSH_SVG +
          STAR_SVG +
        '</span>' +
        '<span class="mq-tag">' + spec.label + '</span>';
      mqLayer.append(btn);

      /* Pure video-only 0.5x slow-mo + decoupled Web Audio slow-mo low-pass sweep -> ZERO flashback on iOS & Android! */
      player.classList.add('mq-bullet');
      video.playbackRate = 0.5;
      filmAudio.setRate(0.5);

      activeQte = {
        spec, index, dur, alignStart, alignEnd,
        startMs: performance.now(), pausedAt: 0, alignedChimed: false, el: btn, done: false
      };

      btn.onclick = ev => ev?.stopPropagation?.();
      btn.onpointerdown = ev => {
        ev?.stopPropagation?.();
        if (!activeQte || activeQte.done || isFrozen()) return;
        const p = (performance.now() - activeQte.startMs) / activeQte.dur;
        if (p < 0.10) return;
        resolveQte(true, true, p >= activeQte.alignStart);
      };

      function tickQte(now) {
        if (!activeQte || activeQte.done) return;
        if (isFrozen()) {
          if (!activeQte.pausedAt) activeQte.pausedAt = now;
          qteRaf = requestAnimationFrame(tickQte);
          return;
        }
        if (activeQte.pausedAt) {
          activeQte.startMs += (now - activeQte.pausedAt);
          activeQte.pausedAt = 0;
        }
        const p = (now - activeQte.startMs) / activeQte.dur;
        const clamped = Math.min(1.12, Math.max(0, p));
        const scale = clamped <= 0.80
          ? 2.35 - (clamped / 0.80) * 1.35
          : 1.0 - ((clamped - 0.80) / 0.32) * 0.08;
        const rot = -34 + clamped * 44;
        btn.style.setProperty('--outer-scale', scale.toFixed(3));
        btn.style.setProperty('--outer-rot', rot.toFixed(1) + 'deg');

        const aligned = p >= activeQte.alignStart && p <= activeQte.alignEnd;
        btn.classList.toggle('is-aligned', aligned);
        if (aligned && !activeQte.alignedChimed) {
          activeQte.alignedChimed = true;
          sfx('align');
          haptic('align', false);
          const tag = btn.querySelector('.mq-tag');
          if (tag) tag.textContent = '贴合出击';
        }
        if (p > activeQte.alignEnd) {
          resolveQte(false, false, false);
          return;
        }
        qteRaf = requestAnimationFrame(tickQte);
      }
      qteRaf = requestAnimationFrame(tickQte);
    }

    function resolveQte(hit, fromGesture, perfect = true) {
      if (!activeQte || activeQte.done) return;
      const q = activeQte;
      q.done = true;
      cancelAnimationFrame(qteRaf);
      qteRaf = 0;
      q.el.remove();
      activeQte = null;
      player.classList.remove('mq-bullet');

      /* Instant 0.5x -> 1.0x resume on video-only stream + Web Audio -> 0.000ms flashback! */
      video.playbackRate = 1.0;
      filmAudio.setRate(1.0);
      if (video.paused && !isFrozen()) {
        video.play().catch(() => {});
        filmAudio.start(video.currentTime, 1.0);
      }

      if (nodeReview) {
        reviewResults[q.index] = hit;
        renderComboHud(reviewResults, true);
      } else if (!replayId) {
        journey.comboPlayed = true;
        journey.results[q.index] = hit;
        store();
        renderComboHud(journey.results, true);
      }

      spawnBurst(q.spec.x, q.spec.y, q.spec.angle, hit);
      if (hit) {
        sfx('hit');
        haptic(perfect ? 'hit' : 'tap', fromGesture);
        showStamp(perfect ? (q.spec.stamp || '破锋') : '出击', q.spec.x, q.spec.y, 'is-hit');
        player.classList.remove('mq-punch');
        void player.offsetWidth;
        player.classList.add('mq-punch');
      } else {
        sfx('miss');
        haptic('miss', false);
        showStamp('失机', q.spec.x, q.spec.y, 'is-miss');
        player.classList.remove('mq-miss-shake', 'mq-miss-flash');
        void player.offsetWidth;
        player.classList.add('mq-miss-shake', 'mq-miss-flash');
        setTimeout(() => player.classList.remove('mq-miss-flash'), 420);
      }
      updateRail();
    }

    /* ---------- UI Rendering ---------- */
    function renderChoices(mode, prompt, items) {
      gateMode = mode;
      lastSubKey = '';
      const group = document.createElement('section');
      group.className = 'mask-choices';
      const q = document.createElement('h2');
      q.textContent = prompt;
      group.append(q);
      const list = document.createElement('div');
      list.className = 'mask-choice-list';
      for (const [act, label] of items) {
        const b = storyChoice(label);
        b.dataset.maskAct = act;
        list.append(b);
      }
      group.append(list);
      ui.replaceChildren(group);
      updateRail();
    }

    function renderEnding() {
      gateMode = '';
      lastSubKey = '';
      const meta = ENDING_META[journey.endingChoice] || ENDING_META.reunion;
      const hits = journey.results.filter(Boolean).length;
      const wrap = document.createElement('section');
      wrap.className = 'story-ending';
      wrap.innerHTML = storyEnding(meta.title, 'mask', [['retry-combo', '重玩组合动作'], ['restart', '从头重看']]);
      const stat = document.createElement('p');
      stat.className = 'mask-end-stat';
      stat.textContent = '破局连击命中 ' + hits + ' / ' + COMBO_QTES.length;
      const inner = wrap.querySelector('.story-ending') || wrap;
      inner.querySelector('h2')?.after(stat);
      ui.replaceChildren(inner);
      updateRail();
    }

    function showSub(text) {
      if (gateMode || (!replayId && !nodeReview && journey.phase === 'end')) return;
      if (text === lastSubKey) return;
      lastSubKey = text;
      const p = document.createElement('p');
      p.className = 'mask-sub';
      p.textContent = text;
      ui.replaceChildren(p);
    }

    function syncVideo() {
      if (isFrozen()) {
        video.pause();
        filmAudio.stop();
        video.classList.toggle('lh-breathing', gatePausedVideo);
        return;
      }
      video.classList.remove('lh-breathing');
      if (!replayId && !nodeReview && journey.phase === 'end') {
        video.pause();
        filmAudio.stop();
        return;
      }
      const r = activeQte ? 0.5 : (video.playbackRate || 1.0);
      if (video.paused) {
        video.play().then(() => {
          if (!isFrozen()) filmAudio.start(video.currentTime, r);
        }).catch(() => {});
      } else if (!filmAudio.isPlaying()) {
        filmAudio.start(video.currentTime, r);
      }
    }

    /* ONE merged Hexagon Game Node in CineRail for all 7 combo QTEs */
    function buildPlayableNodes() {
      if (!journey.comboPlayed && !journey.path.includes('combat')) return [];
      return [{ after: 'combat', id: 'mask-combo-qte', title: '白面激斗', tag: '组合 QTE', poster: asset('finisher', 'jpg') }];
    }

    const rail = CineRail.mount(railHost, {
      video,
      chapters: CHAPTERS.map(c => ({
        id: c.id, title: c.title, duration: chapterDur(c), poster: asset(c.poster, 'jpg'),
        choices: c.id === 'corridor'
          ? [{ id: 'combat', label: '进入白面激斗' }]
          : c.id === 'aftermath'
            ? [{ id: 'finale', label: '双刃破晓' }]
            : []
      })),
      onHold: v => { held = v; syncVideo(); },
      onPlayNode: () => startComboReview(),
      onReplay: (id, offset) => {
        clearQte();
        filmAudio.stop();
        nodeReview = false;
        replayId = id;
        gateMode = '';
        gatePausedVideo = false;
        paused = false;
        triggeredQte.clear();
        const ch = BY_ID[id];
        video.currentTime = ch.start + Math.max(0, Math.min(chapterDur(ch) - 0.05, offset));
        showSub('回放 ' + ch.title);
        syncVideo();
        updateRail();
      },
      onResume: resumeJourney
    });

    const transport = GameTransport.mount(player, {
      canControl: () => !gateMode && (!!replayId || nodeReview || journey.phase === 'film'),
      canHold: () => !activeQte,
      isPaused: () => paused,
      onClosePanel: () => rail.closeTree(),
      onTapPause: () => { paused = !paused; syncVideo(); transport.update(); },
      onHoldStart: () => { if (activeQte) return; paused = false; syncVideo(); },
      onRate: rate => { if (!activeQte) { video.playbackRate = rate; filmAudio.setRate(rate); } }
    });

    function updateRail() {
      const t = video.currentTime || 0;
      const ch = chapterAt(t);
      const locked = !!gateMode || !!activeQte;
      railHost.hidden = false;
      rail.update({
        id: ch.id,
        duration: chapterDur(ch),
        time: Math.max(0, Math.min(chapterDur(ch), t - ch.start)),
        path: journey.path,
        seen: journey.seen,
        playableNodes: buildPlayableNodes(),
        quiet: locked || (!replayId && !nodeReview && journey.phase === 'end'),
        locked,
        mode: (replayId || nodeReview) ? 'replay' : gateMode ? 'decision' : 'film',
        replay: !!(replayId || nodeReview)
      });
    }

    function startComboReview() {
      clearQte();
      filmAudio.stop();
      nodeReview = true;
      replayId = '';
      gateMode = '';
      gatePausedVideo = false;
      paused = false;
      triggeredQte.clear();
      reviewResults = [];
      video.currentTime = BY_ID.combat.start;
      renderComboHud(reviewResults, true);
      showSub('重玩 白面激斗组合动作');
      syncVideo();
      updateRail();
    }

    function resumeJourney() {
      clearQte();
      filmAudio.stop();
      nodeReview = false;
      replayId = '';
      gateMode = '';
      gatePausedVideo = false;
      paused = false;
      triggeredQte.clear();
      video.currentTime = journey.phase === 'end' ? BY_ID.finale.end - 0.08 : journey.time;
      if (journey.phase === 'end') renderEnding();
      else showSub(chapterAt(journey.time).sub);
      syncVideo();
      updateRail();
    }

    /* 60fps monotonic playhead observer on the SINGLE video */
    function frameTick() {
      loopRaf = requestAnimationFrame(frameTick);
      if (document.hidden || video.readyState < 2) return;
      const t = video.currentTime;
      const ch = chapterAt(t);

      // Update combo HUD visibility cleanly during combat window
      const inCombat = t >= BY_ID.combat.start - 0.1 && t < BY_ID.combat.end;
      renderComboHud(nodeReview ? reviewResults : journey.results, inCombat);

      if (nodeReview) {
        if (!activeQte && !paused && !held) {
          for (let i = 0; i < COMBO_QTES.length; i++) {
            if (triggeredQte.has(i)) continue;
            if (t >= COMBO_QTES[i].at && t < COMBO_QTES[i].at + 0.45) {
              triggeredQte.add(i);
              spawnQte(COMBO_QTES[i], i);
              break;
            }
          }
        }
        if (t >= BY_ID.combat.end - 0.06) {
          const hits = reviewResults.filter(Boolean).length;
          window.Theater?.toast?.('组合动作重玩完成，命中 ' + hits + ' / ' + COMBO_QTES.length);
          resumeJourney();
          return;
        }
        updateRail();
        return;
      }

      if (replayId) {
        const capCh = BY_ID[replayId];
        if (t >= capCh.end - 0.06) {
          resumeJourney();
          return;
        }
        updateRail();
        return;
      }

      if (journey.phase === 'end') return;

      // Record monotonic chapter progress
      if (!journey.path.includes(ch.id)) journey.path.push(ch.id);
      journey.id = ch.id;
      journey.time = t;
      journey.seen[ch.id] = Math.max(journey.seen[ch.id] || 0, Math.min(chapterDur(ch), t - ch.start));
      if (Date.now() - lastWrite > 700) { lastWrite = Date.now(); store(); }

      // Branch 1: during protagonist real breathing close-up (20.4s -> 30.05s)
      if (!journey.stance && !gateMode && t >= 20.4 && t < 30.15) {
        renderChoices('stance', '白影未退，如何破局？', [
          ['stalk', '诱敌背后偷袭'],
          ['strike', '正面先发强攻'],
          ['feint', '凝神洞察破绽']
        ]);
      }
      // If player still hasn't chosen at end of close-up (30.0s), hold breathing gently without seeking backward!
      if (gateMode === 'stance' && !gatePausedVideo && t >= 30.02) {
        gatePausedVideo = true;
        syncVideo();
      }

      // Overlay 7 QTEs directly on the continuous single stream!
      if (!activeQte && !isFrozen() && inCombat) {
        for (let i = 0; i < COMBO_QTES.length; i++) {
          if (triggeredQte.has(i)) continue;
          if (t >= COMBO_QTES[i].at && t < COMBO_QTES[i].at + 0.45) {
            triggeredQte.add(i);
            spawnQte(COMBO_QTES[i], i);
            break;
          }
        }
      }

      // Branch 2: right as mask shatters and protagonist rises (60.1s -> 62.35s)
      if (!journey.endingChoice && !gateMode && t >= 60.1 && t < 62.42) {
        journey.comboPlayed = true;
        renderChoices('ending', '警报响起，下一步怎么办？', [
          ['reunion', '接应林岚突围'],
          ['truth',   '追查假面真相'],
          ['seal',    '封锁七号闸门']
        ]);
      }
      if (gateMode === 'ending' && !gatePausedVideo && t >= 62.32) {
        gatePausedVideo = true;
        syncVideo();
      }

      // Contextual subtitle along the unbroken film
      if (!gateMode) {
        if (ch.id === 'finale') {
          showSub((ENDING_META[journey.endingChoice] || ENDING_META.reunion).line);
        } else if (ch.id === 'corridor' && t >= 18.8) {
          showSub('白袖旋身隐入暗处，屏息凝神等待破绽。');
        } else {
          showSub(ch.sub);
        }
      }

      // Reach end of continuous 79.1s story
      if (t >= BY_ID.finale.end - 0.08) {
        journey.phase = 'end';
        journey.seen.finale = chapterDur(BY_ID.finale);
        store();
        video.pause();
        renderEnding();
        return;
      }

      updateRail();
    }

    listen(video, 'loadedmetadata', () => {
      if (pendingSeek != null) {
        video.currentTime = Math.max(0, Math.min(video.duration - 0.08, pendingSeek));
        pendingSeek = null;
      }
    });
    listen(video, 'canplay', () => { bufSpinner.hidden = true; syncVideo(); });
    listen(video, 'playing', () => { bufSpinner.hidden = true; if (!isFrozen() && !filmAudio.isPlaying()) filmAudio.start(video.currentTime, activeQte ? 0.5 : (video.playbackRate || 1)); });
    listen(video, 'waiting', () => { bufSpinner.hidden = false; filmAudio.stop(); });
    listen(video, 'ended', () => {
      filmAudio.stop();
      if (!replayId && !nodeReview && journey.phase !== 'end') {
        journey.phase = 'end';
        store();
        renderEnding();
      }
    });

    listen(document, 'visibilitychange', () => { syncVideo(); store(); });
    listen(window, 'keydown', e => {
      if (activeQte && (e.code === 'Space' || e.key === 'Enter')) {
        e.preventDefault();
        activeQte.el.onpointerdown?.(e);
      }
    });

    listen(player.querySelector('.mask-exit'), 'click', () => {
      if (nodeReview || replayId) { resumeJourney(); return; }
      leave();
      options.onExit?.();
    });

    listen(settingsEl, 'toggle', () => syncVideo());
    listen(player.querySelector('.mask-forget'), 'click', () => {
      localStorage.removeItem(KEY);
      settingsEl.open = false;
      clearQte();
      filmAudio.stop();
      journey = fresh();
      replayId = '';
      nodeReview = false;
      gateMode = '';
      gatePausedVideo = false;
      triggeredQte.clear();
      store();
      video.currentTime = 0;
      showSub(CHAPTERS[0].sub);
      syncVideo();
      updateRail();
      window.Theater?.toast?.('已重置《假面破局》进度');
    });

    listen(ui, 'click', e => {
      const act = e.target.closest('button')?.dataset.maskAct || e.target.closest('button')?.dataset.mask;
      if (!act) return;
      haptic('tap', true);
      if (act === 'stalk' || act === 'strike' || act === 'feint') {
        journey.stance = act;
        gateMode = '';
        gatePausedVideo = false;
        store();
        if (act === 'feint') window.Theater?.toast?.('洞察破绽，墨环贴合窗已扩大');
        // ZERO seek, ZERO jump, ZERO repeat — the single video simply continues smoothly forward!
        showSub(act === 'stalk' ? '屏息诱敌，静候背后破绽。' : act === 'strike' ? '蓄力迎敌，正面破局。' : '凝神锁定敌招起手轨迹。');
        syncVideo();
        updateRail();
      } else if (act === 'reunion' || act === 'truth' || act === 'seal') {
        journey.endingChoice = act;
        gateMode = '';
        gatePausedVideo = false;
        store();
        showSub(ENDING_META[act].line);
        syncVideo();
        updateRail();
      } else if (act === 'retry-combo') {
        startComboReview();
      } else if (act === 'restart') {
        clearQte();
        filmAudio.stop();
        journey = fresh();
        replayId = '';
        nodeReview = false;
        gateMode = '';
        gatePausedVideo = false;
        triggeredQte.clear();
        store();
        video.currentTime = 0;
        showSub(CHAPTERS[0].sub);
        syncVideo();
        updateRail();
      }
    });

    teardown = () => {
      store();
      clearQte();
      filmAudio.destroy();
      cancelAnimationFrame(fxRaf);
      cancelAnimationFrame(loopRaf);
      abort.abort();
      transport.destroy();
      rail.destroy();
      video.pause();
      video.removeAttribute('src');
      video.load();
      root.replaceChildren();
    };

    if (journey.phase === 'end') renderEnding();
    else showSub(chapterAt(journey.time).sub);
    updateRail();
    loopRaf = requestAnimationFrame(frameTick);
  }

  function leave() {
    const fn = teardown;
    teardown = null;
    fn?.();
  }

  window.MaskGame = { open, leave };
})();

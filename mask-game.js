(() => {
  'use strict';

  const KEY = 'tm:mask:journey:1';
  const asset = (name, ext) => 'media/mask/' + name + '.' + ext;

  const CHAPTERS = {
    confront: { title: '寒廊对峙', src: 'act1', start: 0.0, end: 5.05, poster: 'confront', sub: '冷光尽头，白面人张开双臂，静候你先出招。', next: ['ambush'] },
    ambush:   { title: '旋身偷袭', src: 'act1', start: 5.05, end: 6.08, poster: 'ambush', sub: '白袖破风袭来——在双环贴合瞬间反制！', next: ['think'] },
    think:    { title: '息间决断', src: 'act1', start: 6.08, end: 16.85, poster: 'think', sub: '呼吸未定，白影已隐入暗处。', next: ['stalk', 'duel'] },
    stalk:    { title: '背影杀机', src: 'act1', start: 16.85, end: 20.00, poster: 'stalk', sub: '脚步声从右后方逼近，锁定来袭破绽！', next: ['duel'] },
    duel:     { title: '白面死斗', src: 'act2', start: 0.0, end: 26.80, poster: 'duel', sub: '拳风相撞，紧盯进攻落点，环合即出招！', next: ['victory', 'scarred'] },
    victory:  { title: '假面碎裂', src: 'act2', start: 26.80, end: 30.04, poster: 'victory', sub: '假面坠地，你独自立于寒光深处。', next: [] },
    scarred:  { title: '险境脱身', src: 'act2', start: 26.80, end: 30.04, poster: 'finisher', sub: '攻势虽乱，你仍强行击退了白面人。', next: [] }
  };

  /* Exact strike timestamps & normalized coordinates measured from v2-fine.jpg / v1-sheet.jpg */
  const QTE_SETS = {
    ambush: [
      { at: 5.18, x: 52, y: 44, label: '化劲格挡', stamp: '偷袭化解', angle: -26, dur: 1180 }
    ],
    stalk: [
      { at: 18.85, x: 75, y: 46, label: '回身破袭', stamp: '背袭反杀', angle: 22, dur: 1180 }
    ],
    duel: [
      { at: 1.05,  x: 49, y: 48, label: '破防直拳', stamp: '破防', angle: -18, dur: 1120 },
      { at: 3.78,  x: 54, y: 34, label: '下腰避踢', stamp: '闪避', angle: 16,  dur: 1120 },
      { at: 9.05,  x: 64, y: 40, label: '近身反格', stamp: '反制', angle: -32, dur: 1080 },
      { at: 12.25, x: 45, y: 48, label: '连环重击', stamp: '重击', angle: -12, dur: 1060 },
      { at: 17.05, x: 56, y: 56, label: '锁颈顶膝', stamp: '破骨', angle: 28,  dur: 1080 },
      { at: 21.25, x: 46, y: 35, label: '倒立回旋杀', stamp: '绝杀', angle: -38, dur: 1180 }
    ]
  };

  /* Hand-brushed calligraphy ring SVG & tilted 4-point blade star matching the 3 reference frames */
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

  /* Synthesized Wuxia Blade SFX via Web Audio API */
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
        o.type = 'sine'; o.frequency.setValueAtTime(1180, now); o.frequency.exponentialRampToValueAtTime(1640, now + 0.09);
        g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.05, now + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.15);
      } else if (kind === 'hit') {
        // Metallic blade slash + deep impact thud
        const o1 = audioCtx.createOscillator(), g1 = audioCtx.createGain();
        o1.type = 'triangle'; o1.frequency.setValueAtTime(170, now); o1.frequency.exponentialRampToValueAtTime(42, now + 0.22);
        g1.gain.setValueAtTime(0.24, now); g1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        o1.connect(g1); g1.connect(audioCtx.destination); o1.start(now); o1.stop(now + 0.26);
        const o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(1850, now); o2.frequency.exponentialRampToValueAtTime(520, now + 0.16);
        g2.gain.setValueAtTime(0.06, now); g2.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);
        o2.connect(g2); g2.connect(audioCtx.destination); o2.start(now); o2.stop(now + 0.19);
      } else if (kind === 'early') {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(240, now); o.frequency.exponentialRampToValueAtTime(160, now + 0.07);
        g.gain.setValueAtTime(0.035, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.09);
      } else if (kind === 'miss') {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(130, now); o.frequency.exponentialRampToValueAtTime(55, now + 0.26);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.29);
      }
    } catch {}
  }

  let teardown = null;

  function open(root, options = {}) {
    leave();
    const fresh = () => ({
      id: 'confront',
      phase: 'film',
      time: 0,
      path: ['confront'],
      seen: { confront: 0 },
      ambushPlayed: false,
      ambushHit: false,
      stalkPlayed: false,
      stalkHit: false,
      duelPlayed: false,
      focusBuff: false,
      duelResults: [],
      outcome: ''
    });

    const loadSave = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(KEY));
        return raw && CHAPTERS[raw.id] ? Object.assign(fresh(), raw) : null;
      } catch {
        return null;
      }
    };

    let journey = loadSave() || fresh();
    const store = () => { try { localStorage.setItem(KEY, JSON.stringify(journey)); } catch {} };

    const abort = new AbortController();
    const listen = (el, ev, fn, opts) => el.addEventListener(ev, fn, { ...(opts || {}), signal: abort.signal });

    const player = document.createElement('section');
    player.className = 'mask-game';
    player.innerHTML =
      '<video playsinline webkit-playsinline preload="auto"></video>' +
      '<div class="mask-vignette" aria-hidden="true"></div>' +
      '<canvas class="mq-fx" aria-hidden="true"></canvas>' +
      '<button type="button" class="mask-exit" aria-label="退出影游">' + EXIT_SVG + '</button>' +
      '<div class="mask-combo-hud" hidden><span class="mask-combo-label">死斗连击</span><div class="mask-combo-pips"></div></div>' +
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
    const fxCanvas = player.querySelector('.mq-fx');
    const fxCtx = fxCanvas.getContext('2d');
    const ui = player.querySelector('.mask-ui');
    const mqLayer = player.querySelector('.mq-layer');
    const railHost = player.querySelector('.mask-track');
    const comboHud = player.querySelector('.mask-combo-hud');
    const comboPips = player.querySelector('.mask-combo-pips');
    const settingsEl = player.querySelector('.mask-settings');

    let replay = '';
    let nodeReview = '';
    let held = false, paused = false, loaded = false, currentSrc = '', seekTarget = 0;
    let choiceShown = false, lastWrite = 0;
    let activeQte = null; // { spec, index, total, startMs, alignedChimed, el, done }
    let triggeredQte = new Set();
    let reviewResults = [];
    let particles = [], slashes = [], fxRaf = 0, qteRaf = 0;

    const currentId = () => replay || journey.id;
    const currentChapter = () => CHAPTERS[currentId()];
    const chapterDur = id => Math.max(0.1, CHAPTERS[id].end - CHAPTERS[id].start);
    const localTime = () => Math.max(0, (video.currentTime || 0) - currentChapter().start);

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
        const spread = success ? (Math.random() - 0.5) * Math.PI * 2 : (Math.random() - 0.5) * Math.PI * 2;
        const speed = (success ? 140 : 80) + Math.random() * (success ? 320 : 140);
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

      // Sweeping golden-white ink blade slash + shockwave ring
      slashes = slashes.filter(s => now - s.start < s.dur);
      for (const s of slashes) {
        alive = true;
        const p = (now - s.start) / s.dur;
        const ease = 1 - Math.pow(1 - p, 3);
        const alpha = 1 - p;
        fxCtx.save();
        fxCtx.translate(s.cx, s.cy);
        // Shockwave ring
        fxCtx.beginPath();
        fxCtx.arc(0, 0, 36 + ease * (s.success ? 128 : 74), 0, Math.PI * 2);
        fxCtx.strokeStyle = s.success ? `rgba(238, 247, 149, ${(alpha * 0.92).toFixed(3)})` : `rgba(255, 62, 70, ${(alpha * 0.72).toFixed(3)})`;
        fxCtx.lineWidth = (1 - p) * (s.success ? 7 : 4);
        fxCtx.stroke();

        if (s.success) {
          // Sweeping diagonal calligraphy blade arc
          fxCtx.rotate(s.angle);
          const len = 70 + ease * 210;
          const grad = fxCtx.createLinearGradient(-len, 0, len, 0);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.28, `rgba(238, 247, 149, ${(alpha * 0.95).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.72, `rgba(255, 76, 82, ${(alpha * 0.85).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255,60,60,0)');
          fxCtx.fillStyle = grad;
          fxCtx.beginPath();
          fxCtx.moveTo(-len, 0);
          fxCtx.quadraticCurveTo(0, -(12 * (1 - p * 0.5)), len, 0);
          fxCtx.quadraticCurveTo(0, 12 * (1 - p * 0.5), -len, 0);
          fxCtx.fill();
        }
        fxCtx.restore();
      }

      // Sparks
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

    function renderComboHud(results, total, show) {
      comboHud.hidden = !show;
      if (!show) return;
      comboPips.replaceChildren();
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('i');
        if (results[i] === true) dot.className = 'hit';
        else if (results[i] === false) dot.className = 'miss';
        comboPips.append(dot);
      }
    }

    /* ---------- Ink-Brush Contracting Ring QTE Engine ---------- */
    function clearQte() {
      cancelAnimationFrame(qteRaf);
      qteRaf = 0;
      if (activeQte?.el) activeQte.el.remove();
      activeQte = null;
      player.classList.remove('mq-bullet');
      if (video.dataset.liveHold !== '1') video.playbackRate = 1;
    }

    function spawnQte(spec, index, setName, total) {
      if (activeQte) clearQte();
      const focusBonus = (!nodeReview && journey.focusBuff && setName === 'duel') ? 0.08 : 0;
      const alignStart = 0.68 - focusBonus;
      const alignEnd = 1.06 + focusBonus * 0.5;
      const dur = spec.dur || 1140;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mq-ring';
      btn.style.setProperty('--qx', spec.x + '%');
      btn.style.setProperty('--qy', spec.y + '%');
      btn.setAttribute('aria-label', spec.label + '：双环贴合时点击');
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

      player.classList.add('mq-bullet');
      video.playbackRate = 0.28;

      activeQte = {
        spec, index, setName, total, dur, alignStart, alignEnd,
        startMs: performance.now(), alignedChimed: false, earlyCount: 0, el: btn, done: false
      };

      const attempt = ev => {
        ev?.stopPropagation?.();
        if (!activeQte || activeQte.done) return;
        const p = (performance.now() - activeQte.startMs) / activeQte.dur;
        if (p < activeQte.alignStart) {
          // Strict rule: ONLY succeed when outer ring aligns onto inner ring!
          activeQte.earlyCount++;
          sfx('early');
          navigator.vibrate?.(10);
          btn.classList.remove('is-early');
          void btn.offsetWidth;
          btn.classList.add('is-early');
          showStamp('等双环贴合', spec.x, spec.y, 'is-early');
          return;
        }
        resolveQte(true);
      };
      btn.onpointerdown = attempt;

      function tickQte(now) {
        if (!activeQte || activeQte.done) return;
        const p = (now - activeQte.startMs) / activeQte.dur;
        const clamped = Math.min(1.12, Math.max(0, p));
        // Scale contracts from 2.38 down to 0.94 (locking at 1.00 around p=0.88)
        const scale = clamped <= 0.88
          ? 2.38 - (clamped / 0.88) * 1.38
          : 1.0 - ((clamped - 0.88) / 0.24) * 0.08;
        const rot = -34 + clamped * 44;
        btn.style.setProperty('--outer-scale', scale.toFixed(3));
        btn.style.setProperty('--outer-rot', rot.toFixed(1) + 'deg');

        const aligned = p >= activeQte.alignStart && p <= activeQte.alignEnd;
        btn.classList.toggle('is-aligned', aligned);
        if (aligned && !activeQte.alignedChimed) {
          activeQte.alignedChimed = true;
          sfx('align');
          const tag = btn.querySelector('.mq-tag');
          if (tag) tag.textContent = spec.label + ' · 击破';
        }
        if (p > activeQte.alignEnd) {
          resolveQte(false);
          return;
        }
        qteRaf = requestAnimationFrame(tickQte);
      }
      qteRaf = requestAnimationFrame(tickQte);
    }

    function resolveQte(hit) {
      if (!activeQte || activeQte.done) return;
      const q = activeQte;
      q.done = true;
      cancelAnimationFrame(qteRaf);
      qteRaf = 0;
      q.el.remove();
      activeQte = null;
      player.classList.remove('mq-bullet');

      // Record result
      if (q.setName === 'ambush') {
        if (!nodeReview && !replay) { journey.ambushPlayed = true; journey.ambushHit = hit; store(); }
      } else if (q.setName === 'stalk') {
        if (!nodeReview && !replay) { journey.stalkPlayed = true; journey.stalkHit = hit; store(); }
      } else if (q.setName === 'duel') {
        if (nodeReview === 'mask-duel-qte') {
          reviewResults[q.index] = hit;
          renderComboHud(reviewResults, q.total, true);
        } else if (!replay) {
          journey.duelPlayed = true;
          journey.duelResults[q.index] = hit;
          store();
          renderComboHud(journey.duelResults, q.total, true);
        }
      }

      spawnBurst(q.spec.x, q.spec.y, q.spec.angle, hit);
      if (hit) {
        sfx('hit');
        navigator.vibrate?.([18, 24, 36]);
        showStamp(q.spec.stamp || '破锋', q.spec.x, q.spec.y, 'is-hit');
        // Dramatic 65ms hit-stop then surge smoothly into full-speed strike!
        video.playbackRate = 0.08;
        player.classList.remove('mq-punch');
        void player.offsetWidth;
        player.classList.add('mq-punch');
        setTimeout(() => {
          if (!activeQte && video.dataset.liveHold !== '1') {
            video.playbackRate = 1.16;
            setTimeout(() => {
              if (!activeQte && video.dataset.liveHold !== '1') video.playbackRate = 1.0;
            }, 260);
          }
        }, 65);
      } else {
        sfx('miss');
        navigator.vibrate?.([35, 35, 35]);
        showStamp('失机', q.spec.x, q.spec.y, 'is-miss');
        player.classList.remove('mq-miss-shake', 'mq-miss-flash');
        void player.offsetWidth;
        player.classList.add('mq-miss-shake', 'mq-miss-flash');
        setTimeout(() => player.classList.remove('mq-miss-flash'), 420);
        if (video.dataset.liveHold !== '1') video.playbackRate = 1.0;
      }
      updateRail();
    }

    /* ---------- Video, Rail, Transport & State Flow ---------- */
    function syncVideo() {
      const ch = currentChapter();
      if (!ch || !loaded || document.hidden || held || paused || settingsEl.open) {
        if (!activeQte) video.pause();
        return;
      }
      if (!replay && !nodeReview && journey.phase === 'end') {
        video.pause();
        return;
      }
      video.play().catch(() => {});
    }

    function buildPlayableNodes() {
      const nodes = [];
      if (journey.ambushPlayed || journey.path.includes('think')) {
        nodes.push({ after: 'ambush', id: 'mask-ambush-qte', title: '旋身偷袭 · QTE', tag: '偷袭反制', poster: asset('ambush', 'jpg') });
      }
      if (journey.stalkPlayed || journey.path.includes('stalk')) {
        nodes.push({ after: 'stalk', id: 'mask-stalk-qte', title: '背影杀机 · QTE', tag: '背袭反杀', poster: asset('stalk', 'jpg') });
      }
      if (journey.duelPlayed || journey.path.includes('victory') || journey.path.includes('scarred')) {
        nodes.push({ after: 'duel', id: 'mask-duel-qte', title: '白面死斗 · 六段 QTE', tag: '连击 QTE', poster: asset('finisher', 'jpg') });
      }
      return nodes;
    }

    const rail = CineRail.mount(railHost, {
      video,
      chapters: Object.entries(CHAPTERS).map(([id, c]) => ({
        id, title: c.title, duration: chapterDur(id), poster: asset(c.poster, 'jpg'),
        choices: id === 'think'
          ? [{ id: 'stalk', label: '静观其变 · 反杀偷袭' }, { id: 'duel', label: '先发制人 · 正面破局' }]
          : id === 'duel'
            ? [{ id: 'victory', label: '假面碎裂' }, { id: 'scarred', label: '险境脱身' }]
            : []
      })),
      onHold: v => { held = v; syncVideo(); },
      onPlayNode: id => startNodeReview(id),
      onReplay: (id, t) => {
        clearQte();
        nodeReview = '';
        replay = id;
        paused = false;
        choiceShown = false;
        triggeredQte.clear();
        loadClip(id, t);
      },
      onResume: resumeJourney
    });

    const transport = GameTransport.mount(player, {
      canControl: () => !activeQte && !choiceShown && (!!replay || !!nodeReview || journey.phase === 'film'),
      isPaused: () => paused,
      onClosePanel: () => rail.closeTree(),
      onTapPause: () => { if (activeQte) return; paused = !paused; syncVideo(); transport.update(); },
      onHoldStart: () => { if (activeQte) return; paused = false; syncVideo(); },
      onRate: rate => { if (!activeQte) video.playbackRate = rate; }
    });

    function updateRail() {
      const id = currentId();
      const ch = CHAPTERS[id];
      const inChoice = !replay && !nodeReview && id === 'think' && choiceShown;
      const inQteLock = !!activeQte;
      railHost.hidden = false;
      rail.update({
        id,
        duration: chapterDur(id),
        time: Math.min(chapterDur(id), localTime()),
        path: journey.path,
        seen: journey.seen,
        playableNodes: buildPlayableNodes(),
        quiet: inChoice || inQteLock || (!replay && !nodeReview && journey.phase === 'end'),
        locked: inChoice || inQteLock,
        mode: (replay || nodeReview) ? 'replay' : inChoice ? 'decision' : 'film',
        replay: !!(replay || nodeReview)
      });
    }

    function renderThinkChoices() {
      choiceShown = true;
      const group = document.createElement('section');
      group.className = 'mask-choices';
      const q = document.createElement('h2');
      q.textContent = '白影未退，如何破局？';
      group.append(q);
      const list = document.createElement('div');
      list.className = 'mask-choice-list';
      const opts = [
        ['stalk', '静观其变 · 反杀偷袭'],
        ['strike', '先发制人 · 正面破局'],
        ['feint', '沉息蓄势 · 洞察破绽']
      ];
      for (const [act, label] of opts) {
        const b = storyChoice(label);
        b.dataset.maskAct = act;
        list.append(b);
      }
      group.append(list);
      ui.replaceChildren(group);
      updateRail();
    }

    function renderUI() {
      const id = currentId();
      const ch = CHAPTERS[id];
      const showDuelHud = (id === 'duel' && (nodeReview === 'mask-duel-qte' || (!replay && journey.phase === 'film')));
      renderComboHud(nodeReview === 'mask-duel-qte' ? reviewResults : journey.duelResults, QTE_SETS.duel.length, showDuelHud);

      if (!replay && !nodeReview && journey.phase === 'end') {
        const hits = journey.duelResults.filter(Boolean).length;
        const endWrap = document.createElement('section');
        endWrap.className = 'story-ending';
        endWrap.innerHTML = storyEnding(ch.title, 'mask', [['retry-duel', '再战白面 QTE'], ['retry-think', '回到息间决断'], ['restart', '从头重玩']]);
        const stat = document.createElement('p');
        stat.className = 'mask-end-stat';
        stat.textContent = '白面死斗连击命中 ' + hits + ' / ' + QTE_SETS.duel.length + (journey.ambushHit ? ' · 偷袭已化解' : '');
        const inner = endWrap.querySelector('.story-ending') || endWrap;
        inner.querySelector('h2')?.after(stat);
        ui.replaceChildren(inner);
      } else if (!replay && !nodeReview && id === 'think' && choiceShown) {
        renderThinkChoices();
      } else {
        const sub = document.createElement('p');
        sub.className = 'mask-sub';
        sub.textContent = nodeReview ? ('游戏节点重玩 · ' + ch.title) : ch.sub;
        ui.replaceChildren(sub);
      }
      transport.update();
      updateRail();
    }

    function loadClip(id, offset = 0) {
      clearQte();
      const ch = CHAPTERS[id];
      const srcPath = asset(ch.src, 'mp4');
      seekTarget = ch.start + Math.max(0, Math.min(chapterDur(id) - 0.04, offset));
      video.poster = asset(ch.poster, 'jpg');
      if (currentSrc === srcPath && video.readyState >= 2) {
        loaded = true;
        if (Math.abs(video.currentTime - seekTarget) > 0.14) video.currentTime = seekTarget;
        renderUI();
        syncVideo();
      } else {
        loaded = false;
        currentSrc = srcPath;
        video.src = srcPath;
        video.load();
        renderUI();
      }
    }

    function goChapter(id) {
      clearQte();
      replay = '';
      nodeReview = '';
      paused = false;
      choiceShown = false;
      triggeredQte.clear();
      journey.id = id;
      journey.phase = 'film';
      journey.time = 0;
      if (id === 'duel') journey.duelResults = [];
      if (!journey.path.includes(id)) journey.path.push(id);
      journey.seen[id] = journey.seen[id] || 0;
      store();
      loadClip(id, 0);
    }

    function startNodeReview(nodeId) {
      clearQte();
      nodeReview = nodeId;
      paused = false;
      choiceShown = false;
      triggeredQte.clear();
      reviewResults = [];
      if (nodeId === 'mask-ambush-qte') { replay = 'ambush'; loadClip('ambush', 0); }
      else if (nodeId === 'mask-stalk-qte') { replay = 'stalk'; loadClip('stalk', 0); }
      else { replay = 'duel'; loadClip('duel', 0); }
    }

    function resumeJourney() {
      clearQte();
      replay = '';
      nodeReview = '';
      paused = false;
      choiceShown = false;
      triggeredQte.clear();
      loadClip(journey.id, journey.phase === 'end' ? chapterDur(journey.id) - 0.08 : journey.time);
    }

    function checkQtes(t) {
      if (activeQte) return;
      const id = currentId();
      const allowQte = !!nodeReview || !replay || (replay === 'ambush' && journey.ambushPlayed) || (replay === 'stalk' && journey.stalkPlayed) || (replay === 'duel' && journey.duelPlayed);
      if (!allowQte) return;
      const list = QTE_SETS[id];
      if (!list) return;
      for (let i = 0; i < list.length; i++) {
        const key = id + ':' + i;
        if (triggeredQte.has(key)) continue;
        if (t >= list[i].at && t < list[i].at + 0.55) {
          triggeredQte.add(key);
          spawnQte(list[i], i, id, list.length);
          break;
        }
      }
    }

    function onSegmentEnd() {
      const id = currentId();
      if (nodeReview) {
        const hits = nodeReview === 'mask-duel-qte' ? reviewResults.filter(Boolean).length : null;
        window.Theater?.toast?.(hits != null ? ('死斗重玩完成 · 命中 ' + hits + ' / ' + QTE_SETS.duel.length) : '游戏节点体验完成 · 已回当前进度');
        resumeJourney();
        return;
      }
      if (replay) {
        const idx = journey.path.lastIndexOf(replay);
        const nxt = idx >= 0 ? journey.path[idx + 1] : null;
        if (!nxt || nxt === journey.id) { resumeJourney(); return; }
        replay = nxt;
        triggeredQte.clear();
        loadClip(nxt, 0);
        return;
      }
      journey.seen[id] = chapterDur(id);
      journey.time = chapterDur(id);
      if (id === 'confront') { goChapter('ambush'); return; }
      if (id === 'ambush') { journey.ambushPlayed = true; goChapter('think'); return; }
      if (id === 'think') {
        // Never freeze! Smoothly loop the real 10s breathing close-up while player ponders branch choice!
        video.currentTime = CHAPTERS.think.start + 0.35;
        if (!choiceShown) renderThinkChoices();
        video.play().catch(() => {});
        return;
      }
      if (id === 'stalk') { journey.stalkPlayed = true; goChapter('duel'); return; }
      if (id === 'duel') {
        journey.duelPlayed = true;
        const hits = journey.duelResults.filter(Boolean).length;
        const endId = hits >= 4 ? 'victory' : 'scarred';
        journey.outcome = endId;
        goChapter(endId);
        return;
      }
      journey.phase = 'end';
      store();
      video.pause();
      renderUI();
    }

    listen(video, 'loadedmetadata', () => {
      if (Math.abs(video.currentTime - seekTarget) > 0.08) video.currentTime = seekTarget;
    });
    listen(video, 'loadeddata', () => {
      loaded = true;
      if (Math.abs(video.currentTime - seekTarget) > 0.12) video.currentTime = seekTarget;
      transport.update();
      updateRail();
      syncVideo();
    });
    listen(video, 'timeupdate', () => {
      if (!loaded) return;
      const id = currentId();
      const ch = CHAPTERS[id];
      const t = video.currentTime;
      const loc = Math.max(0, t - ch.start);

      // Show live breathing branch choices smoothly 1.2s into protagonist's thinking close-up!
      if (!replay && !nodeReview && id === 'think' && !choiceShown && loc >= 1.2) {
        renderThinkChoices();
      }
      checkQtes(t);

      if (!replay && !nodeReview && journey.phase === 'film') {
        journey.time = Math.min(chapterDur(id), loc);
        journey.seen[id] = Math.max(journey.seen[id] || 0, journey.time);
        if (Date.now() - lastWrite > 700) { lastWrite = Date.now(); store(); }
      }
      if (t >= ch.end - 0.06) {
        onSegmentEnd();
        return;
      }
      updateRail();
    });
    listen(video, 'ended', onSegmentEnd);
    listen(document, 'visibilitychange', () => { syncVideo(); store(); });

    // Spacebar / Enter shortcut for desktop QTE players
    listen(window, 'keydown', e => {
      if (activeQte && (e.code === 'Space' || e.key === 'Enter')) {
        e.preventDefault();
        activeQte.el.onpointerdown?.(e);
      }
    });

    listen(player.querySelector('.mask-exit'), 'click', () => {
      if (nodeReview || replay) { resumeJourney(); return; }
      leave();
      options.onExit?.();
    });

    listen(settingsEl, 'toggle', () => syncVideo());
    listen(player.querySelector('.mask-forget'), 'click', () => {
      localStorage.removeItem(KEY);
      settingsEl.open = false;
      journey = fresh();
      replay = '';
      nodeReview = '';
      choiceShown = false;
      triggeredQte.clear();
      store();
      loadClip('confront', 0);
      window.Theater?.toast?.('已重置《假面破局》进度');
    });

    listen(ui, 'click', e => {
      const act = e.target.closest('button')?.dataset.maskAct || e.target.closest('button')?.dataset.mask;
      if (!act) return;
      if (act === 'stalk') {
        journey.seen.think = chapterDur('think');
        journey.focusBuff = false;
        goChapter('stalk');
      } else if (act === 'strike') {
        journey.seen.think = chapterDur('think');
        journey.focusBuff = false;
        goChapter('duel');
      } else if (act === 'feint') {
        journey.seen.think = chapterDur('think');
        journey.focusBuff = true;
        window.Theater?.toast?.('洞察破绽 · QTE 贴合窗口扩大');
        goChapter('duel');
      } else if (act === 'retry-duel') {
        journey.path = journey.path.filter(k => k !== 'victory' && k !== 'scarred');
        goChapter('duel');
      } else if (act === 'retry-think') {
        journey.path = ['confront', 'ambush', 'think'];
        goChapter('think');
      } else if (act === 'restart') {
        journey = fresh();
        store();
        goChapter('confront');
      }
    });

    teardown = () => {
      store();
      clearQte();
      cancelAnimationFrame(fxRaf);
      abort.abort();
      transport.destroy();
      rail.destroy();
      video.pause();
      video.removeAttribute('src');
      video.load();
      root.replaceChildren();
    };

    loadClip(journey.id, journey.phase === 'end' ? chapterDur(journey.id) - 0.08 : journey.time);
  }

  function leave() {
    const fn = teardown;
    teardown = null;
    fn?.();
  }

  window.MaskGame = { open, leave };
})();

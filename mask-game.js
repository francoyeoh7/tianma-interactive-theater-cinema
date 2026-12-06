(() => {
  'use strict';

  const KEY = 'tm:mask:journey:2';
  const asset = (name, ext) => 'media/mask/' + name + '.' + ext;

  /* Clean 3-act continuous chapter timeline (no fragmented micro-cuts, 1 unified QTE Game Node!) */
  const CHAPTERS = {
    confront: { title: '寒廊决断', vid: 1, start: 0.0,   end: 16.85, poster: 'confront', sub: '冷光尽头，白面人挡住去路。' },
    stalk:    { title: '背影杀机', vid: 1, start: 16.85, end: 20.00, poster: 'stalk',    sub: '白影自右后方悄然逼近——环合即反杀！' },
    duel:     { title: '白面激斗', vid: 2, start: 0.0,   end: 26.80, poster: 'duel',     sub: '拳风相撞，紧盯出招落点，双环贴合即出击！' },
    victory:  { title: '假面碎裂', vid: 2, start: 26.80, end: 30.04, poster: 'victory',  sub: '假面坠地，你独自立于寒光深处。' },
    scarred:  { title: '险境脱身', vid: 2, start: 26.80, end: 30.04, poster: 'finisher', sub: '攻势虽险，你仍强行击退了白面人。' }
  };

  /* All QTE strikes grouped into ONE cohesive combo sequence:
   * - If player took the ambush/stalk branch, the sequence begins seamlessly with the back-ambush QTE at act1 18.65s
   *   and flows straight into all 6 combat strikes on act2 (0.0 -> 26.8s) with ZERO repeated frames!
   * - If player took direct strike / focus branch, it flows straight into the 6 combat strikes on act2!
   */
  const STALK_QTE = [
    { at: 18.65, x: 74, y: 46, label: '回身破袭', stamp: '背袭反杀', angle: 22, dur: 1180 }
  ];
  const DUEL_QTES = [
    { at: 1.02,  x: 49, y: 48, label: '破防直拳',   stamp: '破防', angle: -18, dur: 1120 },
    { at: 3.74,  x: 54, y: 34, label: '下腰避踢',   stamp: '闪避', angle: 16,  dur: 1120 },
    { at: 9.02,  x: 64, y: 40, label: '近身反格',   stamp: '反制', angle: -32, dur: 1080 },
    { at: 12.22, x: 45, y: 48, label: '连环重击',   stamp: '重击', angle: -12, dur: 1060 },
    { at: 17.02, x: 56, y: 56, label: '锁颈顶膝',   stamp: '破骨', angle: 28,  dur: 1080 },
    { at: 21.22, x: 46, y: 35, label: '倒立回旋杀', stamp: '绝杀', angle: -38, dur: 1180 }
  ];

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
      branch: '',         // 'stalk' | 'strike' | 'feint'
      comboPlayed: false, // unlocks the SINGLE unified Hexagon Game Node on CineRail
      stalkHit: false,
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

    /* Dual preloaded <video> buffers for 0ms black-free continuous cut from act1 -> act2 */
    const player = document.createElement('section');
    player.className = 'mask-game';
    player.innerHTML =
      '<video class="mask-v1" playsinline webkit-playsinline preload="auto"></video>' +
      '<video class="mask-v2" playsinline webkit-playsinline preload="auto" hidden></video>' +
      '<div class="mask-vignette" aria-hidden="true"></div>' +
      '<canvas class="mq-fx" aria-hidden="true"></canvas>' +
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

    const v1 = player.querySelector('.mask-v1');
    const v2 = player.querySelector('.mask-v2');
    v1.poster = asset('confront', 'jpg');
    v2.poster = asset('duel', 'jpg');
    v1.src = asset('act1', 'mp4');
    v2.src = asset('act2', 'mp4');
    v1.load();
    v2.load();

    const fxCanvas = player.querySelector('.mq-fx');
    const fxCtx = fxCanvas.getContext('2d');
    const ui = player.querySelector('.mask-ui');
    const mqLayer = player.querySelector('.mq-layer');
    const railHost = player.querySelector('.mask-track');
    const comboHud = player.querySelector('.mask-combo-hud');
    const comboPips = player.querySelector('.mask-combo-pips');
    const settingsEl = player.querySelector('.mask-settings');

    let replay = '';
    let nodeReview = false; // true while replaying the unified QTE combo from the single Hexagon Game Node
    let held = false, paused = false, choiceShown = false, lastWrite = 0;
    let activeQte = null;
    let triggeredQte = new Set();
    let reviewResults = [];
    let particles = [], slashes = [], fxRaf = 0, qteRaf = 0, loopRaf = 0;
    let activeVidNum = 1;
    let pendingSeek = { 1: null, 2: null };

    const currentId = () => replay || journey.id;
    const currentChapter = () => CHAPTERS[currentId()];
    const activeVideo = () => activeVidNum === 2 ? v2 : v1;
    const chapterDur = id => Math.max(0.1, CHAPTERS[id].end - CHAPTERS[id].start);
    const localTime = () => Math.max(0, (activeVideo().currentTime || 0) - currentChapter().start);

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

      slashes = slashes.filter(s => now - s.start < s.dur);
      for (const s of slashes) {
        alive = true;
        const p = (now - s.start) / s.dur;
        const ease = 1 - Math.pow(1 - p, 3);
        const alpha = 1 - p;
        fxCtx.save();
        fxCtx.translate(s.cx, s.cy);
        fxCtx.beginPath();
        fxCtx.arc(0, 0, 36 + ease * (s.success ? 128 : 74), 0, Math.PI * 2);
        fxCtx.strokeStyle = s.success ? `rgba(238, 247, 149, ${(alpha * 0.92).toFixed(3)})` : `rgba(255, 62, 70, ${(alpha * 0.72).toFixed(3)})`;
        fxCtx.lineWidth = (1 - p) * (s.success ? 7 : 4);
        fxCtx.stroke();

        if (s.success) {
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

    /* ---------- Ink-Brush Contracting Ring QTE Engine (Slow-mo forward ONLY, zero replay!) ---------- */
    function clearQte() {
      cancelAnimationFrame(qteRaf);
      qteRaf = 0;
      if (activeQte?.el) activeQte.el.remove();
      activeQte = null;
      player.classList.remove('mq-bullet');
      v1.playbackRate = 1;
      v2.playbackRate = 1;
    }

    function spawnQte(spec, index, setName, total) {
      if (activeQte) clearQte();
      const focusBonus = (!nodeReview && journey.branch === 'feint' && setName === 'duel') ? 0.08 : 0;
      const alignStart = 0.68 - focusBonus;
      const alignEnd = 1.06 + focusBonus * 0.5;
      const dur = spec.dur || 1120;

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

      /* Smooth slow-motion ONLY — never jumps or rewinds the video! */
      const v = activeVideo();
      player.classList.add('mq-bullet');
      v.playbackRate = 0.24;

      activeQte = {
        spec, index, setName, total, dur, alignStart, alignEnd,
        startMs: performance.now(), alignedChimed: false, el: btn, done: false
      };

      btn.onpointerdown = ev => {
        ev?.stopPropagation?.();
        if (!activeQte || activeQte.done) return;
        const p = (performance.now() - activeQte.startMs) / activeQte.dur;
        if (p < activeQte.alignStart) {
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

      function tickQte(now) {
        if (!activeQte || activeQte.done) return;
        const p = (now - activeQte.startMs) / activeQte.dur;
        const clamped = Math.min(1.12, Math.max(0, p));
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

      const v = activeVideo();
      if (q.setName === 'stalk') {
        if (!nodeReview && !replay) { journey.comboPlayed = true; journey.stalkHit = hit; store(); }
      } else if (q.setName === 'duel') {
        if (nodeReview) {
          reviewResults[q.index] = hit;
          renderComboHud(reviewResults, q.total, true);
        } else if (!replay) {
          journey.comboPlayed = true;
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
        /* Brief 60ms impact hit-stop then surge seamlessly forward into protagonist's strike! */
        v.playbackRate = 0.08;
        player.classList.remove('mq-punch');
        void player.offsetWidth;
        player.classList.add('mq-punch');
        setTimeout(() => {
          if (!activeQte) {
            v.playbackRate = 1.15;
            setTimeout(() => { if (!activeQte) v.playbackRate = 1.0; }, 240);
          }
        }, 60);
      } else {
        sfx('miss');
        navigator.vibrate?.([35, 35, 35]);
        showStamp('失机', q.spec.x, q.spec.y, 'is-miss');
        player.classList.remove('mq-miss-shake', 'mq-miss-flash');
        void player.offsetWidth;
        player.classList.add('mq-miss-shake', 'mq-miss-flash');
        setTimeout(() => player.classList.remove('mq-miss-flash'), 420);
        v.playbackRate = 1.0;
      }
      updateRail();
    }

    /* ---------- Dual-Video Continuous Switcher (ZERO repeat, ZERO black cut) ---------- */
    function switchBuffer(vidNum, seekTo, forceSeek = false) {
      const target = vidNum === 2 ? v2 : v1;
      const other = vidNum === 2 ? v1 : v2;
      other.pause();
      other.hidden = true;
      target.hidden = false;
      activeVidNum = vidNum;
      if (seekTo != null && (forceSeek || Math.abs((target.currentTime || 0) - seekTo) > 0.35)) {
        if (target.readyState >= 1) {
          target.currentTime = seekTo;
          pendingSeek[vidNum] = null;
        } else {
          pendingSeek[vidNum] = seekTo;
        }
      }
    }

    function syncVideo() {
      const v = activeVideo();
      if (document.hidden || held || paused || settingsEl.open) {
        if (!activeQte) v.pause();
        return;
      }
      if (!replay && !nodeReview && journey.phase === 'end') {
        v.pause();
        return;
      }
      if (v.paused) v.play().catch(() => {});
    }

    /* ONE unified Hexagon Game Node in CineRail for the entire QTE combo! */
    function buildPlayableNodes() {
      const unlocked = journey.comboPlayed || journey.path.includes('duel') || journey.path.includes('stalk');
      if (!unlocked) return [];
      const anchor = journey.path.includes('duel') ? 'duel' : 'stalk';
      return [{ after: anchor, id: 'mask-combo-qte', title: '白面激斗', tag: '组合 QTE', poster: asset('finisher', 'jpg') }];
    }

    const rail = CineRail.mount(railHost, {
      video: v1,
      chapters: Object.entries(CHAPTERS).map(([id, c]) => ({
        id, title: c.title, duration: chapterDur(id), poster: asset(c.poster, 'jpg'),
        choices: id === 'confront'
          ? [{ id: 'stalk', label: '顺势诱敌 · 反制背袭' }, { id: 'duel', label: '先发制人 · 正面破局' }]
          : id === 'duel'
            ? [{ id: 'victory', label: '假面碎裂' }, { id: 'scarred', label: '险境脱身' }]
            : []
      })),
      onHold: v => { held = v; syncVideo(); },
      onPlayNode: () => startComboReview(),
      onReplay: (id, t) => {
        clearQte();
        nodeReview = false;
        replay = id;
        paused = false;
        choiceShown = false;
        triggeredQte.clear();
        const ch = CHAPTERS[id];
        switchBuffer(ch.vid, ch.start + Math.max(0, Math.min(chapterDur(id) - 0.04, t)), true);
        renderUI();
        syncVideo();
      },
      onResume: resumeJourney
    });

    const transport = GameTransport.mount(player, {
      canControl: () => !activeQte && !choiceShown && (!!replay || nodeReview || journey.phase === 'film'),
      isPaused: () => paused,
      onClosePanel: () => rail.closeTree(),
      onTapPause: () => { if (activeQte) return; paused = !paused; syncVideo(); transport.update(); },
      onHoldStart: () => { if (activeQte) return; paused = false; syncVideo(); },
      onRate: rate => { if (!activeQte) activeVideo().playbackRate = rate; }
    });

    function updateRail() {
      const id = currentId();
      const inChoice = !replay && !nodeReview && id === 'confront' && choiceShown;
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
      for (const [act, label] of [
        ['stalk', '顺势诱敌 · 反制背袭'],
        ['strike', '先发制人 · 正面破局'],
        ['feint', '沉息蓄势 · 洞察破绽']
      ]) {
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
      const showDuelHud = id === 'duel' && (nodeReview || (!replay && journey.phase === 'film'));
      renderComboHud(nodeReview ? reviewResults : journey.duelResults, DUEL_QTES.length, showDuelHud);

      if (!replay && !nodeReview && journey.phase === 'end') {
        const hits = journey.duelResults.filter(Boolean).length;
        const endWrap = document.createElement('section');
        endWrap.className = 'story-ending';
        endWrap.innerHTML = storyEnding(ch.title, 'mask', [['retry-combo', '重战组合 QTE'], ['retry-think', '回到寒廊决断'], ['restart', '从头重玩']]);
        const stat = document.createElement('p');
        stat.className = 'mask-end-stat';
        stat.textContent = '白面激斗连击命中 ' + hits + ' / ' + DUEL_QTES.length + (journey.stalkHit ? ' · 背袭已反杀' : '');
        const inner = endWrap.querySelector('.story-ending') || endWrap;
        inner.querySelector('h2')?.after(stat);
        ui.replaceChildren(inner);
      } else if (!replay && !nodeReview && id === 'confront' && choiceShown) {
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

    /* Seamless chapter transition: NEVER re-seeks backward if staying on the same continuous video! */
    function enterChapter(id, { seek = false } = {}) {
      clearQte();
      replay = '';
      nodeReview = false;
      paused = false;
      choiceShown = false;
      triggeredQte.clear();
      const prevVid = activeVidNum;
      const ch = CHAPTERS[id];
      journey.id = id;
      journey.phase = 'film';
      journey.time = 0;
      if (id === 'duel') journey.duelResults = [];
      if (!journey.path.includes(id)) journey.path.push(id);
      journey.seen[id] = journey.seen[id] || 0;
      store();

      const sameVideoContinuous = !seek && prevVid === ch.vid && activeVideo().currentTime >= ch.start - 0.5 && activeVideo().currentTime < ch.end - 0.3;
      if (!sameVideoContinuous) {
        switchBuffer(ch.vid, ch.start, true);
      }
      renderUI();
      syncVideo();
    }

    /* Single unified Hexagon Game Node review: replays the entire QTE combo smoothly! */
    function startComboReview() {
      clearQte();
      nodeReview = true;
      paused = false;
      choiceShown = false;
      triggeredQte.clear();
      reviewResults = [];
      const startFromStalk = journey.path.includes('stalk');
      replay = startFromStalk ? 'stalk' : 'duel';
      const ch = CHAPTERS[replay];
      switchBuffer(ch.vid, ch.start, true);
      renderUI();
      syncVideo();
    }

    function resumeJourney() {
      clearQte();
      replay = '';
      nodeReview = false;
      paused = false;
      choiceShown = false;
      triggeredQte.clear();
      const ch = CHAPTERS[journey.id];
      const off = journey.phase === 'end' ? chapterDur(journey.id) - 0.08 : journey.time;
      switchBuffer(ch.vid, ch.start + off, true);
      renderUI();
      syncVideo();
    }

    function handleSegmentEnd() {
      const id = currentId();
      if (nodeReview) {
        if (id === 'stalk') {
          // Seamlessly flow from back-ambush QTE straight into the 6-hit duel QTE with 0ms cut!
          replay = 'duel';
          triggeredQte.clear();
          switchBuffer(2, 0, true);
          renderUI();
          syncVideo();
          return;
        }
        const hits = reviewResults.filter(Boolean).length;
        window.Theater?.toast?.('组合 QTE 重玩完成 · 命中 ' + hits + ' / ' + DUEL_QTES.length);
        resumeJourney();
        return;
      }
      if (replay) {
        const idx = journey.path.lastIndexOf(replay);
        const nxt = idx >= 0 ? journey.path[idx + 1] : null;
        if (!nxt || nxt === journey.id) { resumeJourney(); return; }
        const prevVid = CHAPTERS[replay].vid;
        replay = nxt;
        triggeredQte.clear();
        const ch = CHAPTERS[nxt];
        if (prevVid !== ch.vid) switchBuffer(ch.vid, ch.start, true);
        renderUI();
        syncVideo();
        return;
      }

      journey.seen[id] = chapterDur(id);
      journey.time = chapterDur(id);
      if (id === 'confront') {
        // Player still pondering branch during protagonist close-up: keep breathing close-up alive smoothly!
        v1.currentTime = 6.45;
        if (!choiceShown) renderThinkChoices();
        v1.play().catch(() => {});
        return;
      }
      if (id === 'stalk') {
        journey.comboPlayed = true;
        enterChapter('duel', { seek: true }); // 0ms instant switch to preloaded act2.mp4!
        return;
      }
      if (id === 'duel') {
        journey.comboPlayed = true;
        const hits = journey.duelResults.filter(Boolean).length;
        const endId = hits >= 4 ? 'victory' : 'scarred';
        journey.outcome = endId;
        // Seamless continuous flow on v2 from 26.80s -> 30.04s — ZERO seek, ZERO repeat!
        enterChapter(endId, { seek: false });
        return;
      }
      journey.phase = 'end';
      store();
      activeVideo().pause();
      renderUI();
    }

    /* 60fps monotonic frame clock for pinpoint QTE spawns and zero-repeat continuity */
    function frameTick() {
      loopRaf = requestAnimationFrame(frameTick);
      const v = activeVideo();
      if (!v || v.readyState < 2 || document.hidden) return;
      const id = currentId();
      const ch = CHAPTERS[id];
      const t = v.currentTime;
      const loc = Math.max(0, t - ch.start);

      // Update confront subtitle naturally as act1 plays continuously (0-6s confront -> 6-16.8s think close-up)
      if (!replay && !nodeReview && id === 'confront') {
        if (!choiceShown && t >= 7.1) {
          renderThinkChoices();
        } else if (!choiceShown && t >= 5.1) {
          const sub = ui.querySelector('.mask-sub');
          if (sub && sub.textContent !== '白袖旋身退入暗影，呼吸未定。') sub.textContent = '白袖旋身退入暗影，呼吸未定。';
        }
      }

      // Trigger QTEs strictly forward — NEVER repeats!
      if (!activeQte && !paused && !held) {
        const allowQte = nodeReview || !replay || (replay === 'stalk' || replay === 'duel');
        const list = allowQte ? (id === 'stalk' ? STALK_QTE : id === 'duel' ? DUEL_QTES : null) : null;
        if (list) {
          for (let i = 0; i < list.length; i++) {
            const key = id + ':' + i;
            if (triggeredQte.has(key)) continue;
            if (t >= list[i].at && t < list[i].at + 0.45) {
              triggeredQte.add(key);
              spawnQte(list[i], i, id, list.length);
              break;
            }
          }
        }
      }

      if (!replay && !nodeReview && journey.phase === 'film') {
        journey.time = Math.min(chapterDur(id), loc);
        journey.seen[id] = Math.max(journey.seen[id] || 0, journey.time);
        if (Date.now() - lastWrite > 700) { lastWrite = Date.now(); store(); }
      }
      if (t >= ch.end - 0.05) {
        handleSegmentEnd();
        return;
      }
      updateRail();
    }

    for (const [num, vid] of [[1, v1], [2, v2]]) {
      listen(vid, 'loadedmetadata', () => {
        if (pendingSeek[num] != null) {
          vid.currentTime = pendingSeek[num];
          pendingSeek[num] = null;
        }
      });
      listen(vid, 'canplay', () => {
        if (num === activeVidNum) syncVideo();
      });
      listen(vid, 'ended', () => {
        if (num === activeVidNum) handleSegmentEnd();
      });
    }

    listen(document, 'visibilitychange', () => { syncVideo(); store(); });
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
      nodeReview = false;
      choiceShown = false;
      triggeredQte.clear();
      store();
      switchBuffer(1, 0, true);
      renderUI();
      syncVideo();
      window.Theater?.toast?.('已重置《假面破局》进度');
    });

    listen(ui, 'click', e => {
      const act = e.target.closest('button')?.dataset.maskAct || e.target.closest('button')?.dataset.mask;
      if (!act) return;
      if (act === 'stalk') {
        journey.seen.confront = chapterDur('confront');
        journey.branch = 'stalk';
        // Continuous forward jump into the stalking tail (16.85s) — NEVER repeats earlier frames!
        enterChapter('stalk', { seek: v1.currentTime < 16.4 });
      } else if (act === 'strike') {
        journey.seen.confront = chapterDur('confront');
        journey.branch = 'strike';
        enterChapter('duel', { seek: true });
      } else if (act === 'feint') {
        journey.seen.confront = chapterDur('confront');
        journey.branch = 'feint';
        window.Theater?.toast?.('洞察破绽 · QTE 贴合窗口扩大');
        enterChapter('duel', { seek: true });
      } else if (act === 'retry-combo') {
        startComboReview();
      } else if (act === 'retry-think') {
        journey.path = ['confront'];
        journey.id = 'confront';
        journey.phase = 'film';
        journey.time = 6.5;
        choiceShown = false;
        triggeredQte.clear();
        store();
        switchBuffer(1, 6.5, true);
        renderUI();
        syncVideo();
      } else if (act === 'restart') {
        journey = fresh();
        store();
        switchBuffer(1, 0, true);
        renderUI();
        syncVideo();
      }
    });

    teardown = () => {
      store();
      clearQte();
      cancelAnimationFrame(fxRaf);
      cancelAnimationFrame(loopRaf);
      abort.abort();
      transport.destroy();
      rail.destroy();
      for (const v of [v1, v2]) {
        v.pause();
        v.removeAttribute('src');
        v.load();
      }
      root.replaceChildren();
    };

    const startCh = CHAPTERS[journey.id];
    const startOff = journey.phase === 'end' ? chapterDur(journey.id) - 0.08 : journey.time;
    switchBuffer(startCh.vid, startCh.start + startOff, true);
    renderUI();
    syncVideo();
    loopRaf = requestAnimationFrame(frameTick);
  }

  function leave() {
    const fn = teardown;
    teardown = null;
    fn?.();
  }

  window.MaskGame = { open, leave };
})();

(() => {
  'use strict';

  const KEY = 'tm:mask:journey:3';
  const asset = (name, ext) => 'media/mask/' + name + '.' + ext;

  /* Complete 5-Act story graph:
   * Act 0: prologue (animated volumetric blue-corridor intro CG, 5.5s -> Branch 1)
   * Act 1b (optional): ally_intro (ally.mp4 0 -> 13.8s, partner Lin Lan breaking through warehouse)
   * Act 1: confront (act1.mp4 0 -> 16.85s, corridor standoff + 10.8s real breathing close-up -> Branch 2)
   * Act 2: stalk (act1.mp4 16.85 -> 20.0s, ambush QTE) + duel (act2.mp4 0 -> 26.8s, 6-hit combat QTE) -> 1 unified Hexagon Game Node!
   * Act 3: aftermath (act2.mp4 26.8 -> 30.04s, mask shattered + LiveHold breathing -> Branch 3)
   * Endings: end_reunion (ally.mp4 14.0 -> 30.0s), end_truth (animated CG), end_seal (animated CG)
   */
  const CHAPTERS = {
    prologue:    { title: '七号中继站', kind: 'cg',    dur: 5.4,   poster: 'confront', sub: '深夜两点，七号地下中继站彻底失联。' },
    ally_intro:  { title: '西仓突围',   kind: 'video', src: 'ally', start: 0.0,   end: 13.80, poster: 'ally',     sub: '西侧仓库火拼已起，搭档林岚正在为你牵制伏兵。' },
    confront:    { title: '寒廊决断',   kind: 'video', src: 'act1', start: 0.0,   end: 16.85, poster: 'confront', sub: '冷光尽头，白面首领挡住了唯一出口。' },
    stalk:       { title: '背影杀机',   kind: 'video', src: 'act1', start: 16.85, end: 20.00, poster: 'stalk',    sub: '脚步声从右后方悄然逼近，双环贴合即反制！' },
    duel:        { title: '白面激斗',   kind: 'video', src: 'act2', start: 0.0,   end: 26.80, poster: 'duel',     sub: '拳风相撞，紧盯进攻落点，双环贴合再出手！' },
    aftermath:   { title: '假面坠地',   kind: 'video', src: 'act2', start: 26.80, end: 30.04, poster: 'victory',  sub: '假面碎裂落地，自毁警报骤然响起。' },
    end_reunion: { title: '双刃破晓',   kind: 'video', src: 'ally', start: 14.00, end: 30.00, poster: 'ally-end', sub: '林岚凌空跃过管道击倒重甲白面，你们在寒光中顺利汇合。', ending: true },
    end_truth:   { title: '幕后真容',   kind: 'cg',    dur: 6.0,   poster: 'victory',  sub: '你拾起加密芯片，碎裂假面背后浮现出熟悉的编号。', ending: true },
    end_seal:    { title: '孤廊封存',   kind: 'cg',    dur: 6.0,   poster: 'finisher', sub: '重型闸门轰然落下，你将密钥与白面一同封死在七号站。', ending: true }
  };

  /* Pre-strike wind-up timestamps (measured directly from v1/v2 frame sheets):
   * Slow-mo occurs RIGHT BEFORE the strike; the instant player presses, video snaps back to 1.0x as protagonist strikes!
   */
  const STALK_QTE = [
    { at: 18.05, x: 74, y: 46, label: '回身破袭', stamp: '背袭反杀', angle: 22, dur: 1220 }
  ];
  const DUEL_QTES = [
    { at: 0.35,  x: 49, y: 48, label: '破防直拳',   stamp: '破防', angle: -18, dur: 1220 },
    { at: 3.05,  x: 54, y: 34, label: '下腰避踢',   stamp: '闪避', angle: 16,  dur: 1220 },
    { at: 8.45,  x: 64, y: 40, label: '近身反格',   stamp: '反制', angle: -32, dur: 1180 },
    { at: 11.65, x: 45, y: 48, label: '连环重击',   stamp: '重击', angle: -12, dur: 1180 },
    { at: 15.45, x: 56, y: 56, label: '锁颈顶膝',   stamp: '破骨', angle: 28,  dur: 1180 },
    { at: 20.15, x: 46, y: 35, label: '倒立回旋杀', stamp: '绝杀', angle: -38, dur: 1250 }
  ];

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
      } else if (kind === 'early') {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(240, now); o.frequency.exponentialRampToValueAtTime(160, now + 0.07);
        g.gain.setValueAtTime(0.035, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.09);
      } else if (kind === 'miss') {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(125, now); o.frequency.exponentialRampToValueAtTime(52, now + 0.26);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.29);
      }
    } catch {}
  }

  let teardown = null;

  function open(root, options = {}) {
    leave();
    const fresh = () => ({
      id: 'prologue',
      phase: 'film',      // 'film' | 'gate' | 'end'
      time: 0,
      path: ['prologue'],
      seen: { prologue: 0 },
      branch: '',         // 'stalk' | 'strike' | 'feint'
      comboPlayed: false,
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

    const player = document.createElement('section');
    player.className = 'mask-game';
    player.innerHTML =
      '<canvas class="mask-cg" aria-hidden="true" hidden></canvas>' +
      '<video class="mask-va" playsinline webkit-playsinline preload="auto"></video>' +
      '<video class="mask-vb" playsinline webkit-playsinline preload="none" hidden></video>' +
      '<div class="mask-vignette" aria-hidden="true"></div>' +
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

    const cgCanvas = player.querySelector('.mask-cg');
    const cgCtx = cgCanvas.getContext('2d');
    const va = player.querySelector('.mask-va');
    const vb = player.querySelector('.mask-vb');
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

    /* Dual-platform tactile haptics (Android vibrate + iOS 17.4+ native Taptic Engine switch) */
    function haptic(kind, fromGesture = false) {
      try {
        if (navigator.vibrate) {
          if (kind === 'hit') navigator.vibrate([30, 18, 60]);
          else if (kind === 'align') navigator.vibrate(12);
          else if (kind === 'early') navigator.vibrate([14, 22, 14]);
          else if (kind === 'miss') navigator.vibrate([45, 35, 45]);
          else navigator.vibrate(14);
        }
        if (fromGesture && hapticLabel) {
          hapticLabel.click();
          if (kind === 'hit') setTimeout(() => hapticLabel.click(), 45);
        }
      } catch {}
    }

    /* Two reusable video slots: activeSlot plays current MP4, standbySlot preloads ONLY AFTER active buffers! */
    const slots = [
      { el: va, srcKey: '', pendingSeek: null },
      { el: vb, srcKey: '', pendingSeek: null }
    ];
    let activeSlotIdx = 0;
    const activeSlot = () => slots[activeSlotIdx];
    const standbySlot = () => slots[1 - activeSlotIdx];

    let replay = '';
    let nodeReview = false;
    let held = false, paused = false, choiceShown = false, lastWrite = 0;
    let cgTime = 0, lastFrameMs = 0;
    let activeQte = null;
    let triggeredQte = new Set();
    let reviewResults = [];
    let particles = [], slashes = [], fxRaf = 0, qteRaf = 0, loopRaf = 0;

    const currentId = () => replay || journey.id;
    const currentChapter = () => CHAPTERS[currentId()];
    const chapterDur = id => CHAPTERS[id].kind === 'cg' ? CHAPTERS[id].dur : Math.max(0.1, CHAPTERS[id].end - CHAPTERS[id].start);
    const localTime = () => {
      const ch = currentChapter();
      if (ch.kind === 'cg') return Math.min(ch.dur, cgTime);
      return Math.max(0, (activeSlot().el.currentTime || 0) - ch.start);
    };

    /* Preload poster images for atmospheric CG renderer */
    const cgImgs = {};
    for (const k of ['confront', 'victory', 'finisher', 'ally-end']) {
      const img = new Image();
      img.src = asset(k, 'jpg');
      cgImgs[k] = img;
    }

    /* ---------- Atmospheric Cold-Blue / Crimson Animated Cinema CG Renderer ---------- */
    const dust = Array.from({ length: 46 }, () => ({
      x: Math.random(), y: Math.random(),
      r: 0.8 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.008 - Math.random() * 0.018,
      a: 0.18 + Math.random() * 0.55
    }));

    function drawCgScene(nowSec, id) {
      const r = GameViewport.rect(player);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(2, Math.round(r.width * dpr)), ch = Math.max(2, Math.round(r.height * dpr));
      if (cgCanvas.width !== cw || cgCanvas.height !== ch) { cgCanvas.width = cw; cgCanvas.height = ch; }
      cgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = r.width, h = r.height;

      cgCtx.fillStyle = '#04080f';
      cgCtx.fillRect(0, 0, w, h);

      if (id === 'prologue') {
        /* Original animated industrial corridor perspective + tactical 7-station radar (no repeated act1 image) */
        const bgGrad = cgCtx.createRadialGradient(w * 0.42, h * 0.44, 18, w * 0.42, h * 0.44, Math.max(w, h) * 0.72);
        bgGrad.addColorStop(0, '#0e2238');
        bgGrad.addColorStop(0.55, '#07111e');
        bgGrad.addColorStop(1, '#03060c');
        cgCtx.fillStyle = bgGrad;
        cgCtx.fillRect(0, 0, w, h);

        // Perspective corridor frames slowly drifting forward
        const cx = w * 0.38 + Math.sin(nowSec * 0.4) * 10;
        const cy = h * 0.48 + Math.cos(nowSec * 0.35) * 6;
        cgCtx.strokeStyle = 'rgba(130, 206, 255, 0.16)';
        cgCtx.lineWidth = 1.2;
        for (let k = 0; k < 6; k++) {
          const z = ((k / 6 + nowSec * 0.08) % 1);
          const rw = w * (0.14 + z * 0.95);
          const rh = h * (0.16 + z * 0.92);
          cgCtx.globalAlpha = Math.sin(z * Math.PI) * 0.42;
          cgCtx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
        }
        cgCtx.globalAlpha = 1;

        // Tactical station radar ping on left-center
        const rx = w * 0.34, ry = h * 0.50;
        for (let r = 1; r <= 3; r++) {
          cgCtx.beginPath();
          cgCtx.arc(rx, ry, r * 34, 0, Math.PI * 2);
          cgCtx.strokeStyle = 'rgba(142, 214, 255, 0.16)';
          cgCtx.lineWidth = 1;
          cgCtx.stroke();
        }
        const ping = (nowSec * 0.7) % 1;
        cgCtx.beginPath();
        cgCtx.arc(rx, ry, 14 + ping * 102, 0, Math.PI * 2);
        cgCtx.strokeStyle = `rgba(235, 76, 86, ${((1 - ping) * 0.55).toFixed(2)})`;
        cgCtx.lineWidth = 2;
        cgCtx.stroke();
      } else {
        /* Slow breathing Ken Burns parallax on matching epilogue still */
        const imgKey = id === 'end_truth' ? 'victory' : 'finisher';
        const img = cgImgs[imgKey];
        if (img && img.naturalWidth) {
          const scale = 1.05 + Math.sin(nowSec * 0.42) * 0.025 + Math.min(0.05, cgTime * 0.008);
          const dx = Math.sin(nowSec * 0.35) * 8;
          const dy = Math.cos(nowSec * 0.28) * 5;
          const vr = img.naturalWidth / img.naturalHeight, cr = w / h;
          let dw = w * scale, dh = h * scale;
          if (vr > cr) dw = dh * vr; else dh = dw / vr;
          cgCtx.save();
          cgCtx.globalAlpha = 0.68;
          cgCtx.filter = id === 'end_seal' ? 'contrast(1.15) saturate(0.75)' : 'contrast(1.08) saturate(0.92)';
          cgCtx.drawImage(img, (w - dw) / 2 + dx, (h - dh) / 2 + dy, dw, dh);
          cgCtx.restore();
        }
      }

      /* Sweeping cold-blue (or crimson lockdown) volumetric searchlights */
      const beamColor = id === 'end_seal' ? '220, 46, 54' : '110, 198, 255';
      for (let i = 0; i < 3; i++) {
        const baseAngle = -0.35 + i * 0.34 + Math.sin(nowSec * (0.45 + i * 0.17) + i * 2) * 0.14;
        const ox = w * (0.2 + i * 0.3);
        cgCtx.save();
        cgCtx.translate(ox, -20);
        cgCtx.rotate(baseAngle);
        const grad = cgCtx.createLinearGradient(0, 0, 0, h * 1.25);
        grad.addColorStop(0, `rgba(${beamColor}, 0.26)`);
        grad.addColorStop(0.55, `rgba(${beamColor}, 0.08)`);
        grad.addColorStop(1, `rgba(${beamColor}, 0)`);
        cgCtx.fillStyle = grad;
        cgCtx.beginPath();
        cgCtx.moveTo(-26, 0);
        cgCtx.lineTo(26, 0);
        cgCtx.lineTo(140, h * 1.25);
        cgCtx.lineTo(-140, h * 1.25);
        cgCtx.closePath();
        cgCtx.fill();
        cgCtx.restore();
      }

      /* Tactical decrypt scanline / radar pulse for prologue & end_truth */
      if (id === 'prologue' || id === 'end_truth') {
        const sy = ((nowSec * 90) % (h + 60)) - 30;
        const sg = cgCtx.createLinearGradient(0, sy - 24, 0, sy + 24);
        sg.addColorStop(0, 'rgba(130, 215, 255, 0)');
        sg.addColorStop(0.5, 'rgba(180, 232, 255, 0.14)');
        sg.addColorStop(1, 'rgba(130, 215, 255, 0)');
        cgCtx.fillStyle = sg;
        cgCtx.fillRect(0, sy - 24, w, 48);
      }

      /* Floating illuminated dust / ember motes */
      for (const pt of dust) {
        pt.x = (pt.x + pt.vx * 0.016 + 1) % 1;
        pt.y = (pt.y + pt.vy * 0.016 + 1) % 1;
        cgCtx.fillStyle = id === 'end_seal'
          ? `rgba(255, 168, 120, ${pt.a.toFixed(2)})`
          : `rgba(205, 236, 255, ${pt.a.toFixed(2)})`;
        cgCtx.beginPath();
        cgCtx.arc(pt.x * w, pt.y * h, pt.r, 0, Math.PI * 2);
        cgCtx.fill();
      }
    }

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

    /* ---------- Ink-Brush QTE Engine (Muted 0.58x Pre-Strike Slow-Mo -> Instant 1.0x Strike!) ---------- */
    function restoreAudioRate() {
      for (const s of slots) {
        s.el.playbackRate = 1.0;
        s.el.volume = 1.0;
        s.el.muted = false;
      }
    }

    function clearQte() {
      cancelAnimationFrame(qteRaf);
      qteRaf = 0;
      if (activeQte?.el) activeQte.el.remove();
      activeQte = null;
      player.classList.remove('mq-bullet');
      restoreAudioRate();
    }

    function spawnQte(spec, index, setName, total) {
      if (activeQte) clearQte();
      const focusBonus = (!nodeReview && journey.branch === 'feint' && setName === 'duel') ? 0.08 : 0;
      const alignStart = 0.54 - focusBonus;
      const alignEnd = 1.08 + focusBonus * 0.5;
      const dur = spec.dur || 1180;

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

      /* Pre-strike smooth 0.58x slow-mo with muted video track -> ZERO distorted stretched audio! */
      const v = activeSlot().el;
      player.classList.add('mq-bullet');
      v.muted = true;
      v.playbackRate = 0.58;

      activeQte = {
        spec, index, setName, total, dur, alignStart, alignEnd,
        startMs: performance.now(), alignedChimed: false, el: btn, done: false
      };

      btn.onpointerdown = ev => {
        ev?.stopPropagation?.();
        if (!activeQte || activeQte.done) return;
        const p = (performance.now() - activeQte.startMs) / activeQte.dur;
        if (p < 0.14) return; // tiny 160ms accidental-touch debounce only
        const perfect = p >= activeQte.alignStart;
        resolveQte(true, true, perfect);
      };

      function tickQte(now) {
        if (!activeQte || activeQte.done) return;
        const p = (now - activeQte.startMs) / activeQte.dur;
        const clamped = Math.min(1.12, Math.max(0, p));
        const scale = clamped <= 0.84
          ? 2.35 - (clamped / 0.84) * 1.35
          : 1.0 - ((clamped - 0.84) / 0.28) * 0.08;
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
          if (tag) tag.textContent = '贴合点击';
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

      /* Immediately resume full normal speed & crisp clean audio as protagonist strikes! */
      const v = activeSlot().el;
      v.playbackRate = 1.0;
      v.volume = 1.0;
      v.muted = false;
      if (v.paused) v.play().catch(() => {});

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

    /* ---------- Smart Sequential Video Buffer Management (ZERO bandwidth contention!) ---------- */
    function warmStandby(srcKey) {
      if (!srcKey) return;
      const st = standbySlot();
      if (st.srcKey === srcKey) return;
      st.srcKey = srcKey;
      st.pendingSeek = null;
      st.el.preload = 'auto';
      st.el.src = asset(srcKey, 'mp4');
      st.el.load();
    }

    function activateMedia(ch, seekTo, forceSeek = false) {
      window.LiveHold?.release(va);
      window.LiveHold?.release(vb);
      if (ch.kind === 'cg') {
        va.pause(); vb.pause();
        va.hidden = true; vb.hidden = true;
        cgCanvas.hidden = false;
        bufSpinner.hidden = true;
        cgTime = Math.max(0, Math.min(ch.dur, seekTo || 0));
        return;
      }

      cgCanvas.hidden = true;
      const srcKey = ch.src;
      const cur = activeSlot();
      const other = standbySlot();

      // Reuse already-active slot if same video!
      if (cur.srcKey === srcKey) {
        other.el.pause();
        other.el.hidden = true;
        cur.el.hidden = false;
        if (seekTo != null && (forceSeek || Math.abs((cur.el.currentTime || 0) - seekTo) > 0.45)) {
          if (cur.el.readyState >= 1) { cur.el.currentTime = seekTo; cur.pendingSeek = null; }
          else cur.pendingSeek = seekTo;
        }
        return;
      }

      // Swap cleanly to standby if standby already holds srcKey (0ms instant switch!)
      if (other.srcKey === srcKey) {
        cur.el.pause();
        cur.el.hidden = true;
        activeSlotIdx = 1 - activeSlotIdx;
        const nowActive = activeSlot();
        nowActive.el.hidden = false;
        if (seekTo != null) {
          if (nowActive.el.readyState >= 1) { nowActive.el.currentTime = seekTo; nowActive.pendingSeek = null; }
          else nowActive.pendingSeek = seekTo;
        }
        return;
      }

      // Load fresh into active slot
      other.el.pause();
      other.el.hidden = true;
      cur.el.hidden = false;
      cur.srcKey = srcKey;
      cur.pendingSeek = seekTo ?? 0;
      cur.el.poster = asset(ch.poster, 'jpg');
      cur.el.preload = 'auto';
      cur.el.src = asset(srcKey, 'mp4');
      cur.el.load();
    }

    function syncVideo() {
      const ch = currentChapter();
      if (ch.kind === 'cg') { bufSpinner.hidden = true; return; }
      const v = activeSlot().el;
      if (document.hidden || held || paused || settingsEl.open) {
        if (!activeQte) v.pause();
        return;
      }
      if (!replay && !nodeReview && journey.phase === 'gate') {
        v.pause();
        v.classList.add('lh-breathing');
        return;
      }
      v.classList.remove('lh-breathing');
      if (!replay && !nodeReview && journey.phase === 'end') {
        v.pause();
        return;
      }
      if (v.paused) v.play().catch(() => {});
    }

    /* ONE unified Hexagon Game Node in CineRail for the entire QTE combo */
    function buildPlayableNodes() {
      const unlocked = journey.comboPlayed || journey.path.includes('duel') || journey.path.includes('stalk');
      if (!unlocked) return [];
      const anchor = journey.path.includes('duel') ? 'duel' : 'stalk';
      return [{ after: anchor, id: 'mask-combo-qte', title: '白面激斗', tag: '组合 QTE', poster: asset('finisher', 'jpg') }];
    }

    const rail = CineRail.mount(railHost, {
      video: va,
      chapters: Object.entries(CHAPTERS).map(([id, c]) => ({
        id, title: c.title, duration: chapterDur(id), poster: asset(c.poster, 'jpg'),
        choices: id === 'prologue'
          ? [{ id: 'confront', label: '孤身深入主廊' }, { id: 'ally_intro', label: '先看林岚战况' }]
          : id === 'confront'
            ? [{ id: 'stalk', label: '诱敌背后偷袭' }, { id: 'duel', label: '正面先发强攻' }]
            : id === 'aftermath'
              ? [{ id: 'end_reunion', label: '接应林岚突围' }, { id: 'end_truth', label: '摘下面具追查' }, { id: 'end_seal', label: '封锁闸门断后' }]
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
        activateMedia(ch, (ch.start || 0) + Math.max(0, Math.min(chapterDur(id) - 0.04, t)), true);
        renderUI();
        syncVideo();
      },
      onResume: resumeJourney
    });

    const transport = GameTransport.mount(player, {
      canControl: () => !activeQte && !choiceShown && currentChapter().kind === 'video' && (!!replay || nodeReview || journey.phase === 'film'),
      isPaused: () => paused,
      onClosePanel: () => rail.closeTree(),
      onTapPause: () => { if (activeQte) return; paused = !paused; syncVideo(); transport.update(); },
      onHoldStart: () => { if (activeQte) return; paused = false; syncVideo(); },
      onRate: rate => { if (!activeQte) activeSlot().el.playbackRate = rate; }
    });

    function updateRail() {
      const id = currentId();
      const inChoice = !replay && !nodeReview && (journey.phase === 'gate' || choiceShown);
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

    function renderChoiceGroup(prompt, items) {
      choiceShown = true;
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

    function renderUI() {
      const id = currentId();
      const ch = CHAPTERS[id];
      const showDuelHud = id === 'duel' && (nodeReview || (!replay && journey.phase === 'film'));
      renderComboHud(nodeReview ? reviewResults : journey.duelResults, DUEL_QTES.length, showDuelHud);

      if (!replay && !nodeReview && journey.phase === 'end') {
        const hits = journey.duelResults.filter(Boolean).length;
        const endWrap = document.createElement('section');
        endWrap.className = 'story-ending';
        endWrap.innerHTML = storyEnding(ch.title, 'mask', [['retry-combo', '重战组合动作'], ['retry-aftermath', '回到终局抉择'], ['restart', '从头开始']]);
        const stat = document.createElement('p');
        stat.className = 'mask-end-stat';
        stat.textContent = '白面激斗命中 ' + hits + ' / ' + DUEL_QTES.length + (journey.stalkHit ? '　背袭已反杀' : '');
        const inner = endWrap.querySelector('.story-ending') || endWrap;
        inner.querySelector('h2')?.after(stat);
        ui.replaceChildren(inner);
      } else if (!replay && !nodeReview && id === 'prologue' && choiceShown) {
        renderChoiceGroup('警报同时响起，先去哪里？', [
          ['go-confront', '孤身深入主廊'],
          ['go-ally', '先看林岚战况']
        ]);
      } else if (!replay && !nodeReview && id === 'confront' && choiceShown) {
        renderChoiceGroup('白影未退，如何破局？', [
          ['stalk', '诱敌背后偷袭'],
          ['strike', '正面先发强攻'],
          ['feint', '凝神洞察破绽']
        ]);
      } else if (!replay && !nodeReview && id === 'aftermath' && journey.phase === 'gate') {
        renderChoiceGroup('倒计时已启动，下一步怎么办？', [
          ['end-reunion', '接应林岚突围'],
          ['end-truth', '摘下面具追查'],
          ['end-seal', '封锁闸门断后']
        ]);
      } else {
        const sub = document.createElement('p');
        sub.className = 'mask-sub';
        sub.textContent = nodeReview ? ('重玩 ' + ch.title) : ch.sub;
        ui.replaceChildren(sub);
      }
      transport.update();
      updateRail();
    }

    function enterChapter(id, { seek = false } = {}) {
      clearQte();
      replay = '';
      nodeReview = false;
      paused = false;
      choiceShown = false;
      triggeredQte.clear();
      const prevSrc = activeSlot().srcKey;
      const ch = CHAPTERS[id];
      journey.id = id;
      journey.phase = 'film';
      journey.time = 0;
      if (id === 'duel') journey.duelResults = [];
      if (!journey.path.includes(id)) journey.path.push(id);
      journey.seen[id] = journey.seen[id] || 0;
      store();

      const sameVideoContinuous = ch.kind === 'video' && !seek && prevSrc === ch.src && activeSlot().el.currentTime >= ch.start - 0.5 && activeSlot().el.currentTime < ch.end - 0.3;
      if (!sameVideoContinuous) {
        activateMedia(ch, ch.kind === 'cg' ? 0 : ch.start, true);
      }
      renderUI();
      syncVideo();
    }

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
      activateMedia(ch, ch.start, true);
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
      activateMedia(ch, ch.kind === 'cg' ? off : ch.start + off, true);
      renderUI();
      syncVideo();
    }

    function handleSegmentEnd() {
      const id = currentId();
      if (nodeReview) {
        if (id === 'stalk') {
          replay = 'duel';
          triggeredQte.clear();
          activateMedia(CHAPTERS.duel, 0, true);
          renderUI();
          syncVideo();
          return;
        }
        const hits = reviewResults.filter(Boolean).length;
        window.Theater?.toast?.('组合动作重玩完成，命中 ' + hits + ' / ' + DUEL_QTES.length);
        resumeJourney();
        return;
      }
      if (replay) {
        const idx = journey.path.lastIndexOf(replay);
        const nxt = idx >= 0 ? journey.path[idx + 1] : null;
        if (!nxt || nxt === journey.id) { resumeJourney(); return; }
        const prevCh = CHAPTERS[replay], nextCh = CHAPTERS[nxt];
        replay = nxt;
        triggeredQte.clear();
        if (prevCh.kind !== 'video' || nextCh.kind !== 'video' || prevCh.src !== nextCh.src) {
          activateMedia(nextCh, nextCh.kind === 'cg' ? 0 : nextCh.start, true);
        }
        renderUI();
        syncVideo();
        return;
      }

      journey.seen[id] = chapterDur(id);
      journey.time = chapterDur(id);
      if (id === 'prologue') {
        journey.phase = 'gate';
        if (!choiceShown) renderUI();
        return;
      }
      if (id === 'ally_intro') {
        enterChapter('confront', { seek: true });
        return;
      }
      if (id === 'confront') {
        journey.phase = 'gate';
        store();
        if (!choiceShown) renderChoiceGroup('白影未退，如何破局？', [
          ['stalk', '诱敌背后偷袭'],
          ['strike', '正面先发强攻'],
          ['feint', '凝神洞察破绽']
        ]);
        syncVideo();
        return;
      }
      if (id === 'stalk') {
        journey.comboPlayed = true;
        enterChapter('duel', { seek: true });
        return;
      }
      if (id === 'duel') {
        journey.comboPlayed = true;
        enterChapter('aftermath', { seek: false }); // Seamless continuous 26.8 -> 30.04s!
        return;
      }
      if (id === 'aftermath') {
        journey.phase = 'gate';
        store();
        if (!choiceShown) renderChoiceGroup('倒计时已启动，下一步怎么办？', [
          ['end-reunion', '接应林岚突围'],
          ['end-truth', '摘下面具追查'],
          ['end-seal', '封锁闸门断后']
        ]);
        syncVideo();
        return;
      }
      journey.phase = 'end';
      journey.outcome = id;
      store();
      if (CHAPTERS[id].kind === 'video') activeSlot().el.pause();
      renderUI();
    }

    /* Sequential smart preloader: warm next clip ONLY after active clip is comfortably buffered */
    function maybePreloadNext(id, t) {
      if (id === 'prologue' && cgTime > 1.2) { warmStandby('act1'); return; }
      const v = activeSlot().el;
      if (v.readyState < 3) return;
      if (id === 'ally_intro' && t > 3.0) warmStandby('act1');
      else if (id === 'confront' && t > 4.0) warmStandby('act2');
      else if (id === 'duel' && t > 14.0) warmStandby('ally');
    }

    function frameTick(now) {
      loopRaf = requestAnimationFrame(frameTick);
      const dt = Math.min(0.05, (now - (lastFrameMs || now)) / 1000);
      lastFrameMs = now;
      if (document.hidden) return;

      const id = currentId();
      const ch = CHAPTERS[id];

      if (ch.kind === 'cg') {
        drawCgScene(now / 1000, id);
        if (!paused && !held && !settingsEl.open) {
          if (id === 'prologue') {
            cgTime = Math.min(ch.dur, cgTime + dt);
            const sub = ui.querySelector('.mask-sub');
            if (sub && !choiceShown) {
              if (cgTime > 2.2) sub.textContent = '白面组织劫走了核心密钥，你与搭档林岚分头潜入。';
              if (cgTime > 4.0) sub.textContent = '通讯器骤响，西侧仓库与主走廊同时出现白面伏兵！';
            }
            if (!replay && !nodeReview && !choiceShown && cgTime >= 4.2) {
              renderChoiceGroup('警报同时响起，先去哪里？', [
                ['go-confront', '孤身深入主廊'],
                ['go-ally', '先看林岚战况']
              ]);
            }
            maybePreloadNext(id, cgTime);
          } else {
            cgTime = Math.min(ch.dur, cgTime + dt);
            if (!replay && !nodeReview && journey.phase === 'film' && cgTime >= ch.dur - 0.05) {
              handleSegmentEnd();
            }
          }
          if (!replay && !nodeReview && journey.phase === 'film') {
            journey.time = cgTime;
            journey.seen[id] = Math.max(journey.seen[id] || 0, cgTime);
          }
        }
        updateRail();
        return;
      }

      const v = activeSlot().el;
      if (!v || v.readyState < 2) return;
      if (!replay && !nodeReview && journey.phase === 'gate') return;
      const t = v.currentTime;
      const loc = Math.max(0, t - ch.start);

      maybePreloadNext(id, t);

      if (!replay && !nodeReview && id === 'confront') {
        if (!choiceShown && t >= 7.1) {
          renderChoiceGroup('白影未退，如何破局？', [
            ['stalk', '诱敌背后偷袭'],
            ['strike', '正面先发强攻'],
            ['feint', '凝神洞察破绽']
          ]);
        } else if (!choiceShown && t >= 5.1) {
          const sub = ui.querySelector('.mask-sub');
          if (sub && sub.textContent !== '白袖旋身退入暗影，呼吸未定。') sub.textContent = '白袖旋身退入暗影，呼吸未定。';
        }
      }
      if (!replay && !nodeReview && id === 'aftermath' && !choiceShown && t >= 28.2) {
        renderChoiceGroup('倒计时已启动，下一步怎么办？', [
          ['end-reunion', '接应林岚突围'],
          ['end-truth', '摘下面具追查'],
          ['end-seal', '封锁闸门断后']
        ]);
      }

      if (!activeQte && !paused && !held) {
        const allowQte = nodeReview || !replay || replay === 'stalk' || replay === 'duel';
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

    for (let idx = 0; idx < slots.length; idx++) {
      const slot = slots[idx];
      listen(slot.el, 'loadedmetadata', () => {
        if (slot.pendingSeek != null) {
          slot.el.currentTime = slot.pendingSeek;
          slot.pendingSeek = null;
        }
      });
      listen(slot.el, 'canplay', () => {
        if (idx === activeSlotIdx) { bufSpinner.hidden = true; syncVideo(); }
      });
      listen(slot.el, 'playing', () => {
        if (idx === activeSlotIdx) bufSpinner.hidden = true;
      });
      listen(slot.el, 'waiting', () => {
        if (idx === activeSlotIdx && currentChapter().kind === 'video') bufSpinner.hidden = false;
      });
      listen(slot.el, 'ended', () => {
        if (idx === activeSlotIdx && slot.el.dataset.liveHold !== '1') handleSegmentEnd();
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
      activateMedia(CHAPTERS.prologue, 0, true);
      renderUI();
      window.Theater?.toast?.('已重置《假面破局》进度');
    });

    listen(ui, 'click', e => {
      const act = e.target.closest('button')?.dataset.maskAct || e.target.closest('button')?.dataset.mask;
      if (!act) return;
      haptic('tap', true);
      if (act === 'go-confront') {
        journey.seen.prologue = chapterDur('prologue');
        enterChapter('confront', { seek: true });
      } else if (act === 'go-ally') {
        journey.seen.prologue = chapterDur('prologue');
        enterChapter('ally_intro', { seek: true });
      } else if (act === 'stalk') {
        journey.seen.confront = chapterDur('confront');
        journey.branch = 'stalk';
        enterChapter('stalk', { seek: activeSlot().el.currentTime < 16.4 });
      } else if (act === 'strike') {
        journey.seen.confront = chapterDur('confront');
        journey.branch = 'strike';
        enterChapter('duel', { seek: true });
      } else if (act === 'feint') {
        journey.seen.confront = chapterDur('confront');
        journey.branch = 'feint';
        window.Theater?.toast?.('洞察破绽，双环贴合窗已扩大');
        enterChapter('duel', { seek: true });
      } else if (act === 'end-reunion') {
        journey.seen.aftermath = chapterDur('aftermath');
        enterChapter('end_reunion', { seek: true });
      } else if (act === 'end-truth') {
        journey.seen.aftermath = chapterDur('aftermath');
        enterChapter('end_truth', { seek: true });
      } else if (act === 'end-seal') {
        journey.seen.aftermath = chapterDur('aftermath');
        enterChapter('end_seal', { seek: true });
      } else if (act === 'retry-combo') {
        startComboReview();
      } else if (act === 'retry-aftermath') {
        journey.path = journey.path.filter(k => !k.startsWith('end_'));
        journey.id = 'aftermath';
        journey.phase = 'gate';
        journey.time = chapterDur('aftermath') - 0.1;
        store();
        activateMedia(CHAPTERS.aftermath, CHAPTERS.aftermath.end - 0.1, true);
        renderUI();
        syncVideo();
      } else if (act === 'restart') {
        journey = fresh();
        store();
        activateMedia(CHAPTERS.prologue, 0, true);
        renderUI();
      }
    });

    teardown = () => {
      store();
      clearQte();
      window.LiveHold?.release(va);
      window.LiveHold?.release(vb);
      cancelAnimationFrame(fxRaf);
      cancelAnimationFrame(loopRaf);
      abort.abort();
      transport.destroy();
      rail.destroy();
      for (const s of slots) {
        s.el.pause();
        s.el.removeAttribute('src');
        s.el.load();
      }
      root.replaceChildren();
    };

    const startCh = CHAPTERS[journey.id];
    const startOff = journey.phase === 'end' ? chapterDur(journey.id) - 0.08 : journey.time;
    activateMedia(startCh, startCh.kind === 'cg' ? startOff : startCh.start + startOff, true);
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

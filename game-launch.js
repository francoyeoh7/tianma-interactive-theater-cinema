(() => {
  'use strict';

  const DURATION_MS = 4000;

  const BACK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18 9 12l6-6"/></svg>';

  let audioCtx = null;
  function chime(kind) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      if (kind === 'boot') {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(220, now); o.frequency.exponentialRampToValueAtTime(440, now + 0.32);
        g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.038, now + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.44);
      } else if (kind === 'done') {
        for (const [freq, delay] of [[523.25, 0], [659.25, 0.06], [783.99, 0.12]]) {
          const o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(freq, now + delay);
          g.gain.setValueAtTime(0.001, now + delay); g.gain.linearRampToValueAtTime(0.042, now + delay + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.30);
          o.connect(g); g.connect(audioCtx.destination); o.start(now + delay); o.stop(now + delay + 0.32);
        }
      }
    } catch {}
  }

  let activeCleanup = null;

  function open(stage, id, work, { onComplete, onCancel } = {}) {
    close();
    const title = work?.name || '网易天马';

    const el = document.createElement('section');
    el.className = 'game-launch';
    el.setAttribute('aria-label', '正在启动 ' + title);
    const vUrl = s => window.MediaVault ? window.MediaVault.url(s) : s;
    el.innerHTML =
      '<div class="gl-backdrop">' +
        '<img class="gl-art gl-art-port" src="' + vUrl('media/launch/room-portrait.webp') + '" alt="">' +
        '<img class="gl-art gl-art-land" src="' + vUrl('media/launch/room-landscape.webp') + '" alt="">' +
        '<div class="gl-tv-bloom" aria-hidden="true"></div>' +
        '<div class="gl-vignette" aria-hidden="true"></div>' +
      '</div>' +
      '<div class="gl-crt-holo">' +
        '<div class="gl-crt-scanlines" aria-hidden="true"></div>' +
        '<img class="gl-logo" src="media/netease-tianma-white.svg" alt="网易天马">' +
      '</div>' +
      '<canvas class="gl-particles" aria-hidden="true"></canvas>' +
      '<button type="button" class="gl-back" aria-label="取消启动">' + BACK_SVG + '</button>' +
      '<div class="gl-hud">' +
        '<div class="gl-hud-top">' +
          '<span class="gl-status-txt">正在启动...</span>' +
          '<span class="gl-pct">0%</span>' +
        '</div>' +
        '<div class="gl-track-shell">' +
          '<div class="gl-track">' +
            '<div class="gl-fill"></div>' +
            '<i class="gl-head" aria-hidden="true"></i>' +
          '</div>' +
        '</div>' +
      '</div>';

    stage.replaceChildren(el);

    const canvas = el.querySelector('.gl-particles');
    const ctx = canvas.getContext('2d');
    const statusTxt = el.querySelector('.gl-status-txt');
    const pctEl = el.querySelector('.gl-pct');
    const trackEl = el.querySelector('.gl-track');
    const headEl = el.querySelector('.gl-head');

    /* Subtle warm floating room embers + live spark trail peeling off the progress head */
    const motes = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.0,
      vx: (Math.random() - 0.5) * 0.014,
      vy: -0.010 - Math.random() * 0.018,
      a: 0.18 + Math.random() * 0.48,
      warm: Math.random() > 0.3
    }));
    const sparks = [];

    function drawFx(pctNorm) {
      const rect = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(2, Math.round(rect.width * dpr));
      const ch = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      for (const m of motes) {
        m.x = (m.x + m.vx * 0.016 + 1) % 1;
        m.y = (m.y + m.vy * 0.016 + 1) % 1;
        ctx.fillStyle = m.warm
          ? `rgba(255, 206, 136, ${m.a.toFixed(2)})`
          : `rgba(255, 96, 72, ${(m.a * 0.8).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x * rect.width, m.y * rect.height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      /* Emit tiny warm sparks trailing behind the glowing progress diamond */
      if (pctNorm > 0.01 && pctNorm < 0.995 && Math.random() < 0.65) {
        const hr = headEl.getBoundingClientRect();
        const hx = hr.left - rect.left + hr.width / 2;
        const hy = hr.top - rect.top + hr.height / 2;
        sparks.push({
          x: hx, y: hy,
          vx: -24 - Math.random() * 52,
          vy: (Math.random() - 0.5) * 34 - 8,
          r: 1.0 + Math.random() * 1.8,
          life: 0, max: 320 + Math.random() * 240,
          hot: Math.random() > 0.35
        });
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 16;
        if (s.life >= s.max) { sparks.splice(i, 1); continue; }
        const p = s.life / s.max;
        s.x += s.vx * 0.016;
        s.y += s.vy * 0.016;
        s.vx *= 0.95;
        ctx.fillStyle = s.hot
          ? `rgba(255, 224, 160, ${(1 - p).toFixed(2)})`
          : `rgba(255, 86, 56, ${(1 - p).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (1 - p * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    let raf = 0, doneTimer = 0, alive = true;
    const startMs = performance.now();
    chime('boot');

    function tick(now) {
      if (!alive) return;
      const raw = Math.min(1, (now - startMs) / DURATION_MS);
      const eased = raw < 0.5
        ? 0.5 * Math.pow(raw * 2, 1.08)
        : 1 - 0.5 * Math.pow((1 - raw) * 2, 1.12);
      const pctFloat = Math.min(100, eased * 100);
      const pctInt = raw >= 1 ? 100 : Math.min(99, Math.floor(pctFloat));

      trackEl.style.setProperty('--gl-pct', pctFloat.toFixed(2) + '%');
      pctEl.textContent = pctInt + '%';
      const txt = pctInt >= 100 ? '数据准备完毕，准备进入游戏' : '正在启动...';
      if (statusTxt.textContent !== txt) statusTxt.textContent = txt;
      drawFx(eased);

      if (raw >= 1) {
        chime('done');
        navigator.vibrate?.([14, 20, 26]);
        doneTimer = setTimeout(() => {
          if (!alive) return;
          el.classList.add('is-finishing');
          doneTimer = setTimeout(() => {
            if (!alive) return;
            close();
            onComplete?.();
          }, 360);
        }, 160);
        return;
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    el.querySelector('.gl-back').onclick = () => {
      close();
      onCancel?.();
    };

    activeCleanup = () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(doneTimer);
      el.remove();
    };
  }

  function close() {
    const fn = activeCleanup;
    activeCleanup = null;
    fn?.();
  }

  window.GameLaunch = { open, close, DURATION_MS };
})();

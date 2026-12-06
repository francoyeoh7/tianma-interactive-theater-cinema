(() => {
  'use strict';

  const DURATION_MS = 4000;

  const BACK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18 9 12l6-6"/></svg>';

  const EMBLEM_SVG =
    '<svg class="gl-emblem" viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
      '<path d="M18 3 21.8 14.2 33 18 21.8 21.8 18 33 14.2 21.8 3 18 14.2 14.2Z" fill="currentColor"/>' +
      '<circle cx="18" cy="18" r="3.4" fill="#ea580c"/>' +
    '</svg>';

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
        o.type = 'sine'; o.frequency.setValueAtTime(220, now); o.frequency.exponentialRampToValueAtTime(440, now + 0.35);
        g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.04, now + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.46);
      } else if (kind === 'done') {
        for (const [freq, delay] of [[523.25, 0], [659.25, 0.06], [783.99, 0.12]]) {
          const o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(freq, now + delay);
          g.gain.setValueAtTime(0.001, now + delay); g.gain.linearRampToValueAtTime(0.045, now + delay + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.32);
          o.connect(g); g.connect(audioCtx.destination); o.start(now + delay); o.stop(now + delay + 0.34);
        }
      }
    } catch {}
  }

  let activeCleanup = null;

  function open(stage, id, work, { onComplete, onCancel } = {}) {
    close();
    const title = work?.name || '互动影游';

    const el = document.createElement('section');
    el.className = 'game-launch';
    el.setAttribute('aria-label', '正在启动 ' + title);
    el.innerHTML =
      '<div class="gl-backdrop">' +
        '<img class="gl-art gl-art-port" src="media/launch/room-portrait.webp" alt="">' +
        '<img class="gl-art gl-art-land" src="media/launch/room-landscape.webp" alt="">' +
        '<div class="gl-tv-bloom" aria-hidden="true"></div>' +
        '<div class="gl-vignette" aria-hidden="true"></div>' +
      '</div>' +
      '<canvas class="gl-particles" aria-hidden="true"></canvas>' +
      '<div class="gl-crt-holo">' +
        '<div class="gl-crt-scanlines" aria-hidden="true"></div>' +
        '<div class="gl-brand-row">' + EMBLEM_SVG + '<span class="gl-brand-name">天马剧场</span></div>' +
        '<span class="gl-work-pill"><i></i><b></b></span>' +
      '</div>' +
      '<button type="button" class="gl-back" aria-label="取消启动">' + BACK_SVG + '</button>' +
      '<div class="gl-hud">' +
        '<div class="gl-hud-top">' +
          '<span class="gl-status"><i class="gl-status-dot" aria-hidden="true"></i><em class="gl-status-txt">正在启动...</em></span>' +
          '<span class="gl-pct">0%</span>' +
        '</div>' +
        '<div class="gl-track-shell">' +
          '<div class="gl-track">' +
            '<div class="gl-fill"></div>' +
            '<i class="gl-head" aria-hidden="true"></i>' +
          '</div>' +
        '</div>' +
        '<div class="gl-milestones">' +
          '<span data-at="0">信号接入</span>' +
          '<span data-at="30">场景载入</span>' +
          '<span data-at="65">引擎校准</span>' +
          '<span data-at="98">准备就绪</span>' +
        '</div>' +
      '</div>';

    el.querySelector('.gl-work-pill b').textContent = title;
    stage.replaceChildren(el);

    const canvas = el.querySelector('.gl-particles');
    const ctx = canvas.getContext('2d');
    const statusTxt = el.querySelector('.gl-status-txt');
    const pctEl = el.querySelector('.gl-pct');
    const trackEl = el.querySelector('.gl-track');
    const milestones = [...el.querySelectorAll('.gl-milestones span')];

    /* Warm ember/dust motes floating through the CRT glow */
    const motes = Array.from({ length: 30 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.016,
      vy: -0.012 - Math.random() * 0.022,
      a: 0.22 + Math.random() * 0.58,
      warm: Math.random() > 0.25
    }));

    function drawMotes() {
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
          ? `rgba(255, 206, 128, ${m.a.toFixed(2)})`
          : `rgba(255, 118, 96, ${(m.a * 0.85).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x * rect.width, m.y * rect.height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function labelFor(pct) {
      if (pct >= 100) return '数据准备完毕，准备进入游戏';
      if (pct >= 80) return '即将点亮《' + title + '》...';
      if (pct >= 52) return '校准互动引擎与画质...';
      if (pct >= 24) return '载入角色与分支剧情...';
      return '正在启动...';
    }

    let raf = 0, doneTimer = 0, alive = true;
    const startMs = performance.now();
    chime('boot');

    function tick(now) {
      if (!alive) return;
      drawMotes();
      const raw = Math.min(1, (now - startMs) / DURATION_MS);
      /* Gentle smooth ease-in-out over exact 4.00s so it never stalls or jumps */
      const eased = raw < 0.5
        ? 0.5 * Math.pow(raw * 2, 1.08)
        : 1 - 0.5 * Math.pow((1 - raw) * 2, 1.12);
      const pctFloat = Math.min(100, eased * 100);
      const pctInt = raw >= 1 ? 100 : Math.min(99, Math.floor(pctFloat));

      trackEl.style.setProperty('--gl-pct', pctFloat.toFixed(2) + '%');
      pctEl.textContent = pctInt + '%';
      const txt = labelFor(pctInt);
      if (statusTxt.textContent !== txt) statusTxt.textContent = txt;
      for (const m of milestones) {
        m.classList.toggle('lit', pctInt >= Number(m.dataset.at));
      }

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

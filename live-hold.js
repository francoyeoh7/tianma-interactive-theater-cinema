(() => {
  'use strict';

  const active = new WeakMap();

  function drawCover(ctx, video, w, h) {
    const vw = video.videoWidth, vh = video.videoHeight;
    if (!vw || !vh || !w || !h) return false;
    const vr = vw / vh, cr = w / h;
    let sx = 0, sy = 0, sw = vw, sh = vh;
    if (vr > cr) {
      sw = vh * cr;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / cr;
      sy = (vh - sh) / 2;
    }
    try {
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
      return true;
    } catch {
      return false;
    }
  }

  function engage(video, container, opts = {}) {
    if (!video || !container) return;
    if (active.has(video)) return;

    const prevMuted = video.muted;
    const prevRate = video.playbackRate || 1;
    const canvas = document.createElement('canvas');
    canvas.className = 'lh-dissolve';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    video.after(canvas);

    video.dataset.liveHold = '1';
    video.classList.add('lh-breathing');
    container.classList.add('lh-holding');

    const dur = Number.isFinite(video.duration) && video.duration > 0.6 ? video.duration : 0;
    const endT = dur ? Math.min(dur - 0.08, Math.max(0.5, video.currentTime || dur - 0.08)) : 0;
    const span = dur ? Math.min(opts.window || 2.4, Math.max(1.1, endT * 0.42)) : 0;
    const startT = Math.max(0, endT - span);
    const rate = opts.rate || 0.58;

    const state = {
      video, container, canvas, ctx, prevMuted, prevRate,
      raf: 0, seeking: false, fadeStart: 0, fadeDur: 680, alive: true
    };
    active.set(video, state);

    function captureSnapshot() {
      const rect = video.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(2, Math.round(rect.width * dpr));
      const ch = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      if (drawCover(ctx, video, cw, ch)) {
        canvas.style.opacity = '1';
        return true;
      }
      return false;
    }

    function loopSeek() {
      if (!state.alive || state.seeking || !dur || span < 0.35) return;
      state.seeking = true;
      const snapped = captureSnapshot();
      const onSeeked = () => {
        if (!state.alive) return;
        state.seeking = false;
        video.muted = true;
        video.playbackRate = rate;
        video.play().catch(() => {});
        if (snapped) {
          state.fadeStart = performance.now();
        } else {
          canvas.style.opacity = '0';
        }
      };
      video.addEventListener('seeked', onSeeked, { once: true });
      try {
        video.currentTime = startT;
      } catch {
        state.seeking = false;
        canvas.style.opacity = '0';
      }
    }

    function tick(now) {
      if (!state.alive) return;
      state.raf = requestAnimationFrame(tick);
      if (document.hidden) {
        if (!video.paused) video.pause();
        return;
      }
      if (state.fadeStart) {
        const p = Math.min(1, (now - state.fadeStart) / state.fadeDur);
        const eased = p * p * (3 - 2 * p);
        canvas.style.opacity = String((1 - eased).toFixed(3));
        if (p >= 1) state.fadeStart = 0;
      }
      if (dur && span >= 0.35 && !state.seeking) {
        if (video.paused && video.readyState >= 2) {
          video.muted = true;
          video.playbackRate = rate;
          video.play().catch(() => {});
        }
        if (video.currentTime >= endT - 0.10 || video.ended) {
          loopSeek();
        }
      }
    }

    if (dur && span >= 0.35 && video.readyState >= 2) {
      video.muted = true;
      video.playbackRate = rate;
      loopSeek();
    }
    state.raf = requestAnimationFrame(tick);
  }

  function release(video) {
    if (!video) return;
    const state = active.get(video);
    if (!state) return;
    state.alive = false;
    cancelAnimationFrame(state.raf);
    active.delete(video);
    delete video.dataset.liveHold;
    video.classList.remove('lh-breathing');
    state.container.classList.remove('lh-holding');
    state.canvas.remove();
    video.muted = state.prevMuted;
    video.playbackRate = state.prevRate || 1;
  }

  function isActive(video) {
    return !!(video && active.has(video));
  }

  window.LiveHold = { engage, release, isActive };
})();

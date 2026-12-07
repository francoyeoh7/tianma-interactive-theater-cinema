(() => {
  'use strict';
  const limit = 30, clamp = t => Math.max(0, Math.min(limit, t));
  const clock = t => '00:' + String(Math.floor(clamp(t))).padStart(2, '0');

  window.createLobbyPreview = function ({ enter: openEpisode, swap }) {
    const app = document.getElementById('app');
    const feed = document.getElementById('feedUI');

    const feedback = document.createElement('div');
    feedback.className = 'preview-feedback';
    feedback.innerHTML = '<span class="preview-timing"></span><button type="button" class="preview-lock"></button><span class="preview-countdown" role="status"></span>';
    feed.append(feedback);
    const timing = feedback.querySelector('.preview-timing');
    const hint = feedback.querySelector('button');
    const count = feedback.querySelector('.preview-countdown');

    const rateBadge = document.createElement('button');
    rateBadge.type = 'button';
    rateBadge.className = 'preview-rate';
    rateBadge.textContent = '▶▶  2.0 倍速播放中';
    feed.append(rateBadge);

    const resume = document.createElement('button');
    resume.type = 'button';
    resume.className = 'preview-resume';
    resume.setAttribute('aria-label', '继续预览');
    resume.innerHTML = '<svg aria-hidden="true" viewBox="0 0 32 34" fill="currentColor"><path d="M6 4.5c0-2 2-3 3.7-2l21 12.6c1.6 1 1.6 3 0 4L9.7 31.6c-1.7 1-3.7-.1-3.7-2z"/></svg>';
    feed.append(resume);

    let media = null, touchEl = null, work = '', ep = 0, on = false, commentsOpen = false;
    let paused = false, locked = false, hold = null, drag = null, watch = null, range = null;
    let frame = 0, countText = '', session = 0, request = 0, blocked = false, entering = false, viewTime = 0, transitionTimer = 0, pendingSeek = null;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const valid = () => on && !!media && !document.hidden && app.dataset.mode === 'feed' && app.dataset.channel === 'drama';
    const fast = () => locked || !!hold?.live;

    function state() {
      const mode = entering ? 'enter' : drag?.moved ? 'scrub' : hold?.live ? (hold.armed ? 'armed' : 'hold') : locked ? 'locked' : 'idle';
      if (app.dataset.trailerState !== mode) app.dataset.trailerState = mode;
      app.classList.toggle('trailer-paused', paused || blocked);
      hint.textContent = mode === 'armed' ? '松手锁定2.0倍速播放' : mode === 'locked' ? '轻点解锁' : '上划锁定倍速';
      hint.dataset.symbol = mode === 'armed' || mode === 'locked' ? 'lock' : 'up';
      rateBadge.setAttribute('aria-label', locked ? '解除两倍速' : '两倍速播放中');
      if (media) media.playbackRate = fast() ? 2 : 1;
    }

    function paint() {
      const dur = media && Number.isFinite(media.duration) && media.duration > 1 ? Math.min(limit, media.duration) : limit;
      const curRaw = media ? (media.currentTime || 0) : 0;
      const time = drag?.moved ? viewTime : Math.min(dur, curRaw);
      const pct = (clamp(time) / dur * 100).toFixed(2) + '%';
      if (watch) watch.style.setProperty('--preview-fill', pct);
      app.style.setProperty('--trailer-progress', pct);
      if (range) range.value = String(clamp(time));
      const cur = clock(time), tot = clock(dur);
      const key = cur + '/' + tot;
      if (timing.dataset.cur !== key) {
        timing.dataset.cur = key;
        timing.innerHTML = '<b>' + cur + '</b><span>/' + tot + '</span>';
      }
      const inDetail = app.classList.contains('drama-detail-open');
      const rem = Math.ceil(dur - time);
      const msg = commentsOpen || inDetail || dur - time > 4 || drag?.moved || entering ? '' : rem <= 1 ? '即将进入剧集' : rem + ' 秒后进入剧集';
      if (msg !== countText) { countText = msg; count.textContent = msg; }
      count.classList.toggle('visible', !!msg);
    }

    function stopFrames() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function loop() {
      frame = 0;
      if (!valid() || media.paused || media.ended || entering || drag?.moved) return;
      paint();
      frame = requestAnimationFrame(loop);
    }

    function onPlaying() {
      if (!valid()) { media?.pause(); return; }
      if (!frame) loop();
    }

    function play() {
      if (!valid() || paused || blocked || drag?.moved || entering || !media.paused) return;
      const serial = ++request;
      const v = media;
      v.muted = true;
      v.playbackRate = fast() ? 2 : 1;
      v.play().then(() => {
        if (serial !== request || v !== media) return;
        if (blocked) { blocked = false; state(); }
      }).catch(e => {
        if (serial !== request || !valid() || e.name === 'AbortError') return;
        blocked = true;
        state();
      });
    }

    function stopGesture() {
      if (hold?.scroller) hold.scroller.style.removeProperty('scroll-snap-type');
      if (hold) clearTimeout(hold.timer);
      hold = null; drag = null; locked = false;
      app.classList.remove('lping');
      state();
    }

    function onMediaEnded() {
      if (!valid() || drag?.moved || entering) return;
      if (commentsOpen || app.classList.contains('drama-detail-open')) { seek(0); play(); return; }
      enter();
    }
    function onMediaMeta() {
      if (pendingSeek !== null && media) {
        const t = pendingSeek; pendingSeek = null; seek(t);
      }
    }
    function onMediaLoaded() {
      if (valid()) { paint(); play(); }
    }

    function detachMedia() {
      if (media) {
        stopFrames();
        media.removeEventListener('playing', onPlaying);
        media.removeEventListener('pause', stopFrames);
        media.removeEventListener('waiting', stopFrames);
        media.removeEventListener('ended', onMediaEnded);
        media.removeEventListener('loadedmetadata', onMediaMeta);
        media.removeEventListener('loadeddata', onMediaLoaded);
        media.pause();
        media.playbackRate = 1;
      }
      if (touchEl) {
        touchEl.onpointerdown = null;
        touchEl.onpointermove = null;
        touchEl.onpointerup = null;
        touchEl.onpointercancel = null;
        touchEl.onlostpointercapture = null;
        touchEl.oncontextmenu = null;
      }
      media = null;
      touchEl = null;
    }

    function wireTouch(surface) {
      surface.oncontextmenu = e => e.preventDefault();
      surface.onpointerdown = e => {
        if (!valid() || entering || hold || !e.isPrimary || e.button !== 0) return;
        const edge = e.target.classList.contains('trailer-edge');
        hold = { id: e.pointerId, x: e.clientX, y: e.clientY, edge, live: false, armed: false, moved: false };
        if (edge && e.pointerType === 'touch') {
          hold.scroller = surface.closest('#dramaFeed');
          hold.origin = hold.scroller.scrollTop;
          hold.started = e.timeStamp;
        }
        if (edge) {
          try { e.target.setPointerCapture(e.pointerId); } catch {}
          if (!locked) {
            hold.timer = setTimeout(() => {
              if (!hold || hold.moved || !valid()) return;
              hold.live = true; paused = blocked = false;
              app.classList.add('lping'); state(); play();
            }, 260);
          }
        }
      };
      surface.onpointermove = e => {
        if (!hold || e.pointerId !== hold.id) return;
        const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
        if (hold.live) {
          const arm = dy < -40;
          if (hold.armed !== arm) { hold.armed = arm; state(); }
          return;
        }
        if (Math.hypot(dx, dy) > 8) { hold.moved = true; clearTimeout(hold.timer); }
        // Edge pans belong to the speed gesture once a hold starts. Before
        // the hold delay, follow the finger and settle onto the adjacent show.
        if (hold.scroller && hold.moved && !hold.axis) {
          hold.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
          if (hold.axis === 'y') hold.scroller.style.scrollSnapType = 'none';
        }
        if (hold.axis === 'y') hold.scroller.scrollTop = hold.origin - dy;
      };
      function release(e, cancel) {
        if (!hold || e.pointerId !== hold.id) return;
        const g = hold; hold = null; clearTimeout(g.timer); app.classList.remove('lping');
        if (g.live) { locked = !cancel && g.armed; state(); return; }
        if (g.axis === 'y') {
          const height = g.scroller.clientHeight;
          const dy = g.y - e.clientY;
          const flick = Math.abs(dy) > 28 && Math.abs(dy) / Math.max(1, e.timeStamp - g.started) > 0.35;
          const step = !cancel && (flick || Math.abs(dy) > height * 0.16) ? Math.sign(dy) : 0;
          const top = (Math.round(g.origin / height) + step) * height;
          g.scroller.style.removeProperty('scroll-snap-type');
          g.scroller.scrollTo({top, behavior:reduce.matches ? 'instant' : 'smooth'});
          return;
        }
        if (cancel) return;
        if (!g.moved) toggle();
      }
      surface.onpointerup = e => release(e, false);
      surface.onpointercancel = e => release(e, true);
      surface.onlostpointercapture = e => release(e, true);
    }

    /* Zero-copy attach straight to the active slide's already-preloaded <video>! */
    function attach(videoEl, surfaceEl, id, episode) {
      if (media === videoEl && work === id && ep === episode) return;
      ++request; ++session; clearTimeout(transitionTimer); entering = false;
      stopGesture();
      detachMedia();
      work = id; ep = episode; media = videoEl; touchEl = surfaceEl;
      pendingSeek = null; paused = false; blocked = false;
      if (media) {
        media.addEventListener('playing', onPlaying);
        media.addEventListener('pause', stopFrames);
        media.addEventListener('waiting', stopFrames);
        media.addEventListener('ended', onMediaEnded);
        media.addEventListener('loadedmetadata', onMediaMeta);
        media.addEventListener('loadeddata', onMediaLoaded);
        if (media.ended) media.currentTime = 0;
      }
      if (touchEl) wireTouch(touchEl);
      state();
      paint();
      if (on) play();
    }

    function select(id, episode) { work = id; ep = episode; }

    function setActive(value) {
      if (value === on) {
        if (on) play();
        return;
      }
      on = value;
      if (!on) {
        ++request; ++session; clearTimeout(transitionTimer); entering = false;
        if (media) media.pause();
        stopGesture();
        stopFrames();
        return;
      }
      state(); play();
    }

    function leave() {
      setActive(false);
      detachMedia();
      work = ''; ep = 0;
      delete app.dataset.trailerState;
      app.classList.remove('trailer-paused');
    }

    function setCommentsOpen(value) {
      commentsOpen = value;
      if (value && entering) {
        ++session; ++request;
        clearTimeout(transitionTimer);
        entering = false;
        state(); play();
      }
      paint();
    }
    function enter() {
      if (!valid() || entering || commentsOpen) return;
      const owner = work, serial = ++session, srcVideo = media;
      entering = true; ++request;
      if (srcVideo) srcVideo.pause();
      state(); paint();
      transitionTimer = setTimeout(() => {
        if (serial !== session || !valid()) return;
        const outer = app.getBoundingClientRect();
        const bounds = srcVideo ? srcVideo.getBoundingClientRect() : outer;
        const cover = document.createElement('canvas');
        cover.className = 'preview-handoff';
        if (srcVideo && srcVideo.readyState >= 2 && srcVideo.videoWidth) {
          cover.width = srcVideo.videoWidth; cover.height = srcVideo.videoHeight;
          try { cover.getContext('2d').drawImage(srcVideo, 0, 0, cover.width, cover.height); } catch {}
        }
        Object.assign(cover.style, {
          left: (bounds.left - outer.left) + 'px',
          top: (bounds.top - outer.top) + 'px',
          width: bounds.width + 'px',
          height: bounds.height + 'px'
        });
        app.append(cover);
        openEpisode(owner);
        if (window.Drama.status().paused) window.Drama.toggle();
        const formal = document.getElementById('dramaVideo');
        const fade = () => { cover.classList.add('gone'); setTimeout(() => cover.remove(), reduce.matches ? 0 : 320); };
        if (!formal || formal.readyState >= 2) requestAnimationFrame(() => requestAnimationFrame(fade));
        else { const timer = setTimeout(fade, 900); formal.addEventListener('loadeddata', () => { clearTimeout(timer); fade(); }, { once: true }); }
      }, reduce.matches ? 0 : 140);
    }

    function seek(time) {
      const dur = media && Number.isFinite(media.duration) && media.duration > 1 ? Math.min(limit, media.duration) : limit;
      viewTime = Math.max(0, Math.min(dur, time));
      if (media && media.readyState >= 1) media.currentTime = Math.min(viewTime, Math.max(0, dur - 0.04));
      else pendingSeek = viewTime;
      paint();
    }

    function bind(button) {
      watch = button;
      if (!button.querySelector('.preview-watch-needle')) {
        const needle = document.createElement('i');
        needle.className = 'preview-watch-needle';
        needle.setAttribute('aria-hidden', 'true');
        button.append(needle);
      }
      const quiet = document.createElement('span');
      quiet.className = 'preview-quiet-rail';
      quiet.setAttribute('aria-hidden','true');
      quiet.innerHTML = '<i></i>';
      button.after(quiet);
      const el = document.createElement('input');
      el.type = 'range'; el.min = '0'; el.max = '30'; el.step = '0.1';
      el.value = String(media ? media.currentTime || 0 : 0);
      el.className = 'preview-accessible-seek';
      el.setAttribute('aria-label', '预览进度（秒）');
      watch.after(el); range = el;
      el.oninput = () => seek(Number(el.value));
      el.onchange = () => { if (Number(el.value) >= limit) enter(); };

      let swallow = false;
      button.addEventListener('click', e => {
        if (swallow && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); }
        swallow = false;
      }, true);
      button.onpointerdown = e => {
        if (!valid() || entering || !e.isPrimary || e.button !== 0) return;
        swallow = false;
        drag = { id: e.pointerId, x: e.clientX, from: media ? media.currentTime : 0, moved: false };
        try { button.setPointerCapture(e.pointerId); } catch {}
      };
      function target(e) {
        const rect = button.getBoundingClientRect();
        const dur = media && Number.isFinite(media.duration) && media.duration > 1 ? Math.min(limit, media.duration) : limit;
        return Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))) * dur;
      }
      button.onpointermove = e => {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved && Math.abs(e.clientX - drag.x) < 5) return;
        if (!drag.moved) { drag.moved = true; ++request; if (media) media.pause(); state(); }
        seek(target(e));
      };
      function finish(e, cancel) {
        if (!drag || e.pointerId !== drag.id) return;
        const previous = drag; drag = null;
        if (!previous.moved) return;
        swallow = true;
        seek(cancel ? previous.from : target(e));
        state();
        const dur = media && Number.isFinite(media.duration) && media.duration > 1 ? Math.min(limit, media.duration) : limit;
        if (!cancel && viewTime >= dur - 0.05) { enter(); return; }
        play();
      }
      button.onpointerup = e => finish(e, false);
      button.onpointercancel = e => finish(e, true);
      button.onlostpointercapture = e => finish(e, true);
      paint();
    }

    function toggle() {
      if (locked) { locked = false; state(); return; }
      if (blocked || media?.error) {
        blocked = paused = false;
        if (media?.error) media.load();
        state(); play(); return;
      }
      paused = !paused;
      if (paused) { ++request; media?.pause(); }
      else play();
      state();
    }

    resume.onclick = toggle;
    hint.onclick = rateBadge.onclick = () => { if (locked) toggle(); };

    return { attach, bind, select, setActive, setCommentsOpen, enter, leave };
  };
})();

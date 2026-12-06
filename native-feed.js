(() => {
  'use strict';
  const byId = id => document.getElementById(id);

  /* First-frame CG poster matching each rebuilt high-motion lobby trailer */
  const TRAILER_POSTER = {
    deadcity: 'media/cg-drama/cg-1.jpg',
    metro: 'media/cg-drama/cg-5.jpg',
    woods: 'media/cg-drama/cg-17.jpg',
    archive: 'media/cg-drama/cg-9.jpg',
    island: 'media/cg-drama/cg-15.jpg',
    dawn: 'media/cg-drama/cg-15.jpg',
    quarry: 'media/cg-drama/cg-4.jpg',
    detroit: 'media/cg-drama/cg-9.jpg',
    wolf: 'media/cg-drama/cg-16.jpg',
    walking: 'media/cg-drama/cg-1.jpg',
    untildawn: 'media/cg-drama/cg-6.jpg'
  };

  window.createDramaFeed = function createDramaFeed({ works, ids, selectedEpisode, activate, paintFeed, trailer, setPlaybackActive }) {
    const app = byId('app'), player = byId('player'), liveUI = byId('feedUI');
    const list = document.createElement('section');
    list.id = 'dramaFeed';
    list.setAttribute('aria-label', '上下滑动浏览互动剧');
    list.hidden = true;
    app.insertBefore(list, player);

    const cards = new Map();
    let selected = null, visible = false, fingers = 0, settleTimer = 0;

    for (const id of ids) {
      const page = document.createElement('article');
      page.className = 'drama-page';
      page.dataset.work = id;
      page.setAttribute('aria-label', works[id].name);

      const stage = document.createElement('div');
      stage.className = 'slide-stage';
      const posterUrl = TRAILER_POSTER[id] || works[id].poster;
      stage.style.backgroundImage = 'url("' + posterUrl + '")';

      const video = document.createElement('video');
      video.className = 'slide-video';
      video.muted = video.defaultMuted = true;
      video.playsInline = true;
      video.disablePictureInPicture = true;
      video.preload = 'none';
      video.poster = posterUrl;
      for (const a of ['muted', 'playsinline', 'webkit-playsinline']) video.setAttribute(a, '');
      video.setAttribute('x5-playsinline', 'true');
      video.setAttribute('aria-hidden', 'true');

      const shade = document.createElement('div');
      shade.className = 'feed-preview-shade';
      shade.setAttribute('aria-hidden', 'true');

      const touch = document.createElement('div');
      touch.className = 'trailer-touch';
      touch.innerHTML = '<i class="trailer-edge left"></i><i class="trailer-edge right"></i>';

      stage.append(video, shade, touch);

      /* Passive UI clone inside each non-active slide (100% identical CSS geometry to live #feedUI!) */
      const passive = liveUI.cloneNode(true);
      for (const ctrl of passive.querySelectorAll('.preview-feedback,.preview-rate,.preview-resume')) ctrl.remove();
      passive.className = 'feed-passive-ui';
      passive.removeAttribute('hidden');
      passive.setAttribute('aria-hidden', 'true');
      passive.inert = true;
      for (const node of [passive, ...passive.querySelectorAll('[id]')]) {
        node.dataset.lobbyPart = node.id;
        node.removeAttribute('id');
      }
      paintFeed(passive, id, false);

      page.append(stage, passive);
      list.append(page);
      cards.set(id, { page, stage, video, touch, passive, srcLoaded: false });
    }

    /* 3-slide Douyin/Hongguo hardware-safe pre-decode pool: [index - 1, index, index + 1] */
    function syncVideoPool(activeId) {
      const activeIdx = ids.indexOf(activeId);
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i], c = cards.get(id), dist = Math.abs(i - activeIdx);
        const rawSrc = 'media/lobby-trailers/' + id + '.mp4';
        const wantSrc = window.MediaVault ? window.MediaVault.url(rawSrc) : rawSrc;
        if (dist <= 1) {
          c.video.preload = 'auto';
          if (!c.srcLoaded || c.video.getAttribute('src') !== wantSrc) {
            c.video.src = wantSrc;
            c.srcLoaded = true;
            c.video.load();
          }
          if (i !== activeIdx) {
            c.video.pause();
            if (c.video.readyState >= 1 && c.video.currentTime > 0.2) {
              try { c.video.currentTime = 0; } catch {}
            }
          }
        } else {
          if (c.srcLoaded) {
            c.video.pause();
            c.video.removeAttribute('src');
            c.video.load();
            c.srcLoaded = false;
          }
        }
      }
    }

    function mount(id) {
      const card = cards.get(id);
      if (!card) return;
      const changed = selected !== id;
      selected = id;

      /* Move live #feedUI INSIDE the active .drama-page so it scrolls 1:1 with its own slide — ZERO overlap! */
      if (liveUI.parentElement !== card.page) card.page.append(liveUI);
      liveUI.hidden = false;

      for (const [key, c] of cards) {
        const isAct = key === id;
        c.page.dataset.active = String(isAct);
        c.passive.hidden = isAct;
      }

      syncVideoPool(id);
      trailer.attach(card.video, card.touch, id, selectedEpisode(id));
      if (changed) {
        for (const [key, c] of cards) {
          if (key !== id) paintFeed(c.passive, key, false);
        }
      }
    }

    const info = byId('feedInfo');
    new ResizeObserver(() => {
      if (info.offsetHeight) app.style.setProperty('--info-height', info.offsetHeight + 'px');
    }).observe(info);

    function show(id) {
      const needsMount = !visible || selected !== id;
      visible = true;
      list.hidden = false;
      if (needsMount) mount(id);
      const page = cards.get(id).page;
      if (Math.abs(list.scrollTop - page.offsetTop) > 1) {
        list.scrollTo({ top: page.offsetTop, behavior: 'instant' });
      }
    }

    function hide() {
      visible = false;
      clearTimeout(settleTimer);
      fingers = 0;
      trailer.leave();
      for (const c of cards.values()) c.video.pause();
      list.hidden = true;
      liveUI.hidden = true;
    }

    function activateSlide(id) {
      if (!visible || app.dataset.channel !== 'drama' || !id || id === selected) return;
      activate(id);
      mount(id);
      setPlaybackActive(!document.hidden && byId('tmSheet').hidden);
    }

    /* Instant Douyin/Hongguo handoff the moment the incoming slide reaches >= 60% visibility */
    const io = new IntersectionObserver(entries => {
      if (!visible || app.dataset.channel !== 'drama' || fingers) return;
      let best = null, bestRatio = 0.58;
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
          bestRatio = entry.intersectionRatio;
          best = entry.target.dataset.work;
        }
      }
      if (best && best !== selected) activateSlide(best);
    }, { root: list, threshold: [0.6, 0.85, 0.98] });
    for (const c of cards.values()) io.observe(c.page);

    function settled() {
      if (!visible || app.dataset.channel !== 'drama' || fingers || !list.clientHeight) return;
      const index = Math.max(0, Math.min(ids.length - 1, Math.round(list.scrollTop / list.clientHeight)));
      const id = ids[index], page = cards.get(id).page;
      if (Math.abs(list.scrollTop - page.offsetTop) > list.clientHeight * 0.45) return;
      if (id !== selected) activateSlide(id);
    }

    function afterMotion() {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settled, 65);
    }
    list.addEventListener('scrollend', settled);
    list.addEventListener('scroll', afterMotion, { passive: true });
    list.addEventListener('touchstart', e => { fingers = e.touches.length; }, { passive: true });
    for (const name of ['touchend', 'touchcancel']) {
      list.addEventListener(name, e => { fingers = e.touches.length; afterMotion(); }, { passive: true });
    }
    new ResizeObserver(() => {
      if (visible && selected && !fingers) {
        list.scrollTo({ top: cards.get(selected).page.offsetTop, behavior: 'instant' });
      }
    }).observe(list);

    function scrollToWork(id) {
      if (visible && cards.has(id)) {
        list.scrollTo({
          top: cards.get(id).page.offsetTop,
          behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'
        });
      }
    }

    window.addEventListener('mediavaultready', () => {
      if (visible && selected) {
        syncVideoPool(selected);
        const card = cards.get(selected);
        if (card) trailer.attach(card.video, card.touch, selected, selectedEpisode(selected));
      }
    });

    window.addEventListener('communitychange', () => {
      if (!visible) return;
      for (const [key, c] of cards) {
        if (key !== selected) paintFeed(c.passive, key, false);
      }
    });

    return { show, hide, scrollToWork };
  };
})();

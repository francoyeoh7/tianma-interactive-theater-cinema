(() => {
  'use strict';

  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  const fmt = n => [Math.floor(n / 60), Math.floor(n % 60)]
    .map(value => String(value).padStart(2, '0')).join(':');
  const forkIcon = '<svg class="cr-fork-svg" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h3c3 0 3-4 6-4h3m-9 4c3 0 3 4 6 4h3m-2-10 2 2-2 2m0 4 2 2-2 2"/></svg>';
  const hexFrame = '<svg class="cr-hex-frame" aria-hidden="true" viewBox="0 0 38 34" fill="none"><path class="cr-hex-outer" d="M10.4 1.6H27.6L36.2 17L27.6 32.4H10.4L1.8 17Z"/><path class="cr-hex-inner" d="M12.2 4.6H25.8L32.7 17L25.8 29.4H12.2L5.3 17Z"/></svg>';
  const gameIcon = '<svg class="cr-game-svg" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 6.8h9a4.4 4.4 0 0 1 4.2 3.3l.7 3.1c.5 2.1-.8 3.6-2.4 2.4l-2-1.6H7l-2 1.6c-1.6 1.2-2.9-.3-2.4-2.4l.7-3.1A4.4 4.4 0 0 1 7.5 6.8Z"/><path d="M6.4 11.4h3.2M8 9.8v3.2"/><circle cx="15.8" cy="10.0" r="0.7" fill="currentColor" stroke="none"/><circle cx="15.8" cy="12.8" r="0.7" fill="currentColor" stroke="none"/><circle cx="14.4" cy="11.4" r="0.7" fill="currentColor" stroke="none"/><circle cx="17.2" cy="11.4" r="0.7" fill="currentColor" stroke="none"/></svg>';

  function mount(host, options = {}) {
    if (!host) return null;
    const clips = new Map((options.chapters || []).map(clip => [clip.id, clip]));
    const measured = new Map();
    const root = document.createElement('section');
    root.className = 'cine-rail';
    root.setAttribute('aria-label', '当前作品剧情轴');
    root.innerHTML = '<div class="cr-top"><button type="button" class="cr-return" hidden>返回当前进度</button></div>' +
      '<div class="cr-base" role="slider" tabindex="0" aria-label="剧情轴，横拖预览，点击展开剧情树或分支" aria-valuemin="0" aria-expanded="false"><canvas></canvas></div>' +
      '<section class="cr-tree" aria-label="剧情树" hidden>' +
        '<div class="cr-cards" tabindex="0" aria-label="剧情节点，左右拖动预览，下滑收起"><div class="cr-track"></div></div>' +
        '<div class="cr-tray" hidden><span class="cr-tray-badge" aria-hidden="true"></span><div class="cr-tray-list"></div></div>' +
      '</section>' +
      '<div class="cr-preview" hidden><img alt=""><div><strong></strong><p></p><time></time></div></div>';
    host.append(root);

    const find = selector => root.querySelector(selector);
    const base = find('.cr-base');
    const canvas = find('canvas');
    const ink = canvas.getContext('2d');
    const tree = find('.cr-tree');
    const cards = find('.cr-cards');
    const track = find('.cr-track');
    const tray = find('.cr-tray');
    const trayBadge = find('.cr-tray-badge');
    const trayList = find('.cr-tray-list');
    const preview = find('.cr-preview');
    const back = find('.cr-return');
    const player = host.parentElement;
    let state = { seen: {}, path: [], id: '', time: 0, playableNodes: [] };
    let drag = null, pending = null, selected = null, treeKey = '', trayKey = '', followedId = '';
    let width = 1, frame = 0, wakeTimer = 0, awakeUntil = 0, ignoreClickUntil = 0, trayHideTimer = 0;

    const video = options.video;
    let playbackFrame = 0;
    function animatePlayback() {
      playbackFrame = 0;
      if (!video || video.paused || video.ended || document.hidden || root.hidden || locked()) return;
      if (!video.seeking && video.readyState >= 2 && !drag) {
        state.time = state.replay ? Math.min(video.currentTime, state.seen[state.id] || 0) : video.currentTime;
        drawBase();
        if (!tree.hidden) updateCards();
      }
      playbackFrame = requestAnimationFrame(animatePlayback);
    }
    function wakePlayback() {
      if (!playbackFrame && video && !video.paused) playbackFrame = requestAnimationFrame(animatePlayback);
    }
    video?.addEventListener('playing', wakePlayback);
    const stopEvents = ['pause', 'ended', 'waiting', 'seeking'];
    for (const name of stopEvents) video?.addEventListener(name, drawBase);
    const locked = () => state.locked || ['decision', 'interaction'].includes(state.mode);
    const duration = id => Math.max(.01, measured.get(id) || Number(clips.get(id)?.duration) || .01);
    const visited = id => id === state.id || Object.hasOwn(state.seen, id);
    const elapsed = () => clamp(Number(state.time) || 0, 0, duration(state.id));
    const cap = id => clamp(Math.max(Number(state.seen[id]) || 0, id === state.id ? elapsed() : 0), 0, duration(id));
    const choices = id => clips.get(id)?.choices || [];
    const choiceId = choice => typeof choice === 'string' ? choice : choice.id;
    const hasFork = id => choices(id).length > 1 && cap(id) >= duration(id) - .12;
    const gameNodes = () => Array.isArray(state.playableNodes) ? state.playableNodes : [];
    const findGame = id => gameNodes().find(node => node.id === id);
    const gamesAfter = id => gameNodes().filter(node => node.after === id);
    const route = () => {
      const known = [...new Set(state.path.filter(id => clips.has(id) && visited(id)))];
      if (clips.has(state.id) && !known.includes(state.id)) known.push(state.id);
      return known;
    };

    function geometry() {
      const left = 18;
      const right = Math.max(left + 1, width - left - 34);
      const span = clamp((right - left) / 6, 25, 70);
      const gap = 3;
      let frontier = 0;
      const parts = route().map(id => {
        const part = { id, start: frontier, end: frontier + cap(id), branch: hasFork(id), games: gamesAfter(id) };
        frontier = part.end;
        return part;
      });
      const current = parts.find(part => part.id === state.id);
      const now = current ? current.start + elapsed() : 0;
      const maxStart = Math.max(0, frontier - span);
      const start = clamp(drag?.type === 'base' ? drag.start : now - span / 2, 0, maxStart);
      const end = Math.min(frontier, start + span);
      const visible = parts.filter(part => part.end > start && part.start < end);
      const scale = (right - left - Math.max(0, visible.length - 1) * gap) / Math.max(.001, end - start);
      let cursor = left;
      const segments = visible.map(part => {
        const from = Math.max(start, part.start), to = Math.min(end, part.end);
        const x = cursor;
        cursor += (to - from) * scale + gap;
        return { ...part, from, to, x, x2: cursor - gap };
      });
      const shown = pending ? parts.find(part => part.id === pending.id) : current;
      const time = shown ? shown.start + (pending ? pending.time : elapsed()) : now;
      const line = segments.find(part => part.id === shown?.id);
      let head = time >= end - .001 ? right : left;
      if (line && time >= start && time < end - .001) head = line.x + (time - line.from) * scale;
      return { left, right, span, start, maxStart, frontier, segments, time, head, scale };
    }

    function drawBase() {
      const rect = GameViewport.rect(canvas);
      if (!rect.width || !rect.height) return;
      width = rect.width;
      const dpr = Math.min(2, devicePixelRatio || 1);
      const pixelWidth = Math.round(rect.width * dpr), pixelHeight = Math.round(rect.height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ink.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink.clearRect(0, 0, rect.width, rect.height);
      const geo = geometry();
      const awake = !locked() && !state.quiet && (!!drag || performance.now() < awakeUntil);
      const y = rect.height - (awake ? 10 : 4), th = awake ? 6 : 2;
      function bar(from, to, color) {
        if (to <= from) return;
        ink.fillStyle = color;
        ink.beginPath();
        ink.roundRect(from, y - th / 2, to - from, th, th / 2);
        ink.fill();
      }
      function dot(x, radius, color) {
        ink.fillStyle = color;
        ink.beginPath();
        ink.arc(x, y, radius, 0, Math.PI * 2);
        ink.fill();
      }
      function hex(x, radius, color) {
        ink.fillStyle = color;
        ink.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const hx = x + Math.cos(a) * radius;
          const hy = y + Math.sin(a) * radius * .88;
          if (i === 0) ink.moveTo(hx, hy); else ink.lineTo(hx, hy);
        }
        ink.closePath();
        ink.fill();
      }
      for (const part of geo.segments) {
        bar(part.x, part.x2, '#ffffff40');
        bar(part.x, Math.min(part.x2, geo.head), awake ? '#ff2525' : '#fffffff2');
        if (part.games.length && part.to >= part.end) {
          const gx = part.branch ? Math.max(part.x + 4, part.x2 - 5) : part.x2 + 1.5;
          const snapped = part.games.some(node => pending?.snapGame === node.id);
          if (snapped) hex(gx, 7.8, '#ffffffcc');
          hex(gx, awake ? 5.2 : 2.5, awake && gx <= geo.head + 2 ? '#ff4646' : '#fff');
        }
        if (part.branch && part.to >= part.end) {
          const x = part.x2 + 1.5;
          if (pending?.snap === part.id) dot(x, 7, '#ffffffcc');
          dot(x, awake ? 4.7 : 1.6, awake && x <= geo.head + 2 ? '#ff2525' : '#fff');
        }
      }
      const advancing = video && !video.paused && !video.ended && !video.seeking && video.readyState >= 3;
      if (advancing && !locked() && !drag && tree.hidden && back.hidden &&
          geo.frontier > 0 && Math.abs(geo.time - geo.frontier) < .025 && Math.abs(geo.head - geo.right) < .5) {
        ['#ffffff3d', '#ffffff29', '#ffffff1f', '#ffffff0f'].forEach((color, i) => dot(geo.right + 11 + i * 7, 2, color));
      }
      dot(geo.head, awake ? 4 : 2.6, '#fff');
      base.setAttribute('aria-valuemax', geo.frontier.toFixed(2));
      base.setAttribute('aria-valuenow', geo.time.toFixed(2));
      base.setAttribute('aria-valuetext', fmt(geo.time));
    }

    function button(className, label, onClick) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = className;
      item.setAttribute('aria-label', label);
      item.onclick = onClick;
      return item;
    }

    function artwork(parent, poster) {
      if (!poster) return;
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      img.src = poster;
      parent.append(img);
    }

    function replay(id, time) {
      if (locked()) return;
      showTree(false);
      options.onReplay?.(id, time);
    }

    function launchGame(node) {
      if (locked() || !node) return;
      showTree(false);
      options.onPlayNode?.(node.id, node);
    }

    function hideTrayAnimated(immediate = false) {
      clearTimeout(trayHideTimer);
      root.classList.remove('cr-has-tray');
      tray.classList.remove('cr-tray-open');
      if (immediate || tray.hidden) {
        tray.classList.remove('cr-tray-leaving');
        tray.hidden = true;
        trayKey = '';
        return;
      }
      tray.classList.add('cr-tray-leaving');
      trayHideTimer = setTimeout(() => {
        tray.hidden = true;
        tray.classList.remove('cr-tray-leaving');
        trayKey = '';
        syncHeight();
      }, 280);
    }

    function renderTray(path) {
      if (!selected) {
        hideTrayAnimated(false);
        return;
      }
      const nextTrayKey = JSON.stringify([selected, selected.kind === 'fork' ? choices(selected.id).map(c => [choiceId(c), visited(choiceId(c)), path[path.indexOf(selected.id) + 1] === choiceId(c)]) : findGame(selected.id)]);
      if (nextTrayKey === trayKey && !tray.hidden && tray.classList.contains('cr-tray-open')) return;
      trayKey = nextTrayKey;
      clearTimeout(trayHideTimer);
      trayList.replaceChildren();
      tray.classList.remove('cr-tray-leaving', 'cr-tray-open');

      if (selected.kind === 'fork') {
        tray.dataset.kind = 'fork';
        trayBadge.innerHTML = forkIcon;
        const main = path[path.indexOf(selected.id) + 1];
        const routes = choices(selected.id).slice().sort((a, b) => Number(choiceId(b) === main) - Number(choiceId(a) === main));
        routes.forEach((choice, idx) => {
          const id = choiceId(choice), clip = clips.get(id), known = visited(id);
          const title = known ? choice.label || clip?.title || id : '未探索分支';
          const row = button('cr-route', title, () => replay(id, 0));
          row.style.setProperty('--i', String(idx));
          row.disabled = !known;
          if (id === main) row.classList.add('cr-route-main');
          const cover = document.createElement('span');
          cover.className = 'cr-route-cover';
          artwork(cover, known ? clip?.poster : '');
          const name = document.createElement('span');
          name.className = 'cr-route-name';
          name.textContent = title;
          const status = document.createElement('small');
          status.textContent = id === main ? '当前主线' : known ? '' : '未解锁';
          row.append(cover, name, status);
          trayList.append(row);
        });
      } else if (selected.kind === 'game') {
        const node = findGame(selected.id);
        if (!node) { hideTrayAnimated(true); return; }
        tray.dataset.kind = 'game';
        trayBadge.innerHTML = hexFrame + gameIcon;
        const meta = document.createElement('div');
        meta.className = 'cr-game-meta';
        meta.style.setProperty('--i', '0');
        meta.innerHTML = '<strong></strong><small></small>';
        meta.querySelector('strong').textContent = node.title;
        meta.querySelector('small').textContent = node.tag || '游戏节点';
        const row = button('cr-route cr-route-game', '重新体验 ' + node.title, () => launchGame(node));
        row.style.setProperty('--i', '1');
        const cover = document.createElement('span');
        cover.className = 'cr-route-cover';
        artwork(cover, node.poster || clips.get(node.after)?.poster || '');
        const name = document.createElement('span');
        name.className = 'cr-route-name';
        name.textContent = '重新体验';
        const status = document.createElement('small');
        status.textContent = '进入玩法 ›';
        row.append(cover, name, status);
        trayList.append(meta, row);
      }

      tray.hidden = false;
      root.classList.add('cr-has-tray');
      void tray.offsetWidth;
      tray.classList.add('cr-tray-open');
    }

    function updateCards() {
      if (tree.hidden) return;
      const path = route();
      if (selected?.kind === 'fork' && !hasFork(selected.id)) selected = null;
      if (selected?.kind === 'game' && !findGame(selected.id)) selected = null;
      const key = JSON.stringify([path, path.filter(hasFork), gameNodes(), selected]);
      if (key !== treeKey) {
        treeKey = key;
        track.replaceChildren();
        for (const id of path) {
          const clip = clips.get(id);
          const card = button('cr-card', '回放 ' + clip.title, () => replay(id, 0));
          card.dataset.clip = id;
          artwork(card, clip.poster);
          const name = document.createElement('span');
          name.textContent = clip.title;
          const needle = document.createElement('i');
          needle.className = 'cr-needle';
          card.append(name, needle);
          track.append(card);

          for (const node of gamesAfter(id)) {
            const isSelected = selected?.kind === 'game' && selected.id === node.id;
            const game = button('cr-node cr-game', '游戏节点：' + node.title, () => {
              if (selected?.kind === 'game' && selected.id === node.id) launchGame(node);
              else openSelection('game', node.id);
            });
            game.dataset.playable = node.id;
            game.title = node.title;
            game.setAttribute('aria-expanded', String(isSelected));
            game.innerHTML = hexFrame + gameIcon;
            track.append(game);
          }

          if (!hasFork(id)) continue;
          const isSelected = selected?.kind === 'fork' && selected.id === id;
          const fork = button('cr-node cr-fork', '查看' + clip.title + '的分支', () => {
            if (selected?.kind === 'fork' && selected.id === id) openSelection('', '');
            else openSelection('fork', id);
          });
          fork.dataset.fork = id;
          fork.setAttribute('aria-expanded', String(isSelected));
          fork.innerHTML = forkIcon;
          track.append(fork);
        }
        renderTray(path);
      }

      const activeId = pending?.id || state.id;
      for (const card of track.querySelectorAll('.cr-card')) {
        const id = card.dataset.clip, current = id === activeId;
        card.classList.toggle('at-head', current);
        card.classList.toggle('cr-current', id === state.id);
        const progress = current ? (pending?.time ?? elapsed()) / duration(id) : 0;
        card.style.setProperty('--cr-head', clamp(progress, 0, 1) * 100 + '%');
      }
      for (const fork of track.querySelectorAll('.cr-fork')) {
        fork.classList.toggle('cr-snapped', pending?.snap === fork.dataset.fork);
      }
      for (const game of track.querySelectorAll('.cr-game')) {
        game.classList.toggle('cr-snapped', pending?.snapGame === game.dataset.playable);
      }
    }

    function alignTo(id, selector) {
      const target = track.querySelector('[' + selector + '="' + CSS.escape(id) + '"]');
      if (!target) return;
      const bounds = GameViewport.rect(cards), item = GameViewport.rect(target);
      if (item.left < bounds.left + 10 || item.right > bounds.right - 10) {
        cards.scrollLeft += item.left + item.width / 2 - bounds.left - bounds.width / 2;
      }
    }

    function showTree(open) {
      if (open && locked()) return;
      const changed = tree.hidden === open;
      const keyboardOpen = document.activeElement === base;
      tree.hidden = !open;
      root.classList.toggle('cr-expanded', open);
      base.setAttribute('aria-expanded', String(open));
      if (!open) {
        selected = null;
        hideTrayAnimated(true);
        followedId = '';
        syncHeight();
        drawBase();
        if (tree.contains(document.activeElement)) base.focus({ preventScroll: true });
        return;
      }
      updateCards();
      syncHeight();
      if (changed) {
        alignTo(state.id, 'data-clip');
        followedId = state.id;
        if (keyboardOpen) cards.focus({ preventScroll: true });
      }
    }

    function syncHeight() {
      if (tree.hidden) player.style.removeProperty('--cr-panel-height');
      else player.style.setProperty('--cr-panel-height', tree.offsetHeight + 'px');
    }

    function openSelection(kind, id) {
      if (locked()) return;
      const prevAttr = document.activeElement?.dataset.fork
        ? ['data-fork', document.activeElement.dataset.fork]
        : document.activeElement?.dataset.playable
          ? ['data-playable', document.activeElement.dataset.playable]
          : null;
      selected = kind && id ? { kind, id } : null;
      showTree(true);
      if (selected) alignTo(selected.id, selected.kind === 'game' ? 'data-playable' : 'data-fork');
      if (prevAttr) track.querySelector('[' + prevAttr[0] + '="' + CSS.escape(prevAttr[1]) + '"]')?.focus({ preventScroll: true });
    }

    function locateBase(x, snap = true) {
      const geo = geometry();
      let nearest = null, distance = Infinity;
      for (const part of geo.segments) {
        if (!snap || part.to < part.end) continue;
        if (part.games.length) {
          const gx = part.branch ? Math.max(part.x + 4, part.x2 - 5) : part.x2 + 1.5;
          const gDelta = Math.abs(gx - x);
          const gameId = part.games[0].id;
          if (gDelta < distance && gDelta <= (pending?.snapGame === gameId ? 18 : 13)) {
            nearest = { id: part.id, time: cap(part.id), snapGame: gameId };
            distance = gDelta;
          }
        }
        if (part.branch) {
          const delta = Math.abs(part.x2 + 1.5 - x);
          if (delta < distance && delta <= (pending?.snap === part.id ? 18 : 13)) {
            nearest = { id: part.id, time: cap(part.id), snap: part.id };
            distance = delta;
          }
        }
      }
      if (nearest) return nearest;
      const part = geo.segments.find(segment => x <= segment.x2 + 1.5) || geo.segments.at(-1);
      if (!part) return { id: state.id, time: elapsed() };
      return { id: part.id, time: clamp(part.from - part.start + (x - part.x) / geo.scale, part.from - part.start, part.to - part.start) };
    }

    function locateCard(clientX) {
      let best = null, distance = Infinity;
      for (const item of track.children) {
        const rect = GameViewport.rect(item);
        const x = rect.left + rect.width / 2;
        const dx = Math.abs(x - clientX);
        const playable = item.dataset.playable;
        if (playable) {
          if (dx <= (pending?.snapGame === playable ? 21 : 17)) {
            const node = findGame(playable);
            if (node) return { id: node.after, time: cap(node.after), snapGame: playable };
          }
          continue;
        }
        const gate = item.dataset.fork;
        if (gate) {
          if (dx <= (pending?.snap === gate ? 20 : 16)) {
            return { id: gate, time: cap(gate), snap: gate };
          }
          continue;
        }
        const edge = Math.abs(clientX - clamp(clientX, rect.left, rect.right));
        if (edge >= distance) continue;
        const id = item.dataset.clip;
        best = { id, time: Math.min(cap(id), clamp((clientX - rect.left) / rect.width, 0, 1) * duration(id)) };
        distance = edge;
      }
      return best;
    }

    function scrub() {
      pending = drag.type === 'base' ? locateBase(drag.x) : locateCard(drag.x);
      if (!pending) return;
      const { id, time, snap, snapGame } = pending;
      const clip = clips.get(id);
      if (!clip) return;
      const gameNode = snapGame ? findGame(snapGame) : null;
      preview.hidden = false;
      const img = preview.querySelector('img');
      const poster = gameNode?.poster || clip.poster;
      img.hidden = !poster;
      if (poster && img.getAttribute('src') !== poster) img.src = poster;
      preview.querySelector('strong').textContent = drag.cancel ? '松手取消' : gameNode ? gameNode.title : clip.title;
      preview.querySelector('p').textContent = drag.cancel ? '' : gameNode ? '游戏节点 · 松手选中' : snap ? '分支节点' : clip.caption || '';
      preview.querySelector('time').textContent = gameNode ? (gameNode.tag || '可重新体验') : (fmt(time) + ' / ' + fmt(duration(id)));
      const bounds = GameViewport.rect(root), w = preview.offsetWidth;
      const x = drag.type === 'base' ? drag.x : drag.x - bounds.left;
      preview.style.left = clamp(x - w / 2, 4, Math.max(4, bounds.width - w - 4)) + 'px';
      drawBase();
      updateCards();
    }

    function moveAtEdge(now) {
      if (!drag?.moved) return;
      const dt = Math.min(.06, (now - (drag.last || now)) / 1000);
      drag.last = now;
      const geo = geometry();
      const bounds = GameViewport.rect(cards);
      const left = drag.type === 'base' ? geo.left : bounds.left;
      const right = drag.type === 'base' ? geo.right : bounds.right;
      const speed = clamp((drag.x - right + 26) / 26, 0, 1) - clamp((left + 26 - drag.x) / 26, 0, 1);
      if (speed && !drag.cancel) {
        if (drag.type === 'base') drag.start = clamp(drag.start + speed * geo.span * dt, 0, geo.maxStart);
        else cards.scrollLeft += speed * 285 * dt;
        scrub();
      }
      frame = requestAnimationFrame(moveAtEdge);
    }

    function clearDrag() {
      cancelAnimationFrame(frame);
      frame = 0;
      const held = drag?.moved;
      drag = null;
      pending = null;
      preview.hidden = true;
      if (held) options.onHold?.(false);
    }

    function wake() {
      awakeUntil = performance.now() + 1800;
      clearTimeout(wakeTimer);
      wakeTimer = setTimeout(drawBase, 1810);
    }

    function bindDrag(surface, type) {
      surface.onpointerdown = event => {
        if (locked() || drag || event.button !== 0 || !clips.has(state.id)) return;
        ignoreClickUntil = 0;
        const left = GameViewport.rect(base).left;
        drag = {
          id: event.pointerId, type, left, x: type === 'base' ? GameViewport.point(root, event).x - left : GameViewport.point(root, event).x,
          originX: GameViewport.point(root, event).x, originY: GameViewport.point(root, event).y, start: geometry().start, moved: false, cancel: false
        };
        if (type === 'base') surface.setPointerCapture(event.pointerId);
        wake();
        drawBase();
      };
      surface.onpointermove = event => {
        if (drag?.id !== event.pointerId || drag.type !== type) return;
        const dx = GameViewport.point(root, event).x - drag.originX, dy = GameViewport.point(root, event).y - drag.originY;
        if (type === 'tree' && !drag.moved && dy > 32 && dy > Math.abs(dx)) {
          ignoreClickUntil = performance.now() + 350;
          clearDrag();
          showTree(false);
          return;
        }
        if (!drag.moved && Math.abs(dx) > 5) {
          drag.moved = true;
          surface.setPointerCapture(event.pointerId);
          options.onHold?.(true);
          frame = requestAnimationFrame(moveAtEdge);
        }
        if (!drag.moved) return;
        drag.x = type === 'base' ? GameViewport.point(root, event).x - drag.left : GameViewport.point(root, event).x;
        drag.cancel = dy < -55;
        scrub();
      };
      surface.onpointerup = event => {
        if (drag?.id !== event.pointerId || drag.type !== type) return;
        const gesture = drag;
        const hit = pending || (type === 'base' ? locateBase(gesture.x) : null);
        clearDrag();
        if (gesture.moved || type === 'base') ignoreClickUntil = performance.now() + 350;
        if (!gesture.cancel && !locked()) {
          if (hit?.snapGame) openSelection('game', hit.snapGame);
          else if (hit?.snap) openSelection('fork', hit.snap);
          else if (gesture.moved && hit) replay(hit.id, hit.time);
          else if (type === 'base') showTree(true);
        }
        drawBase();
        updateCards();
      };
      surface.onpointercancel = surface.onlostpointercapture = event => {
        if (event.type === 'lostpointercapture' && event.target !== surface) return;
        if (drag?.id !== event.pointerId || drag.type !== type) return;
        clearDrag();
        drawBase();
        updateCards();
      };
    }

    function closeFromPicture(event) {
      if (!tree.hidden && !root.contains(event.target) && !event.target.closest('button, a, [role="dialog"]')) {
        showTree(false);
      }
    }

    player.addEventListener('pointerup', closeFromPicture);
    bindDrag(base, 'base');
    bindDrag(cards, 'tree');
    tree.addEventListener('pointerdown', () => { ignoreClickUntil = 0; }, true);
    tree.addEventListener('click', event => {
      if (event.detail && performance.now() < ignoreClickUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !tree.hidden) {
        event.preventDefault();
        event.stopPropagation();
        showTree(false);
        base.focus({ preventScroll: true });
      }
    });
    base.onkeydown = event => {
      if (locked()) return;
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        showTree(true);
      } else if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        const geo = geometry();
        const hit = locateBase(geo.head + (event.key === 'ArrowLeft' ? -1 : 1) * geo.scale, false);
        replay(hit.id, hit.time);
      }
    };
    back.onclick = () => {
      showTree(false);
      options.onResume?.();
    };

    const resize = new ResizeObserver(() => {
      drawBase();
      syncHeight();
    });
    resize.observe(base);
    resize.observe(tree);

    return {
      update(next) {
        if (next.id && Number.isFinite(next.duration) && next.duration > 0) measured.set(next.id, next.duration);
        state = { ...next, seen: next.seen || {}, path: next.path || [], playableNodes: next.playableNodes || [] };
        root.hidden = !clips.has(state.id);
        root.classList.toggle('cr-locked', !!locked());
        base.setAttribute('aria-disabled', String(!!locked()));
        base.tabIndex = locked() ? -1 : 0;
        back.hidden = !(state.replay || state.mode === 'replay');
        if (locked() || root.hidden) {
          clearDrag();
          if (!tree.hidden) showTree(false);
        }
        wakePlayback();
        drawBase();
        updateCards();
        if (!tree.hidden && !drag && !selected && followedId !== state.id) {
          alignTo(state.id, 'data-clip');
          followedId = state.id;
        }
      },
      closeTree() {
        if (tree.hidden) return false;
        showTree(false);
        return true;
      },
      destroy() {
        clearDrag();
        clearTimeout(wakeTimer);
        clearTimeout(trayHideTimer);
        video?.removeEventListener('playing', wakePlayback);
        for (const name of stopEvents) video?.removeEventListener(name, drawBase);
        cancelAnimationFrame(playbackFrame);
        resize.disconnect();
        player.removeEventListener('pointerup', closeFromPicture);
        player.style.removeProperty('--cr-panel-height');
        root.remove();
      }
    };
  }

  window.CineRail = { mount };
})();

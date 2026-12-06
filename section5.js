(() => {
  'use strict';

  const app = document.getElementById('app');
  const player = document.getElementById('player');
  if (!app || !player) return;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const fmtCount = n => n >= 10000 ? (n / 10000).toFixed(1).replace(/\.0$/, '') + 'w' : String(n);

  const ICONS = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18 9 12l6-6"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 5v4.2C8.4 9.7 5 13 4 18.5c2.2-2.7 5.5-4 10-4V19l7-7-7-7Z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.3C1.4 7.8 3.6 4.5 7 4.5c2 0 3.7 1.1 5 2.8 1.3-1.7 3-2.8 5-2.8 3.4 0 5.6 3.3 4.3 6.7-1.8 4.7-9.3 9.3-9.3 9.3Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.2 2.8 5.7 6.3.9-4.6 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3-4.6-4.4 6.3-.9L12 3.2Z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></svg>',
    thumb: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3Zm2 10h7.8a2 2 0 0 0 1.9-1.4l1.8-6A2 2 0 0 0 18.6 10H14l.7-3.4c.2-1-.4-2-1.4-2.3L12 4l-3 5.5V20Z"/></svg>',
    speed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5" opacity=".45"/><path d="M12 12 16 8.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
    fast: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 6.5v11l7.5-5.5L4 6.5Zm8.5 0v11L20 12l-7.5-5.5Z"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18" cy="12" r="1.9"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>'
  };

  /* =========================================================================
   * 1. Short Drama Detail Sheet (60:5132): Video shrinks & shifts UP, detail slides UP
   * ========================================================================= */
  let detailWorkId = '';
  const detailLayer = el('section', 's5-detail-layer');
  detailLayer.id = 'dramaDetailLayer';
  detailLayer.setAttribute('aria-label', '互动短剧详情');
  detailLayer.hidden = true;
  detailLayer.innerHTML =
    '<div class="s5-detail-top">' +
      '<button type="button" class="s5-detail-back" aria-label="返回短剧预览">' + ICONS.back + '</button>' +
      '<button type="button" class="s5-detail-share" aria-label="分享">' + ICONS.share + '</button>' +
      '<div class="s5-detail-prog"><i></i></div>' +
    '</div>' +
    '<div class="s5-detail-sheet">' +
      '<div class="s5-detail-scroll">' +
        '<h1 class="s5-detail-title"></h1>' +
        '<div class="s5-detail-badges"></div>' +
        '<button type="button" class="s5-detail-desc"></button>' +
        '<div class="s5-detail-tags"></div>' +
        '<section class="s5-detail-reviews">' +
          '<header><div><b>剧评</b><span class="s5-rev-count"></span></div><button type="button" class="s5-write-rev">' + ICONS.pen + '<span>写点评</span></button></header>' +
          '<div class="s5-rev-list"></div>' +
        '</section>' +
      '</div>' +
      '<footer class="s5-detail-dock">' +
        '<button type="button" class="s5-dock-pill" data-act="like">' + ICONS.heart + '<span>0</span></button>' +
        '<button type="button" class="s5-dock-pill" data-act="collect">' + ICONS.star + '<span>0</span></button>' +
        '<button type="button" class="s5-dock-play" aria-label="立即播放">' + ICONS.play + '</button>' +
      '</footer>' +
    '</div>';
  app.append(detailLayer);

  const defaultReviews = [
    { user: '手机勿响的穿越者', likes: 119, text: '从核心剧情与世界观来看，本作的创意是最大亮点。制作团队巧妙抓住了极限处境下的抉择张力。' },
    { user: '夜班车乘客', likes: 42, text: '剧情轴回退切分支非常顺滑，多周目探索不同路线完全不会出戏。' }
  ];

  function paintDramaDetail() {
    if (!detailWorkId || !window.Theater?.workInfo) return;
    const w = window.Theater.workInfo(detailWorkId);
    if (!w) return;
    const stats = window.Community?.stats ? window.Community.stats(detailWorkId) : { liked: false, collected: false, likes: 1200, collects: 680, comments: 128 };
    detailLayer.querySelector('.s5-detail-title').textContent = w.name;

    const badges = detailLayer.querySelector('.s5-detail-badges');
    const score = detailWorkId === 'deadcity' ? '4.6' : detailWorkId === 'metro' ? '4.8' : '4.7';
    const views = detailWorkId === 'deadcity' ? '1982.2w' : fmtCount(Math.max(128000, (stats.likes || 500) * 86));
    badges.innerHTML =
      '<span class="s5-badge-score"><b>' + score + '</b> 高分</span>' +
      '<span class="s5-badge-stat"><b>' + views + '</b> 次播放</span>' +
      '<span class="s5-badge-stat">热度榜 <b>Top3</b></span>';

    const descBtn = detailLayer.querySelector('.s5-detail-desc');
    descBtn.textContent = w.desc || '';
    descBtn.classList.remove('expanded');

    const tagsEl = detailLayer.querySelector('.s5-detail-tags');
    const parts = (w.genre || '悬疑 · 互动 · 多结局').split(/\s*[·/]\s*/).filter(Boolean).slice(0, 4);
    tagsEl.replaceChildren(...parts.map(t => {
      const chip = el('span', 's5-tag-chip', t + ' ›');
      return chip;
    }));

    detailLayer.querySelector('.s5-rev-count').textContent = String(Math.max(stats.comments || 0, defaultReviews.length));
    const revList = detailLayer.querySelector('.s5-rev-list');
    revList.replaceChildren(...defaultReviews.map(r => {
      const card = el('article', 's5-rev-item');
      card.innerHTML =
        '<div class="s5-rev-head">' +
          '<span class="s5-rev-ava" aria-hidden="true">' + r.user.slice(0, 1) + '</span>' +
          '<b></b>' +
          '<span class="s5-rev-like">' + ICONS.thumb + '<i>' + r.likes + '</i></span>' +
        '</div>' +
        '<p></p>';
      card.querySelector('b').textContent = r.user;
      card.querySelector('p').textContent = r.text;
      return card;
    }));

    const likeBtn = detailLayer.querySelector('[data-act=like]');
    likeBtn.setAttribute('aria-pressed', String(!!stats.liked));
    likeBtn.querySelector('span').textContent = fmtCount(stats.likes || 0);
    const colBtn = detailLayer.querySelector('[data-act=collect]');
    colBtn.setAttribute('aria-pressed', String(!!stats.collected));
    colBtn.querySelector('span').textContent = fmtCount(stats.collects || 0);
  }

  let detailHideTimer = 0;
  function setDetailProgress(p) {
    app.style.setProperty('--detail-p', String(Math.max(0, Math.min(1, p))));
  }
  function openDramaDetail(id) {
    if (!id) return;
    detailWorkId = id;
    clearTimeout(detailHideTimer);
    paintDramaDetail();
    detailScroll.scrollTop = 0;
    detailLayer.hidden = false;
    app.classList.remove('drama-detail-dragging');
    detailLayer.classList.remove('is-leaving');
    setDetailProgress(0);
    void detailLayer.offsetWidth;
    app.classList.add('drama-detail-open');
    detailLayer.classList.add('is-open');
    setDetailProgress(1);
  }

  function closeDramaDetail(immediate = false) {
    if (detailLayer.hidden && !app.classList.contains('drama-detail-open')) return;
    clearTimeout(detailHideTimer);
    app.classList.remove('drama-detail-dragging', 'drama-detail-open');
    detailLayer.classList.remove('is-open');
    setDetailProgress(0);
    if (immediate) {
      detailLayer.classList.remove('is-leaving');
      detailLayer.hidden = true;
      return;
    }
    detailLayer.classList.add('is-leaving');
    detailHideTimer = setTimeout(() => {
      detailLayer.hidden = true;
      detailLayer.classList.remove('is-leaving');
    }, 460);
  }

  detailLayer.querySelector('.s5-detail-back').onclick = () => closeDramaDetail(false);
  detailLayer.querySelector('.s5-detail-desc').onclick = e => e.currentTarget.classList.toggle('expanded');
  detailLayer.querySelector('.s5-detail-share').onclick = () => {
    const w = window.Theater?.workInfo?.(detailWorkId);
    navigator.clipboard?.writeText(location.href).catch(() => {});
    window.Theater?.toast?.('已复制「' + (w?.name || '作品') + '」链接');
  };
  detailLayer.querySelector('.s5-write-rev').onclick = () => {
    if (detailWorkId) window.Theater?.openComments?.(detailWorkId);
  };
  detailLayer.querySelector('[data-act=like]').onclick = () => {
    if (!detailWorkId || !window.Community?.like) return;
    window.Community.like(detailWorkId);
    paintDramaDetail();
    window.Theater?.refreshFeed?.();
  };
  detailLayer.querySelector('[data-act=collect]').onclick = () => {
    if (!detailWorkId || !window.Community?.collect) return;
    window.Community.collect(detailWorkId);
    paintDramaDetail();
    window.Theater?.refreshFeed?.();
  };
  detailLayer.querySelector('.s5-dock-play').onclick = () => {
    const id = detailWorkId;
    closeDramaDetail(true);
    if (id) window.Theater?.openWork?.(id);
  };

  /* Silky 1:1 finger-following swipe-down dismiss anywhere on detail view (video top or sheet at scrollTop=0) */
  const detailSheet = detailLayer.querySelector('.s5-detail-sheet');
  const detailScroll = detailLayer.querySelector('.s5-detail-scroll');
  let detailDrag = null, suppressDetailClickUntil = 0;

  detailLayer.addEventListener('click', e => {
    if (performance.now() < suppressDetailClickUntil) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  function startDetailDrag(id, x, y, onTopArea) {
    if (!app.classList.contains('drama-detail-open')) return;
    if (!onTopArea && detailScroll.scrollTop > 2) return;
    detailDrag = { id, x, y, lastY: y, lastT: performance.now(), vy: 0, dy: 0, active: false, onTopArea };
  }
  function moveDetailDrag(id, x, y, prevent) {
    if (!detailDrag || detailDrag.id !== id) return;
    const dx = x - detailDrag.x, dy = y - detailDrag.y;
    if (!detailDrag.active) {
      if (dy < 8) {
        if (Math.abs(dx) > 12 || dy < -10) detailDrag = null;
        return;
      }
      if (Math.abs(dy) < Math.abs(dx) * 1.15) { detailDrag = null; return; }
      if (!detailDrag.onTopArea && detailScroll.scrollTop > 2) { detailDrag = null; return; }
      detailDrag.active = true;
      app.classList.add('drama-detail-dragging');
    }
    if (prevent) prevent();
    const now = performance.now();
    const dt = Math.max(8, now - detailDrag.lastT);
    detailDrag.vy = detailDrag.vy * 0.55 + ((y - detailDrag.lastY) / dt) * 0.45;
    detailDrag.lastY = y;
    detailDrag.lastT = now;
    detailDrag.dy = Math.max(0, dy);
    const travel = Math.max(260, (app.clientHeight || 874) * 0.44);
    setDetailProgress(1 - detailDrag.dy / travel);
  }
  function finishDetailDrag(id, cancel = false) {
    if (!detailDrag || detailDrag.id !== id) return;
    const d = detailDrag;
    detailDrag = null;
    if (!d.active) return;
    suppressDetailClickUntil = performance.now() + 300;
    app.classList.remove('drama-detail-dragging');
    if (!cancel && (d.dy > 76 || d.vy > 0.42)) {
      closeDramaDetail(false);
    } else {
      setDetailProgress(1);
    }
  }

  detailLayer.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    if (e.target.closest('.s5-detail-back, .s5-detail-share, .s5-detail-dock, .s5-write-rev')) return;
    startDetailDrag(e.pointerId, e.clientX, e.clientY, !!e.target.closest('.s5-detail-top'));
  });
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    moveDetailDrag(e.pointerId, e.clientX, e.clientY);
  });
  window.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') finishDetailDrag(e.pointerId, false); });
  window.addEventListener('pointercancel', e => { if (e.pointerType !== 'touch') finishDetailDrag(e.pointerId, true); });

  detailLayer.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    if (e.target.closest('.s5-detail-back, .s5-detail-share, .s5-detail-dock, .s5-write-rev')) return;
    const t = e.touches[0];
    startDetailDrag(t.identifier, t.clientX, t.clientY, !!e.target.closest('.s5-detail-top'));
  }, { passive: true });
  detailLayer.addEventListener('touchmove', e => {
    if (!detailDrag) return;
    const t = [...e.touches].find(item => item.identifier === detailDrag.id);
    if (!t) return;
    moveDetailDrag(t.identifier, t.clientX, t.clientY, () => { if (e.cancelable) e.preventDefault(); });
  }, { passive: false });
  detailLayer.addEventListener('touchend', e => {
    if (!detailDrag) return;
    const t = [...e.changedTouches].find(item => item.identifier === detailDrag.id);
    if (t) finishDetailDrag(t.identifier, false);
  });
  detailLayer.addEventListener('touchcancel', e => {
    if (!detailDrag) return;
    const t = [...e.changedTouches].find(item => item.identifier === detailDrag.id);
    if (t) finishDetailDrag(t.identifier, true);
  });

  /* =========================================================================
   * 2. Formal Drama Player HUD (60:5262, 60:4963, 60:4921, 60:5296, 60:5005)
   * ========================================================================= */
  const topBar = document.getElementById('top');
  const btnMenu = document.getElementById('btnMenu');
  const btnShow = document.getElementById('btnShow');
  if (btnMenu) btnMenu.innerHTML = ICONS.back;

  const topRight = el('div', 's5-top-right');
  const speedBtn = el('button', 's5-speed-pill');
  speedBtn.id = 'viewerSpeed';
  speedBtn.type = 'button';
  speedBtn.setAttribute('aria-label', '切换播放倍速');
  speedBtn.innerHTML = ICONS.speed + '<span>1.0x</span>';
  speedBtn.onclick = () => {
    if (!window.Drama?.cycleSpeed) return;
    window.Drama.cycleSpeed();
    syncPlayerHud();
  };
  if (btnShow && topBar) {
    btnShow.innerHTML = ICONS.dots;
    topRight.append(speedBtn, btnShow);
    topBar.append(topRight);
  }

  /* Update formal player lockZone text to match 60:5296 & 60:5005 */
  const lockZone = document.getElementById('lockZone');
  if (lockZone) {
    const t1 = lockZone.querySelector('.t1');
    const t2 = lockZone.querySelector('.t2');
    if (t1) t1.textContent = '上划锁定倍速';
    if (t2) t2.textContent = '松手锁定2.0倍速播放';
  }

  function syncPlayerHud() {
    if (app.dataset.mode !== 'viewer' || !window.Drama?.status) return;
    const sp = window.Drama.getSpeed ? window.Drama.getSpeed() : { rate: 1, baseRate: 1, fast: false, fastRate: 2 };
    if (sp.fast) {
      speedBtn.classList.add('is-fast');
      speedBtn.innerHTML = ICONS.fast + '<span>' + Number(sp.fastRate || 2).toFixed(1) + '倍速播放中</span>';
    } else {
      speedBtn.classList.remove('is-fast');
      const rTxt = Number(sp.baseRate || 1) === 1 ? '1.0x' : sp.baseRate + 'x';
      if (speedBtn.dataset.r !== rTxt) {
        speedBtn.dataset.r = rTxt;
        speedBtn.innerHTML = ICONS.speed + '<span>' + rTxt + '</span>';
      }
    }
  }
  setInterval(syncPlayerHud, 220);

  /* =========================================================================
   * 3. Swipe-Up Full Vertical Story Tree (64:929)
   * ========================================================================= */
  const treeSheet = el('section', 's5-tree-sheet');
  treeSheet.id = 'storyTreeSheet';
  treeSheet.setAttribute('aria-label', '完整剧情图谱');
  treeSheet.hidden = true;
  treeSheet.innerHTML =
    '<header class="s5-tree-head">' +
      '<h2></h2>' +
      '<button type="button" class="s5-tree-close" aria-label="收起剧情图谱">' + ICONS.close + '</button>' +
    '</header>' +
    '<div class="s5-tree-scroll"><div class="s5-tree-canvas"><svg class="s5-tree-svg" aria-hidden="true"></svg><div class="s5-tree-nodes"></div></div></div>';
  player.append(treeSheet);

  let treeHideTimer = 0;

  function renderStoryTree() {
    const g = window.Drama?.graph?.();
    if (!g) return;
    treeSheet.querySelector('h2').textContent = g.title || '剧情章节';
    const svg = treeSheet.querySelector('.s5-tree-svg');
    const nodesHost = treeSheet.querySelector('.s5-tree-nodes');
    const canvasBox = treeSheet.querySelector('.s5-tree-canvas');
    nodesHost.replaceChildren();
    svg.replaceChildren();

    /* BFS from 'open' to organize into depth levels, including immediate undiscovered children */
    const levels = new Map();
    const depthOf = new Map();
    const visible = new Set();
    const edges = [];
    const queue = ['open'];
    depthOf.set('open', 0);

    while (queue.length) {
      const id = queue.shift();
      if (!g.nodes[id]) continue;
      const d = depthOf.get(id);
      const isDisc = g.disc(id);
      if (!isDisc) continue;
      visible.add(id);
      const kids = g.children[id] || [];
      for (const cid of kids) {
        if (!g.nodes[cid]) continue;
        const cDisc = g.disc(cid);
        if (!depthOf.has(cid)) depthOf.set(cid, d + 1);
        edges.push([id, cid, cDisc]);
        visible.add(cid);
        if (cDisc && !queue.includes(cid)) queue.push(cid);
      }
    }
    if (!visible.size) visible.add('open');

    for (const id of visible) {
      const d = depthOf.get(id) || 0;
      if (!levels.has(d)) levels.set(d, []);
      levels.get(d).push(id);
    }

    const CARD_W = 132, CARD_H = 72, GAP_X = 8, STEP_Y = 148, PAD_TOP = 20, PAD_X = 16;
    const sortedDepths = [...levels.keys()].sort((a, b) => a - b);
    const maxCols = Math.max(1, ...sortedDepths.map(d => levels.get(d).length));
    const viewW = Math.max(treeSheet.clientWidth || 402, maxCols * CARD_W + (maxCols - 1) * GAP_X + PAD_X * 2);
    const totalH = PAD_TOP + sortedDepths.length * STEP_Y + 40;
    canvasBox.style.width = viewW + 'px';
    canvasBox.style.height = totalH + 'px';
    svg.setAttribute('viewBox', '0 0 ' + viewW + ' ' + totalH);
    svg.style.width = viewW + 'px';
    svg.style.height = totalH + 'px';

    const pos = new Map();
    for (const d of sortedDepths) {
      const row = levels.get(d);
      /* Put current-route node near center */
      const rowW = row.length * CARD_W + (row.length - 1) * GAP_X;
      const startX = (viewW - rowW) / 2;
      const y = PAD_TOP + d * STEP_Y;
      row.forEach((id, i) => {
        const x = startX + i * (CARD_W + GAP_X);
        pos.set(id, { x, y, cx: x + CARD_W / 2, top: y, bottom: y + CARD_H });
      });
    }

    /* Draw curved rounded-elbow SVG connectors matching 64:929 */
    const ns = 'http://www.w3.org/2000/svg';
    const seenEdges = new Set();
    for (const [fromId, toId, discovered] of edges) {
      const k = fromId + '>' + toId;
      if (seenEdges.has(k) || !pos.has(fromId) || !pos.has(toId)) continue;
      seenEdges.add(k);
      const a = pos.get(fromId), b = pos.get(toId);
      const midY = a.bottom + (b.top - a.bottom) * 0.48;
      const dx = b.cx - a.cx;
      const r = Math.min(14, Math.abs(dx) / 2, (b.top - a.bottom) / 3);
      let dStr;
      if (Math.abs(dx) < 2) {
        dStr = 'M ' + a.cx + ' ' + (a.bottom + 4) + ' L ' + b.cx + ' ' + (b.top - 4);
      } else {
        const dir = dx > 0 ? 1 : -1;
        dStr = 'M ' + a.cx + ' ' + (a.bottom + 4) +
          ' L ' + a.cx + ' ' + (midY - r) +
          ' Q ' + a.cx + ' ' + midY + ' ' + (a.cx + dir * r) + ' ' + midY +
          ' L ' + (b.cx - dir * r) + ' ' + midY +
          ' Q ' + b.cx + ' ' + midY + ' ' + b.cx + ' ' + (midY + r) +
          ' L ' + b.cx + ' ' + (b.top - 4);
      }
      const pathEl = document.createElementNS(ns, 'path');
      pathEl.setAttribute('d', dStr);
      pathEl.setAttribute('fill', 'none');
      pathEl.setAttribute('stroke', discovered ? '#ffffff' : 'rgba(255,255,255,0.16)');
      pathEl.setAttribute('stroke-width', discovered ? '2' : '1.5');
      pathEl.setAttribute('stroke-linecap', 'round');
      svg.append(pathEl);
    }

    /* Render 132x72 r=10 node cards matching 64:929 */
    for (const [id, p] of pos.entries()) {
      const node = g.nodes[id];
      const discovered = g.disc(id);
      const isCur = id === g.current;
      const card = el('button', 's5-tree-card' + (isCur ? ' is-current' : '') + (discovered ? '' : ' is-locked'));
      card.type = 'button';
      card.style.left = p.x + 'px';
      card.style.top = p.y + 'px';
      if (discovered) {
        const img = el('img');
        img.alt = '';
        img.src = g.posterOf(id);
        const label = el('span', '', node.label || node.title || id);
        card.append(img, label);
        card.onclick = () => {
          closeStoryTree(false);
          window.Drama?.jumpNode?.(id, 0);
        };
      } else {
        card.disabled = true;
        card.append(el('span', 's5-locked-txt', '未发现'));
      }
      nodesHost.append(card);
    }

    /* Center scroll horizontally on current node and keep parent row cleanly unclipped */
    const scroller = treeSheet.querySelector('.s5-tree-scroll');
    const curPos = pos.get(g.current);
    if (scroller && curPos) {
      scroller.scrollLeft = Math.max(0, curPos.cx - scroller.clientWidth / 2);
      scroller.scrollTop = curPos.y > STEP_Y * 2 ? curPos.y - STEP_Y - 24 : 0;
    }
  }

  function openStoryTree() {
    if (app.dataset.mode !== 'viewer') return;
    clearTimeout(treeHideTimer);
    treeSheet.hidden = false;
    treeSheet.classList.remove('is-leaving');
    renderStoryTree();
    void treeSheet.offsetWidth;
    app.classList.add('story-tree-open');
    treeSheet.classList.add('is-open');
  }

  function closeStoryTree(immediate = false) {
    if (treeSheet.hidden && !app.classList.contains('story-tree-open')) return;
    clearTimeout(treeHideTimer);
    app.classList.remove('story-tree-open');
    treeSheet.classList.remove('is-open');
    if (immediate) {
      treeSheet.classList.remove('is-leaving');
      treeSheet.hidden = true;
      return;
    }
    treeSheet.classList.add('is-leaving');
    treeHideTimer = setTimeout(() => {
      treeSheet.hidden = true;
      treeSheet.classList.remove('is-leaving');
    }, 340);
  }

  treeSheet.querySelector('.s5-tree-close').onclick = () => closeStoryTree(false);

  /* Swipe down on tree header to dismiss */
  const treeHead = treeSheet.querySelector('.s5-tree-head');
  let treeDrag = null;
  treeHead.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    treeDrag = { id: e.pointerId, y: e.clientY, dy: 0 };
  });
  treeHead.addEventListener('pointermove', e => {
    if (!treeDrag || e.pointerId !== treeDrag.id) return;
    const dy = Math.max(0, e.clientY - treeDrag.y);
    treeDrag.dy = dy;
    treeSheet.style.transition = 'none';
    treeSheet.style.transform = 'translate3d(0,' + Math.min(200, dy) + 'px,0)';
  });
  function endTreeDrag(e) {
    if (!treeDrag || e.pointerId !== treeDrag.id) return;
    const dy = treeDrag.dy;
    treeDrag = null;
    treeSheet.style.transition = '';
    treeSheet.style.transform = '';
    if (dy > 64) closeStoryTree(false);
  }
  treeHead.addEventListener('pointerup', endTreeDrag);
  treeHead.addEventListener('pointercancel', endTreeDrag);

  /* Auto-close overlays on mode change or Escape */
  const mo = new MutationObserver(() => {
    if (app.dataset.mode !== 'feed' || app.dataset.channel !== 'drama') closeDramaDetail(true);
    if (app.dataset.mode !== 'viewer') closeStoryTree(true);
  });
  mo.observe(app, { attributes: true, attributeFilter: ['data-mode', 'data-channel'] });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (app.classList.contains('drama-detail-open')) { e.stopImmediatePropagation(); closeDramaDetail(false); }
    else if (app.classList.contains('story-tree-open')) { e.stopImmediatePropagation(); closeStoryTree(false); }
  }, true);

  window.Section5 = { openDramaDetail, closeDramaDetail, openStoryTree, closeStoryTree, syncPlayerHud };
})();

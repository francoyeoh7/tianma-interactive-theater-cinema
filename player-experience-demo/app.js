(() => {
  'use strict';

  const player = document.querySelector('#player');
  const storageKey = 'tianma-player-experience-demo-v1';
  const guideKey = `${storageKey}-guide`;
  const nodes = [
    { id: 'down', title: '无名站', label: '下车', hint: '站台尽头的人在喊你', memo: '她走下了那趟车', pct: 58 },
    { id: 'stay', title: '熄灯的车厢', label: '留在车上', hint: '手机上的短信说：别动', memo: '她选择留在车上', pct: 42 },
    { id: 'bell', title: '司机室', label: '按铃问司机', hint: '总该有人在开这趟车', memo: '她想找个活人', pct: 24 },
    { id: 'vest', title: '连接处', label: '躲进连接处', hint: '两节车厢之间，没有窗', memo: '她选择藏起来', pct: 19 }
  ];
  const tourSteps = [
    { target: 'pause', title: '随时暂停', body: '轻点暂停，再点一次继续。' },
    { target: 'choices', title: '选择改变走向', body: '点一个选项，故事就沿这条路继续。' },
    { target: 'axis', title: '沿故事轴回看', body: '打开故事轴，查看当前走到哪里，再点已看过的节点重新进入。' },
    { target: 'settings', title: '设置与引导', body: '播放设置在这里，也可以重看引导。' }
  ];

  const savedState = readState();
  const savedProgress = Number(savedState.progress);
  const state = {
    mode: 'drama',
    node: savedState.node || 'ride',
    visited: Array.isArray(savedState.visited) ? savedState.visited : ['open', 'ride'],
    progress: Number.isFinite(savedProgress) ? savedProgress : 56,
    paused: false,
    overlay: null,
    selectedChoice: savedState.selectedChoice || null,
    gameTab: savedState.gameTab === 'live' ? 'live' : 'qte',
    gesture: ['tap','rapid','swipe','hold','multi'].includes(savedState.gesture) ? savedState.gesture : 'tap',
    dramaUnlocked: savedState.dramaUnlocked === true,
    comments: Array.isArray(savedState.comments) ? savedState.comments.filter(x => typeof x === 'string') : [],
    checkpointHits: Number(savedState.checkpointHits) || 0,
    pendingChoice: null,
    choiceTime: 10,
    combo: Number(savedState.combo) || 0,
    liveChoice: savedState.liveChoice || null,
    trialExpired: savedState.trialExpired === true && savedState.purchased !== true,
    purchased: savedState.purchased === true,
    tourIndex: 0,
    tourActive: !guideWasSeen(),
    subtitles: true,
    speed: 1,
    toastTimer: 0,
    rapidHits: 0,
    rapidTimer: 0,
    holdTimer: 0,
    pointerStart: null,
    activePointers: new Map()
  };

  const dramaChoices = [
    { id: 'down', label: '下车', hint: '站台尽头有人朝她挥手', kicker: '一条新路线' },
    { id: 'stay', label: '留在车上', hint: '短信说：别信他', kicker: '一条新路线' },
    { id: 'bell', label: '按铃问司机', hint: '总该有人在开这趟车', kicker: '一条新路线' },
    { id: 'vest', label: '躲进连接处', hint: '两节车厢之间，没有窗', kicker: '一条新路线' }
  ];

  function readState() {
    try { return JSON.parse(localStorage.getItem(storageKey) || '{}'); }
    catch { return {}; }
  }

  function guideWasSeen() {
    try { return Boolean(localStorage.getItem(guideKey)); }
    catch { return false; }
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        node: state.node,
        visited: state.visited,
        selectedChoice: state.selectedChoice,
        progress: state.progress,
        gameTab: state.gameTab,
        gesture: state.gesture,
        dramaUnlocked: state.dramaUnlocked,
        checkpointHits: state.checkpointHits,
        comments: state.comments,
        combo: state.combo,
        liveChoice: state.liveChoice,
        trialExpired: state.trialExpired,
        purchased: state.purchased
      }));
    } catch { /* The prototype remains usable when storage is unavailable. */ }
  }

  const film = document.createElement('video');
  film.className = 'scene-film';
  film.muted = true;
  film.playsInline = true;
  film.preload = 'auto';
  let activeClip = '';
  let finishShown = false;
  const timeText = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

  function updateTransport() {
    if (!Number.isFinite(film.duration) || !film.duration) return;
    const slider = player.querySelector('[data-action="progress"]');
    if (!slider) return;
    const progress = Math.round(100 * film.currentTime / film.duration);
    slider.value = progress;
    slider.style.setProperty('--progress', progress + '%');
    player.querySelector('[data-elapsed]').textContent = timeText(film.currentTime);
    player.querySelector('[data-duration]').textContent = timeText(film.duration);
  }

  function showEnding() {
    if (finishShown || state.mode !== 'drama' || state.tourActive) return;
    finishShown = true;
    state.progress = 100;
    state.overlay = 'summary';
    persist();
    render();
  }
  film.addEventListener('timeupdate', updateTransport);
  film.addEventListener('loadedmetadata', updateTransport);
  film.addEventListener('ended', showEnding);

  function mountFilm() {
    if (state.mode !== 'drama') { film.pause(); return; }
    player.querySelector('.hero').prepend(film);
    const clip = currentNode() ? 'assets/metro-branch.mp4' : 'assets/metro.mp4';
    if (activeClip !== clip) {
      activeClip = clip;
      film.src = clip;
      finishShown = false;
    }
    film.playbackRate = state.speed;
    if (state.overlay || state.tourActive || state.paused || finishShown) film.pause();
    else film.play().catch(() => {});
    updateTransport();
  }

  function currentNode() {
    return nodes.find(node => node.id === state.node) || null;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function icon(name) {
    const icons = {
      back: '<path d="m14 5-7 7 7 7"/><path d="M8 12h10"/>',
      pause: '<path d="M8 5v14M16 5v14"/>',
      play: '<path d="m8 5 12 7-12 7z"/>',
      settings: '<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .1.1 1.2.9-1.2 2.1-1.4-.6a7.8 7.8 0 0 1-1.6.9l-.2 1.5h-2.5l-.3-1.5a7.8 7.8 0 0 1-1.7-.7l-1.3.7-1.3-2.2 1.2-.9a7.5 7.5 0 0 1-.1-1.9l-1.2-.8 1.2-2.2 1.4.6a7.8 7.8 0 0 1 1.6-.9l.2-1.5h2.5l.3 1.5a7.8 7.8 0 0 1 1.7.7l1.3-.7 1.3 2.2-1.2.9a7.5 7.5 0 0 1 0 1.8Z"/>',
      axis: '<path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
      fullscreen: '<path d="M8 3H3v5M16 3h5v5M3 16v5h5m13-5v5h-5"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      bolt: '<path d="m13 2-3 8h7l-6 12 2-9H6l7-11Z"/>',
      lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;
  }

  function renderHeader() {
    const game = state.mode === 'game';
    const current = currentNode();
    const title = game ? '假面破局' : '末班地铁';
    const subtitle = game ? '互动影游 · 动作 QTE' : '互动剧 · 都市悬疑';
    const sceneTitle = game ? (state.gameTab === 'qte' ? '白面激斗' : '寒廊决断') : current?.title || (state.node === 'open' ? '末班车' : '下一站');
    const sceneSubtitle = game
      ? (state.gameTab === 'qte' ? '紧盯出招起手点，慢放时按下墨环发起连击。' : '冷光尽头，白面首领挡住了唯一出口。')
      : current?.hint || (state.node === 'open' ? '23:52。末班地铁。车厢里，只剩林夏一个人。' : '车门开了。站台尽头，有个人朝她挥手。');

    return `<div class="hero">
      <div class="player-top">
        <div class="work-label">
          <button type="button" class="back-button" data-action="back" aria-label="返回">${icon('back')}</button>
          <div class="work-meta"><strong>${title}</strong><span>${subtitle}</span></div>
        </div>
        <div class="player-top-actions">
          ${game ? `<button type="button" class="pill trial-pill" data-action="trial-info"><i class="live-dot"></i><span>${state.purchased ? '继续体验' : '试玩中'} · 进度已保存</span></button>` : ('<span class="pill"><i class="live-dot"></i>' + (state.paused ? '已暂停' : finishShown ? '播放结束' : '正在播放') + '</span>')}
          <button type="button" class="icon-button" data-action="settings" data-tour-target="settings" aria-label="设置">${icon('settings')}</button>
        </div>
      </div>
      <div class="scene-copy">
        <div><p class="scene-eyebrow">${game ? '七号中继站 · 章节三' : '末班地铁 · 分支片段'}</p><h1>${sceneTitle}</h1><p>${sceneSubtitle}</p></div>
      </div>
      <div class="hero-tray">
        <button type="button" class="quiet-action" data-action="fullscreen">${icon('fullscreen')}<span>沉浸播放</span></button>
      </div>
    </div>`;
  }

  function renderDramaPanel() {
    const current = currentNode();
    const selected = state.selectedChoice;
    const activeNode = current || { title: '下一站', hint: '列车停下了。站台尽头，有个人朝她挥手。' };
    const choices = dramaChoices.map(choice => {
      const status = selected === choice.id ? '当前选择' : state.visited.includes(choice.id) ? '已选过 · 可回看' : choice.kicker;
      return `
      <button type="button" class="choice-card${selected === choice.id ? ' selected' : ''}" data-action="choose-drama" data-choice="${choice.id}" aria-pressed="${selected === choice.id}">
        ${status ? '<span class="choice-kicker">' + status + '</span>' : ''}
        <strong>${choice.label}</strong><small>${choice.hint}</small>
      </button>`;
    }).join('');

    return `<section class="interaction-panel drama-panel">
      <div class="panel-handle" aria-hidden="true"></div>
      <div class="panel-topline"><span class="panel-eyebrow">剧情选择 · ${state.selectedChoice ? '可重新选择' : '分支节点'}</span><span class="current-node">${activeNode.title} · 进度 ${Math.round(state.progress)}%</span></div>
      <h2 class="panel-question">${state.selectedChoice ? '要沿另一条路线继续吗？' : '下一站，要下车吗？'}</h2>
      <p class="panel-hint">${state.selectedChoice ? '你上次选择了「' + escapeHtml(dramaChoices.find(choice => choice.id === selected)?.label || '') + '」。可以沿故事轴回看，也可以在这里改选。' : '每个选择都会展开不同的故事走向。'}</p>
      <div class="choice-grid" data-tour-target="choices">${choices}</div>
      <div class="full-work-unlock"><span>完整作品解锁 · 11 章 / 19 个结局</span><strong>${icon('lock')}18 金马尼</strong><button type="button" data-action="unlock-drama">作品详情</button></div>
      <div class="panel-footer">
        <div class="story-state"><i class="state-dot"></i><span>已走过 <strong>${state.visited.length} 个节点</strong></span></div>
        <div class="player-controls">
          <button type="button" class="control-button main-control${state.paused ? ' active' : ''}" data-action="pause" data-tour-target="pause" aria-label="${state.paused ? '继续播放' : '暂停播放'}">${icon(state.paused ? 'play' : 'pause')}<span>${state.paused ? '继续' : '暂停'}</span></button>
          <button type="button" class="control-button" data-action="axis" data-tour-target="axis" aria-label="打开故事轴">${icon('axis')}<span>故事轴</span></button>
        </div>
      </div>
      <div class="transport"><time data-elapsed>0:00</time><input type="range" min="0" max="100" value="${state.progress}" aria-label="播放进度" style="--progress:${state.progress}%" data-action="progress"><time data-duration>–:––</time></div>
    </section>`;
  }

  function renderQte() {
    const gestureName = { tap: '点击', rapid: '连续点击', swipe: '滑动', hold: '长按', multi: '双指按住' }[state.gesture];
    const prompt = {
      tap: '敌招出现时点击墨环',
      rapid: '连续点击，完成 5 段连击',
      swipe: '沿箭头方向快速滑动',
      hold: '按住，蓄力反击',
      multi: '两指同时按住两个目标'
    }[state.gesture];
    return `<div class="game-heading"><h2>动作 QTE</h2><span class="combo-count">破局连击 <strong>${state.combo}</strong> 次</span></div>
      <p class="game-description">${prompt}。手势类型会随剧情节点变化，短暂提示出现时完成操作。</p>
      <div class="gesture-tabs" role="group" aria-label="选择 QTE 操作类型">${[
        ['tap', '点击'], ['rapid', '连点'], ['swipe', '滑动'], ['hold', '长按'], ['multi', '双指']
      ].map(([id, label]) => `<button type="button" class="${state.gesture === id ? 'active' : ''}" data-action="gesture" data-gesture="${id}" aria-pressed="${state.gesture === id}">${label}</button>`).join('')}</div>
      <div class="qte-row"><div class="qte-field" data-gesture-field>
        <span class="qte-prompt">${gestureName} · ${state.gesture === 'rapid' ? `${state.rapidHits}/5` : '准备反击'}</span>
        <button type="button" class="qte-tap${state.gesture === 'rapid' ? ' rapid' : ''}" data-action="qte-hit" aria-label="${gestureName}执行 QTE" style="${['tap', 'rapid'].includes(state.gesture) ? '' : 'display:none'}">${icon('bolt')}</button>
        <button type="button" class="swipe-track${state.gesture === 'swipe' ? ' active' : ''}" data-gesture-swipe>向右滑</button>
        <button type="button" class="hold-track${state.gesture === 'hold' ? ' active' : ''}" data-gesture-hold>按住蓄力</button>
        <div class="multi-targets${state.gesture === 'multi' ? ' active' : ''}" data-gesture-multi aria-label="双指同时按住">
          <button type="button" class="multi-pad" data-multi-pad aria-label="第一个触点">+</button><button type="button" class="multi-pad" data-multi-pad aria-label="第二个触点">+</button>
        </div>
      </div><div class="qte-status">时机判定<strong>${state.gesture === 'rapid' ? `${state.rapidHits} / 5` : '窗口开启'}</strong></div></div>
      <div class="trial-track"><span>试玩状态</span><strong>进度自动保存</strong></div>`;
  }

  function renderLiveChoice() {
    const choices = [
      { id: 'stalk', label: '诱敌背后偷袭', hint: '静候背后破绽', art: '伏击路线' },
      { id: 'strike', label: '正面先发强攻', hint: '蓄力迎敌，正面破局', art: '强攻路线' },
      { id: 'feint', label: '凝神洞察破绽', hint: '扩大时机判定窗口', art: '洞察路线' }
    ];
    return `<div class="game-heading"><h2>寒廊决断</h2><span class="combo-count">剩余 <b data-choice-time>${state.choiceTime}</b> 秒</span></div>
      <p class="game-description">首领挡住了七号中继站的出口。选择行动路线，随后进入对应的动作 QTE。</p>
      <div class="decision-list">${choices.map(choice => `<button type="button" class="decision-choice${state.liveChoice === choice.id ? ' selected' : ''}" data-action="live-choice" data-choice="${choice.id}" aria-pressed="${state.liveChoice === choice.id}"><small>${choice.art}</small><b>${choice.label}</b><small>${choice.hint}</small></button>`).join('')}</div>
      <button type="button" class="decision-confirm" data-action="confirm-live-choice" ${state.liveChoice ? '' : 'disabled'}>${state.liveChoice ? `沿「${choices.find(choice => choice.id === state.liveChoice).label}」继续` : '选择一条行动路线'}</button>
      <div class="trial-track"><span>试玩状态</span><strong>进度自动保存</strong></div>`;
  }

  function renderGamePanel() {
    return `<section class="interaction-panel game-panel"><div class="panel-handle" aria-hidden="true"></div><div class="game-panel-content">
      <div class="game-tabs" role="tablist" aria-label="互动影游演示内容"><button type="button" role="tab" class="${state.gameTab === 'qte' ? 'active' : ''}" data-action="game-tab" data-tab="qte" aria-selected="${state.gameTab === 'qte'}">实时 QTE</button><button type="button" role="tab" class="${state.gameTab === 'live' ? 'active' : ''}" data-action="game-tab" data-tab="live" aria-selected="${state.gameTab === 'live'}">实时选择</button></div>
      ${state.gameTab === 'qte' ? renderQte() : renderLiveChoice()}
    </div></section>`;
  }

  function renderTour() {
    if (!state.tourActive || state.mode !== 'drama') return '';
    const step = tourSteps[state.tourIndex];
    return `<div class="tour-layer" aria-label="首次使用引导"><div class="tour-focus" data-tour-focus></div><section class="tour-card" role="dialog" aria-modal="true" aria-label="播放器首次引导">
      <div class="tour-progress"><span>初次体验</span><span>${state.tourIndex + 1} / ${tourSteps.length}</span></div><h2>${step.title}</h2><p>${step.body}</p><div class="tour-actions"><button type="button" class="tour-skip" data-action="tour-skip">跳过引导</button><button type="button" class="tour-next" data-action="tour-next">${state.tourIndex === tourSteps.length - 1 ? '开始体验' : '下一步'}</button></div>
    </section></div>`;
  }

  function renderOverlay() {
    if (!state.overlay) return '';
    const close = state.overlay === 'game-paywall' ? '' : '<button type="button" class="sheet-close" data-action="close-overlay" aria-label="关闭">×</button>';
    const heading = (title, subtitle = '') => `<header class="sheet-head"><div><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ''}</div>${close}</header>`;
    let content = '';

    if (state.overlay === 'axis') {
      const axisItems = [
        { id: 'open', title: '末班车', detail: '序章 · 23:52，车厢里只剩林夏一个人' },
        { id: 'ride', title: '下一站', detail: '第一章 · 下一站，要下车吗？' },
        ...nodes.map(node => ({ id: node.id, title: node.title, detail: `${node.label} · ${node.hint}`, status: state.node === node.id ? '播放中' : state.visited.includes(node.id) ? '已看' : '未走' }))
      ];
      content = `${heading('故事轴', '已看节点可以回看，也可以从关键抉择重新选择。')}<div class="axis-sheet-list">${axisItems.map(item => {
        const status = state.node === item.id ? '当前' : state.visited.includes(item.id) ? '已看' : '未走';
        return `<button type="button" class="axis-sheet-row${state.node === item.id ? ' current' : ''}" data-action="axis-node" data-node="${item.id}"><span><strong>${item.title}</strong><small>${item.detail}</small></span><em>${status}</em></button>`;
      }).join('')}</div>`;
    }

    if (state.overlay === 'settings') {
      content = `${heading('播放设置', '变更会立即应用于当前样机体验。')}<div class="setting-list">
        <div class="setting-row"><span>剧情字幕</span><button type="button" class="secondary-action" data-action="toggle-subtitles">${state.subtitles ? '开启' : '关闭'}</button></div>
        <div class="setting-row"><span>播放速度</span><button type="button" class="secondary-action" data-action="cycle-speed">${state.speed.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')}×</button></div>
        <button type="button" class="secondary-action" data-action="replay-tour">重新查看首次引导</button>
      </div>`;
    }

    if (state.overlay === 'unlock') {
      content = `${heading('解锁《末班地铁》', '解锁整部互动剧后，可继续观看全部章节并探索其余结局。')}<p class="sheet-copy">当前选择与播放位置会保留，解锁后可继续体验完整作品。</p><div class="checkout-details"><span>完整互动剧 · 11 章 / 19 个结局</span><strong>18 金马尼</strong></div><p class="fine-print">价格与作品信息取自项目现有作品配置。此处演示解锁状态，不会发起真实支付。</p><div class="sheet-actions"><button type="button" class="primary-action" data-action="simulate-drama-unlock">确认解锁 · 样机预览</button></div>`;
    }

    if (state.overlay === 'summary') {
      content = `${heading('这一段，走到这里', '播放结束 · 你的选择留在故事轴中')}<div class="endcard-head"><div class="endcard-cover"></div><div class="endcard-title"><small>互动剧 · 都市悬疑</small><h3>末班地铁</h3><p>${state.selectedChoice ? `你选择了「${dramaChoices.find(choice => choice.id === state.selectedChoice)?.label}」` : '序章 · 下一站'} · 进度 ${Math.round(state.progress)}%</p></div></div>
        <button type="button" class="comment-entry" data-action="comments"><span><b>写下这一刻的感受</b><small>看看其他人怎么读这条路线</small></span><i>›</i></button>
        <p class="rec-title">接下来可以看看</p><div class="recommendations"><button type="button" class="recommendation" style="background-image:url('assets/deadcity-rec.jpg')" data-action="recommend" data-title="孤楼死局：封城 72 小时"><span><b>孤楼死局：封城 72 小时</b><small>互动剧 · 都市生存</small></span></button><button type="button" class="recommendation" style="background-image:url('assets/sintel-rec.jpg')" data-action="recommend" data-title="雪线寻踪"><span><b>雪线寻踪</b><small>互动影游 · 奇幻冒险</small></span></button></div>
        <div class="sheet-actions"><button type="button" class="secondary-action" data-action="close-overlay">关闭</button><button type="button" class="primary-action" data-action="resume-drama">重播片段</button></div>`;
    }

    if (state.overlay === 'comments') {
      content = `${heading('观众评论', '《末班地铁》 · 本机评论')}<form class="comment-form"><label for="new-comment">写短评</label><textarea id="new-comment" maxlength="240" placeholder="你最想回看哪一幕？" required></textarea><button class="primary-action" type="submit">发表到本机</button></form>${state.comments.map(text => '<div class="comment-card"><small>我</small><p>' + escapeHtml(text) + '</p></div>').join('')}<div class="comment-card"><small>皎皎</small><p>车窗里那一闪，回看才注意到。</p></div><div class="comment-card"><small>阿迢</small><p>很想知道另一条路会遇见谁。</p></div><div class="sheet-actions"><button type="button" class="secondary-action" data-action="back-summary">返回片尾</button></div>`;
    }

    if (state.overlay === 'trial-info') {
      content = `${heading('试玩与进度', '《假面破局》 · 免费互动影游样例')}<p class="sheet-copy">当前章节、操作方式与连击进度会自动保存。${state.purchased ? '已从检查点继续体验。' : '可以预览试玩结束前的提醒，以及结束后的断点续玩反馈。'}</p><div class="checkout-details"><span>当前检查点</span><strong>${state.gameTab === 'qte' ? '白面激斗' : '寒廊决断'} · 连击 ${state.combo}</strong></div><p class="fine-print">本次演示在第 4 次命中后结束试玩。</p>${state.purchased ? '' : '<div class="sheet-actions"><button type="button" class="secondary-action" data-action="preview-warning">预览结束前提醒</button><button type="button" class="primary-action" data-action="preview-expiry">预览试玩结束状态</button></div>'}`;
    }

    if (state.overlay === 'game-paywall') {
      content = `${heading('试玩到这里结束', '刚才的操作已自动保存。')}<p class="sheet-copy">你的当前检查点是「${state.gameTab === 'qte' ? '白面激斗' : '寒廊决断'}」，已完成 ${state.combo} 次连击。可以从保存的位置继续。</p><div class="checkout-details"><span>假面破局 · 动作互动影游</span><strong>当前作品免费</strong></div><p class="fine-print">本次为免费模拟解锁。</p><div class="sheet-actions"><button type="button" class="primary-action" data-action="resume-game">从断点继续体验</button></div>`;
    }

    if (state.overlay === 'pause') {
      content = `${heading('已暂停', '路线与当前进度已自动保存。')}<p class="sheet-copy">需要时可以继续播放，或者打开故事轴回看已走过的节点。</p><div class="sheet-actions"><button type="button" class="primary-action" data-action="resume-drama">继续播放</button><button type="button" class="secondary-action" data-action="axis">打开故事轴</button></div>`;
    }

    if (state.overlay === 'back') {
      content = `${heading('返回作品页？', '当前分支与播放进度会保存在本机样机中。')}<p class="sheet-copy">继续体验可从刚才的位置回来。</p><div class="sheet-actions"><button type="button" class="primary-action" data-action="resume-drama">留在播放器</button><button type="button" class="secondary-action" data-action="close-overlay">返回</button></div>`;
    }

    return `<div class="modal-backdrop" data-overlay-backdrop><section class="sheet" role="dialog" aria-modal="true">${content}</section></div>`;
  }

  function render() {
    const game = state.mode === 'game';
    player.className = `player${game ? ' game' : ''}${state.subtitles ? '' : ' subtitles-off'}`;
    document.querySelectorAll('.mode-switch [data-action]').forEach(button => {
      button.classList.toggle('is-active', button.dataset.action === `mode-${state.mode}`);
    });
    player.innerHTML = `${renderHeader()}${game ? renderGamePanel() : renderDramaPanel()}${renderOverlay()}${renderTour()}`;
    mountFilm();
    if (state.tourActive && !game) requestAnimationFrame(positionTourFocus);
  }

  function positionTourFocus() {
    const target = player.querySelector(`[data-tour-target="${tourSteps[state.tourIndex]?.target}"]`);
    const focus = player.querySelector('[data-tour-focus]');
    const card = player.querySelector('.tour-card');
    if (!target || !focus || !card) return;
    const parent = player.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    focus.style.left = `${rect.left - parent.left - 5}px`;
    focus.style.top = `${rect.top - parent.top - 5}px`;
    focus.style.width = `${rect.width + 10}px`;
    focus.style.height = `${rect.height + 10}px`;
    const nearX = rect.left - parent.left + rect.width / 2 - card.offsetWidth / 2;
    const above = rect.top - parent.top - card.offsetHeight - 16;
    card.style.left = Math.max(12, Math.min(nearX, parent.width - card.offsetWidth - 12)) + 'px';
    card.style.top = (above > 12 ? above : Math.min(parent.height - card.offsetHeight - 12, rect.bottom - parent.top + 16)) + 'px';
    card.style.transform = 'none';
  }

  function completeTour() {
    state.tourActive = false;
    try { localStorage.setItem(guideKey, 'seen'); } catch { /* No persistent storage is required to use the demo. */ }
    render();
  }

  function showToast(message) {
    player.querySelector('.toast')?.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    player.append(toast);
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.remove(), 2200);
  }

  function setNode(nodeId) {
    finishShown = false; film.currentTime = 0;
    const node = nodes.find(item => item.id === nodeId);
    if (!node) {
      state.node = nodeId;
    } else {
      state.node = node.id;
      state.selectedChoice = node.id;
      state.progress = node.pct;
      if (!state.visited.includes(node.id)) state.visited.push(node.id);
    }
    persist();
    render();
  }

  function recordHit() {
    if (state.mode !== 'game' || state.trialExpired || state.overlay) return;
    state.combo += 1;
    state.checkpointHits += 1;
    if (!state.purchased && state.checkpointHits >= 4) {
      state.trialExpired = true;
      state.overlay = 'game-paywall';
    }
    persist();
    render();
    if (!state.trialExpired) showToast(!state.purchased && state.checkpointHits === 3 ? '连击 +1 · 下次命中后试玩结束，进度会保存' : `破防命中 · 连击 +1 · 当前 ${state.combo}`);
  }

  function switchMode(mode) {
    if (mode === state.mode) return;
    if (state.tourActive) completeTour();
    state.mode = mode;
    state.overlay = mode === 'game' && state.trialExpired ? 'game-paywall' : null;
    render();
  }

  function openOverlay(name) {
    state.overlay = name;
    render();
  }

  function activate(action, element) {
    const choice = element?.dataset.choice;
    if (state.mode === 'game' && state.trialExpired && !['resume-game','mode-drama','reset'].includes(action)) return;
    if (state.tourActive && !['tour-next','tour-skip','reset','mode-drama','mode-game'].includes(action)) return;
    switch (action) {
      case 'mode-drama': switchMode('drama'); break;
      case 'mode-game': switchMode('game'); break;
      case 'reset':
        finishShown = false; activeClip = ''; state.dramaUnlocked = false; state.comments = []; state.pendingChoice = null; state.checkpointHits = 0; state.choiceTime = 10;
        try { localStorage.removeItem(storageKey); localStorage.removeItem(guideKey); } catch { /* reset still works in memory */ }
        state.mode = 'drama'; state.node = 'ride'; state.visited = ['open', 'ride']; state.progress = 56; state.paused = false; state.overlay = null; state.selectedChoice = null;
        state.gameTab = 'qte'; state.gesture = 'tap'; state.combo = 0; state.liveChoice = null; state.trialExpired = false; state.purchased = false; state.tourIndex = 0; state.tourActive = true; state.subtitles = true; state.speed = 1;
        render(); break;
      case 'choose-drama':
        state.selectedChoice = choice;
        setNode(choice);
        showToast(`已进入「${nodes.find(node => node.id === choice)?.title}」 · 可沿故事轴回看`);
        break;
      case 'pause':
        state.paused = !state.paused;
        state.overlay = null;
        render();
        if (!state.paused) showToast('继续播放');
        break;
      case 'axis': openOverlay('axis'); break;
      case 'settings': openOverlay('settings'); break;
      case 'progress': {
        state.progress = Number(element.value);
        element.style.setProperty('--progress', `${state.progress}%`);
        if (state.progress >= 99) showEnding();
        break;
      }
      case 'axis-node':
        state.overlay = null;
        if (element.dataset.node === 'open' || element.dataset.node === 'ride') {
          state.node = element.dataset.node;
          if (element.dataset.node === 'ride') state.selectedChoice = null;
          finishShown = false; film.currentTime = 0; persist(); render(); showToast(state.node === 'ride' ? '已回到「下一站」抉择点' : '回看「末班车」');
        } else if (!state.visited.includes(element.dataset.node)) {
          state.overlay = 'axis'; render();
          showToast('这个分支还没走到 · 先在当前抉择中选择路线');
        } else {
          setNode(element.dataset.node);
          showToast(`已回看「${currentNode()?.title}」 · 可重新选择`);
        }
        break;
      case 'unlock-drama': openOverlay('unlock'); break;
      case 'simulate-drama-unlock':
        state.dramaUnlocked = true;
        state.overlay = null;
        persist(); render(); showToast('样机已记录作品解锁状态'); break;
      case 'game-tab': state.gameTab = element.dataset.tab; state.choiceTime = 10; persist(); render(); break;
      case 'gesture': state.gesture = element.dataset.gesture; state.rapidHits = 0; clearTimeout(state.rapidTimer); persist(); render(); break;
      case 'qte-hit':
        if (state.gesture === 'rapid') {
          state.rapidHits += 1;
          if (state.rapidHits >= 5) {
            state.rapidHits = 0;
            recordHit();
          } else {
            window.clearTimeout(state.rapidTimer);
            state.rapidTimer = window.setTimeout(() => { state.rapidHits = 0; render(); }, 1400);
            render();
          }
        } else if (state.gesture === 'tap') recordHit();
        break;
      case 'live-choice': state.liveChoice = choice; persist(); render(); break;
      case 'confirm-live-choice':
        if (state.liveChoice) {
          const names = { stalk: '诱敌背后偷袭', strike: '正面先发强攻', feint: '凝神洞察破绽' };
          state.gameTab = 'qte'; persist(); render();
          showToast(`已切换分支：${names[state.liveChoice]}`);
        }
        break;
      case 'trial-info': openOverlay('trial-info'); break;
      case 'preview-warning': state.overlay = null; render(); showToast('试玩即将结束 · 当前进度已自动保存'); break;
      case 'preview-expiry': state.trialExpired = true; state.overlay = 'game-paywall'; persist(); render(); break;
      case 'resume-game':
        state.purchased = true; state.trialExpired = false; state.overlay = null; state.mode = 'game';
        persist(); render(); showToast(`从「${state.gameTab === 'qte' ? '白面激斗' : '寒廊决断'}」检查点继续`); break;
      case 'close-overlay': state.overlay = null; render(); break;
      case 'comments': openOverlay('comments'); break;
      case 'back-summary': openOverlay('summary'); break;
      case 'recommend': state.overlay = null; render(); showToast(`已选中推荐作品：${element.dataset.title}`); break;
      case 'resume-drama': if (finishShown) { finishShown = false; film.currentTime = 0; } state.overlay = null; state.paused = false; render(); showToast('从当前节点继续'); break;
      case 'tour-next':
        if (state.tourIndex === tourSteps.length - 1) completeTour();
        else { state.tourIndex += 1; render(); }
        break;
      case 'tour-skip': completeTour(); break;
      case 'replay-tour': state.mode = 'drama'; state.overlay = null; state.tourActive = true; state.tourIndex = 0; render(); break;
      case 'toggle-subtitles': state.subtitles = !state.subtitles; render(); break;
      case 'cycle-speed': state.speed = state.speed >= 1.5 ? 0.75 : state.speed + 0.25; render(); break;
      case 'back': openOverlay('back'); break;
      case 'fullscreen':
        if (document.fullscreenElement) document.exitFullscreen?.();
        else player.requestFullscreen?.().catch(() => showToast('当前浏览器未开启全屏权限'));
        break;
      default: break;
    }
  }

  document.querySelector('.app-header').addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (control) activate(control.dataset.action, control);
  });
  player.addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (control) activate(control.dataset.action, control);
    if (state.overlay !== 'game-paywall' && event.target === player.querySelector('[data-overlay-backdrop]')) {
      state.overlay = null;
      render();
    }
  });

  player.addEventListener('pointerdown', event => {
    if (state.mode !== 'game' || state.overlay || state.trialExpired) return;
    const swipe = event.target.closest('[data-gesture-swipe]');
    if (swipe && state.gesture === 'swipe') {
      state.pointerStart = { x: event.clientX, y: event.clientY, type: 'swipe' };
      swipe.setPointerCapture?.(event.pointerId);
    }
    const hold = event.target.closest('[data-gesture-hold]');
    if (hold && state.gesture === 'hold') {
      hold.setPointerCapture?.(event.pointerId);
      hold.classList.add('holding');
      state.holdTimer = window.setTimeout(() => { state.holdTimer = 0; hold.classList.remove('holding'); recordHit(); }, 650);
    }
    const pad = event.target.closest('[data-multi-pad]');
    if (pad && state.gesture === 'multi') {
      pad.setPointerCapture?.(event.pointerId);
      state.activePointers.set(event.pointerId, pad);
      pad.classList.add('down');
      if (new Set(state.activePointers.values()).size >= 2) {
        state.activePointers.clear();
        player.querySelectorAll('.multi-pad').forEach(button => button.classList.remove('down'));
        recordHit();
      }
    }
  });

  player.addEventListener('pointerup', event => {
    if (state.pointerStart?.type === 'swipe') {
      const dx = event.clientX - state.pointerStart.x;
      const dy = event.clientY - state.pointerStart.y;
      if (dx >= 55 && Math.abs(dx) > Math.abs(dy)) recordHit();
      else showToast('沿箭头方向滑动完成反击');
      state.pointerStart = null;
    }
    const hold = event.target.closest('[data-gesture-hold]');
    if (hold && state.gesture === 'hold') {
      window.clearTimeout(state.holdTimer);
      hold.classList.remove('holding');
      if (state.holdTimer) showToast('长按蓄力，再松开反击');
      state.holdTimer = 0;
    }
    const pad = event.target.closest('[data-multi-pad]');
    if (pad) {
      state.activePointers.delete(event.pointerId);
      pad.classList.remove('down');
    }
  });
  player.addEventListener('pointercancel', () => {
    state.pointerStart = null;
    state.activePointers.clear();
    window.clearTimeout(state.holdTimer);
    player.querySelectorAll('.multi-pad,.hold-track').forEach(button => button.classList.remove('down', 'holding'));
  });

  player.addEventListener('input', event => {
    if (event.target.matches('[data-action="progress"]')) {
      state.progress = Number(event.target.value);
      finishShown = false;
      if (Number.isFinite(film.duration)) film.currentTime = film.duration * state.progress / 100;
      persist();
      event.target.style.setProperty('--progress', `${state.progress}%`);
    }
  });
  player.addEventListener('change', event => {
    if (event.target.matches('[data-action="progress"]') && state.progress >= 99) showEnding();
  });

  player.addEventListener('submit', event => {
    if (!event.target.matches('.comment-form')) return;
    event.preventDefault();
    const message = event.target.querySelector('textarea').value.trim();
    if (!message) return;
    state.comments.unshift(message);
    persist(); render(); showToast('短评已保存在本机');
  });

  window.setInterval(() => {
    if (state.mode !== 'game' || state.gameTab !== 'live' || state.overlay || document.hidden) return;
    state.choiceTime -= 1;
    const counter = player.querySelector('[data-choice-time]');
    if (counter) counter.textContent = state.choiceTime;
    if (state.choiceTime > 0) return;
    if (state.liveChoice) activate('confirm-live-choice');
    else {
      state.gameTab = 'qte'; persist(); render();
      showToast('选择时间结束，进入白面激斗');
    }
  }, 1000);

  window.addEventListener('resize', () => { if (state.tourActive) positionTourFocus(); });
  render();
})();

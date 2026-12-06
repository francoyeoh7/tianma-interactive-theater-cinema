(() => {
  'use strict';

  const key = 'tianma.cinema.community.v1';
  const works = {
    metro: { title: '末班地铁', type: '互动剧', genre: '都市悬疑', likes: 2382, collections: 761, reservations: 1320, price: 18, samples: [['皎皎', '车窗里那一闪，回看才注意到。'], ['阿迢', '很想知道另一条路会遇见谁。']] },
    woods: { title: '林间来信', type: '互动剧', genre: '森林秘境', likes: 1607, collections: 549, reservations: 2365, price: 18, samples: [['芒草', '林子里的光很好看。'], ['晚星', '第一遍听声音，第二遍细看画面。']] },
    sintel: { title:'雪线寻踪', type:'互动影游', genre:'奇幻冒险', likes:2608, collections:819, reservations:1892, price:0, samples:[['初雪','停下来看一眼，才认出它。'],['十七','从剧情轴回看，两个选择的结果差得很远。']] },
    harbor: { title: '雾港来电', type: '互动影游', genre: '探索解谜', likes: 1756, collections: 662, reservations: 1804, price: 0, samples: [['堤岸', '听到回音才发现线索之间有联系。'], ['蝉时', '想换种操作再试一次。']] },
    mask: { title: '假面破局', type: '互动影游', genre: '动作 · 实时 QTE', likes: 3842, collections: 1690, reservations: 2410, price: 0, samples: [['寒锋', '白袖偷袭和六段死斗 QTE 双环贴合那一瞬间太爽了！'], ['夜航', '思考特写里的眼神微动配分支选择代入感拉满。']] }
  };
  for(const [id,title,type,genre,likes,collections,reservations] of [
    ['archive','失物来信','互动剧','生活 · 手艺',1532,462,708],['island','岛上来客','互动剧','海岛 · 悬疑',1750,530,1092],['dawn','黎明之前','互动剧','舞台 · 群像',956,278,566],
    ['relay','余烬中继','互动影游','科幻 · 生存冒险',0,0,0],['echo','回声矿井','互动影游','声音 · 推理',1412,433,983],['orbit','远星校时','互动影游','太空 · 观测',1926,584,1321],['tide','潮汐标本','互动影游','自然 · 探索',1175,318,852]
  ])works[id]={title,type,genre,likes,collections,reservations,price:type==='互动剧'?18:0,samples:[]};
  for(const [id,title] of Object.entries({quarry:'采石场惊魂',detroit:'底特律：化身为人',untildawn:'直到黎明',twelve:'十二分钟',truecolors:'奇异人生：本色',erica:'艾丽卡',wolf:'与狼同行',walking:'行尸走肉：最终季',deadcity:'孤楼死局：封城 72 小时'}))works[id]={title,type:'互动剧',genre:id==='deadcity'?'都市生存':'悬疑冒险',likes:0,collections:0,reservations:0,price:0,samples:[]};
  const ids = Object.keys(works);
  works.deadcity.samples = [
    ['小满', '天台那三短一长，第二遍看才发现她一直在等回应。', '12-04', 18],
    ['山岚', '我先接了街口的电台。你们去天台看到的也是四楼吗？', '12-04', 9],
    ['青橘', '停电以后的脚步声好近，戴耳机一下就听出来了。', '12-05', 6],
    ['渡川', '再回去看开头，那束光其实很早就在了。', '12-05', 3]
  ];
  const sampleReplies = {
    deadcity: [
      { id: 'roof-light', thread: 'sample-0', name: '阿迢', text: '我也是倒回去看，才看清窗边那一下。', time: '12-04', likes: 3 },
      { id: 'radio-light', thread: 'sample-0', name: '晚星', replyTo: '阿迢', text: '同一段看第二次，注意力全在窗户上了。', time: '12-05', likes: 2 },
      { id: 'fourth-floor', thread: 'sample-1', name: '小满', text: '是四楼，不过我先看到的是对面的手电。', time: '12-05', likes: 1 }
    ]
  };
  const fmt = n => n.toLocaleString('zh-CN');
  const hour = 60 * 60 * 1000;
  const weekMs = 7 * 24 * hour;
  function weekStart(now = Date.now()) {
    const d = new Date(now + 8 * hour);
    d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
    d.setUTCHours(0, 0, 0, 0);
    return +d - 8 * hour;
  }
  function dateLabel(ms) {
    const d = new Date(ms + 8 * hour);
    return (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日';
  }
  let memory = {};
  function state() {
    try {
      const saved = localStorage.getItem(key);
      if (saved) memory = JSON.parse(saved);
    } catch { /* A blocked storage environment keeps state in memory. */ }
    if (!memory || typeof memory !== 'object' || Array.isArray(memory)) memory = {};
    if (!Number.isSafeInteger(memory.balance) || memory.balance < 0) memory.balance = 6;
    if (!memory.works || typeof memory.works !== 'object') memory.works = {};
    for (const id of ids) {
      let w = memory.works[id];
      if (!w || typeof w !== 'object') w = memory.works[id] = {};
      if (!Array.isArray(w.comments)) w.comments = [];
    }
    return memory;
  }
  function save(s) {
    memory = s;
    try { localStorage.setItem(key, JSON.stringify(s)); return true; } catch { return false; }
  }
  function stats(id, s = state()) {
    if (!ids.includes(id)) return null;
    const base = works[id], local = s.works[id];
    const liked = !!local.liked, collected = !!local.collected;
    const likes = base.likes + Number(liked), collections = base.collections + Number(collected);
    return { liked, collected, likes, collections, comments: base.samples.length + (sampleReplies[id]?.length || 0) + local.comments.length,
      reservations: base.reservations, score: likes + 2 * collections, owned: !base.price || !!local.owned,
      price: base.price, balance: s.balance };
  }
  function notify(id) {
    const latest = stats(id);
    window.dispatchEvent(new CustomEvent('communitychange', { detail: { id, stats: latest } }));
    return latest;
  }
  function toggle(id, field) {
    if (!ids.includes(id)) return null;
    const s = state();
    s.works[id][field] = !s.works[id][field];
    save(s);
    return notify(id);
  }
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function button(label, cls, fn) {
    const b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function summaryRow(label, value) {
    const row = el('div', 'cm-summary-row');
    row.append(el('span', '', label), el('strong', '', value));
    return row;
  }
  function toast(s) { window.Theater.toast(s); }
  function showSheet(title, node) { return window.Theater.sheet(title, node); }
  function finishPurchase(done) {
    window.Theater.closeSheet();
    if (typeof done === 'function') done();
  }
  function buy(id, onDone) {
    if (!ids.includes(id)) return;
    if (stats(id).owned) { if (typeof onDone === 'function') onDone(); return; }
    const work = works[id];
    const node = el('section', 'cm-pane cm-checkout');
    function order(message) {
      const current = stats(id);
      const gap = Math.max(0, current.price - current.balance);
      const head = el('div', 'cm-work-summary');
      head.append(el('span', 'cm-work-type', work.type + ' · 全剧买断'), el('h3', 'cm-work-title', work.title), el('p', 'cm-note', '第 1 集免费试看，买断后可观看第 2 集。'));
      const summary = el('div', 'cm-summary');
      summary.append(summaryRow('买断价格', current.price + ' 金马尼'), summaryRow('钱包余额', current.balance + ' 金马尼'));
      const status = el('p', 'cm-note cm-status', message || (gap ? '余额还差 ' + gap + ' 金马尼。' : '确认后将从模拟钱包扣除 ' + current.price + ' 金马尼。'));
      status.setAttribute('role', 'status');
      const action = button(gap ? '去充值' : '确认买断 · ' + current.price + ' 金马尼', 'cm-primary', () => {
        if (!node.isConnected) return;
        const fresh = state();
        if (stats(id, fresh).owned) { finishPurchase(onDone); return; }
        if (fresh.balance < work.price) { recharge(); return; }
        fresh.balance -= work.price;
        fresh.works[id].owned = true;
        save(fresh); notify(id);
        finishPurchase(onDone); toast('《' + work.title + '》已解锁');
      });
      node.replaceChildren(head, summary, status, action, el('p', 'cm-footnote', '本机模拟购买，不涉及真实支付。'));
    }
    function recharge() {
      let amount = 12;
      const head = el('div', 'cm-work-summary');
      head.append(el('span', 'cm-work-type', '模拟钱包'), el('h3', 'cm-work-title', '充值金马尼'), el('p', 'cm-note', '当前余额 ' + stats(id).balance + ' 金马尼'));
      const choices = el('div', 'cm-amounts');
      choices.setAttribute('role', 'group'); choices.setAttribute('aria-label', '选择充值金额');
      for (const n of [12, 30, 68]) {
        const option = button(n + ' 金马尼', 'cm-amount', () => {
          amount = n;
          [...choices.children].forEach(x => x.setAttribute('aria-pressed', String(x === option)));
        });
        option.setAttribute('aria-pressed', String(n === amount)); choices.append(option);
      }
      const commit = button('确认模拟充值', 'cm-primary', () => {
        if (!commit.isConnected || commit.disabled) return;
        commit.disabled = true;
        const s = state(); s.balance += amount; save(s); notify(id);
        order('模拟充值 ' + amount + ' 金马尼已到账，请确认买断。');
      });
      const back = button('返回购买', 'cm-text-button', () => order());
      node.replaceChildren(head, choices, commit, back, el('p', 'cm-footnote', '充值后返回本作品订单，由你确认买断。'));
    }
    order(); showSheet('作品购买', node);
  }
  const stamp = () => new Date().toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
  function reviews(id) {
    return discussion(id).filter(post => !post.thread).map(post => [post.name, post.text || '［图片］', post.time]);
  }
  function discussion(id, local = state().works[id]) {
    const stored = local.comments.map((post, index) => ({
      ...post,
      id: post.id || 'local-' + (local.comments.length - index),
      name: '我'
    }));
    const samples = works[id].samples.map(([name, text, time, likes], index) => ({
      id: 'sample-' + index, name, text, time: time || '12-04', likes: likes || 0
    }));
    return [...stored, ...samples, ...(sampleReplies[id] || [])];
  }
  const commentIcons = {
    heart: '<path d="M20.4 4.9c-2.4-2.3-6-1.6-8.4 1-2.4-2.6-6-3.3-8.4-1-2.1 2.1-2.1 5.5.2 8.1 1.9 2.2 6 5.9 8.2 7.7 2.2-1.8 6.3-5.5 8.2-7.7 2.3-2.6 2.3-6 .2-8.1Z"/>',
    photo: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="15.7" cy="8.8" r="1.45"/><path d="M3 14c5.2-2.2 8.4.1 14 7"/>',
    smile: '<circle cx="12" cy="12" r="9.5"/><path d="M8 14.2c1.7 3 6.3 3 8 0"/><path d="M8.6 8.4v1.4m6.8-1.4v1.4"/>',
    arrow: '<path d="m7 9 5 5 5-5"/>'
  };
  function commentIcon(id) {
    const icon = el('span', 'lc-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + commentIcons[id] + '</svg>';
    return icon;
  }
  const avatarPhotos = ['media/feed-thumbs/island.jpg', 'media/feed-thumbs/woods.jpg', 'media/sintel/shelter.jpg', 'media/feed-thumbs/archive.jpg', 'media/sintel/tracks.jpg', 'media/relay/dawn.jpg'];
  const castAvatars = new Map(['小满','山岚','青橘','渡川','晚星','阿迢'].map((name, i) => [name, avatarPhotos[i]]));
  function commentAvatar(name) {
    if (name === '我') return el('span', 'lc-avatar lc-own', '我');
    let hash = 0;
    for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    const img = el('img', 'lc-avatar');
    img.alt = ''; img.src = castAvatars.get(name) || avatarPhotos[hash % avatarPhotos.length];
    return img;
  }
  async function shrinkCommentImage(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const scale = Math.min(1, 720 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = el('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', .74);
    } finally { URL.revokeObjectURL(url); }
  }
  function mountLobbyComments(id, { list, composer, onCount }) {
    if (!works[id]) return;
    list.classList.add('lc-list');
    composer.classList.add('lc-composer');
    const expanded = new Set();
    let recipient = null, image = '', imageJob = 0, preparing = false;
    const form = el('form', 'lc-form');
    const context = el('div', 'lc-context');
    const alert = el('div', 'lc-feedback'); alert.setAttribute('role', 'status');
    const bar = el('div', 'lc-input-bar');
    const input = el('textarea', 'lc-input');
    input.rows = 1; input.maxLength = 200; input.enterKeyHint = 'send';
    input.placeholder = '有趣评论千千万，不如你也来一条？'; input.setAttribute('aria-label', '写评论');
    const chooser = el('input');
    chooser.type = 'file'; chooser.accept = 'image/*'; chooser.hidden = true;
    const palette = el('div', 'lc-palette');
    palette.hidden = true;
    function iconButton(label, icon, fn) {
      const b = button('', 'lc-tool', fn); b.setAttribute('aria-label', label); b.append(commentIcon(icon)); return b;
    }
    const photo = iconButton('添加图片', 'photo', () => chooser.click());
    const smile = iconButton('选择表情', 'smile', () => {
      palette.hidden = !palette.hidden;
      smile.setAttribute('aria-expanded', String(!palette.hidden));
      if (!palette.hidden) input.blur();
    });
    smile.setAttribute('aria-expanded', 'false');
    function closePalette() { palette.hidden = true; smile.setAttribute('aria-expanded', 'false'); }
    const send = el('button', 'lc-send', '发送'); send.type = 'submit';
    const syncSend = () => {
      send.hidden = !input.value.trim() && !image;
      send.disabled = send.hidden || preparing;
    };
    function drawContext() {
      context.replaceChildren();
      if (recipient) {
        const cancel = button('×', 'lc-remove', () => { recipient = null; drawContext(); input.focus(); });
        cancel.setAttribute('aria-label', '取消回复');
        context.append(el('span', '', '回复 ' + recipient.name), cancel);
      }
      if (image) {
        const thumb = el('img', 'lc-attached-thumb'); thumb.src = image; thumb.alt = '待发送的图片';
        const remove = button('×', 'lc-remove', () => { image = ''; drawContext(); syncSend(); });
        remove.setAttribute('aria-label', '移除图片'); context.append(thumb, remove);
      }
      input.placeholder = recipient ? '回复 ' + recipient.name + '…' : '有趣评论千千万，不如你也来一条？';
    }
    for (const char of ['😀','😂','🥹','😍','👏','🫶','👍','👀','🤔','😭','😮','❤️']) {
      palette.append(button(char, 'lc-emoji', () => {
        const start = input.selectionStart, end = input.selectionEnd;
        if (input.value.length - end + start + char.length > input.maxLength) return;
        input.setRangeText(char, start, end, 'end'); syncSend(); closePalette(); input.focus();
      }));
    }
    function row(post, local) {
      const item = el('article', 'lc-post'); item.dataset.post = post.id;
      const content = el('div', 'lc-content');
      const name = el('p', 'lc-author', post.name);
      const body = el('p', 'lc-text');
      if (post.replyTo) body.append('回复 ', el('span', 'lc-mention', post.replyTo), '：');
      body.append(post.text || '');
      content.append(name, body);
      if (post.image) {
        const pic = el('img', 'lc-post-image'); pic.src = post.image; pic.alt = post.name + '分享的图片'; content.append(pic);
      }
      const actions = el('div', 'lc-actions');
      const reply = button('回复', 'lc-reply', () => {
        recipient = post; closePalette(); drawContext(); input.focus({ preventScroll: true });
      });
      const like = button('', 'lc-like', () => {
        const s = state(), w = s.works[id]; w.commentLikes ||= {};
        w.commentLikes[post.id] = !w.commentLikes[post.id]; save(s); updateLike(w);
      });
      function updateLike(w) {
        const liked = !!w.commentLikes?.[post.id];
        like.setAttribute('aria-pressed', String(liked)); like.setAttribute('aria-label', (liked ? '取消点赞' : '点赞') + '，' + post.name);
        const total = (post.likes || 0) + Number(liked);
        like.replaceChildren(commentIcon('heart'), document.createTextNode(total ? String(total) : ''));
      }
      updateLike(local);
      actions.append(el('time', '', post.time || ''), reply, like); content.append(actions);
      item.append(commentAvatar(post.name), content); return item;
    }
    function renderList() {
      const local = state().works[id], posts = discussion(id, local);
      const groups = new Map();
      for (const p of posts) {
        if (!p.thread) continue;
        if (!groups.has(p.thread)) groups.set(p.thread, []);
        groups.get(p.thread).push(p);
      }
      const frag = document.createDocumentFragment();
      for (const p of posts) {
        if (p.thread) continue;
        const thread = el('div', 'lc-thread'); thread.append(row(p, local));
        const children = groups.get(p.id) || [];
        if (children.length) {
          const replies = el('div', 'lc-replies');
          const replyList = el('div', 'lc-reply-list');
          replies.append(replyList);
          const more = button('', 'lc-more', () => {
            if (expanded.has(p.id)) expanded.delete(p.id); else expanded.add(p.id);
            toggleReplies();
          });
          function toggleReplies() {
            const show = expanded.has(p.id);
            if (show && !replyList.childElementCount) {
              const latest = state().works[id];
              for (const reply of children) replyList.append(row(reply, latest));
            }
            more.replaceChildren(show ? '收起回复' : '展开' + children.length + '条回复', commentIcon('arrow'));
            more.setAttribute('aria-expanded', String(show));
            replies.classList.toggle('is-open', show);
            replies.inert = !show;
            replies.setAttribute('aria-hidden', String(!show));
          }
          toggleReplies(); thread.append(replies, more);
        }
        frag.append(thread);
      }
      if (!posts.length) frag.append(el('p', 'lc-empty', '还没有评论，来聊聊这部剧吧。'));
      list.replaceChildren(frag); onCount?.(posts.length);
    }
    input.addEventListener('input', syncSend);
    input.addEventListener('focus', closePalette);
    input.addEventListener('keydown', e => {
      if (e.isComposing || e.keyCode === 229 || e.key !== 'Enter' || e.shiftKey) return;
      e.preventDefault(); if (!send.disabled) form.requestSubmit();
    });
    chooser.addEventListener('change', async () => {
      const file = chooser.files[0]; chooser.value = ''; if (!file) return;
      const job = ++imageJob;
      preparing = true; syncSend(); alert.textContent = '';
      try {
        const next = await shrinkCommentImage(file);
        if (job === imageJob) { image = next; drawContext(); }
      } catch { if (job === imageJob) alert.textContent = '图片未能读取，请重新选择。'; }
      finally { if (job === imageJob) { preparing = false; syncSend(); } }
    });
    form.addEventListener('submit', e => {
      e.preventDefault(); const text = input.value.trim();
      if ((!text && !image) || preparing) return;
      const s = state(), local = s.works[id];
      const post = { id: crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2), text, time: stamp() };
      if (image) post.image = image;
      if (recipient) {
        post.thread = recipient.thread || recipient.id;
        if (recipient.thread) post.replyTo = recipient.name;
      }
      local.comments.unshift(post);
      if (!save(s)) {
        local.comments.shift(); alert.textContent = '本机未能保存评论，请检查可用存储空间后重试。'; return;
      }
      if (recipient) expanded.add(post.thread);
      recipient = null; image = ''; input.value = ''; input.blur(); closePalette();
      drawContext(); syncSend(); alert.textContent = ''; renderList(); notify(id);
      const published = [...list.querySelectorAll('[data-post]')].find(item => item.dataset.post === post.id);
      if (published) list.scrollTop += published.getBoundingClientRect().top - list.getBoundingClientRect().top - 5;
    });
    bar.append(input, photo, smile, send);
    form.append(context, alert, bar, palette, chooser);
    composer.replaceChildren(form); syncSend(); renderList();
    const handleStorage = e => { if (e.key === key || e.key === null) renderList(); };
    window.addEventListener('storage', handleStorage);
    return () => { imageJob++; window.removeEventListener('storage', handleStorage); };
  }
  function comments(id) {
    if (!ids.includes(id)) return;
    const work = works[id];
    const pane = el('section', 'cm-pane cm-comments');
    const label = el('p', 'cm-comments-caption');
    const list = el('ul', 'cm-comment-list'); list.setAttribute('aria-label', '短评列表');
    function render() {
      label.textContent = work.title + ' · ' + stats(id).comments + ' 条短评';
      list.replaceChildren();
      const rows = reviews(id);
      for (const [name, text, time] of rows) {
        const row = el('li', 'cm-comment');
        const byline = el('div', 'cm-byline');
        byline.append(el('strong', '', name), el('small', '', time));
        row.append(byline, el('p', 'cm-comment-text', text)); list.append(row);
      }
    }
    const form = el('form', 'cm-compose');
    const field = el('textarea', 'cm-input'); field.rows = 2; field.maxLength = 200; field.placeholder = '写下你的短评…'; field.setAttribute('aria-label', '写短评');
    const tools = el('div', 'cm-compose-tools');
    const hint = el('span', 'cm-note', '仅本机可见 · 200 字以内'); hint.setAttribute('role', 'status');
    const submit = el('button', 'cm-submit', '发表'); submit.type = 'submit'; submit.disabled = true;
    field.addEventListener('input', () => { submit.disabled = !field.value.trim(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const text = field.value.trim().slice(0, 200); if (!text) return;
      const s = state(); s.works[id].comments.unshift({ text, time: stamp() }); save(s);
      field.value = ''; field.blur(); submit.disabled = true;
      render(); list.scrollTop = 0; hint.textContent = '已发表，仅本机可见'; notify(id); toast('短评已保存到本机');
    });
    tools.append(hint, submit); form.append(field, tools); render(); pane.append(label, list, form);
    showSheet('作品评论', pane);
  }
  function weekly() {
    const start = weekStart(), s = state();
    if (s.weekly?.start === start && ids.every(id => Number.isFinite(s.weekly.rows?.[id]?.score))) return s.weekly;
    const rows = {};
    for (const id of ids) { const x = stats(id, s); rows[id] = { score: x.score, reservations: x.reservations }; }
    s.weekly = { start, rows }; save(s); return s.weekly;
  }
  const rankViews = new Map();
  function rank(container) {
    if (typeof container === 'string') container = document.querySelector(container);
    if (!container) return;
    const old = rankViews.get(container);
    const view = { mode: old?.mode || 'score', week: null };
    const pane = el('section', 'cm-ranking');
    const heading = el('div', 'cm-rank-header'); heading.append(el('h2', '', '剧场周榜'));
    const controls = el('div', 'cm-rank-tabs'); controls.setAttribute('role', 'group'); controls.setAttribute('aria-label', '榜单类型');
    const list = el('ol', 'cm-rank-list');
    const meta = el('p', 'cm-rank-meta');
    const rule = el('p', 'cm-rank-rule');
    const tabs = {};
    for (const [type, name] of [['score', '好评榜'], ['reservations', '预约榜']]) {
      tabs[type] = button(name, 'cm-rank-tab', () => { view.mode = type; view.render(); });
      controls.append(tabs[type]);
    }
    view.render = () => {
      const data = weekly(); view.week = data.start;
      meta.textContent = dateLabel(data.start) + ' — ' + dateLabel(data.start + 6 * 24 * hour) + ' · 示例数据';
      const score = view.mode === 'score';
      rule.textContent = score ? '好评分 = 点赞数 + 收藏数 × 2，每周一零点更新。' : '按预约人数排序，每周一零点更新。';
      for (const [type, b] of Object.entries(tabs)) b.setAttribute('aria-pressed', String(type === view.mode));
      list.replaceChildren();
      const order = ids.slice().sort((a,b) => data.rows[b][view.mode] - data.rows[a][view.mode]);
      order.forEach((id, i) => {
        const w = works[id], item = el('li', 'cm-rank-item cm-rank-' + (i + 1));
        const b = button('', 'cm-rank-link', () => { window.Theater.closeSheet(); window.Theater.openWork(id); });
        b.dataset.work = id; b.setAttribute('aria-label', '查看' + w.title);
        const number = el('span', 'cm-position', String(i + 1).padStart(2, '0')); number.setAttribute('aria-hidden', 'true');
        const cover = el('span', 'cm-rank-cover cm-cover-' + id); cover.setAttribute('aria-hidden', 'true');
        const name = el('span', 'cm-rank-name'); name.append(el('strong', '', w.title), el('small', '', w.type + ' · ' + w.genre));
        const metric = el('span', 'cm-metric'); metric.append(el('strong', '', fmt(data.rows[id][view.mode])), el('small', '', score ? '好评分' : '人预约'));
        b.append(number, cover, name, metric); item.append(b); list.append(item);
      });
    };
    pane.append(heading, meta, controls, list, rule); container.replaceChildren(pane);
    rankViews.set(container, view); view.render();
  }
  function refreshVisibleWeeks() {
    for (const [container, view] of rankViews) {
      if (!container.isConnected || !container.querySelector('.cm-ranking')) rankViews.delete(container);
      else if (view.week !== weekStart()) view.render();
    }
  }
  function rollover() {
    const at = weekStart() + weekMs;
    setTimeout(() => { refreshVisibleWeeks(); rollover(); }, Math.max(100, at - Date.now() + 100));
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshVisibleWeeks(); });
  window.addEventListener('storage', e => { if (e.key === key || e.key === null) { if (!e.newValue) memory = {}; ids.forEach(notify); refreshVisibleWeeks(); } });
  rollover();
  window.Community = { mountLobbyComments, reviews, isOwned: id => !!stats(id)?.owned, buy, comments, rank, like: id => toggle(id, 'liked'), collect: id => toggle(id, 'collected'), stats };
})();

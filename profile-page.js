(() => {
  'use strict';

  const accountKey = 'tm:cinema:profile:v1';
  const avatars = [
    { name: '字母头像', src: '' },
    { name: '海岛', src: 'media/feed-thumbs/island.jpg' },
    { name: '林间', src: 'media/feed-thumbs/woods.jpg' },
    { name: '怀表', src: 'media/feed-thumbs/archive.jpg' },
    { name: '雪线', src: 'media/sintel/keyart.jpg' }
  ];
  const tabs = [
    ['history', '历史'], ['collected', '收藏'], ['liked', '点赞'],
    ['reserved', '预约'], ['purchased', '已购']
  ];
  const emptyLabels = {
    history: '还没有观看记录', collected: '还没有收藏的作品', liked: '还没有点赞的作品',
    reserved: '还没有预约的作品', purchased: '还没有购买的作品'
  };
  const symbols = {
    search: '<circle cx="10.6" cy="10.6" r="6.8"/><path d="m16 16 4.4 4.4"/>',
    ticket: '<path d="M4 5h16v5a2 2 0 0 0 0 4v5H4v-5a2 2 0 0 0 0-4z"/><path d="M9 8v1m0 3v1m0 3v1"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M7.5 3.5v4m9-4v4M4 10h16m-12 5 2.5 2.5L16 13"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4z"/>',
    adjust: '<path d="M4 7h8m4 0h4M4 17h3m4 0h9"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    edit: '<path d="m14.5 5.5 4 4M4 20l4.7-1.1L20 7.6a1.6 1.6 0 0 0 0-2.3L18.7 4a1.6 1.6 0 0 0-2.3 0L5.1 15.3z"/>',
    play: '<path d="M8 4.8c0-.7.8-1.1 1.4-.7l10.3 7.2a.9.9 0 0 1 0 1.4L9.4 19.9c-.6.4-1.4 0-1.4-.7z" fill="currentColor" stroke="none"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
  };
  function element(tag, cls, label) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (label != null) n.textContent = label;
    return n;
  }
  function icon(name) {
    const n = element('span', 'ap-icon');
    n.setAttribute('aria-hidden', 'true');
    n.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + symbols[name] + '</svg>';
    return n;
  }
  function button(cls, label, action) {
    const n = element('button', cls, label);
    n.type = 'button';
    n.onclick = action;
    return n;
  }
  function readProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(accountKey));
      if (saved && /^\d{8}$/.test(saved.uid)) return saved;
    } catch { /* Storage may be unavailable in private browsing. */ }
    const uid = String(10000000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000000);
    const profile = { uid, name: '天马观众', signature: '', avatar: 1 };
    try { localStorage.setItem(accountKey, JSON.stringify(profile)); } catch {}
    return profile;
  }
  function avatar(profile, cls = '') {
    const face = element('span', 'ap-avatar ' + cls);
    face.setAttribute('aria-hidden', 'true');
    const src = avatars[profile.avatar]?.src;
    if (src) {
      const img = element('img'); img.src = src; img.alt = ''; face.append(img);
    } else {
      face.textContent = Array.from(profile.name || '天马')[0];
    }
    return face;
  }
  window.audienceIdentity = {read: readProfile, avatar};
  window.createAudienceProfile = function (container, api) {
    const { works, dramas, games, stats, getHistory, isReserved, openWork, details, goRecommend } = api;
    const ids = Object.keys(works);
    let profile = readProfile(), selected = 'history', currentHistory = [], lists = {};
    let kind = 'all', order = 'default', term = '', searching = false;
    const positions = new Map();
    const page = element('div', 'ap-page');
    const header = element('header', 'ap-profile');
    const edit = button('ap-edit', null, editProfile);
    edit.setAttribute('aria-label', '编辑资料');
    edit.append(icon('edit'), element('span', '', '编辑资料'));
    const identity = element('div', 'ap-ident');
    const signature = button('ap-signature', '', editProfile);
    header.append(identity, edit, signature);
    const shortcuts = element('nav', 'ap-shortcuts');
    shortcuts.setAttribute('aria-label', '常用功能');
    const resumeButton = button('ap-shortcut ap-resume-card', null, () => {
      if (currentHistory[0]) resume(currentHistory[0]); else openWork('island');
    });
    const resumeText = element('span', 'ap-resume-category');
    resumeButton.append(icon('play'), resumeText);
    shortcuts.append(resumeButton);
    for (const [label, glyph, action] of [
      ['预约', 'calendar', () => select('reserved')],
      ['已购', 'ticket', () => select('purchased')],
      ['找剧', 'compass', goRecommend]
    ]) {
      const shortcut = button('ap-shortcut ap-' + glyph, null, action);
      shortcut.append(icon(glyph), element('span', '', label));
      shortcuts.append(shortcut);
    }
    const collection = element('section', 'ap-library');
    const shelfHeading = element('div', 'ap-shelf-heading');
    const tablist = element('div', 'ap-tabs');
    tablist.setAttribute('role', 'tablist'); tablist.setAttribute('aria-label', '我的内容');
    const content = element('div', 'ap-shelf');
    content.id = 'ap-shelf'; content.setAttribute('role', 'tabpanel');
    const controls = new Map();
    for (const [key, label] of tabs) {
      const item = button('ap-tab', label, () => select(key));
      item.id = 'ap-tab-' + key;
      item.setAttribute('role', 'tab'); item.setAttribute('aria-controls', content.id);
      tablist.append(item); controls.set(key, item);
      item.addEventListener('keydown', e => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault(); e.stopPropagation();
        let next = tabs.findIndex(t => t[0] === key) + (e.key === 'ArrowRight' ? 1 : -1);
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        select(tabs[(next + tabs.length) % tabs.length][0]); controls.get(selected).focus();
      });
    }
    const searchToggle = button('ap-search-toggle', null, () => {
      searching = !searching; term = ''; search.value = ''; searchBox.hidden = !searching;
      searchToggle.setAttribute('aria-expanded', String(searching));
      if (searching) search.focus(); else searchToggle.focus();
      renderShelf();
    });
    searchToggle.setAttribute('aria-label', '搜索当前片单'); searchToggle.setAttribute('aria-expanded', 'false');
    searchToggle.append(icon('search'));
    shelfHeading.append(tablist, searchToggle);
    const searchBox = element('div', 'ap-search-box'); searchBox.hidden = true;
    const search = element('input', 'ap-search-input'); search.type = 'search';
    search.placeholder = '搜索剧名或题材'; search.setAttribute('aria-label', '搜索剧名或题材'); search.maxLength = 60;
    search.addEventListener('input', () => { term = search.value.trim(); renderShelf(); });
    const closeSearch = button('ap-search-close', '取消', () => searchToggle.click());
    searchBox.append(icon('search'), search, closeSearch);
    const toolbar = element('div', 'ap-filter-bar');
    const typeControls = new Map();
    for (const [value, label] of [['all','全部'],['drama','短剧'],['game','影游']]) {
      const ctl = button('ap-type', label, () => { kind = value; renderShelf(); });
      typeControls.set(value, ctl); toolbar.append(ctl);
    }
    const sortButton = button('ap-sort', null, editOrder);
    sortButton.append(icon('adjust'), element('span', '', '排序')); sortButton.setAttribute('aria-label', '调整片单排序');
    toolbar.append(sortButton);
    collection.append(shelfHeading, searchBox, toolbar, content);
    page.append(header, shortcuts, collection);
    container.classList.remove('coming-soon-page');
    container.classList.add('ap-host');
    container.replaceChildren(page);

    function showIdentity() {
      const info = element('div', 'ap-name-block');
      info.append(element('h1', 'ap-name', profile.name), element('span', 'ap-uid', 'ID ' + profile.uid));
      identity.replaceChildren(avatar(profile), info);
      signature.textContent = profile.signature || '添加个性签名';
      signature.classList.toggle('ap-signature-empty', !profile.signature);
    }
    function editOrder() {
      const dialog = element('dialog', 'ap-editor ap-sort-dialog');
      dialog.setAttribute('aria-label', '片单排序');
      const heading = element('header', 'ap-editor-header');
      const done = button('ap-editor-cancel', null, () => dialog.close());
      done.setAttribute('aria-label', '关闭排序'); done.append(icon('close'));
      heading.append(element('h2', '', '片单排序'), done); dialog.append(heading);
      for (const [value, title] of [['default','默认顺序'],['name','按剧名排序']]) {
        const opt = button('ap-sort-option', title, () => { order = value; renderShelf(); dialog.close(); });
        opt.setAttribute('aria-pressed', String(order === value)); dialog.append(opt);
      }
      dialog.addEventListener('close', () => { dialog.remove(); sortButton.focus({preventScroll:true}); }, {once:true});
      document.body.append(dialog); dialog.showModal();
    }
    function editProfile() {
      const dialog = element('dialog', 'ap-editor');
      dialog.setAttribute('aria-label', '编辑资料');
      const form = element('form');
      const heading = element('header', 'ap-editor-header');
      const cancel = button('ap-editor-cancel', '取消', () => dialog.close());
      const save = element('button', 'ap-editor-save', '保存'); save.type = 'submit';
      heading.append(cancel, element('h2', '', '编辑资料'), save);
      const choices = element('div', 'ap-avatar-choices');
      choices.setAttribute('role', 'group'); choices.setAttribute('aria-label', '选择头像');
      let draftAvatar = Number(profile.avatar) || 0;
      const input = element('input', 'ap-field'); input.name = 'nickname';
      input.value = profile.name; input.required = true; input.maxLength = 16; input.autocomplete = 'nickname';
      const bio = element('input', 'ap-field'); bio.name = 'signature';
      bio.placeholder = '写一句个性签名'; bio.value = profile.signature || ''; bio.maxLength = 48;
      const nameLabel = element('label', 'ap-field-label', '昵称'); nameLabel.append(input);
      const bioLabel = element('label', 'ap-field-label', '个性签名'); bioLabel.append(bio);
      const error = element('p', 'ap-error'); error.setAttribute('role', 'status');
      function drawChoices() {
        for (const [i, face] of [...choices.children].entries()) {
          face.setAttribute('aria-pressed', String(i === draftAvatar));
          face.replaceChildren(avatar({ name: input.value, avatar: i }));
        }
      }
      avatars.forEach((a, i) => {
        const pick = button('ap-avatar-choice', '', () => { draftAvatar = i; drawChoices(); });
        pick.setAttribute('aria-label', a.name); choices.append(pick);
      });
      drawChoices(); input.addEventListener('input', () => { save.disabled = !input.value.trim(); drawChoices(); });
      form.append(heading, choices, nameLabel, bioLabel, error); dialog.append(form);
      form.onsubmit = e => {
        e.preventDefault(); if (!input.value.trim()) return;
        const next = { ...profile, name: input.value.trim(), signature: bio.value.trim(), avatar: draftAvatar };
        try { localStorage.setItem(accountKey, JSON.stringify(next)); }
        catch { error.textContent = '资料未能保存，请检查浏览器存储后重试。'; return; }
        profile = next; showIdentity(); dialog.close();
      };
      dialog.addEventListener('click', e => {
        if (e.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
      });
      dialog.addEventListener('close', () => { dialog.remove(); edit.focus({ preventScroll: true }); }, {once: true});
      document.body.append(dialog); dialog.showModal(); cancel.focus({ preventScroll: true });
    }
    function resume(entry) {
      if (typeof entry.resume === 'function') entry.resume();
      else openWork(entry.id);
    }
    function drawResume() {
      const entry = currentHistory[0];
      const id = entry?.id || 'island', work = works[id];
      resumeText.textContent = entry ? (work.game ? '继续游玩' : '继续看') : '去看片';
      resumeButton.classList.toggle('ap-starter', !entry);
      resumeButton.setAttribute('aria-label', (entry ? '继续' : '开始观看') + '《' + work.name + '》');
    }
    function posterTile(id, history) {
      const work = works[id];
      const tile = button('ap-poster', '', () => history ? resume(history) : details(id));
      const art = element('span', 'ap-cover');
      const image = element('img'); image.alt = ''; image.src = work.poster; image.loading = 'lazy';
      art.append(image, element('small', 'ap-cover-badge', work.game || work.catalog ? '影游' : '短剧'));
      if (history) { const cue = element('span', 'ap-cover-play'); cue.append(icon('play')); art.append(cue); }
      tile.append(art, element('strong', '', work.name), element('small', '', history?.note || work.genre));
      return tile;
    }
    function renderShelf() {
      for (const [key, label] of tabs) {
        const active = selected === key, ctl = controls.get(key);
        ctl.setAttribute('aria-selected', String(active)); ctl.tabIndex = active ? 0 : -1;
        ctl.setAttribute('aria-label', label + '，' + lists[key].length + '部作品');
      }
      content.setAttribute('aria-labelledby', controls.get(selected).id);
      content.replaceChildren();
      for (const [value, ctl] of typeControls) ctl.setAttribute('aria-pressed', String(kind === value));
      const entries = lists[selected];
      const isSuggestion = entries.length === 0;
      if (isSuggestion && selected !== 'history') {
        content.append(element('p', 'ap-empty', emptyLabels[selected]));
      }
      if (isSuggestion) {
        const heading = element('div', 'ap-section-heading');
        const browse = button('ap-see-more', '去推荐页', goRecommend);
        browse.append(icon('chevron')); heading.append(element('h2', '', '猜你喜欢'), browse);
        content.append(heading);
      }
      const suggestions = ['wolf','walking','sintel','truecolors','twelve','erica',...dramas,...games];
      const source = isSuggestion ? [...new Set(suggestions)].filter(id => works[id]).map(id => ({id})) : entries;
      const pattern = term.toLocaleLowerCase();
      const matches = source.filter(({id}) => {
        const work = works[id];
        const type = work.game || work.catalog ? 'game' : 'drama';
        return (kind === 'all' || type === kind) && (work.name + ' ' + work.genre).toLocaleLowerCase().includes(pattern);
      });
      if (order === 'name') matches.sort((a,b) => works[a.id].name.localeCompare(works[b.id].name,'zh-Hans-CN'));
      const grid = element('div', 'ap-grid');
      for (const entry of matches) grid.append(posterTile(entry.id, !isSuggestion && selected === 'history' ? entry : undefined));
      if (matches.length) content.append(grid);
      else {
        const msg = element('div', 'ap-no-match');
        const reset = button('ap-reset', '重置筛选', () => { kind = 'all'; term = ''; search.value = ''; renderShelf(); });
        msg.append(element('p', '', '没有匹配的作品'), reset); content.append(msg);
      }
    }
    function select(key) {
      if (selected === key) return;
      positions.set(selected, container.scrollTop); selected = key;
      renderShelf(); container.scrollTop = positions.get(key) || 0;
    }
    function refresh() {
      const scroll = container.scrollTop, found = new Set();
      currentHistory = (getHistory?.() || []).filter(entry => {
        if (!works[entry.id] || found.has(entry.id)) return false;
        found.add(entry.id); return true;
      });
      lists = { history: currentHistory, collected: [], liked: [], reserved: [], purchased: [] };
      for (const id of ids) {
        const flags = stats(id) || {};
        if (flags.collected) lists.collected.push({id});
        if (flags.liked) lists.liked.push({id});
        if (isReserved?.(id)) lists.reserved.push({id});
        if (flags.price > 0 && flags.owned) lists.purchased.push({id});
      }
      showIdentity(); drawResume(); renderShelf(); container.scrollTop = scroll;
    }
    refresh();
    return { refresh };
  };
})();

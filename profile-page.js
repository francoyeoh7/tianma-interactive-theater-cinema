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
    edit: '<path d="m14.5 5.5 4 4M4 20l4.7-1.1L20 7.6a1.6 1.6 0 0 0 0-2.3L18.7 4a1.6 1.6 0 0 0-2.3 0L5.1 15.3z"/>',
    play: '<path d="M8 4.8c0-.7.8-1.1 1.4-.7l10.3 7.2a.9.9 0 0 1 0 1.4L9.4 19.9c-.6.4-1.4 0-1.4-.7z" fill="currentColor" stroke="none"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    history: '<path d="M3.5 9a8.5 8.5 0 1 1 .5 7m0-11v4.5h4.5M12 7v5l3.5 2"/>',
    star: '<path d="m12 3 2.8 5.9 6.5 1-4.7 4.6 1.1 6.5-5.7-3.1L6.3 21l1.1-6.5-4.7-4.6 6.5-1z"/>'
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
    const profile = { uid, name: '天马观众', signature: '', avatar: 0 };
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
  window.createAudienceProfile = function (container, api) {
    const { works, dramas, games, stats, getHistory, isReserved, openWork, details, goRecommend } = api;
    const ids = Object.keys(works);
    let profile = readProfile(), selected = 'history', currentHistory = [], lists = {};
    const positions = new Map();
    const page = element('div', 'ap-page');
    const header = element('header', 'ap-profile');
    const edit = button('ap-edit', null, editProfile);
    edit.setAttribute('aria-label', '编辑资料');
    edit.append(icon('edit'), element('span', '', '编辑资料'));
    const identity = element('div', 'ap-ident');
    const signature = button('ap-signature', '', editProfile);
    header.append(identity, edit, signature);
    const resumeSection = element('section', 'ap-resume');
    const collection = element('section', 'ap-library');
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
    collection.append(tablist, content);
    page.append(header, resumeSection, collection);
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
      const tile = button('ap-resume-card', '', () => entry ? resume(entry) : openWork(id));
      const actionLabel = entry ? (work.game ? '继续游玩' : '继续观看') : '开始观看';
      tile.setAttribute('aria-label', actionLabel + '《' + work.name + '》');
      tile.classList.toggle('ap-starter', !entry);
      const img = element('img'); img.alt = ''; img.src = work.banner || work.poster;
      const copy = element('span', 'ap-resume-copy');
      copy.append(element('span', 'ap-resume-category', entry ? actionLabel : '从这部开始'),
        element('strong', '', work.name), element('span', 'ap-resume-note', entry ? (entry.note || work.genre) : work.short));
      const action = element('span', 'ap-resume-action'); action.append(icon('play'));
      tile.append(img, copy, action);
      if (Number.isFinite(entry?.progress)) {
        const track = element('span', 'ap-resume-progress'), fill = element('i');
        fill.style.width = (Math.max(0, Math.min(1, entry.progress)) * 100) + '%';
        track.append(fill); tile.append(track);
      }
      resumeSection.replaceChildren(tile);
    }
    function posterTile(id, history) {
      const work = works[id];
      const tile = button('ap-poster', '', () => history ? resume(history) : details(id));
      const art = element('span', 'ap-cover');
      const image = element('img'); image.alt = ''; image.src = work.poster; image.loading = 'lazy';
      art.append(image);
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
      const entries = lists[selected];
      if (entries.length) {
        const grid = element('div', 'ap-grid');
        for (const entry of entries) grid.append(posterTile(entry.id, selected === 'history' ? entry : undefined));
        content.append(grid); return;
      }
      if (selected !== 'history') {
        const empty = element('div', 'ap-empty');
        empty.append(icon('star'), element('span', '', emptyLabels[selected]));
        content.append(empty);
      }
      const recHeader = element('div', 'ap-section-heading');
      const browse = button('ap-see-more', '去推荐页', goRecommend);
      browse.append(icon('chevron')); recHeader.append(element('h2', '', '猜你喜欢'), browse);
      const grid = element('div', 'ap-grid');
      const candidates = [...new Set(['wolf', 'mask', 'deadcity', ...games, ...dramas])].filter(id => works[id]).slice(0, 3);
      for (const id of candidates) grid.append(posterTile(id));
      content.append(recHeader, grid);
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

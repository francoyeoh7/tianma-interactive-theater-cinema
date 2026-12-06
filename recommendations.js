(() => {
  'use strict';

  const paths = {
    filter: 'M4 7h6m4 0h6M4 17h10m4 0h2M10 4v6m4 4v6',
    save: 'M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v16L12 17.2 5.5 21V5A1.5 1.5 0 0 1 7 3.5Z',
    play: 'm8 5 11 7-11 7Z',
    bell: 'M5 16.5h14c-1.5-1.5-2-2.4-2-6a5 5 0 0 0-10 0c0 3.6-.5 4.5-2 6Zm5 3a2.3 2.3 0 0 0 4 0'
  };
  const heroPosters = { mask: 'media/mask/case-title.jpg', deadcity: 'media/featured/deadcity.jpg', quarry: 'media/featured/quarry-hero.jpg' };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function glyph(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', paths[name]);
    svg.append(path);
    return svg;
  }
  function action(className, label, onClick) {
    const button = el('button', className);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.onclick = onClick;
    return button;
  }
  function art(src, lazy) {
    const img = el('img', 'rec-art');
    img.alt = '';
    img.decoding = 'async';
    if (lazy) img.loading = 'lazy';
    img.src = src;
    return img;
  }

  window.createRecommendations = function (container, { works, dramas, games, details, openWork, stats, collect, isReserved, toggleReserve }) {
    const upcoming = Object.keys(works).filter(id => works[id].catalog);
    const ids = [...new Set(['mask', 'wolf', 'sintel', 'deadcity', 'walking', 'relay', ...games, ...dramas, ...upcoming])].filter(id => works[id]);
    const genres = id => works[id].genre.split(/\s*·\s*/).filter(Boolean);
    const typeLabel = id => works[id].game ? '互动影游' : '短剧';
    const typeMatches = id => type === 'all' || (type === 'upcoming' ? works[id].catalog : !works[id].catalog && (type === 'game' ? works[id].game : !works[id].game));
    let type = 'all';
    let genre = '';

    const header = el('header', 'rec-header');
    header.append(el('h1', '', '推荐'));
    const picker = el('label', 'rec-picker');
    const pickerText = el('span', '', '题材');
    const select = el('select');
    select.setAttribute('aria-label', '选择题材');
    picker.append(glyph('filter'), pickerText, select);
    header.append(picker);

    const types = el('div', 'rec-types');
    types.setAttribute('role', 'group');
    types.setAttribute('aria-label', '作品类型');
    for (const [key, name] of [['all', '为你推荐'], ['game', '互动影游'], ['drama', '短剧'], ['upcoming', '可预约']]) {
      const button = action('rec-type', name, () => {
        if (type === key) return;
        type = key;
        updateSelect();
        render();
      });
      button.textContent = name;
      button.dataset.type = key;
      types.append(button);
    }
    const list = el('div', 'rec-content');
    container.classList.add('recommendations');
    container.replaceChildren(header, types, list);

    function updateSelect() {
      const options = [...new Set(ids.filter(typeMatches).flatMap(genres))];
      if (!options.includes(genre)) genre = '';
      select.replaceChildren(new Option('全部题材', ''), ...options.map(value => new Option(value, value)));
      select.value = genre;
      pickerText.textContent = genre || '题材';
    }
    select.onchange = () => {
      genre = select.value;
      pickerText.textContent = genre || '题材';
      render();
    };

    function hero(id) {
      const work = works[id];
      const article = el('article', 'rec-hero');
      article.dataset.work = id;
      const cover = action('rec-hero-link', '查看《' + work.name + '》详情', () => details(id));
      cover.append(art(heroPosters[id] || work.banner || work.poster, false));
      const copy = el('div', 'rec-hero-copy');
      copy.append(el('span', 'rec-hero-kind', typeLabel(id)));
      if (id === 'mask') {
        const title = art('media/mask/case-wordmark.webp', false);
        title.className = 'rec-wordmark';
        title.alt = work.name;
        copy.append(title);
      } else {
        copy.append(el('h2', 'rec-hero-title', work.name));
      }
      copy.append(el('p', 'rec-hero-summary', work.short || work.desc));
      cover.append(copy);
      const play = action('rec-play', (work.game ? '开始游玩' : '开始观看') + '《' + work.name + '》', () => openWork(id));
      play.append(glyph('play'));
      article.append(cover, play, stateButton(id));
      return article;
    }

    function updateState(button) {
      const { work, action: kind } = button.dataset;
      const reserve = kind === 'reserve';
      const on = reserve ? isReserved(work) : !!stats(work)?.collected;
      button.setAttribute('aria-pressed', String(on));
      const verb = reserve ? (on ? '取消预约' : '预约') : (on ? '取消收藏' : '收藏');
      button.setAttribute('aria-label', verb + '《' + works[work].name + '》');
      if (reserve) button.querySelector('span').textContent = on ? '已预约' : '预约';
    }
    function stateButton(id) {
      const reserve = !!works[id].catalog;
      const button = action(reserve ? 'rec-reserve' : 'rec-save', '', () => {
        if (reserve) toggleReserve(id);
        else collect(id);
        updateState(button);
      });
      button.dataset.work = id;
      button.dataset.action = reserve ? 'reserve' : 'save';
      button.append(glyph(reserve ? 'bell' : 'save'));
      if (reserve) button.append(el('span'));
      updateState(button);
      return button;
    }
    function card(id) {
      const work = works[id];
      const article = el('article', 'rec-card');
      article.dataset.work = id;
      const cover = action('rec-card-link', '查看《' + work.name + '》详情', () => details(id));
      const frame = el('div', 'rec-frame');
      frame.append(art(heroPosters[id] || work.poster, true));
      frame.append(el('span', 'rec-tag', genres(id)[0]));
      const text = el('div', 'rec-card-copy');
      text.append(el('h3', '', work.name), el('p', '', work.short || work.desc));
      cover.append(frame, text);
      article.append(cover, stateButton(id));
      return article;
    }
    function section(heading, items) {
      const group = el('section', 'rec-section');
      group.append(el('h2', 'rec-heading', heading));
      const grid = el('div', 'rec-grid');
      grid.append(...items.map(card));
      group.append(grid);
      return group;
    }
    function render() {
      for (const button of types.children) button.setAttribute('aria-pressed', String(button.dataset.type === type));
      const filtered = ids.filter(id => typeMatches(id) && (!genre || genres(id).includes(genre)));
      const available = filtered.filter(id => !works[id].catalog);
      const reservable = filtered.filter(id => works[id].catalog);
      const panels = [];
      if (available.length) {
        panels.push(hero(available[0]));
        const rest = available.slice(1);
        if (rest.length) panels.push(section(genre || '精选作品', rest));
      }
      if (reservable.length) panels.push(section('预约片单', reservable));
      list.replaceChildren(...panels);
    }
    updateSelect();
    render();
    return { refresh() { list.querySelectorAll('button[data-action]').forEach(updateState); } };
  };
})();

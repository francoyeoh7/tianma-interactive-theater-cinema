(() => {
  'use strict';
  const byId = id => document.getElementById(id);

  window.createDramaFeed = function createDramaFeed({works, ids, selectedEpisode, activate, paintFeed, trailer, setPlaybackActive}) {
    const app = byId('app'), player = byId('player'), liveUI = byId('feedUI');
    const list = document.createElement('section');
    list.id = 'dramaFeed'; list.setAttribute('aria-label', '上下滑动浏览互动剧');
    list.hidden = true; app.insertBefore(list, player);
    const cards = new Map();
    const chrome=document.createElement('div');chrome.className='drama-feed-chrome';
    let selected = null, visible = false, fingers = 0, settleTimer = 0;

    for (const id of ids) {
      const page = document.createElement('article'); page.className = 'drama-page';
      page.dataset.work = id; page.setAttribute('aria-label', works[id].name);
      const still = document.createElement('div'); still.className = 'feed-preview';
      still.setAttribute('aria-hidden','true'); still.inert = true;
      const picture = document.createElement('div'); picture.className = 'feed-preview-media';
      const shade = document.createElement('div'); shade.className = 'feed-preview-shade';
      const subtitle = document.createElement('div'); subtitle.className = 'feed-preview-subs';
      const who = document.createElement('b'), line = document.createElement('span'); subtitle.append(who,line);
      const ui=liveUI.cloneNode(true);
      for(const ctrl of ui.querySelectorAll('.preview-feedback,.preview-rate,.preview-resume'))ctrl.remove();
      ui.className='feed-passive-ui'; ui.removeAttribute('hidden');
      for(const node of [ui,...ui.querySelectorAll('[id]')]){node.dataset.lobbyPart=node.id;node.removeAttribute('id');}
      paintFeed(ui,id,false);
      still.append(picture,shade,subtitle,ui);page.append(still);list.append(page);
      cards.set(id,{page,still,picture,who,line});
    }
    function prime(id, prefetch){
      const c=cards.get(id), ep=selectedEpisode(id), state=Drama.previewStatus(id,ep);
      if(!state)return;
      if(prefetch){const v=Drama.warm(id,ep);if(v && v.parentNode!==c.picture)c.picture.replaceChildren(v);}
      else if(c.picture.childElementCount)c.picture.replaceChildren();
      c.picture.style.backgroundImage='url("'+state.poster+'")';
      c.who.textContent=state.who; c.line.textContent=state.subtitle;
    }
    function mount(id){
      const card=cards.get(id);
      trailer.select(id,selectedEpisode(id),works[id].poster);
      if(player.parentElement!==card.page)card.page.append(player);
      if(chrome.parentElement!==list.parentElement)list.after(chrome);
      if(liveUI.parentElement!==chrome)chrome.append(liveUI);
      chrome.hidden=false;
      liveUI.hidden=false;
      selected=id;
      const index=ids.indexOf(id);
      for(const [key,c] of cards){
        c.page.dataset.active=String(key===id);
        c.still.hidden=key===id;
        if(key!==id && Math.abs(ids.indexOf(key)-index)===1)prime(key,false);else if(key!==id&&c.picture.childElementCount)c.picture.replaceChildren();
      }
      const warmNeighbors=()=>{if(matchMedia('(pointer:coarse)').matches||!visible||selected!==id)return;const i=ids.indexOf(id);for(const neighbor of [ids[i-1],ids[i+1]])if(neighbor)prime(neighbor,true);};
      const playing=byId('dramaVideo');if(playing?.readyState>=2)warmNeighbors();else playing?.addEventListener('loadeddata',warmNeighbors,{once:true});
    }
    const info = byId('feedInfo');
    new ResizeObserver(() => {
      if (info.offsetHeight) app.style.setProperty('--info-height', info.offsetHeight+'px');
    }).observe(info);
    function show(id){
      const needsMount=!visible||selected!==id;
      visible=true;list.hidden=false;
      if(needsMount)mount(id);
      chrome.hidden=app.dataset.channel!=='drama';
      const page=cards.get(id).page;
      if(Math.abs(list.scrollTop-page.offsetTop)>1)list.scrollTo({top:page.offsetTop,behavior:'instant'});
    }
    function hide(){
      visible=false;clearTimeout(settleTimer);fingers=0;trailer.leave();
      if(list.contains(player))app.insertBefore(player,byId('workDetail'));
      chrome.hidden=true;
      list.hidden=true; liveUI.hidden=true;
    }
    function settled(){
      if(!visible||app.dataset.channel!=='drama'||fingers||!list.clientHeight)return;
      const index=Math.max(0,Math.min(ids.length-1,Math.round(list.scrollTop/list.clientHeight)));
      const id=ids[index], page=cards.get(id).page;
      // Resize and scroll snapping can leave a fractional offset in mobile WebViews.
      if(Math.abs(list.scrollTop-page.offsetTop)>list.clientHeight*.45)return;
      if(id!==selected){activate(id);mount(id);setPlaybackActive(!document.hidden&&byId('tmSheet').hidden);}
    }
    function afterMotion(){clearTimeout(settleTimer);settleTimer=setTimeout(settled,100);}
    list.addEventListener('scrollend',settled);
    list.addEventListener('scroll',afterMotion,{passive:true});
    list.addEventListener('touchstart',e=>{fingers=e.touches.length;},{passive:true});
    for(const name of ['touchend','touchcancel'])list.addEventListener(name,e=>{fingers=e.touches.length;afterMotion();},{passive:true});
    new ResizeObserver(()=>{if(visible&&selected&&!fingers)list.scrollTo({top:cards.get(selected).page.offsetTop,behavior:'instant'});}).observe(list);
    function scrollToWork(id){if(visible&&cards.has(id))list.scrollTo({top:cards.get(id).page.offsetTop,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}
    return {show,hide,scrollToWork};
  };
})();

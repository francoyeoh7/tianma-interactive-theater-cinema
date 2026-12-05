(() => {
  'use strict';
  const byId = id => document.getElementById(id);

  window.createDramaFeed = function createDramaFeed({works, ids, selectedEpisode, activate, describe}) {
    const app = byId('app'), player = byId('player'), liveUI = byId('feedUI');
    const list = document.createElement('section');
    list.id = 'dramaFeed'; list.setAttribute('aria-label', '上下滑动浏览互动剧');
    list.hidden = true; app.insertBefore(list, player);
    const cards = new Map();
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
      ui.className='feed-passive-ui'; ui.removeAttribute('hidden');
      for(const node of [ui,...ui.querySelectorAll('[id]')]){node.dataset.lobbyPart=node.id;node.removeAttribute('id');}
      const part=n=>ui.querySelector('[data-lobby-part="'+n+'"]');
      part('workTitle').textContent=works[id].name;part('feedSynopsis').textContent=describe(id);
      const actions=part('feedControls');
      for(const [cls,shape,text] of [['primary','M7 5v14l12-7z','继续观看'],['secondary','M3 5h18v4H3zM3 13h18M3 18h13','选集']]){
        const b=document.createElement('button');b.type='button';b.className=cls;
        b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+shape+'" fill="'+(cls==='primary'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7"/></svg>';b.append(document.createTextNode(text));actions.append(b);
      }
      const other=ids[ids.indexOf(id)+(id===ids.at(-1)?-1:1)];part('nextThumb').src='media/feed-thumbs/'+other+'.jpg';part('nextName').textContent=works[other].name;
      part('feedHint').querySelector('small').textContent=ids.indexOf(id)===ids.length-1?'上一部':'下一部';
      still.append(picture,shade,subtitle,ui);page.append(still);list.append(page);
      cards.set(id,{page,still,picture,who,line,meta:part('workMeta')});
    }
    function prime(id, prefetch){
      const c=cards.get(id), ep=selectedEpisode(id), state=Drama.previewStatus(id,ep);
      if(!state)return;
      if(prefetch){const v=Drama.warm(id,ep);if(v && v.parentNode!==c.picture)c.picture.replaceChildren(v);}
      else if(c.picture.childElementCount)c.picture.replaceChildren();
      c.picture.style.backgroundImage='url("'+state.poster+'")';
      c.who.textContent=state.who; c.line.textContent=state.subtitle;
      c.meta.textContent=works[id].genre+'　/　第 '+ep+' 集';
    }
    function mount(id){
      const card=cards.get(id);
      Drama.open(id,selectedEpisode(id));
      if(player.parentElement!==card.page)card.page.append(player);
      if(liveUI.parentElement!==card.page)card.page.append(liveUI);
      liveUI.hidden=false;
      selected=id;
      const index=ids.indexOf(id);
      for(const [key,c] of cards){
        c.page.dataset.active=String(key===id);
        c.still.hidden=key===id;
        if(key!==id && Math.abs(ids.indexOf(key)-index)===1)prime(key,false);else if(key!==id&&c.picture.childElementCount)c.picture.replaceChildren();
      }
      const warmNeighbors=()=>{if(!visible||selected!==id)return;const i=ids.indexOf(id);for(const neighbor of [ids[i-1],ids[i+1]])if(neighbor)prime(neighbor,true);};
      const playing=byId('dramaVideo');if(playing?.readyState>=2)warmNeighbors();else playing?.addEventListener('loadeddata',warmNeighbors,{once:true});
    }
    function show(id){
      visible=true;list.hidden=false;mount(id);
      const page=cards.get(id).page;
      if(Math.abs(list.scrollTop-page.offsetTop)>1)list.scrollTo({top:page.offsetTop,behavior:'instant'});
    }
    function hide(){
      visible=false;clearTimeout(settleTimer);fingers=0;
      if(list.contains(player))app.insertBefore(player,list.nextSibling);
      if(list.contains(liveUI))app.append(liveUI);
      list.hidden=true; liveUI.hidden=true;
    }
    function settled(){
      if(!visible||fingers||!list.clientHeight)return;
      const index=Math.max(0,Math.min(ids.length-1,Math.round(list.scrollTop/list.clientHeight)));
      const id=ids[index], page=cards.get(id).page;
      if(Math.abs(list.scrollTop-page.offsetTop)>1.5)return;
      if(id!==selected){activate(id);mount(id);Drama.setActive(!document.hidden&&byId('tmSheet').hidden);}
    }
    function afterMotion(){clearTimeout(settleTimer);settleTimer=setTimeout(settled,100);}
    list.addEventListener('scrollend',settled);
    list.addEventListener('scroll',afterMotion,{passive:true});
    list.addEventListener('touchstart',e=>{fingers=e.touches.length;},{passive:true});
    for(const name of ['touchend','touchcancel'])list.addEventListener(name,e=>{fingers=e.touches.length;afterMotion();},{passive:true});
    list.addEventListener('click',e=>{if(e.target.id==='touch'&&visible&&!fingers)Drama.toggle();});
    new ResizeObserver(()=>{if(visible&&selected&&!fingers)list.scrollTo({top:cards.get(selected).page.offsetTop,behavior:'instant'});}).observe(list);
    function scrollToWork(id){if(visible&&cards.has(id))list.scrollTo({top:cards.get(id).page.offsetTop,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}
    return {show,hide,scrollToWork};
  };
})();

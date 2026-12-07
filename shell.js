(() => {
  'use strict';
  const $ = id => document.getElementById(id), app = $('app');
  const arts = 'generated/figma-editable/assets/cg/';
  const works = {
    sintel: {name:'雪线寻踪',original:'SINTEL',genre:'奇幻 · 冒险',author:'Blender Foundation',game:true,poster:'media/sintel/keyart.jpg',banner:'media/sintel/hero.jpg',pv:'media/sintel/pv.mp4',desc:'雪停之后，山里只剩一条龙的踪迹。循着留下的线索进入洞穴，在它醒来之前，决定如何靠近。'},
    harbor: {name:'雾港来电',original:'',genre:'探索 · 解谜',author:'天马剧场',game:true,poster:'media/game-harbor-poster.jpg',banner:'media/game-harbor-scene.jpg',pv:'media/game-harbor-pv.mp4',desc:'雾里传来两艘船的呼叫。灯塔只剩三格电力，你需要找出安全航道，把引航信号送出去。'},
    metro: {name:'末班地铁',genre:'都市 · 悬疑',author:'天马剧场',poster:arts+'cg-9s.jpg',desc:'末班车即将进站，林夏收到一条短信。发件人知道她的名字，也知道那扇车门通向哪里。',short:'一条陌生短信，让末班车驶进了地图上没有的车站。',eps:['无名站','失物招领']},
    woods: {name:'林间来信',genre:'悬疑 · 亲情',author:'天马剧场',poster:arts+'cg-8s.jpg',desc:'那封信上的字迹，她一眼就认了出来。母亲让她天亮以前别离开，可河对岸已经亮起了灯。',short:'母亲失联多年，今夜却有一封信落进雨中的信箱。',eps:['雨夜来信','没寄出的信']}
  };
  const serials=[
    ['archive','失物来信','生活 · 手艺','一只停摆的怀表，藏着一封没送到的信。',['不走的怀表','底片里的空位']],
    ['island','岛上来客','海岛 · 悬疑','每隔十七秒，废弃的电台就收到一次回答。',['十七秒回声','潮线以外']],
    ['dawn','黎明之前','舞台 · 群像','最后一次排演，舞台正中的位置空着。',['空着的主角','最后一盏灯']]
  ];
  const newGames=[
    ['echo','回声矿井','声音 · 推理','在矿井中辨认回声，重排分岔的轨道。'],
    ['orbit','远星校时','太空 · 观测','校准轨道，在光窗重合时捕捉远星信号。'],
    ['tide','潮汐标本','自然 · 探索','赶在潮水回来之前，观察潮池、辨认标本。']
  ];
  for(const [id,name,genre,short,eps] of serials)works[id]={name,genre,author:'天马剧场',short,desc:short,eps,poster:'media/serials/'+id+'-1.jpg'};
  for(const [id,name,genre,desc] of newGames){const poster='media/anthology/'+id+'-poster.jpg';works[id]={name,genre,author:'天马剧场',game:true,poster,banner:poster,pv:'media/anthology/'+id+'-pv.mp4',desc};}
  works.relay={name:'余烬中继',genre:'科幻 · 生存冒险',author:'天马剧场',game:true,poster:'media/relay/arrival.jpg',banner:'media/relay/arrival.jpg',pv:'media/relay/arrival.mp4',desc:'风暴封住河面。穿过屋顶中继阵列，或潜入机房取回密钥，为最后一班渡船打开通路。'};
  works.mask={name:'假面破局',genre:'动作 · 实时 QTE',author:'天马剧场',game:true,poster:'media/mask/confront.jpg',banner:'media/mask/confront.jpg',pv:'media/mask/act1.mp4',desc:'七号站断讯，两卷录像同时开始覆盖。留住一份证据，赶在封锁前与林岚汇合。'};
  const images='generated/figma-editable/assets/images/',videos='generated/figma-editable/assets/videos/';
  window.FeaturedMedia={
    mask:{poster:'media/mask/confront.jpg',src:'media/banners/b-mask.mp4'},
    quarry:{poster:images+'1-690-画面-video-01-02e5e57e.jpg',src:'media/banners/b-quarry.mp4'},
    detroit:{poster:images+'1-625-画面-detroit-b9eeac95.jpg',src:'media/banners/b-detroit.mp4'},
    untildawn:{poster:images+'1-531-画面-untildawn-05d058b2.jpg',src:'media/banners/b-untildawn.mp4'},
    wolf:{poster:images+'1-396-画面-wolfCover-adc298c5.jpg',src:'media/banners/b-wolf.mp4'},
    walking:{poster:images+'1-409-画面-walkingdeadCover-5bcaf1d0.jpg',src:'media/banners/b-walking.mp4'},
    deadcity:{poster:'media/cg-drama/cg-1.jpg',src:'media/cg-drama/cg-1.mp4'}
  };
  for(const [id,name,genre,ep,desc] of [
    ['quarry','采石场惊魂','恐怖 · 悬疑','夏令营的最后一夜','夜幕降临，林岚发现失踪者与多年前的一场事故有关…'],
    ['detroit','底特律：化身为人','科幻 · 分支','雨夜来电','2038 年的底特律，仿生人开始拥有自己的意志。'],
    ['untildawn','直到黎明','恐怖 · 生存','木屋来信','雪山木屋的八位年轻人，在黎明之前各自作出选择。'],
    ['wolf','与狼同行','奇幻 · 犯罪','雨夜来客','午夜的街灯下，一张车票指向失踪的访客。'],
    ['walking','行尸走肉：最终季','生存 · 剧情','天亮之前','天亮之前，克莱曼婷必须为同伴选一条回家的路。'],
    ['deadcity','孤楼死局：封城 72 小时','末日 · 生存','天台的灯','丧尸围城，全楼拒绝出行。封城第 72 小时，街角的电台响了。']
  ])works[id]={name,genre,eps:[ep],author:'天马剧场',short:desc,desc,poster:FeaturedMedia[id].poster};
  for(const [id,name,genre,cover,desc] of [
    ['twelve','十二分钟','悬疑 · 循环','1-463-画面-twelveminutesCover-08b25777.jpg','困在同一个夜晚的时间循环，唯有真相能打破。'],
    ['truecolors','奇异人生：本色','青春 · 超能力','1-436-画面-truecolorsCover-8909d25e.jpg','看见他人的情绪色彩，做出属于你的抉择。'],
    ['erica','艾丽卡','悬疑 · 惊悚','1-450-画面-ericaCover-04c42bc3.jpg','一场无法预知的追逐，真相就在你的指尖。']
  ])works[id]={name,genre,desc,poster:images+cover,eps:[],catalog:true};
  const dramas=['deadcity','metro','woods',...serials.map(x=>x[0]),'quarry','wolf','walking','detroit','untildawn'],games=['mask','relay','sintel','harbor',...newGames.map(x=>x[0])];
  function gameEngine(id){return id==='mask'?window.MaskGame:id==='relay'?window.RelayGame:id==='sintel'?window.CinemaGame:id==='harbor'?window.Game:window.AnthologyGame;}
  const paths={share:'<path d="M14 4l7 6-7 6v-4c-5.2 0-8.6 2-11 6 0-7.5 4.2-11 11-11z"/>',play:'<path d="M6.5 4.5 19 12 6.5 19.5z" fill="currentColor" stroke="none"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="3.3"/>',list:'<rect x="3" y="4" width="18" height="5" rx="1.4"/><path d="M3 13h18M3 18h13"/>',heart:'<path d="M20.5 5.5a5.4 5.4 0 0 0-7.5 0L12 6.6l-1-1.1a5.4 5.4 0 0 0-7.5 7.6L12 21l8.5-7.9a5.4 5.4 0 0 0 0-7.6Z"/>',comment:'<path d="M21 11.3c0 4.9-4 8.4-9 8.4-1.4 0-2.6-.2-3.8-.7l-5.2 2 1.4-4.7A8.2 8.2 0 0 1 3 11.3c0-4.7 4-8 9-8s9 3.3 9 8Z"/><path d="M8 10h8m-8 3h5"/>',save:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',arrow:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m14 5-7 7 7 7"/>',up:'<path d="m5 15 7-7 7 7"/>',volume:'<path d="M3 10h4l5-4v12l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',mute:'<path d="M3 10h4l5-4v12l-5-4H3zM16 9l6 6m0-6-6 6"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',replay:'<path d="M4 10a8.5 8.5 0 1 1 1.3 7M4 4v6h6"/>',dots:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'};
  function icon(name,fill=false){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||'')+'</svg>';}
  const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n;};
  function button(cls,label,fn,svg='',text=label){const b=el('button',cls);b.type='button';b.setAttribute('aria-label',label);if(svg)b.innerHTML=icon(svg);if(text)b.append(document.createTextNode(text));b.onclick=fn;return b;}
  function read(k,f){try{return JSON.parse(localStorage.getItem('tm:cinema:hub:'+k))??f;}catch{return f;}}
  function save(k,v){try{localStorage.setItem('tm:cinema:hub:'+k,JSON.stringify(v));}catch{}}
  const bounds=(n,lo,hi)=>Math.min(hi,Math.max(lo,n)),fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const wording=n=>Number(n).toLocaleString('zh-CN');
  let work=read('work','deadcity');if(!dramas.includes(work))work='deadcity';const selectedEpisodes=read('eps',{});
  const episode=(id=work)=>selectedEpisodes[id]===2&&Community.isOwned(id)?2:1;
  const params=new URLSearchParams(location.search);
  const requestedChannel=params.get('channel')==='rank'?'recommend':params.get('channel');
  let channel=['drama','game','profile','library','recommend'].includes(requestedChannel)?requestedChannel:'game',mode='feed',gameId='sintel',detailId=null,detailReturn='feed',backFromViewer='feed',fromGame='feed',viewerOrigin=channel,gameOrigin=channel,toastTimer,closeHook=null;
  const videoCards=new Map();let muted=true,activeCard='sintel',cardFrame=0,suppressPV=false;
  function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),1700);}
  const sheetPanel=$('tmSheet'),sheetMask=$('tmMask'),sheetBody=$('sheetBody');
  let sheetOrigin=null,dismissTimer=0;
  function fitSheet(){
    const viewport=window.visualViewport;
    const rect=app.getBoundingClientRect();
    const bottom=viewport?viewport.offsetTop+viewport.height:innerHeight;
    const inset=Math.max(0,rect.bottom-bottom);
    sheetPanel.style.setProperty('--sheet-keyboard',inset+'px');
    sheetPanel.style.setProperty('--sheet-available',Math.max(100,Math.min(rect.height,viewport?.height||innerHeight)-12)+'px');
  }
  function sheet(title,content='',opts={}){
    const opening=sheetPanel.hidden;
    clearTimeout(dismissTimer);dismissTimer=0;
    app.classList.remove('tm-sheet-closing');
    if(opening){
      sheetOrigin=document.activeElement;
      featured.sync(false);
      if(mode==='viewer'||(mode==='feed'&&channel==='drama'))setPlaybackActive(false);
      pausePreviews();
      app.classList.add('tm-sheet-open');
      window.visualViewport?.addEventListener('resize',fitSheet);
      window.visualViewport?.addEventListener('scroll',fitSheet);
      window.addEventListener('resize',fitSheet);
    }
    closeHook=opts.onClose||null;
    $('sheetTitle').textContent=title;
    if(typeof content==='string')sheetBody.innerHTML=content;else sheetBody.replaceChildren(content);
    sheetBody.scrollTop=0;
    sheetMask.hidden=sheetPanel.hidden=false;
    fitSheet();
    $('sheetClose').focus({preventScroll:true});
    return sheetBody;
  }
  function closeSheet(){
    if(sheetPanel.hidden)return;
    clearTimeout(dismissTimer);dismissTimer=0;
    app.classList.remove('tm-sheet-open','tm-sheet-closing');
    sheetPanel.hidden=sheetMask.hidden=true;
    sheetBody.replaceChildren();
    window.visualViewport?.removeEventListener('resize',fitSheet);
    window.visualViewport?.removeEventListener('scroll',fitSheet);
    window.removeEventListener('resize',fitSheet);
    const hook=closeHook,origin=sheetOrigin;
    closeHook=sheetOrigin=null;
    if(origin?.isConnected)origin.focus({preventScroll:true});
    resumeCurrent();hook?.();
  }
  function dismissSheet(){
    if(sheetPanel.hidden||dismissTimer)return;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){closeSheet();return;}
    app.classList.add('tm-sheet-closing');
    dismissTimer=setTimeout(closeSheet,180);
  }
  document.addEventListener('keydown',event=>{
    if(sheetPanel.hidden)return;
    if(event.key==='Escape'){
      event.preventDefault();event.stopImmediatePropagation();dismissSheet();return;
    }
    if(event.key!=='Tab')return;
    const stops=[...sheetPanel.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')].filter(n=>n.getClientRects().length);
    const first=stops[0],last=stops.at(-1),focus=document.activeElement;
    if(event.shiftKey && (focus===first||!sheetPanel.contains(focus))){event.preventDefault();last?.focus();}
    else if(!event.shiftKey && (focus===last||!sheetPanel.contains(focus))){event.preventDefault();first?.focus();}
  },true);
  function row(label,caption,fn){const b=button('tm-row',label,fn,'','');b.append(el('span','',label),el('small','',caption));return b;}
  function pausePreviews(){for(const {video} of videoCards.values())video.pause();}
  function resumeCurrent(){if(document.hidden||!$('tmSheet').hidden||document.querySelector('.history-drawer[open]'))return;if(mode==='feed'&&channel==='game')featured.sync(true);if(mode==='viewer'||mode==='feed'&&channel==='drama')setPlaybackActive(true);if(mode==='feed'&&channel==='library')updateVisibleCard();}
  function playCard(id){const c=videoCards.get(id);if(!c||!c.card.isConnected||c.ended||c.manual||c.failed||!$('tmSheet').hidden||document.hidden||mode!=='feed'||channel!=='library')return;if(!c.video.getAttribute('src'))c.video.src=works[id].pv||Drama.previewStatus(id,1).src;c.video.muted=muted;c.video.play().catch(e=>{if(e.name==='NotAllowedError'){c.manual=true;updateFilmControl(c);}});}
  function updateFilmControl(c){c.card.classList.toggle('ended',c.ended);c.sound.innerHTML=icon(muted?'mute':'volume');c.sound.setAttribute('aria-label',muted?'打开预告声音':'关闭预告声音');c.motion.innerHTML=icon(c.ended?'replay':c.manual||c.video.paused?'play':'pause');c.motion.setAttribute('aria-label',c.ended?'重播预告':c.manual||c.video.paused?'继续预告':'暂停预告');}
  function updateVisibleCard(){if(channel!=='library'||mode!=='feed'||document.hidden||!$('tmSheet').hidden){pausePreviews();return;}const sc=$('gamePreview').getBoundingClientRect(),nav=$('channelbar').getBoundingClientRect(),top=sc.top;let best=null,area=0;for(const [id,c] of videoCards){if(!c.card.isConnected)continue;const r=c.frame.getBoundingClientRect(),visible=Math.max(0,Math.min(nav.top,sc.bottom,r.bottom)-Math.max(top,r.top));if(visible>area){area=visible;best=id;}}if(best)activeCard=best;for(const [id,c] of videoCards)if(id!==best)c.video.pause();if(best&&area>42)playCard(best);}
  function requestCardUpdate(){if(cardFrame)return;cardFrame=requestAnimationFrame(()=>{cardFrame=0;updateVisibleCard();});}
  const collections={
    all:games,film:['mask','relay','sintel'],short:dramas,mini:['harbor','echo','orbit','tide']
  };
  let libraryFrame=0,filter='all';
  function displayCollection(){
    const grid=$('gameCards');
    const cards=collections[filter].map(id=>{
      if(!videoCards.has(id))makeCard(id);
      return videoCards.get(id).card;
    });
    pausePreviews();
    grid.replaceChildren(...cards);
    grid.removeAttribute('aria-busy');
    updateVisibleCard();
  }
  for(const chip of document.querySelectorAll('.library-filters button')){
    chip.onclick=()=>{
      if(filter===chip.dataset.filter)return;
      filter=chip.dataset.filter;
      for(const item of chip.parentElement.children)item.setAttribute('aria-pressed',String(item===chip));
      if(!libraryFrame)displayCollection();
    };
  }
  function openLibrary(){
    renderComingSoon($('gamePreview'));
  }
  function makeCard(id){const w=works[id],card=el('article','film-card');card.dataset.work=id;const frame=el('div','film-frame'),video=el('video','film-video');video.muted=true;video.defaultMuted=true;video.playsInline=true;video.preload='none';video.setAttribute('aria-label',w.name+'预告');
    const poster=el('img','film-poster');poster.alt='';poster.decoding='async';
    frame.setAttribute('aria-busy','true');
    const reveal=()=>frame.removeAttribute('aria-busy');
    poster.onload=()=>{poster.classList.add('ready');reveal();};
    poster.onerror=()=>{
      if(poster.getAttribute('src')!==w.poster){poster.src=w.poster;return;}
      poster.hidden=true;reveal();
    };
    poster.src=w.banner||w.poster;
    const showFilm=()=>{video.classList.add('ready');reveal();};
    video.addEventListener('loadeddata',showFilm);
    video.addEventListener('playing',showFilm);
    video.addEventListener('error',()=>video.classList.remove('ready'));
    const launch=button('art-hit','进入'+w.name,()=>details(id),'','');
    const category=el('span','film-kind',!w.game?'互动短剧':collections.mini.includes(id)?'小游戏':'互动影游'),badge=el('span','film-play');
    badge.innerHTML=icon('play');launch.append(category,badge);const sound=button('card-sound','打开预告声音',()=>{muted=!muted;for(const c of videoCards.values()){c.video.muted=muted;updateFilmControl(c);}if(!video.paused)return;playCard(id);},'mute','');const motion=button('card-motion','暂停预告',()=>{const c=videoCards.get(id);if(c.ended){c.ended=false;c.manual=false;video.currentTime=0;}else c.manual=!video.paused;if(c.manual)video.pause();else{activeCard=id;for(const [other,item] of videoCards)if(other!==id)item.video.pause();playCard(id);}updateFilmControl(c);},'pause','');const actions=el('div','card-switches');actions.append(motion,sound);const error=button('card-error','预告加载失败，点击重试',()=>{const c=videoCards.get(id);c.failed=false;c.manual=false;error.hidden=true;video.load();playCard(id);},'replay','重试预告');error.hidden=true;const timeline=el('span','card-progress'),fill=el('i');timeline.append(fill);frame.append(poster,video,launch,actions,error,timeline);
    const foot=el('div','film-foot'),entry=button('film-entry','查看'+w.name,()=>details(id),'','');entry.append(el('b','',w.name),el('span','',w.genre));foot.append(entry);card.append(frame,foot);const c={card,frame,video,motion,sound,ended:false,manual:false,failed:false};videoCards.set(id,c);for(const evt of ['pause','playing'])video.addEventListener(evt,()=>updateFilmControl(c));video.addEventListener('ended',()=>{c.ended=true;c.manual=false;updateFilmControl(c);});video.addEventListener('timeupdate',()=>{if(video.duration)fill.style.transform='scaleX('+video.currentTime/video.duration+')';});video.addEventListener('error',()=>{c.failed=true;error.hidden=false;});updateFilmControl(c);}
  function credits(){const b=sheet('影片署名');b.innerHTML='<div class="credit-note"><h3>Sintel</h3><p>© copyright Blender Foundation | durian.blender.org</p><p>《雪线寻踪》使用开放电影《Sintel》的画面与声音，重新剪辑预告、章节和结局，并加入中文交互叙事。原片采用 Creative Commons Attribution 3.0 许可。</p><a href="https://durian.blender.org/sharing/" target="_blank" rel="noopener">原作及授权说明 ↗</a><a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0 ↗</a><h3>Tears of Steel</h3><p>《余烬中继》剪辑原片画面，加入原创分支与游戏。 (CC) Blender Foundation | mango.blender.org · CC BY 3.0</p><a href="https://mango.blender.org/sharing/" target="_blank" rel="noopener">原作及授权说明 ↗</a><h3>第一人称道具</h3><p>枪械和手部美术 © John “geartrooper” Siar。取自 BananaBread，重新布光、调色并渲染为持械和聚焦两种视角。</p><a href="https://github.com/kripken/BananaBread/tree/master/cube2/packages/models/hudguns" target="_blank" rel="noopener">模型出处 ↗</a><a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0 ↗</a></div>';}
  function stopGame(){if(mode!=='playgame')return;window.GameLaunch?.close();GameTitle.close();gameEngine(gameId)?.leave();}
  function startGame(id){
    if(!games.includes(id))return;
    closeSheet();stopGame();gameOrigin=channel;fromGame=mode==='detail'?'detail':'feed';gameId=id;mode='playgame';channel='game';sync();
    if(window.GameLaunch){
      GameLaunch.open($('gameStage'),id,works[id],{
        onComplete:()=>showGameTitle(id),
        onCancel:()=>{mode=fromGame;channel=gameOrigin;sync();}
      });
    }else showGameTitle(id);
  }
  function showGameTitle(id){
    GameTitle.open($('gameStage'),id,works[id],{
      play:(restart=false)=>mountGame(id,restart),
      exit:()=>{mode=fromGame;channel=gameOrigin;sync();}
    });
  }
  function mountGame(id,restart=false){
    const api=gameEngine(id);
    const visits=read('gameVisits',{});
    save('gameVisits',{...visits,[id]:Date.now()});
    const opts={
      onExit:()=>showGameTitle(id),
      onHome:()=>{api.leave();showGameTitle(id);},
      enterStory:true, restart,
      onCredits:credits,
      onDeleteMemory(key){
        if(!window.confirm('删除《'+works[id].name+'》的观看记忆？本作进度、分支记录和存档会被清除。'))return;
        api.leave();
        try{localStorage.removeItem(key);}
        catch{mountGame(id);toast('删除失败，请检查浏览器存储权限');return;}
        showGameTitle(id);
        toast('已删除《'+works[id].name+'》的观看记忆');
      }
    };
    if(id==='sintel'||id==='harbor'||id==='relay'||id==='mask')api.open($('gameStage'),opts);
    else api.open(id,$('gameStage'),opts);
  }
  function switchChannel(ch){
    if(channel===ch&&mode==='feed')return;
    closeSheet();stopGame();mode='feed';channel=ch;sync();
  }
  function openWork(id){if(!works[id])return;if(works[id].catalog){details(id);return;}closeSheet();if(works[id].game){startGame(id);return;}if(mode!=='viewer'){viewerOrigin=channel;backFromViewer=mode==='detail'?'detail':'feed';}stopGame();work=id;save('work',id);channel='drama';mode='viewer';sync();}
  function exitPlayer(){closeSheet();mode=backFromViewer==='detail'&&detailId?'detail':'feed';channel=viewerOrigin;sync();}
  function chooseEpisode(id,n,resumeSaved=false){if(n===2&&!Community.isOwned(id)){lockedEpisode(id);return;}if(mode!=='viewer'){viewerOrigin=channel;backFromViewer=mode==='detail'?'detail':'feed';}closeSheet();selectedEpisodes[id]=n;save('eps',selectedEpisodes);work=id;save('work',id);channel='drama';mode='viewer';sync(resumeSaved);}
  function episodes(){
    const list=el('div','episode-list');
    list.setAttribute('role','dialog');
    list.setAttribute('aria-label','选集');
    list.setAttribute('aria-modal','true');
    works[work].eps.forEach((title,i)=>{
      const n=i+1,current=n===episode(),locked=n===2&&!Community.isOwned(work);
      const label='第 '+n+' 集，'+title+(locked?'，待解锁':'');
      const item=button('episode-item',label,()=>{if(!current)chooseEpisode(work,n);},'','');
      item.dataset.episode=n;
      item.append(el('small','',String(n).padStart(2,'0')),el('span','',title));
      if(current){
        item.setAttribute('aria-current','true');
        item.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>');
      }else if(locked)item.insertAdjacentHTML('beforeend',icon('lock'));
      list.append(item);
    });
    Drama.showEpisodes(list);
  }
  function lockedEpisode(id){const w=works[id],b=sheet('本集待解锁');const img=el('img','tm-showcase');img.src=w.poster;img.alt='';const title=el('h3','locked-heading',w.name+' · 第 2 集　'+w.eps[1]);const actions=el('div','tm-actions');actions.append(button('tm-main','买断全剧 · '+Community.stats(id).price+' 金马尼',()=>Community.buy(id,()=>chooseEpisode(id,2))),button('tm-secondary','试看第 1 集',()=>chooseEpisode(id,1)));b.append(img,title,actions);}
  function recommend(){const id=dramas[(dramas.indexOf(work)+1)%dramas.length],b=sheet('下一部互动剧'),im=el('img','tm-showcase');im.src=works[id].poster;im.alt='';b.append(im,row(works[id].name,'开始观看',()=>openWork(id)),row('重看本集','保留探索记录',()=>{closeSheet();Drama.replay();}),row('返回频道','',()=>{backFromViewer='feed';exitPlayer();}));}
  function share(id){const u=new URL('./',location.href);u.searchParams.set('work',id);if(navigator.share){navigator.share({title:works[id].name+' · 天马互动剧场',url:u.href}).catch(()=>{});return;}if(navigator.clipboard){navigator.clipboard.writeText(u.href).then(()=>toast('作品链接已复制')).catch(()=>shareField(u));}else shareField(u);}
  function shareField(u){
    const body=sheet('分享作品链接'),input=el('input','share-field');
    input.type='url';input.readOnly=true;input.value=u.href;input.setAttribute('aria-label','作品链接');
    const copy=button('tm-copy','复制链接',async()=>{
      input.focus(); input.select();
      let copied=false;
      try{
        if(navigator.clipboard){await navigator.clipboard.writeText(u.href);copied=true;}
      }catch{}
      if(!copied){try{copied=document.execCommand('copy');}catch{}}
      if(copied){toast('作品链接已复制');dismissSheet();}else toast('长按已选中的链接即可复制');
    });
    const row=el('div','tm-share-link');row.append(input,copy);body.append(row);
  }
  function details(id){if(!works[id])return;closeSheet();if(mode!=='detail')detailReturn=mode==='viewer'?'viewer':'feed';detailId=id;mode='detail';sync();}
  const vaultUrl=s=>window.MediaVault?window.MediaVault.url(s):s;
  function gameClips(id){
    const w=works[id];
    const pack=arr=>arr.map(x=>({poster:x.poster,src:vaultUrl(x.src)}));
    if(id==='mask')return pack([
      {poster:'media/mask/ally.jpg',src:'media/banners/b-mask.mp4'},
      {poster:'media/mask/confront.jpg',src:'media/mask/act1.mp4'},
      {poster:'media/mask/duel.jpg',src:'media/mask/act2.mp4'},
      {poster:'media/mask/ally-end.jpg',src:'media/mask/ally.mp4'}
    ]);
    if(id==='relay')return pack(['arrival','roof','vault','beacon'].map(s=>({poster:'media/relay/'+s+'.jpg',src:'media/relay/'+s+'.mp4'})));
    if(id==='sintel')return pack(['hero','tracks','shelter','approach'].map(s=>({poster:'media/sintel/'+s+'.jpg',src:'media/sintel/'+s+'.mp4'})));
    if(['echo','orbit','tide'].includes(id))return pack(['intro','mid','good','bad'].map(s=>({poster:'media/anthology/'+id+'-'+s+'.jpg',src:'media/anthology/'+id+'-'+s+'.mp4'})));
    const baseSrc=window.FeaturedMedia?.[id]?.src||w.pv||'media/cg-drama/cg-9.mp4';
    return pack([
      {poster:w.poster,src:baseSrc},
      {poster:'media/cg-drama/cg-9.jpg',src:'media/cg-drama/cg-9.mp4'},
      {poster:'media/cg-drama/cg-12.jpg',src:'media/cg-drama/cg-12.mp4'},
      {poster:'media/cg-drama/cg-10.jpg',src:'media/cg-drama/cg-10.mp4'}
    ]);
  }
  function renderGameDetail(stage,id) {
    const w=works[id], clips=gameClips(id);
    let activeClip=0, scrubbing=false, rafId=0;
    const hero=el('div','gd-hero'), image=el('img','gd-still'), strip=el('div','gd-strip'), scrubTime=el('div','gd-scrub-time');
    scrubTime.hidden=true;
    image.alt=w.name+'剧照';image.src=clips[0].poster;
    const heroVid=el('video','gd-still gd-video');
    heroVid.muted=heroVid.defaultMuted=true;heroVid.playsInline=true;heroVid.loop=true;heroVid.autoplay=true;heroVid.preload='auto';
    heroVid.setAttribute('muted','');heroVid.setAttribute('playsinline','');heroVid.setAttribute('webkit-playsinline','');
    heroVid.poster=clips[0].poster;heroVid.src=clips[0].src;

    const cleanup=()=>{cancelAnimationFrame(rafId);rafId=0;heroVid.pause();};
    const fmtClock=s=>{const t=Math.max(0,Math.floor(s||0));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};

    const top=el('nav','gd-top');
    top.append(button('gd-back','返回',()=>{cleanup();mode=detailReturn;sync();},'back',''),button('gd-share','分享作品',()=>share(id),'share',''));

    const thumbButtons=[];
    function selectClip(i){
      activeClip=i;
      const c=clips[i];
      image.src=c.poster;
      heroVid.poster=c.poster;
      heroVid.src=c.src;
      heroVid.currentTime=0;
      heroVid.play().catch(()=>{});
      thumbButtons.forEach((b,idx)=>{
        b.setAttribute('aria-pressed',String(idx===i));
        b.style.setProperty('--clip-pct','0%');
      });
    }

    clips.forEach((c,i)=>{
      const thumb=button('gd-thumb','精选片段 '+(i+1),()=>{},'','');
      const img=el('img');img.alt='';img.src=c.poster;
      const prog=el('span','gd-thumb-prog');prog.setAttribute('aria-hidden','true');
      const playMark=el('span','gd-thumb-play');playMark.innerHTML=icon('play');
      thumb.append(img,prog,playMark);
      thumb.setAttribute('aria-pressed',String(i===0));
      thumb.style.setProperty('--clip-pct','0%');

      let drag=null;
      const applyScrub=clientX=>{
        const rect=thumb.getBoundingClientRect();
        const ratio=Math.max(0,Math.min(1,(clientX-rect.left)/Math.max(1,rect.width)));
        thumb.style.setProperty('--clip-pct',(ratio*100).toFixed(2)+'%');
        const dur=Number.isFinite(heroVid.duration)&&heroVid.duration>0?heroVid.duration:10;
        const targetT=ratio*dur;
        if(heroVid.readyState>=1)heroVid.currentTime=Math.min(dur-0.04,targetT);
        scrubTime.innerHTML='<b>'+fmtClock(targetT)+'</b><span> / '+fmtClock(dur)+'</span>';
      };
      thumb.addEventListener('pointerdown',e=>{
        if(e.button!==0)return;
        if(activeClip!==i){
          selectClip(i);
          return;
        }
        e.stopPropagation();
        try{thumb.setPointerCapture(e.pointerId);}catch{}
        drag={id:e.pointerId,x:e.clientX,moved:false};
      });
      thumb.addEventListener('pointermove',e=>{
        if(!drag||drag.id!==e.pointerId)return;
        if(!drag.moved&&Math.abs(e.clientX-drag.x)>4){
          drag.moved=true;scrubbing=true;heroVid.pause();
          thumb.classList.add('is-scrubbing');scrubTime.hidden=false;
        }
        if(drag.moved){e.preventDefault();applyScrub(e.clientX);}
      });
      const endDrag=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const wasMoved=drag.moved;drag=null;
        if(wasMoved){
          scrubbing=false;thumb.classList.remove('is-scrubbing');scrubTime.hidden=true;
          heroVid.play().catch(()=>{});
        }else{
          // Single tap inside active rectangle jumps directly to tapped position too!
          applyScrub(e.clientX);
          if(heroVid.paused)heroVid.play().catch(()=>{});
        }
      };
      thumb.addEventListener('pointerup',endDrag);
      thumb.addEventListener('pointercancel',endDrag);

      thumbButtons.push(thumb);
      strip.append(thumb);
    });

    function tickClip(){
      if(!hero.isConnected){cleanup();return;}
      if(!scrubbing&&heroVid.duration>0&&thumbButtons[activeClip]){
        const pct=Math.max(0,Math.min(100,(heroVid.currentTime/heroVid.duration)*100));
        thumbButtons[activeClip].style.setProperty('--clip-pct',pct.toFixed(2)+'%');
      }
      rafId=requestAnimationFrame(tickClip);
    }
    hero.append(image,heroVid,top,scrubTime,strip);
    heroVid.play().catch(()=>{});
    rafId=requestAnimationFrame(tickClip);

    const content=el('div','gd-body');
    const meta=el('div','gd-badges');
    const laurel=el('img','gd-laurel');laurel.alt='编辑精选';laurel.src=images+'1-725-编辑精选标记-淡金麦穗-App原生静态样式-8a6a7477.png';
    const scoreVal=id==='mask'?'4.9':id==='relay'?'4.8':'4.7';
    const rankTxt=id==='mask'?'动作榜 Top1':id==='relay'?'科幻榜 Top2':'悬疑榜 Top3';
    const branchTxt=id==='mask'?'11 次连击 QTE':id==='relay'?'10+ 结局分支':'多结局分支';
    meta.append(laurel);
    meta.insertAdjacentHTML('beforeend',
      '<span class="gd-pill-score"><b>'+scoreVal+'</b> 高分</span>'+
      '<span class="gd-pill-stat">'+rankTxt+'</span>'+
      '<span class="gd-pill-stat">'+branchTxt+'</span>');

    const desc=el('button','gd-desc',w.desc);desc.type='button';desc.onclick=()=>desc.classList.toggle('expanded');
    const tags=el('div','gd-tags');
    for(const genre of w.genre.split(/\s*[·/]\s*/).filter(Boolean))tags.append(el('span','',genre+' ›'));

    const reviews=el('section','gd-reviews'),heading=el('div','gd-review-heading'),list=el('div','gd-review-list');
    const writeBtn=button('gd-write','写点评',()=>Community.comments(id),'','');
    writeBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></svg><span>写点评</span>';
    heading.append(el('div','gd-review-title'),writeBtn);
    heading.firstChild.append(el('h2','','剧评'),el('small','',''));
    reviews.append(heading,list);

    const dock=el('nav','gd-dock');
    const like=button('gd-dock-pill','喜欢',()=>Community.like(id),'',''),collect=button('gd-dock-pill','收藏',()=>Community.collect(id),'','');
    const startBtn=button('gd-start','开始游玩',()=>{cleanup();openWork(id);},'play','开始游玩');
    dock.append(like,collect,startBtn);

    const refresh=()=>{
      const st=Community.stats(id);
      for(const [b,ico,on,num] of [[like,'heart',st.liked,st.likes],[collect,'save',st.collected,st.collections]]){
        b.innerHTML=icon(ico,on);b.append(el('small','',wording(num)));b.setAttribute('aria-pressed',String(on));
      }
      heading.querySelector('small').textContent=String(Math.max(st.comments,2));
      list.replaceChildren();
      const posts=Community.reviews(id).slice(0,3);
      for(const [i,[name,body]] of posts.entries()){
        const post=el('article','gd-rev-card');
        post.innerHTML='<div class="gd-rev-head"><span class="gd-rev-ava" aria-hidden="true"></span><b></b><span class="gd-rev-like"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3Zm2 10h7.8a2 2 0 0 0 1.9-1.4l1.8-6A2 2 0 0 0 18.6 10H14l.7-3.4c.2-1-.4-2-1.4-2.3L12 4l-3 5.5V20Z"/></svg><i>'+(180-i*61)+'</i></span></div><p></p>';
        post.querySelector('.gd-rev-ava').textContent=name.slice(0,1);
        post.querySelector('b').textContent=name;
        post.querySelector('p').textContent=body;
        list.append(post);
      }
      if(!list.childElementCount)list.append(el('p','gd-empty','还没有剧评，来写第一条吧。'));
    };
    stage.oncommunityrefresh=refresh;refresh();
    content.append(el('h1','',w.name),meta,desc,tags,reviews);
    if(['sintel','relay'].includes(id))content.append(button('gd-attribution','影片署名',credits,'','影片署名 ↗'));
    stage.append(hero,content,dock);
  }
  function renderCatalogDetail(stage,id) {
    const w=works[id];
    stage.style.setProperty('--catalog-art','url("'+w.poster+'")');
    const toolbar=el('nav','catalog-toolbar');
    toolbar.append(button('catalog-tool','返回',()=>{mode=detailReturn;sync();},'back',''),
      button('catalog-tool','分享作品',()=>share(id),'share',''));

    const hero=el('header','catalog-hero');
    const poster=el('img','catalog-poster');
    poster.alt=w.name+'海报';poster.src=w.poster;
    hero.append(toolbar,poster);

    const info=el('div','catalog-info');
    const tags=el('p','catalog-genres',w.genre);
    const reserve=button('catalog-reserve','预约作品',()=>{
      toggleReserve(id);
      refresh();
    });
    const saveBtn=button('catalog-save','收藏作品',()=>Community.collect(id),'save','');
    const like=button('catalog-save','喜欢作品',()=>Community.like(id),'heart','');
    const controls=el('div','catalog-actions');
    controls.append(reserve,saveBtn,like);
    const comments=button('catalog-comments','作品评论',()=>Community.comments(id));
    const count=el('span');
    comments.append(count);
    comments.insertAdjacentHTML('beforeend',icon('arrow'));
    info.append(tags,el('h1','',w.name),el('p','catalog-synopsis',w.desc),controls,comments);

    function refresh(){
      const reserved=isReserved(id),st=Community.stats(id);
      reserve.textContent=reserved?'已预约':'预约作品';
      reserve.setAttribute('aria-label',reserved?'取消预约':'预约作品');
      reserve.setAttribute('aria-pressed',String(reserved));
      for(const [item,on] of [[saveBtn,st.collected],[like,st.liked]])item.setAttribute('aria-pressed',String(on));
      count.textContent=String(st.comments);
    }
    stage.oncommunityrefresh=refresh;
    refresh();
    stage.append(hero,info);
  }
  const dossierWorks=new Set(['quarry','detroit','wolf','walking','untildawn']);
  window.addEventListener('communitychange',()=>{if(mode==='detail')$('workDetail').oncommunityrefresh?.();});
  function renderDetail(){const id=detailId,w=works[id],stage=$('workDetail');if(!w)return;stage.replaceChildren();stage.scrollTop=0;const useDossier=!!w.game||dossierWorks.has(id);stage.classList.toggle('game-dossier',useDossier);
    stage.oncommunityrefresh=null;
    stage.classList.toggle('catalog-dossier',!!w.catalog);
    if(w.catalog){renderCatalogDetail(stage,id);return;}
    if(useDossier){renderGameDetail(stage,id);return;}stage.style.setProperty('--detail-image','url("'+w.poster+'")');const toolbar=el('div','detail-toolbar');toolbar.append(button('round-ctrl','返回',()=>{mode=detailReturn;sync();},'back',''));const right=el('div','detail-right');const collected=Community.stats(id).collected;const bookmark=button('round-ctrl','收藏作品',()=>{Community.collect(id);bookmark.innerHTML=icon('save',Community.stats(id).collected);bookmark.setAttribute('aria-pressed',String(Community.stats(id).collected));},'save','');bookmark.innerHTML=icon('save',collected);bookmark.setAttribute('aria-pressed',String(collected));right.append(bookmark,button('round-ctrl','分享作品',()=>share(id),'dots',''));toolbar.append(right);const hero=el('header','detail-hero'),poster=el('img');poster.alt=w.name+'海报';poster.src=w.poster;hero.append(poster,el('h1','',w.name),el('p','',(w.catalog?'作品资料':w.game?'互动影游':w.eps.length+' 集')+'　·　'+w.genre));const info=el('section','detail-block');info.append(el('h2','','简介'),el('p','',w.desc));const buttons=el('div','detail-main-actions');if(!w.catalog)buttons.append(button('detail-primary',w.game?'立即游玩':'继续观看',()=>openWork(id),'play'));if(w.game&&id==='sintel')buttons.append(button('detail-secondary','影片署名',credits));else buttons.append(button('detail-secondary','评论',()=>Community.comments(id),'comment'));
    const episodesBlock=el('section','detail-block');if(!w.game&&!w.catalog){episodesBlock.append(el('h2','','选集'));const strip=el('div','episode-strip');w.eps.forEach((name,i)=>{const n=i+1,b=button('episode-box','第 '+n+' 集 '+name,()=>chooseEpisode(id,n),'','');if(n===episode(id))b.setAttribute('aria-current','true');b.append(el('strong','',String(n)),el('small','',name));if(n===2&&!Community.isOwned(id))b.insertAdjacentHTML('beforeend',icon('lock'));strip.append(b);});episodesBlock.append(strip);}const rec=el('section','detail-block');rec.append(el('h2','','相关推荐'));const grid=el('div','rec-grid');(w.game?[...games,...dramas]:[...dramas,...games]).filter(x=>x!==id).slice(0,2).forEach(x=>{const other=works[x],b=button('rec-card','查看'+other.name,()=>details(x),'',''),im=el('img');im.src=other.banner||other.poster;im.alt='';b.append(im,el('b','',other.name),el('small','',other.genre));grid.append(b);});rec.append(grid);const links=el('div','detail-links');links.append(row(Community.stats(id).liked?'已喜欢':'喜欢这部作品',wording(Community.stats(id).likes),()=>{Community.like(id);renderDetail();}),row('作品评论',wording(Community.stats(id).comments)+' 条',()=>Community.comments(id)));stage.append(toolbar,hero,buttons,info);if(episodesBlock.childElementCount)stage.append(episodesBlock);stage.append(rec,links);}
  function posterTile(id,action,note=''){
    const item=button('cover-tile',works[id].name,action,'',''),im=el('img');im.src=works[id].poster;im.alt='';im.loading='lazy';
    item.append(im,el('b','',works[id].name));if(note)item.append(el('small','',note));return item;
  }
  // Both the film strip and the page track follow the pointer before settling.
  function bindPager(surface,track,{accept,current,count,place,settle,enabled=()=>true,onDrag=()=>{}}){
    let drag=null,suppressClick=false;
    surface.addEventListener('dragstart',e=>e.preventDefault());
    surface.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      suppressClick=false;
      if(!enabled()||!accept(e.target))return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastT:e.timeStamp,v:0,origin:current(),active:false,target:e.target};
    },true);
    window.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.active){
        if(!enabled()||Math.abs(dy)>7&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}
        if(Math.abs(dx)<5||Math.abs(dx)<Math.abs(dy)*1.12)return;
        drag.active=true;drag.width=track.clientWidth;
        const matrix=getComputedStyle(track).transform;
        drag.start=matrix==='none'?drag.origin:-new DOMMatrixReadOnly(matrix).m41/drag.width;
        drag.target.setPointerCapture(e.pointerId);track.classList.add('dragging');onDrag(true);suppressClick=true;
      }
      const elapsed=e.timeStamp-drag.lastT;
      if(elapsed>0)drag.v=.35*drag.v+.65*(e.clientX-drag.lastX)/Math.max(4,elapsed);
      drag.lastX=e.clientX;drag.lastT=e.timeStamp;
      place(bounds(drag.start-dx/drag.width,0,count-1));
    },true);
    function finish(e){
      if(!drag||e.pointerId!==drag.id)return;
      const g=drag;drag=null;if(!g.active)return;
      const dx=e.clientX-g.x,velocity=e.timeStamp-g.lastT<100?g.v:0;
      const flick=Math.abs(dx)>19&&Math.abs(velocity)>.35&&Math.sign(dx)===Math.sign(velocity);
      const moved=e.type==='pointerup'&&(Math.abs(dx)>g.width*.2||flick);
      track.classList.remove('dragging');onDrag(false);
      settle(bounds(g.origin-(moved?Math.sign(dx):0),0,count-1));
    }
    window.addEventListener('pointerup',finish,true);window.addEventListener('pointercancel',finish,true);
    surface.addEventListener('click',e=>{if(suppressClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();}suppressClick=false;},true);
  }
  function createFeaturedHome(){
    const host=$('featuredHome'),hero=el('section','feature-hero'),viewport=el('div','hero-window'),strip=el('div','hero-strip'),copy=el('div','feature-copy'),controls=el('div','feature-controls'),dots=el('div','hero-pages'),grid=el('div','feature-grid');
    const ids=['mask','quarry','detroit','wolf','walking','untildawn'];let index=0,active=false,onscreen=true,dragging=false,frame=0,epoch=0;
    const badge=el('img','feature-badge');badge.alt='编辑精选';badge.src=images+'1-725-编辑精选标记-淡金麦穗-App原生静态样式-8a6a7477.png';
    const title=button('feature-title','查看作品',()=>details(ids[index]),'',''),desc=el('p'),tags=el('div','feature-tags');copy.append(badge,title,desc,tags);
    const fav=button('glass-action','收藏',()=>{Community.collect(ids[index]);paint();},'star',''),play=button('feature-play','播放正片',()=>openWork(ids[index]),'play','');controls.append(fav,play);
    const players=ids.map((id,i)=>{
      const slide=el('div','hero-slide'),v=el('video','hero-clip');
      v.muted=v.defaultMuted=true;v.playsInline=true;v.preload='auto';
      v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
      v.setAttribute('aria-label',works[id].name+'预告');
      v.poster=id==='quarry'?'media/featured/quarry-hero.jpg':works[id].poster;
      v.src=vaultUrl(FeaturedMedia[id].src);
      slide.append(v);strip.append(slide);
      v.onended=()=>{if(i===index&&running())advance();};
      v.onplaying=()=>{if(i!==index||!running()){v.pause();return;}progress();warmAllBanners();};
      return v;
    });
    window.addEventListener('mediavaultready',()=>{
      players.forEach((v,i)=>{
        const cached=vaultUrl(FeaturedMedia[ids[i]].src);
        if(cached!==v.getAttribute('src')){
          const wasPlaying=i===index&&!v.paused;
          v.src=cached;v.load();
          if(wasPlaying||i===index)start();
        }
      });
    });
    let bannersWarmed=false;
    function warmAllBanners(){
      if(bannersWarmed)return;
      bannersWarmed=true;
      // Eagerly fetch & decode all 6 lightweight 10s faststart banner videos so swiping right has zero wait
      players.forEach((v,idx)=>{
        if(idx===index)return;
        setTimeout(()=>{
          v.preload='auto';
          if(v.readyState<2)v.load();
          fetch(v.src).catch(()=>{});
        }, idx*180);
      });
    }
    hero.addEventListener('click',e=>{
      if(e.target.closest('button,.feature-controls,.hero-pages'))return;
      details(ids[index]);
    });
    const indicators=ids.map((id,i)=>{const dot=button('','显示'+works[id].name,()=>select(i),'','');dot.append(el('i'));dots.append(dot);return dot;});
    function place(i){strip.style.transform='translate3d('+(-i*100)+'%,0,0)';}
    function running(){return active&&onscreen&&!document.hidden&&!dragging&&$('tmSheet').hidden&&!document.querySelector('.history-drawer[open]');}
    let requested=null;
    function advance(){select((index+1)%ids.length);}
    function prepareNext(){warmAllBanners();}
    function progress(){
      cancelAnimationFrame(frame);if(!running())return;
      const v=players[index];
      const fraction=v.duration>0?v.currentTime/v.duration:0;
      indicators[index].style.setProperty('--played',Math.min(1,fraction));
      if(!v.paused&&!v.ended)frame=requestAnimationFrame(progress);
    }
    function stop(){
      epoch++;requested=null;cancelAnimationFrame(frame);
      for(const v of players){v.autoplay=false;v.pause();}
    }
    function start(){
      if(!running())return;
      const v=players[index];if(requested===v||(!v.paused&&!v.ended))return;
      const token=++epoch;requested=v;v.autoplay=true;v.muted=true;v.preload='auto';
      if(v.ended){v.currentTime=0;}
      v.play().catch(()=>{}).finally(()=>{if(token===epoch)requested=null;});
    }
    function select(i){
      if(i!==index){stop();index=i;const v=players[i];if(v.readyState)v.currentTime=0;paint();}
      place(i);start();
    }
    function paint(){const id=ids[index],w=works[id];title.textContent=w.name+' ›';desc.textContent=w.desc;fav.setAttribute('aria-pressed',String(Community.stats(id).collected));tags.replaceChildren(...(id==='quarry'?['4.9 高分','科幻榜 Top3']:w.genre.split(' · ')).map(v=>el('span','',v)));indicators.forEach((d,i)=>{d.setAttribute('aria-pressed',String(i===index));if(i!==index)d.style.setProperty('--played',0);});}
    const history=button('feature-history','观看记录',showHistory,'list','');viewport.append(strip);hero.append(viewport,copy,controls,dots,history);
    for(const id of ['mask','relay','sintel','harbor','echo','orbit','tide','wolf','twelve','truecolors','erica']){
      const w=works[id],tile=posterTile(id,()=>details(id));tile.dataset.work=id;const cover=el('span','catalog-cover');cover.append(tile.querySelector('img'));const chips=el('span','catalog-chips');for(const tag of [w.game?'影游':'短剧',...w.genre.split(' · ')])chips.append(el('small','',tag));cover.append(chips);tile.prepend(cover);grid.append(tile);
    }
    host.append(hero,grid);paint();place(0);
    bindPager(hero,strip,{accept:el=>!el.closest('button'),enabled:()=>active,current:()=>index,count:ids.length,place,settle:select,onDrag:value=>{dragging=value;if(value)stop();}});
    new IntersectionObserver(([entry])=>{onscreen=entry.intersectionRatio>.1;if(onscreen)start();else stop();},{root:host,threshold:[0,.1,.5]}).observe(hero);
    return {sync(show){active=show;if(show){paint();start();}else stop();}};
  }
  function renderComingSoon(host){
    host.classList.add('coming-soon-page');
    host.replaceChildren(el('p','coming-soon-text','敬请期待'));
  }
  function getHistory(){
    const latest=new Map();
    for(const entry of Drama.watchHistory()){
      const {id,ep,node,ts}=entry;
      if(!works[id]||latest.has(id))continue;
      const note='第 '+ep+' 集 · '+node+(entry.time>=1?' · '+fmt(entry.time):'');
      latest.set(id,{id,ts,note,resume:()=>chooseEpisode(id,ep,true)});
    }
    const visits=read('gameVisits',{})||{};
    for(const id of games){
      const saved=GameTitle.savedJourney(id);
      if(saved?.run)latest.set(id,{id,ts:Math.max(saved.ts,Number(visits[id])||0),note:saved.note,resume:()=>openWork(id)});
    }
    return [...latest.values()].sort((a,b)=>b.ts-a.ts);
  }
  function isReserved(id){return (read('reservations',{})||{})[id]===true;}
  function toggleReserve(id){
    if(!works[id]?.catalog)return false;
    const reservations=read('reservations',{})||{};
    if(reservations[id])delete reservations[id];else reservations[id]=true;
    save('reservations',reservations);
    return !!reservations[id];
  }
  function createHistoryDrawer(){
    const dialog=el('dialog','history-drawer');dialog.setAttribute('aria-label','观看记录');const panel=el('section','history-page');dialog.append(panel);app.append(dialog);
    let tab='继续看',origin=null,closing=false,timer=0,drag=null,suppressClick=false;
    function done(){clearTimeout(timer);dialog.close();closing=false;dialog.classList.remove('shown','dragging');dialog.style.removeProperty('--drag');resumeCurrent();if(origin?.isConnected)origin.focus({preventScroll:true});}
    function close(immediate=false){if(!dialog.open||closing)return;closing=true;dialog.classList.remove('shown','dragging');dialog.style.removeProperty('--drag');if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches)done();else timer=setTimeout(done,240);}
    const go=fn=>()=>{close(true);fn();};
    function section(label){const s=el('section','history-block');s.append(el('h3','',label));return s;}
    function render(){
      const scroll=panel.scrollTop;
      const header=el('header','history-identity');
      const profile=window.audienceIdentity.read();
      const info=el('div','history-user');
      info.append(el('b','',profile.name),el('small','',profile.signature||'UID '+profile.uid));
      const closeButton=button('drawer-close','关闭观看记录',()=>close(),'back','');
      header.append(window.audienceIdentity.avatar(profile),info,closeButton);

      const shelf=el('section','history-block history-shelf');
      const tabs=el('div','history-tabs'),line=el('div','history-strip');
      tabs.setAttribute('role','group');
      tabs.setAttribute('aria-label','你的片单');
      for(const label of ['继续看','收藏']){
        const b=button('',label,()=>{
          if(tab===label)return;
          tab=label;
          render();
          panel.querySelector('.history-tabs [aria-pressed=true]').focus({preventScroll:true});
        });
        b.setAttribute('aria-pressed',String(tab===label));
        tabs.append(b);
      }
      const history=getHistory();
      if(tab==='继续看'){
        for(const entry of history){
          const tile=posterTile(entry.id,go(entry.resume),entry.note);
          tile.setAttribute('aria-label','继续'+(works[entry.id].game?'游玩':'观看')+'《'+works[entry.id].name+'》，'+entry.note);
          line.append(tile);
        }
      }else{
        for(const id of Object.keys(works).filter(id=>Community.stats(id)?.collected)){
          line.append(posterTile(id,go(()=>details(id)),works[id].genre));
        }
      }
      if(!line.children.length){
        const empty=el('div','history-empty');
        const symbol=el('span','history-empty-icon');
        symbol.innerHTML=icon(tab==='继续看'?'play':'save');
        empty.append(symbol,el('span','',tab==='继续看'?'暂无观看记录':'暂无收藏作品'));
        line.append(empty);
      }
      shelf.append(tabs,line);

      const mini=section('游戏中心'), miniGrid=el('div','history-games');
      mini.firstChild.append(button('history-more','更多游戏',go(()=>switchChannel('library')),'','更多 ›'));
      for(const id of ['echo','orbit','harbor','tide'])miniGrid.append(posterTile(id,go(()=>details(id))));
      mini.append(miniGrid);

      const rec=section('猜你喜欢'),recs=el('div','history-recs');
      const seen=new Set(history.map(entry=>entry.id));
      const recIds=['wolf','walking','quarry','deadcity','island','archive'];
      recIds.sort((a,b)=>Number(seen.has(a))-Number(seen.has(b)));
      for(const id of recIds)recs.append(posterTile(id,go(()=>details(id)),works[id].genre));
      rec.append(recs);
      panel.replaceChildren(header,shelf,mini,rec);
      panel.scrollTop=scroll;
    }
    function open(){
      if(dialog.open)return;
      origin=document.activeElement;
      featured.sync(false);
      tab='继续看';
      render();
      panel.scrollTop=0;
      if(channel==='drama')setPlaybackActive(false);
      pausePreviews();
      dialog.showModal();
      dialog.getBoundingClientRect();
      dialog.classList.add('shown');
    }
    dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.onclick=e=>{if(e.target===dialog)close();};
    panel.addEventListener('pointerdown',e=>{suppressClick=false;if(e.button===0&&e.isPrimary&&!e.target.closest('.history-strip'))drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:false};});
    panel.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.active){if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}if(dx>-8||Math.abs(dx)<Math.abs(dy)*1.25)return;drag.active=true;suppressClick=true;panel.setPointerCapture(e.pointerId);dialog.classList.add('dragging');}dialog.style.setProperty('--drag',Math.min(0,dx)+'px');});
    function finish(e){if(!drag||e.pointerId!==drag.id)return;const commit=drag.active&&e.type==='pointerup'&&drag.x-e.clientX>panel.clientWidth*.22;drag=null;dialog.classList.remove('dragging');dialog.style.removeProperty('--drag');if(commit)close();}
    panel.addEventListener('pointerup',finish);panel.addEventListener('pointercancel',finish);panel.addEventListener('click',e=>{if(suppressClick){suppressClick=false;e.stopImmediatePropagation();e.preventDefault();}},true);
    return {open};
  }
  function showHistory(){historyDrawer.open();}
  function showSearch(ids,title){
    const body=sheet(title);
    const input=el('input','lobby-query');
    input.type='search';input.placeholder='搜索片名、题材';input.setAttribute('aria-label',input.placeholder);
    const field=el('label','tm-search-field'),glass=el('span','tm-search-glyph');
    glass.innerHTML=icon('search');glass.setAttribute('aria-hidden','true');
    field.append(glass,input);
    const results=el('div','tm-search-results');
    body.append(field,results);
    function match(){
      const query=input.value.trim().toLowerCase();
      const matches=ids.filter(id=>{
        const item=works[id];
        return [item.name,item.original,item.genre,...(item.eps||[])].filter(Boolean).join(' ').toLowerCase().includes(query);
      });
      results.replaceChildren(...matches.map(id=>posterRow(id,()=>details(id),works[id].genre)));
      if(!matches.length)results.append(el('p','lobby-empty','没有找到匹配的作品'));
    }
    input.oninput=match;match();input.focus({preventScroll:true});
  }
  const describeDrama=id=>id==='metro'?'陌生短信说，别在下一站下车。':id==='woods'?'失联多年的母亲，寄来一封没有邮戳的信。':works[id].short;
  const trailer=window.createLobbyPreview({enter:id=>openWork(id),swap});
  const lobbyComments=window.createLobbyComments(app,trailer);
  function setPlaybackActive(on){
    const lobby=mode==='feed'&&channel==='drama';
    trailer.setActive(on&&lobby);
    Drama.setActive(on&&mode==='viewer');
  }
  const shortActionShapes = {
    save: 'M11.08 2.9c.38-.83 1.46-.83 1.84 0l2.46 5.19 5.67.75c.9.12 1.25 1.2.59 1.82l-4.14 3.96 1.04 5.64c.16.88-.76 1.55-1.55 1.12L12 18.62l-4.99 2.76c-.79.43-1.71-.24-1.55-1.12l1.04-5.64-4.14-3.96c-.66-.62-.31-1.7.59-1.82l5.67-.75z',
    heart: 'M12 21.35c-.29 0-.58-.1-.81-.29C7.72 18.44 2 14.05 2 9.04 2 5.78 4.42 3.43 7.49 3.43c1.91 0 3.55.92 4.51 2.32.96-1.4 2.6-2.32 4.51-2.32 3.07 0 5.49 2.35 5.49 5.61 0 5.01-5.72 9.4-9.19 12.02-.23.19-.52.29-.81.29Z',
    comment: 'M12.25 2.65c-5.86 0-10.36 3.98-10.36 9 0 2.25.88 4.28 2.44 5.84l-1.06 3.42c-.15.49.28.94.78.79l4.55-1.46c1.1.32 2.32.49 3.65.49 5.78 0 10.03-4.02 10.03-9.08 0-5.01-4.29-9-10.03-9Zm-5.37 9.11a1.18 1.18 0 1 0 2.36 0 1.18 1.18 0 1 0-2.36 0Zm4.09 0a1.18 1.18 0 1 0 2.36 0 1.18 1.18 0 1 0-2.36 0Zm4.09 0a1.18 1.18 0 1 0 2.36 0 1.18 1.18 0 1 0-2.36 0Z',
    share: 'M13.42 3.27c0-.75.86-1.14 1.43-.66l7.05 6.15c.57.49.58 1.36.03 1.86l-7.07 6.52c-.56.52-1.44.12-1.44-.64v-3.65c-4.84.16-7.99 1.91-10.52 5.5-.34.49-1.11.24-1.07-.37.41-6.85 4.61-10.73 11.59-11.41Z'
  };
  const nativeFeed=createDramaFeed({works,ids:dramas,selectedEpisode:episode,paintFeed,trailer,setPlaybackActive,activate(id){
    if(id===work)return;
    lobbyComments.close(true);setPlaybackActive(false);work=id;save('work',id);renderFeed();
  }});
  function paintFeed(ui,id,live){
    const part = name => live ? $(name) : ui.querySelector('[data-lobby-part="'+name+'"]');
    const actions=ui.querySelector('.short-actions');
    const buttons = [
      ['save','收藏',()=>{Community.collect(id);refresh();}],
      ['heart','点赞',()=>{Community.like(id);refresh();}],
      ['comment','评论',event=>lobbyComments.open(id,event.currentTarget,refresh)],
      ['share','分享',()=>share(id)]
    ];
    function refresh(){
      const stats=Community.stats(id);
      const counts={save:stats.collections,heart:stats.likes,comment:stats.comments};
      for(const item of actions.children){
        const key=item.dataset.action;
        if(key==='save'||key==='heart')item.setAttribute('aria-pressed',String(key==='save'?stats.collected:stats.liked));
        item.querySelector('small').textContent=key==='share'?'分享':wording(counts[key]);
      }
    }
    actions.replaceChildren(...buttons.map(([key,label,fn])=>{
      const b=button('short-action',label,fn,'','');
      b.dataset.action=key;
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="'+shortActionShapes[key]+'"/></svg>';
      b.append(el('small'));return b;
    }));
    refresh();
    const w = works[id];
    const title = part('workTitle');
    title.textContent = w.name+' ›';
    title.setAttribute('aria-label','查看'+w.name+'详情');
    title.onclick=()=>{if(window.Section5?.openDramaDetail)window.Section5.openDramaDetail(id);else details(id);};
    part('feedSynopsis').textContent=describeDrama(id)||w.desc;
    const story=window.DramaStories[id]?.[episode(id)-1];
    const count=story?.chapters?.length;
    const watch=button('primary preview-watch','立即播放'+w.name,()=>trailer.enter(),'','');
    const label=el('span','preview-watch-label');label.innerHTML=icon('play');
    label.append(el('b','','立即播放'));
    if(count)label.append(el('span','chapter-count','全'+count+'章节'));
    watch.append(el('span','preview-watch-fill'),label);
    part('feedControls').replaceChildren(watch);
    if(live)trailer.bind(watch);
  }
  function renderFeed(){
    paintFeed($('feedUI'),work,true);
    app.dataset.work=work;
  }
  function posterRow(id,action,note){
    const w=works[id], item=button('poster-row',w.name,action,'','');
    const image=el('img'),copy=el('span');image.src=w.poster;image.alt='';
    copy.append(el('b','',w.name),el('small','',note));
    item.append(image,copy);item.insertAdjacentHTML('beforeend',icon('arrow'));return item;
  }
  const dock=$('channelbar');
  const channels=['game','drama','library','recommend','profile'];
  let homeTab='game';
  const homeSwitch=app.querySelector('.home-switch');
  for(const tab of homeSwitch.children)tab.onclick=()=>switchChannel(tab.dataset.home);
  paths.compass='<circle cx="12" cy="12" r="8.5"/><path d="m15.8 8.2-2.5 5.1-5.1 2.5 2.5-5.1z" fill="currentColor" stroke-width="1.1"/>';
  const navItems=[['home','精选','star'],['library','剧集','film'],['recommend','推荐','compass'],['profile','我的','user']];
  Object.assign(paths,{chart:'<path d="M5 12v8m7-16v16m7-11v11" fill="none" stroke-width="3.4" stroke-linecap="round"/>',star:'<path fill="currentColor" d="m12 2.7 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z"/>',film:'<path d="M3 9 2 5l18-3 1 4zM3 11h18v9H3z" fill="currentColor"/><path d="m6 14 2 2m4-2 2 2" stroke="#222"/>',search:'<circle cx="10.6" cy="10.6" r="7.2"/><path d="m16 16 5 5"/>',user:'<circle cx="12" cy="7.7" r="4" fill="currentColor"/><path d="M4 21c.3-5 3.2-7.5 8-7.5s7.7 2.5 8 7.5z" fill="currentColor"/>'});
  const channelTabs=navItems.map(([key,label,glyph])=>{const tab=button('',label,()=>switchChannel(key==='home'?homeTab:key),glyph,'');tab.dataset.channel=key;tab.append(el('small','',label));dock.append(tab);return tab;});
  const historyDrawer=createHistoryDrawer();
  const featured=createFeaturedHome();
  const discover=$('discoverHome');
  const profile=$('profileStage');
  const pageActions={works,dramas,games,details,openWork,stats:Community.stats,isReserved};
  let recommendationPage,profilePage;
  const track=el('div','lobby-track');
  const dramaStage=el('div','drama-stage');
  dramaStage.append($('dramaFeed'),app.querySelector('.drama-lobby-tools'));
  dramaStage.dataset.fpbFrame='38:2143';
  for(const content of [$('featuredHome'),dramaStage,$('gamePreview'),discover,$('profileStage')]){
    const page=el('div','lobby-page');
    page.append(content);
    track.append(page);
  }
  app.prepend(track);
  function placeTrack(index){
    track.style.transform='translate3d('+(-index*100)+'%,0,0)';
    dock.style.setProperty('--tab-position',Math.max(0,index-1));
    homeSwitch.style.setProperty('--home-position',bounds(index,0,1));
  }
  function sync(resumeSaved=false){
    if (lobbyComments.work && (mode!=='feed' || channel!=='drama' || work!==lobbyComments.work)) lobbyComments.close(true);
    const feed=mode==='feed',viewer=mode==='viewer',playDrama=viewer||feed&&channel==='drama';
    app.dataset.mode=mode;app.dataset.channel=channel;app.dataset.screen=playDrama?'player':'hub';
    track.hidden=!feed;
    placeTrack(channels.indexOf(channel));
    const home=channel==='game'||channel==='drama';
    homeSwitch.hidden=!feed||!home;
    if(home)homeTab=channel;
    homeSwitch.dataset.selected=homeTab;
    for(const item of homeSwitch.children)item.setAttribute('aria-pressed',String(item.dataset.home===homeTab));
    channels.forEach((id,i)=>track.children[i].inert=id!==channel);
    for(const tab of channelTabs){
      const current=tab.dataset.channel===(home?'home':channel);
      if(current)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');
    }
    $('gamePreview').hidden=!feed;
    profile.hidden=!feed;
    $('gameStage').hidden=mode!=='playgame';
    $('workDetail').hidden=mode!=='detail';
    $('channelbar').hidden=!feed;
    $('viewerEpisodes').setAttribute('aria-label','选集，当前第 '+episode()+' 集');
    if(feed){
      nativeFeed.show(work);
      renderFeed();
    }else{
      nativeFeed.hide();
      if(viewer)Drama.open(work,episode(),false,resumeSaved);
    }
    setPlaybackActive(playDrama&&!document.hidden&&$('tmSheet').hidden);
    if(mode==='detail')renderDetail();
    if(feed)openLibrary();else pausePreviews();
    featured.sync(feed&&channel==='game');
    if(feed&&channel==='recommend'){
      if(!recommendationPage)recommendationPage=createRecommendations(discover,{...pageActions,collect:Community.collect,toggleReserve});
      else recommendationPage.refresh();
    }
    if(feed&&channel==='profile'){
      if(!profilePage)profilePage=createAudienceProfile(profile,{...pageActions,getHistory,goRecommend:()=>switchChannel('recommend')});
      else profilePage.refresh();
    }
    tick();
  }
  function swap(dir){if(mode!=='feed'||channel!=='drama')return;const i=Math.max(0,Math.min(dramas.length-1,dramas.indexOf(work)+dir));nativeFeed.scrollToWork(dramas[i]);}
  function tick(){
    if(mode!=='feed'||channel!=='drama'){app.classList.remove('gate-feed');return;}
    app.classList.remove('gate-feed');
  }
  $('sheetClose').onclick=$('tmMask').onclick=dismissSheet;$('viewerEpisodes').onclick=episodes;$('feedHint').onclick=()=>swap(work===dramas.at(-1)?-1:1);if($('libraryCredits'))$('libraryCredits').onclick=credits;$('historyButton').onclick=showHistory;
  $('dramaSearch').onclick=()=>showSearch(dramas,'搜索互动剧');
  if($('gameSearch'))$('gameSearch').onclick=()=>showSearch([...games,...dramas],'搜索作品');
  bindPager(app,track,{accept:el=>track.contains(el)&&!el.closest('.feature-hero,.library-filters,.drama-lobby-tools,.preview-watch,.preview-rate,.preview-lock,input'),
    enabled:()=>mode==='feed'&&$('tmSheet').hidden&&!app.classList.contains('lping'),current:()=>channels.indexOf(channel),count:channels.length,
    place:placeTrack,settle:i=>{switchChannel(channels[i]);placeTrack(channels.indexOf(channel));},onDrag:v=>{dock.classList.toggle('dragging',v);homeSwitch.classList.toggle('dragging',v);}});
  $('gamePreview').addEventListener('scroll',requestCardUpdate,{passive:true});window.addEventListener('resize',requestCardUpdate);document.addEventListener('visibilitychange',()=>{if(document.hidden){featured.sync(false);pausePreviews();if(channel==='drama')setPlaybackActive(false);}else resumeCurrent();});document.addEventListener('keydown',e=>{if(lobbyComments.work)return;if(e.key==='Escape'&&!$('tmSheet').hidden)closeSheet();else if(e.key==='Escape'&&mode==='detail'){mode=detailReturn;sync();}else if(mode==='feed'&&channel==='drama'&&$('tmSheet').hidden&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();swap(e.key==='ArrowDown'?1:-1);}});
  window.Theater={sheet,closeSheet,toast,openWork,episodes,exitPlayer,nextEpisode:()=>chooseEpisode(work,2),recommend,details,credits,workInfo:id=>works[id],refreshFeed:renderFeed,openComments:id=>Community.comments(id)};if(works[params.get('work')]){detailId=params.get('work');channel=works[detailId].game?'game':'drama';mode='detail';}sync();const titleId=params.get('game');if(games.includes(titleId)){detailId=titleId;mode='detail';detailReturn='feed';startGame(titleId);}app.removeAttribute('data-starting');setInterval(tick,180);
})();

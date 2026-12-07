/* 末班地铁 · 播放器
 * 时间轴：拖动 = 预览，松手 = 直接跳转；拖动中上滑到画面里 = 取消。
 * 防剧透：时间轴只呈现“已经看过的内容”，未看到的部分只有一段渐隐的尾巴，看不出后面还有几个节点。 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  let workId = 'metro', episode = 1, S = window.Story, N = S.nodes, K = S.children, NEND = S.endings.length;
  let active = false, initialized = false, overlay = null, mediaKey = '', mediaWanted = 0, mediaBase = 0, mediaReady = false, playRequest = false, playBlocked = false, loadSerial = 0;
  const prefKey = 'tm:cinema:drama:prefs:1';
  const emptyMem = () => ({prog:{},from:{},choices:{},ends:[],last:null,bookmark:null});
  function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch {return fallback;} }
  function persist(key,value) {try {localStorage.setItem(key,JSON.stringify(value));} catch {} }
  const set=Object.assign({fastRate:2,rate:1,haptic:true,subs:'normal'},read(prefKey,{}));
  let mem=emptyMem();
  let inLobbyPreview = false, enteringFromChoice = false;
  const previews = new Map();
  const slot = () => 'tm:cinema:drama:v1:'+workId+':'+episode;
  const save = () => {if(initialized && !inLobbyPreview) persist(slot(),mem);};
  let toastTimer;
  function toast(s) {const el=$('dramaToast');el.textContent=s;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,1600);}
  function thumb(id) {const c=document.createElement('canvas');c.width=72;c.height=110;Scenes.renderPeek(c.getContext('2d'),72,110,N[id],0,0,workId);return c;}
  const Sh={busy:()=>!active || !!overlay || document.hidden};


  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const FONT = '"Helvetica Neue","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
  const RED = '#e50914', CORAL = '#ee5a52';

  let layDirty = true;
  const disc = id => mem.prog[id] !== undefined;
  const full = id => (mem.prog[id] || 0) >= N[id].dur - 1e-3;
  function markProg(id, t) {
    const o = mem.prog[id], wasFull = o !== undefined && full(id);
    if (o === undefined) { mem.prog[id] = t; layDirty = true; } else if (t > o) mem.prog[id] = t;
    if (!wasFull && full(id)) layDirty = true;
  }

  const app = $('app'), stage = $('stage'), sctx = stage.getContext('2d');
  const railC = $('railC'), rctx = railC.getContext('2d'), panelC = $('panelC'), pctx = panelC.getContext('2d');
  const pkC = $('pkC'), kctx = pkC.getContext('2d'), panelEl = $('panel'), railEl = $('rail');

  let W = 402, H = 874, dpr = 1, amb = 0, last = performance.now(), lastSave = 0, PH = 98;
  const RAIL = 36, PADX = 18, NW = 83, NH = 50, NW_CUR = 128, NH_CUR = 50, NW_OP = 160, NH_OP = 54, NG = 4, NG_ORB = 38, MY = 48, TR = 62, TG = 4, TP = 8;

  const trimStripImg = new Image();
  trimStripImg.src = 'generated/figma-editable/assets/images/1-254-%E5%9B%BE%E7%89%872-6-3e2b7974.jpg';
  const forkWImg = new Image();
  const forkWSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.8202 2.75359H9.88876V4.18417C10.0743 4.38566 10.3219 4.38566 10.508 4.18417L12.8604 2.504C13.0465 2.36946 13.0465 2.10102 12.8604 1.89953L10.508 0.151118C10.3219 -0.0503725 10.0743 -0.0503725 9.88876 0.151118V1.40881H6.20093L3.72446 6.11457H1.24799V6.11847H0.619266C0.309633 6.11847 0 6.45451 0 6.79054C0 7.12657 0.309633 7.46261 0.619266 7.46261H4.33427L4.33191 7.45806H4.34373L6.81961 2.75359H6.8202ZM10.5074 8.81584C10.3219 8.61435 10.0743 8.61435 9.88876 8.81584V10.147H8.05814L6.20093 6.78664L5.58167 8.13012C5.58167 8.13012 7.31538 11.289 7.43887 11.4905H9.88876V12.8489C10.0743 13.0504 10.3219 13.0504 10.5074 12.8489L12.8604 11.1681C13.0459 11.0335 13.0459 10.7651 12.8604 10.5636L10.508 8.81519L10.5074 8.81584Z" fill="#FFFFFF"/></svg>';
  forkWImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(forkWSvg);
  const forkRImg = new Image();
  const forkRSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M10.2464 6.82017L10.2464 9.88871L8.81585 9.88871C8.61436 10.0743 8.61436 10.3218 8.81585 10.508L10.496 12.8603C10.6306 13.0465 10.899 13.0465 11.1005 12.8603L12.8489 10.508C13.0504 10.3218 13.0504 10.0743 12.8489 9.88871L11.5912 9.88871L11.5912 6.2009L6.88546 3.72444L6.88546 1.24798L6.88156 1.24798L6.88156 0.619263C6.88156 0.309631 6.54552 0 6.20949 0C5.87346 0 5.53743 0.309631 5.53743 0.619263L5.53743 4.33425L5.54198 4.33189L5.54198 4.3437L10.2464 6.81958L10.2464 6.82017ZM4.1842 10.5074C4.38569 10.3218 4.38569 10.0743 4.1842 9.88871L2.85308 9.88871L2.85308 8.0581L6.21339 6.2009L4.86992 5.58164C4.86992 5.58164 1.71109 7.31534 1.5096 7.43884L1.5096 9.88871L0.151172 9.88871C-0.0503179 10.0743 -0.0503179 10.3218 0.151172 10.5074L1.83198 12.8603C1.96652 13.0459 2.23496 13.0459 2.43645 12.8603L4.18485 10.508L4.1842 10.5074Z" fill="#FF0000"/></svg>';
  forkRImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(forkRSvg);

  const main = { node: 'open', t: 0, mode: 'watch', playing: true };
  const peek = { open: false, node: 'open', t: 0, cancel: false, cx: 0, cardW: 131, cardH: 220, src: '', snapGate: null, pullDx: 0 };
  let dlgOpen = false, panelOpen = false, panelIdle = 0, chromeUntil = 0;
  let railUntil = 0;
  let locked = false, temp = false, override = null, subKey = '', sc = null, isPaused = false, gateT = 0, picking = false;

  const held = () => peek.open || Sh.busy();
  const treeOpen = () => app.classList.contains('story-tree-open') || app.classList.contains('chapter-picker-open');
  const curRate = () => (locked || temp ? set.fastRate : set.rate);
  const showChrome = (ms = 3200) => { chromeUntil = performance.now() + ms; };
  const vibrate = ms => { if (!set.haptic) return; try { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };

  function fit(cv, w, h) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  function playerBounds(){
    const rect=$('player').getBoundingClientRect();
    return rect.width ? rect : app.getBoundingClientRect();
  }
  function resize() {
    const rect = playerBounds(), ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(rect.width), height = Math.round(rect.height);
    if (!width || !height) return;
    if (width === W && height === H && ratio === dpr && railC.width === Math.round(width * ratio)) return;
    W = width; H = height; dpr = ratio;
    fit(stage, W, H); fit(railC, W, RAIL); fit(panelC, W, PH);
    sizePeek();
  }

  let video=null;
  const mediaPool=new Map();
  const progressKey=(id,ep)=>'tm:cinema:drama:v1:'+id+':'+ep;
  function watchHistory(){
    const entries=[];
    for(const [id,stories] of Object.entries(window.DramaStories)){
      stories.forEach((story,i)=>{
        const saved=read(progressKey(id,i+1),null),last=saved?.last;
        if(!story.nodes[last?.node] || !Object.values(saved.prog||{}).some(t=>t>0))return;
        entries.push({id,ep:i+1,node:story.nodes[last.node].title,time:last.t||0,ts:last.ts||0});
      });
    }
    return entries.sort((a,b)=>b.ts-a.ts);
  }
  function previewStatus(id,ep=1){
    ep=Number(ep);const story=window.DramaStories[id]?.[ep-1];if(!story)return null;
    const live=initialized&&inLobbyPreview&&id===workId&&ep===episode;
    const history=live?mem:previews.get(progressKey(id,ep))||emptyMem();
    const last=history.last||{};const key=live?main.node:story.nodes[last.node]?last.node:'open';
    const node=story.nodes[key],t=clamp(live?main.t:Number(last.t)||0,0,node.dur);
    const forced=live?main.mode==='gate':t>=node.dur-.001&&(story.children[key]||[]).length>1;
    const ending=live?main.mode==='ended':t>=node.dur-.001&&!!node.end;
    const route=[],seen=new Set();let cursor=key;
    while(cursor&&!seen.has(cursor)){route.unshift(cursor);seen.add(cursor);const n=story.nodes[cursor];const parent=history.from?.[cursor];cursor=n.parents?.includes(parent)?parent:n.parent;}
    const before=route.slice(0,-1).reduce((sum,k)=>sum+story.nodes[k].dur,0);cursor=key;
    while(true){const next=history.choices?.[cursor];if(!next||!story.children[cursor]?.includes(next)||history.prog?.[next]===undefined||seen.has(next))break;route.push(next);seen.add(next);cursor=next;}
    const line=node.lines[story.lineIdx(key,t)],asset=Scenes.media(id,node),cg=asset.k;
    return {workId:id,episode:ep,title:story.title,node:key,nodeTitle:node.title,chapter:story.chap(key),nodeTime:t,nodeDuration:node.dur,time:before+t,duration:route.reduce((sum,k)=>sum+story.nodes[k].dur,0),who:forced||ending?'':line.who,subtitle:forced||ending?'':line.text,poster:asset.poster,src:asset.src,forced:!!forced,ending:!!ending,paused:forced||ending||(live?!main.playing:last.paused===true),cg};
  }
  function warm(id,ep=1){
    ep=Number(ep);const key=id+':'+ep;let item=mediaPool.get(key);
    if(!item){const view=previewStatus(id,ep);if(!view)return null;
      const el=document.createElement('video');el.muted=true;el.defaultMuted=true;el.playsInline=true;el.preload='auto';el.setAttribute('playsinline','');el.setAttribute('webkit-playsinline','');el.setAttribute('x5-playsinline','true');el.disablePictureInPicture=true;el.dataset.dramaSlot=key;
      item={el,wanted:view.nodeTime};mediaPool.set(key,item);
      el.addEventListener('loadedmetadata',()=>{if(el===video)alignMedia();else if(el.duration>0&&Number.isFinite(el.duration)){const t=item.wanted%el.duration;if(Math.abs(el.currentTime-t)>.025)el.currentTime=t;}});
      el.addEventListener('seeked',()=>{if(el===video&&!el.seeking){mediaReady=el.readyState>=2;if(mediaReady)hideMediaNotice();}});
      const usable=()=>{if(el===video&&!el.seeking&&!el.error){if(!mediaReady)alignMedia();if(mediaReady&&el.readyState>=2)hideMediaNotice();}};
      el.addEventListener('loadeddata',usable);el.addEventListener('canplay',usable);el.addEventListener('playing',usable);
      el.addEventListener('waiting',()=>{if(el===video&&!el.error)waitForMedia(el);});el.addEventListener('seeking',()=>{if(el===video)waitForMedia(el);});
      el.addEventListener('error',()=>{if(el===video)showMediaError();});
      el.addEventListener('play',()=>{if(el!==video||!active)el.pause();});
      el.dataset.dramaMedia=view.src;el.poster=view.poster;el.src=view.src;el.load();
    }
    return item.el;
  }
  function promote(id,ep){
    const next=warm(id,ep);if(next===video)return;
    if(video){video.pause();video.removeAttribute('id');video.remove();}
    video=next;mediaKey=next.dataset.dramaMedia||'';mediaReady=false;playBlocked=false;playRequest=false;
    next.id='dramaVideo';$('stage').after(next);
  }
  const mediaNotice=document.createElement('button');mediaNotice.id='dramaMediaNotice';mediaNotice.hidden=true;$('player').append(mediaNotice);
  const dramaToast=document.createElement('div');dramaToast.id='dramaToast';dramaToast.setAttribute('role','status');dramaToast.hidden=true;$('player').append(dramaToast);
  let noticeTimer=0;
  function hideMediaNotice(){clearTimeout(noticeTimer);noticeTimer=0;if(!mediaNotice.hidden)mediaNotice.hidden=true;}
  function showMediaError(){clearTimeout(noticeTimer);noticeTimer=0;mediaReady=false;mediaNotice.disabled=false;mediaNotice.textContent='画面加载失败 · 点击重试';mediaNotice.hidden=false;}
  function waitForMedia(owner){if(noticeTimer||!owner||owner!==video||owner.error)return;noticeTimer=setTimeout(()=>{noticeTimer=0;if(owner!==video||!active||owner.error||playBlocked)return;if(owner.readyState>=2&&!owner.seeking&&mediaReady)return;mediaNotice.disabled=true;mediaNotice.textContent='正在载入画面…';mediaNotice.hidden=false;},450);}
  function mediaSeek(time) {
    mediaWanted=time;mediaReady=false;video.pause();playBlocked=false;
    const asset=Scenes.media(workId,N[main.node]),cg=asset.k,key=asset.src;
    $('player').dataset.cover=String(cg);
    $('player').style.setProperty('--feed-poster','url("'+asset.poster+'")');
    video.poster=asset.poster;
    hideMediaNotice();
    if(mediaKey!==key){mediaKey=key;video.dataset.dramaMedia=key;video.src=key;video.load();}
    else if(video.error){showMediaError();return;}else if(video.readyState>=1) alignMedia();
    if(!mediaReady||video.readyState<2)waitForMedia(video);
  }
  function alignMedia() {
    if(!Number.isFinite(video.duration)||video.duration<=0)return;
    mediaBase=Math.floor(mediaWanted/video.duration)*video.duration;
    const t=Math.min(video.duration-.01,Math.max(0,mediaWanted-mediaBase));
    if(Math.abs(video.currentTime-t)>.025){video.currentTime=t;return;}
    mediaReady=video.readyState>=2;if(mediaReady)hideMediaNotice();
  }
  mediaNotice.onclick=()=>{playBlocked=false;hideMediaNotice();if(video.error){const t=main.t;mediaKey='';mediaSeek(t);}else if(active&&main.mode==='watch'){main.playing=true;mediaTick();}};
  // Embedded mobile players can composite a playing <video> above page controls.
  // Draw the opening clip into the page on touch devices; the viewer keeps its native video.
  const touchPreview=matchMedia('(pointer:coarse)').matches&&(/iPhone|iPad|iPod|\bwv\b|MicroMessenger|NetEase|POPO|QQBrowser/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const previewCanvas=document.createElement('canvas');previewCanvas.className='short-film-surface';previewCanvas.hidden=true;
  const previewContext=previewCanvas.getContext('2d',{alpha:false});$('stage').after(previewCanvas);
  const sheetCounts = {'archive-1':8,'archive-3':8,'dawn-1':8,'dawn-4':8,deadcity:8,'hero-1':8,'hero-2':8,'hero-3':8,'hero-4':8,'hero-5':8,'island-1':8,'island-4':8,'metro-9':20,'woods-7':7,'woods-8':7};
  let sheets=new Map(),sheetNode=null,sheetWork='',previewStem='',lastDrawn=-1,sheetFailed=false;
  function sheetFor(stem,index){
    if(sheets.has(index))return sheets.get(index);
    const image=new Image();sheets.set(index,image);
    image.onerror=()=>{if(stem===previewStem&&sheets.get(index)===image){sheetFailed=true;previewCanvas.hidden=true;}};
    image.src='media/drama-preview/'+stem+'-'+String(index).padStart(2,'0')+'.webp';return image;
  }
  function drawLobbyFilm(dt){
    const node=N[main.node];
    if(node!==sheetNode||sheetWork!==workId){
      sheetNode=node;sheetWork=workId;
      const poster=Scenes.media(workId,node).poster;
      previewStem=poster?.split('/').pop().split(/[?#]/)[0].replace(/\.[^.]+$/,'')||'';
      sheets.clear();lastDrawn=-1;sheetFailed=false;previewCanvas.hidden=true;
    }
    const sheetCount=sheetCounts[previewStem];
    if(!sheetCount||sheetFailed)return false;
    const frame=Math.min(Math.ceil(node.dur*12)-1,Math.floor(main.t*12))%(sheetCount*12),part=Math.floor(frame/12),image=sheetFor(previewStem,part);
    if(!image.naturalWidth)return true;
    const w=image.naturalWidth/4,h=image.naturalHeight/3;
    if(previewCanvas.width!==w||previewCanvas.height!==h){previewCanvas.width=w;previewCanvas.height=h;}
    if(frame!==lastDrawn){const cell=frame%12;previewContext.drawImage(image,(cell%4)*w,Math.floor(cell/4)*h,w,h,0,0,w,h);lastDrawn=frame;}
    if(previewCanvas.hidden)previewCanvas.hidden=false;hideMediaNotice();
    const next=(part+1)%Math.min(sheetCount,Math.ceil(node.dur));sheetFor(previewStem,next);
    for(const key of sheets.keys())if(key!==part&&key!==next)sheets.delete(key);
    if(main.playing&&!held()){main.t=(main.t+dt*curRate())%node.dur;markProg(main.node,main.t);}
    return true;
  }
  function mediaTick(dt=0){
    if(inLobbyPreview&&touchPreview&&active&&!document.hidden&&drawLobbyFilm(dt)){if(!video.paused)video.pause();return;}
    if(active&&!inLobbyPreview&&!document.hidden&&!overlay&&!peek.open&&main.mode==='gate'){
      if(video&&video.readyState>=2&&!video.error&&video.dataset.liveHold!=='1')window.LiveHold?.engage(video,$('player'));
      return;
    }
    if(video&&video.dataset.liveHold==='1')window.LiveHold?.release(video);
    const shouldPlay=active && !document.hidden && !overlay && !peek.open && main.mode==='watch' && main.playing;
    if(!shouldPlay){if(!video.paused)video.pause();return;}
    if(!mediaReady || video.seeking || video.readyState<2 || video.error)return;
    const rate=curRate();if(video.playbackRate!==rate)video.playbackRate=rate;
    if(video.paused && !video.ended && !playRequest && !playBlocked){
      const owner=video,serial=loadSerial;playRequest=true;owner.play().catch(e=>{if(owner===video&&serial===loadSerial&&e.name==='NotAllowedError'){hideMediaNotice();playBlocked=true;mediaNotice.disabled=false;mediaNotice.hidden=false;mediaNotice.textContent='点击继续播放';}}).finally(()=>{if(owner===video&&serial===loadSerial)playRequest=false;});
    }
    const n=N[main.node];main.t=Math.min(n.dur,mediaBase+video.currentTime);markProg(main.node,main.t);
    if(main.t>=n.dur-.035){endNode();return;}
    if(video.ended){mediaSeek(mediaBase+video.duration);}
  }


  function showHud(text, armed) { const h = $('hud'); h.hidden = false; h.textContent = text; h.classList.toggle('armed', !!armed); }
  function hideHud() { $('hud').hidden = true; }
  let chapTimer = 0, echoUntil = 0;
  function chapterCard(id) {
    if (performance.now() < echoUntil) return;
    clearTimeout(chapTimer);
    const n = N[id], c = $('chap'); c.querySelector('small').textContent = S.chap(id); c.querySelector('b').textContent = n.title;
    c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
  }
  function flash(color, strong) { const f = $('flash'); f.style.setProperty('--fc', color); f.style.setProperty('--fa', strong ? .9 : .55); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  function ripple(x, y) { const r = playerBounds(), i = document.createElement('i'); i.className = 'rip'; i.style.left = (x - r.left) + 'px'; i.style.top = (y - r.top) + 'px'; $('player').append(i); setTimeout(() => i.remove(), 620); }
  /* 我走过的这条线：沿“到达时的上一个节点”回溯，再沿我做过的选择向前延伸。节点可以有多个父节点（汇合）。 */
  function chainOf(id) {
    const out = [], seen = {}; let x = id;
    while (x && !seen[x]) { seen[x] = 1; out.unshift(x); const f = mem.from[x]; x = (f && (N[x].parents || []).includes(f)) ? f : N[x].parent; }
    return out;
  }
  function route() {
    const r = chainOf(main.node); let id = main.node;
    while (K[id]) { const nx = K[id].find(k => mem.choices[id] === k && disc(k) && !r.includes(k)); if (!nx) break; r.push(nx); id = nx; }
    return r;
  }
  function prevGate(id) { const ch = chainOf(id); for (let i = ch.length - 2; i >= 0; i--) if (K[ch[i]] && K[ch[i]].length > 1) return ch[i]; return ch[0]; }

  /* ---------- 主线 ---------- */
  function setMode(m) {
    main.mode = m;
    app.classList.toggle('ended', m === 'ended');
    if (m === 'gate' && active && !inLobbyPreview) window.LiveHold?.engage(video, $('player'));
    else window.LiveHold?.release(video);
    renderAct();
  }
  function goto(id, t, play, via, rewindGate = true) {
    window.LiveHold?.release(video);
    const wasGate = main.mode === 'gate', prevNode = main.node;
    override = null; t = clamp(t, 0, N[id].dur); clearTimeout(chapTimer);
    if (rewindGate && wasGate && (id !== prevNode || t < N[prevNode].dur - 0.15)) {
      const r0 = route(), idxTarget = r0.indexOf(id), idxPrev = r0.indexOf(prevNode);
      delete mem.choices[prevNode];
      if (id === prevNode) {
        mem.prog[prevNode] = t;
      } else if (idxTarget >= 0 && idxPrev > idxTarget) {
        for (let i = idxTarget + 1; i <= idxPrev; i++) {
          const nid = r0[i];
          delete mem.prog[nid];
          delete mem.choices[nid];
        }
        mem.prog[id] = Math.min(mem.prog[id] || t, t);
      }
    }
    if (via && (N[id].parents || []).includes(via)) { mem.from[id] = via; mem.choices[via] = id; }
    chainOf(id).forEach((p, i, a) => { if (p !== id) markProg(p, N[p].dur); const nx = a[i + 1]; if (nx) { mem.from[nx] = p; mem.choices[p] = nx; } });
    main.node = id; main.t = t; main.playing = play !== false; mediaSeek(t);
    if (!(rewindGate && wasGate && id === prevNode && t < N[prevNode].dur - 0.15)) markProg(id, t);
    if (t >= N[id].dur - 1e-3) endNode(); else { setMode('watch'); if (t < .6) chapterCard(id); }
    showChrome(); layDirty = true; remember(); save();
    if (treeOpen()) $('player').dispatchEvent(new Event('drama:nodechange'));
  }
  function remember() { mem.last = { node: main.node, t: main.t, paused:main.mode==="watch"&&!main.playing, ts: Date.now() }; }
  const BAD = /坏结局|循环|遗憾|牺牲/;
  function endNode() {
    if(inLobbyPreview){goto('open',0,true);return;}
    const n = N[main.node]; main.t = n.dur; markProg(n.id, n.dur); $('chap').classList.remove('on');
    if (K[n.id] && K[n.id].length === 1) { goto(K[n.id][0], 0, true, n.id); return; }
    if (K[n.id]) { endFast(); main.playing = false; if (panelOpen) closePanel(); setMode('gate'); gateT = 0; vibrate(12); }
    else {
      locked = false; endFast(); hideHud();
      const fresh = !mem.ends.includes(n.id); if (fresh) mem.ends.push(n.id);
      flash(BAD.test(n.tag) ? '#3a0508' : '#fff3da', true); vibrate([20, 40, 30]);
      main.playing=false;video.pause();setMode('ended');window.dispatchEvent(new CustomEvent('tm-ending',{detail:{workId,episode,bad:BAD.test(n.tag)}})); if (fresh) toast('解锁结局「' + n.title + '」', mem.ends.length + ' / ' + NEND);
    }
    remember(); save();
  }
  function showEcho(n, auto) {
    const e = $('echo'), parts = (n.memo || '').split('：'), body = parts.length > 1 ? parts.slice(1).join('：') : parts[0];
    e.querySelector('.m').textContent = body;
    e.querySelector('.t').textContent = '';
    e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); echoUntil = performance.now() + 3600; $('chap').classList.remove('on');
  }
  function choose(id, auto) { showEcho(N[id], auto); goto(id, 0, true, main.node); }
  function pick(id, auto) {
    if (picking) return; picking = true;
    $('act').querySelectorAll('.choice[data-id]').forEach(b => b.classList.add(b.dataset.id === id ? 'picked' : 'dim')); vibrate(16);
    const serial=loadSerial;setTimeout(() => {if(serial!==loadSerial)return;picking=false;choose(id,auto);},190);
  }
  const svgPlay = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.6 6.2c0-.9 1-1.45 1.78-.98l9.1 5.58c.74.45.74 1.53 0 1.98l-9.1 5.58c-.78.47-1.78-.08-1.78-.98z"/></svg>';
  const svgArr = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';
  function spawnGateBloom(bx, by) {
    const el = $('gateBloom'); if (!el) return;
    el.style.setProperty('--bx', Math.round(bx) + 'px');
    el.style.setProperty('--by', Math.round(by) + 'px');
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  }
  function renderAct() {
    const a = $('act'); a.innerHTML = ''; app.classList.toggle('gating', main.mode === 'gate'); gateT = 0; a.classList.toggle('many', main.mode === 'gate' && (K[main.node] || []).length >= 4);
    if (main.mode === 'gate') {
      const n = N[main.node], q = document.createElement('div'); q.className = 'q';
      q.setAttribute('data-fpb-node', '1:235');
      q.textContent = n.ask.q;
      a.append(q);
      K[main.node].forEach((id, idx) => {
        const b = storyChoice(N[id].edge,disc(id));
        b.dataset.id = id;
        if(idx < 2) {
          b.dataset.fpbNode = idx === 0 ? '1:250' : '1:261';
          b.querySelector('b').dataset.fpbNode = idx === 0 ? '1:257' : '1:268';
        }
        b.onclick = () => {
          if (inLobbyPreview) {
            enteringFromChoice = true;
            try { window.Theater.openWork(workId); } finally { enteringFromChoice = false; }
          }
          pick(id);
        };
        a.append(b);
      });
      a.hidden = false;
    } else if (main.mode === 'ended') {
      const n = N[main.node], e = document.createElement('div'); e.className = 'endcard';
      let segs = ''; S.endings.forEach(id => { segs += '<i class="' + (mem.ends.includes(id) ? 'on' : '') + '"></i>'; });
      e.innerHTML =
        '<div class="ec-head"><i class="ec-rule"></i><span class="tag">' + n.tag + '</span><i class="ec-rule"></i></div>' +
        '<h2>' + n.title + '</h2>' +
        '<div class="ec-meta"><span class="ec-n">' + mem.ends.length + '</span><span class="ec-d">/ ' + NEND + '</span><span class="ec-lb">结局已解锁</span></div>' +
        '<div class="prog">' + segs + '</div>';
      a.append(e);
      const g = prevGate(main.node);
      const mainBtn = document.createElement('button'); mainBtn.className = 'ec-main';
      const bad=BAD.test(n.tag), goBack=()=>goto(g,N[g].dur,true);
      mainBtn.innerHTML=svgPlay+'<span>'+(bad?'回到上一个抉择':window.DramaStories[workId]?.[episode]?'继续看第 2 集':'看看下一部作品')+'</span>';
      mainBtn.onclick=bad?goBack:window.DramaStories[workId]?.[episode]?()=>window.Theater?.nextEpisode():()=>window.Theater?.recommend();a.append(mainBtn);
      const row=document.createElement('div');row.className='ec-row';
      const mk=(text,fn)=>{const b=document.createElement('button');b.className='ec-sub';b.textContent=text;b.onclick=fn;row.append(b);};
      if(!bad)mk('上个抉择',goBack);else mk(window.DramaStories[workId]?.[episode]?'继续下集':'下一部',window.DramaStories[workId]?.[episode]?()=>window.Theater?.nextEpisode():()=>window.Theater?.recommend());mk('重看',replay);mk('退出',askLeave);
      a.append(row);
      a.hidden = false;
    } else a.hidden = true;
  }
  function tickMain(dt){mediaTick(dt);}
  function drawMain(){}
  function updateSubs() {
    let who = '', text = '', hide = false;
    if (override) { who = override.who; text = override.text; }
    else if (main.mode === 'watch' && !peek.open) {
      const n = N[main.node], L = n.lines[S.lineIdx(main.node, main.t)];
      who = L.who; text = L.text;
    } else hide = true;
    const n = N[main.node], sub = S.chap(main.node) + ' · ' + n.title;
    if ($('epiSub').textContent !== sub) $('epiSub').textContent = sub;
    const key = who + '|' + text + '|' + hide; if (key === subKey) return; subKey = key;
    const el = $('subs'); $('who').textContent = who; $('say').textContent = text;
    el.classList.toggle('nar', !who); el.classList.toggle('hide', hide || !text);
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  }

  /* ---------- 底部进度线（对齐高保真 Figma 1:323 / 1:1275 / 1:1347 / 1:232） ----------
   * ra：0 = 静息（1:323 轻打扰白色渐变底线 + 白色光晕头 + 11粒微点尾巴），1 = 激活（1:1275 分段暗红渐变轨 + 红芯发光圆点）。
   * 防剧透：只画“已看过”的部分，未看完部分仅以 11 粒 2×2 渐隐微点收尾。 */
  let ra = 0;
  const mix = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
  function railGeom() {
    const all=route(), gap=3, x0=PADX, available=W-2*PADX-34;
    const starts=[];let frontier=0;
    const lengths=all.map(id=>{starts.push(frontier);const length=Math.max(0,mem.prog[id]||0,id===main.node?main.t:0);frontier+=length;return length;});
    const mid=all.indexOf(main.node), now=starts[mid]+main.t;
    const target=clamp(available/6,25,70),maxStart=Math.max(0,frontier-target);
    const start=clamp(sc?.from==='rail'&&Number.isFinite(sc.windowStart)?sc.windowStart:now-target*.5,0,maxStart);
    const end=Math.min(frontier,start+target),parts=[];
    all.forEach((id,i)=>{const off=Math.max(0,start-starts[i]),to=Math.min(lengths[i],end-starts[i]);if(to>off||id===main.node&&lengths[i]===0&&starts[i]>=start&&starts[i]<=end)parts.push({id,off,to});});
    const pps=(available-gap*Math.max(0,parts.length-1))/Math.max(.00001,end-start);let x=x0;
    const segs=parts.map(part=>{const left=x;x+=Math.max(0,part.to-part.off)*pps;const out={...part,x0:left,x1:x,len:part.to};x+=gap;return out;});
    return {R:segs.map(p=>p.id),segs,pps,gap,bx0:x0,bx1:W-PADX,end:segs.at(-1)?.x1??x0,all,start,maxStart,span:target};
  }
  function xOf(geo,id,t){const s=geo.segs.find(q=>q.id===id);if(!s)return geo.bx0;if(t===0&&geo.segs.length===1&&s.len===0)return W-PADX-34;return s.x0+(clamp(t,s.off,s.len)-s.off)*geo.pps;}
  const railActive = () => !!(sc && sc.from === 'rail' && sc.moved);
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, Math.max(0, w), h, r); c.fill(); }
  function drawRail() {
    const c = rctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, RAIL);
    const k = main.mode === 'watch' ? smooth(ra) : 0, geo = railGeom(k), mc = geo.R.indexOf(main.node);
    /* 一套连续渲染：静息(k=0) 细 2px 纯白；唤醒(k=1) 6px 分段红轨。节点与运动始终在 */
    const y = mix(RAIL - 4, RAIL - 10, k), th = mix(2, 6, k), r2 = th / 2;
    const dragging = !!(peek.open && (peek.src === 'rail' || peek.src === 'panel'));
    const headId = dragging ? peek.node : main.node;
    const headT = dragging ? peek.t : main.t;
    const hi = geo.R.indexOf(headId);
    const snapG = dragging ? peek.snapGate : null;
    const headX = snapG
      ? ((geo.segs.find(q => q.id === snapG) || {}).x1 + geo.gap / 2)
      : xOf(geo, headId, headT);
    const px = clamp(headX, PADX, W - PADX);
    /* 分段：已播 = 静息白 / 唤醒红；未播 = 静息极暗不可见 / 唤醒白 .24 */
    geo.segs.forEach((s, i) => {
      const sw = Math.max(0, s.x1 - s.x0);
      const known = (mem.prog[s.id] || 0) > 0;
      const idleTrack = (known ? .3 : .05) * (1 - k);
      if (idleTrack > .004) { c.fillStyle = 'rgba(255,255,255,' + idleTrack + ')'; rrect(c, s.x0, y - r2, sw, th, 1); }
      if (k > .02) { c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(255,255,255,.24)'; rrect(c, s.x0, y - r2, sw, th, 2); c.restore(); }
      let f = 0;
      if (hi >= 0) f = i < hi ? 1 : i === hi ? clamp((headT-s.off) / Math.max(.05, s.len-s.off), 0, 1) : 0;
      if (snapG) f = s.id === snapG ? 1 : (geo.R.indexOf(snapG) > i ? 1 : 0);
      if (f > 0) {
        const fw = sw * f;
        if (k < .98) { c.save(); c.globalAlpha = 1 - k; c.fillStyle = 'rgba(255,255,255,.95)'; rrect(c, s.x0, y - r2, fw, th, 1); c.restore(); }
        if (k > .02) { c.save(); c.globalAlpha = k; c.fillStyle = '#ff2525'; rrect(c, s.x0, y - r2, fw, th, 2); c.restore(); }
      }
    });
    /* 抉择节点：静息为小白点（半径 1.6→5 随唤醒长大），已经过静息仍白 / 唤醒红 */
    geo.segs.forEach((s, i) => {
      const id = s.id, hasFork = K[id] && K[id].length > 1;
      if (!hasFork || !full(id) || s.to<N[id].dur) return;
      const x = s.x1 + geo.gap / 2, isSnap = snapG === id;
      const reached = hi >= 0 && i <= hi;
      const nr = mix(1.6, 5, k);
      if (isSnap) {
        c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
        c.fillStyle = '#ff2525'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
        return;
      }
      if (k < .98) { c.save(); c.globalAlpha = 1 - k; c.fillStyle = 'rgba(255,255,255,' + (reached ? .95 : .3) + ')'; c.beginPath(); c.arc(x, y, nr, 0, 7); c.fill(); c.restore(); }
      if (k > .02) {
        c.save(); c.globalAlpha = k;
        c.fillStyle = reached ? 'rgba(255,37,37,.72)' : 'rgba(255,255,255,.8)';
        c.beginPath(); c.arc(x, y, nr, 0, 7); c.fill();
        if (reached) { c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineWidth = 1; c.stroke(); }
        c.restore();
      }
    });
    /* 播放头：静息 5.2 白核；唤醒 8 白核；拖动 14 白晕 + 红核 */
    const coreR = mix(2.6, 4, k), glowR = mix(5.5, 7, k);
    if (dragging) {
      const hg = c.createRadialGradient(px, y, 1, px, y, 10);
      hg.addColorStop(0, 'rgba(255,120,120,.85)'); hg.addColorStop(1, 'rgba(255,120,120,0)');
      c.fillStyle = hg; c.beginPath(); c.arc(px, y, 10, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(px, y, 7, 0, 7); c.fill();
      c.fillStyle = peek.cancel ? 'rgba(255,255,255,.55)' : '#ff2525';
      c.beginPath(); c.arc(px, y, 5, 0, 7); c.fill();
      if (peek.cancel) { c.strokeStyle = '#000'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px - 2.5, y - 2.5); c.lineTo(px + 2.5, y + 2.5); c.moveTo(px + 2.5, y - 2.5); c.lineTo(px - 2.5, y + 2.5); c.stroke(); }
    } else {
      const hg = c.createRadialGradient(px, y, .5, px, y, glowR);
      hg.addColorStop(0, 'rgba(255,255,255,.85)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hg; c.beginPath(); c.arc(px, y, glowR, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(px, y, coreR, 0, 7); c.fill();
    }
    /* 尾部形态取决于「当前位置是否已是已解锁的最前端」：
     * 在最前端 → 4 粒渐隐点（前方未解锁，拉不动）；
     * 回退到中间 → 右侧还有已走过的路，画实线延伸，不给渐隐点 */
    const R = geo.R, lastSeen = R.length - 1;
    const atFront = hi >= lastSeen && headT >= (mem.prog[headId] || 0) - .05;
    const tailX = W-PADX-25;
    if (atFront && headId===geo.all.at(-1) && main.mode==='watch' && main.playing && !dragging && !panelOpen && !held() && video && !video.paused && !video.seeking && video.readyState>=3) {
      const lastId = R[lastSeen], endedDone = lastId && N[lastId].end && full(lastId);
      if (!endedDone) {
        const alphas = [.24, .16, .12, .06];
        for (let d = 0; d < 4; d++) {
          c.fillStyle = 'rgba(255,255,255,' + alphas[d] + ')';
          c.beginPath(); c.arc(tailX + d * 7 + 2, y, 2, 0, 7); c.fill();
        }
      }
    }
  }

  /* ---------- 剧情树：单排紧凑轴 + 章节间内嵌磁吸分支小球 + 正交分支托盘 ---------- */
  let flingV = 0, lay = { R: [], clusters: [], orbs: [] }, sx = 0, userPan = false, followKey = '', snapNext = false, scrollTo = null, hits = [];
  let curBoxes = [], totalW = 0, selNode = null, selT = 0, opDim = 0, animW = {}, animH = {}, orbScale = {}, lastPanelTs = 0;
  const shelf = { gate: null, prev: null, t: 0 };
  const activeGate = () => shelf.gate || (shelf.t > .01 ? shelf.prev : null);
  const activeOp = () => (peek.open && peek.src === 'panel' && !peek.snapGate) ? peek.node : selNode;
  const ease = t => t * t * (3 - 2 * t);
  const panelBase = () => 98;
  const trayRowHeight = n => treeOpen()
    ? clamp(Math.floor((H - 96 - 2 * TP - (n - 1) * TG) / n), 32, TR)
    : TR;
  const trayH = n => TP * 2 + n * trayRowHeight(n) + (n - 1) * TG;
  function setPH(h) { if (h === PH) return; PH = h; app.style.setProperty('--panelH', PH + 'px'); fit(panelC, W, PH); }
  function mergeIdx(alt, R, gi) {
    const q = [alt], seen = { [alt]: 1 }; let n = 0;
    while (q.length && n++ < 60) { const x = q.shift(); for (const k of (K[x] || [])) { if (!disc(k) || seen[k]) continue; seen[k] = 1; const j = R.indexOf(k); if (j > gi) return j; q.push(k); } }
    return -1;
  }
  const isGateReady = (id, i, n) => !!(K[id] && K[id].length > 1 && full(id) && (i < n - 1 || (main.node === id && main.mode === 'gate')));
  function syncBoxes(dt) {
    const R = lay.R, n = R.length, opId = activeOp(), kL = dt ? Math.min(1, dt * 15) : 1;
    let cx = PADX;
    curBoxes = R.map((id, i) => {
      const tw = id === opId ? NW_OP : id === main.node ? NW_CUR : NW;
      const th = id === opId ? NH_OP : id === main.node ? NH_CUR : NH;
      animW[id] = animW[id] == null ? tw : animW[id] + (tw - animW[id]) * kL;
      animH[id] = animH[id] == null ? th : animH[id] + (th - animH[id]) * kL;
      if (Math.abs(tw - animW[id]) < .2) animW[id] = tw;
      if (Math.abs(th - animH[id]) < .2) animH[id] = th;
      const w = animW[id], h = animH[id], hasOrb = isGateReady(id, i, n);
      const gapAfter = i < n - 1 ? (hasOrb ? NG_ORB : NG) : (hasOrb ? NG_ORB : 0);
      const b = { id, i, x: cx, y: MY - h / 2, w, h, hasOrb, gapAfter };
      cx += w + gapAfter;
      return b;
    });
    totalW = cx + PADX;
    lay.orbs.forEach(o => {
      const b = curBoxes[o.gi]; if (!b) return;
      o.x = b.x + b.w + NG_ORB / 2;
      const wantS = peek.open && peek.snapGate === o.gate ? 1.24 : (activeGate() === o.gate ? 1.08 : 1);
      orbScale[o.gate] = orbScale[o.gate] == null ? wantS : orbScale[o.gate] + (wantS - orbScale[o.gate]) * Math.min(1, (dt || .016) * 18);
    });
    lay.clusters.forEach(cl => { const o = lay.orbs.find(q => q.gate === cl.gate); if (o) cl.bx = o.x; });
  }
  function relayout() {
    layDirty = false; const R = route(), n = R.length, clusters = [], orbs = [];
    R.forEach((id, i) => {
      if (!isGateReady(id, i, n)) return;
      const kids = K[id], alts = kids.filter(k => k !== R[i + 1] && disc(k) && !R.includes(k));
      const allSeen = R[i + 1] && disc(R[i + 1]) ? [R[i + 1], ...alts] : alts;
      const merge = allSeen.map(a => a === R[i + 1] ? -2 : mergeIdx(a, R, i));
      orbs.push({ gate: id, gi: i, x: 0, alts: allSeen, merge, mainChild: R[i + 1] });
      if (allSeen.length) clusters.push({ gate: id, gi: i, bx: 0, alts: allSeen, merge, mainChild: R[i + 1] });
    });
    lay = { R, clusters, orbs };
    if (shelf.gate && !clusters.some(c => c.gate === shelf.gate)) shelf.gate = null;
    if (selNode && !R.includes(selNode)) selNode = null;
    syncBoxes(0);
    setPH(panelBase());
  }
  const boxOf = id => curBoxes.find(b => b.id === id);
  const scrollMax = () => Math.max(0, totalW - W);
  function fitTxt(c, t, w) { if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
  const stripCache = {};
  function filmFrame(id, slot) {
    const dur = N[id].dur, prog = Math.max(.1, mem.prog[id] || 0);
    const rawT = dur * (slot === 0 ? .16 : slot === 1 ? .5 : .84);
    const t = Math.min(rawT, prog, dur - .01);
    const key = id + ':' + slot + ':' + (full(id) ? 'F' : Math.floor(t * 2));
    if (!stripCache[key]) {
      const cv = document.createElement('canvas'); cv.width = 72; cv.height = 128;
      Scenes.render(cv.getContext('2d'), 72, 128, N[id], t, t, workId);
      if(Scenes.artReady(N[id],workId))stripCache[key] = cv;else return cv;
    }
    return stripCache[key];
  }
  const chBadgeTxt = id => String(N[id].ch).padStart(2, '0');
  function drawChBadge(c, rx, ty, txt, active, small) {
    const bh = small ? 12 : 14, bw = small ? 17 : 20, bx = rx - bw, by = ty, r = small ? 4 : 4.5;
    c.save();
    c.fillStyle = active ? 'rgba(229,9,20,.88)' : 'rgba(10,10,14,.64)';
    c.beginPath(); c.roundRect(bx, by, bw, bh, r); c.fill();
    c.strokeStyle = active ? 'rgba(255,255,255,.32)' : 'rgba(255,255,255,.16)';
    c.lineWidth = .8; c.stroke();
    c.fillStyle = active ? '#fff' : 'rgba(255,255,255,.82)';
    c.font = '700 ' + (small ? '8.5px ' : '9.2px ') + FONT;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, bx + bw / 2, by + bh / 2 + .4);
    c.restore();
  }
  function nodeCard(c, id, vx, b, st) {
    const n = N[id], lb = id === 'open' ? n.title : n.label, y = b.y, w = b.w, h = b.h, rad = 8;
    c.save();
    c.globalAlpha = st.alpha;
    c.save();
    c.shadowColor = st.isOp ? 'rgba(0,0,0,.86)' : st.isMain ? 'rgba(208,23,23,.42)' : 'rgba(0,0,0,.55)';
    c.shadowBlur = st.isOp ? 20 : st.isMain ? 14 : 10; c.shadowOffsetY = st.isOp ? 5 : 3;
    c.fillStyle = '#0b0b0e'; c.beginPath(); c.roundRect(vx, y, w, h, rad); c.fill();
    c.restore();
    c.save(); c.beginPath(); c.roundRect(vx, y, w, h, rad); c.clip();
    const tiles = w >= 145 ? 2 : 1, tw = w / tiles;
    for (let k = 0; k < tiles; k++) {
      const slot = tiles === 1 ? 1 : (k ? 2 : 0), im = filmFrame(id, slot);
      const srcH = Math.min(128, 72 * h / tw), srcY = (128 - srcH) * (st.isMain || st.isOp ? .22 : .55);
      c.drawImage(im, 0, srcY, 72, srcH, vx + k * tw, y, tw + .5, h);
    }
    const seen = clamp((mem.prog[id] || 0) / n.dur, 0, 1);
    if (seen < .995) { c.fillStyle = 'rgba(6,6,10,.48)'; c.fillRect(vx + w * seen, y, w * (1 - seen), h); }
    if (st.after) { c.fillStyle = 'rgba(0,0,0,.38)'; c.fillRect(vx, y, w, h); }
    /* Figma 17:944：当前节点卡内红色进度块，右→左渐隐，宽度随播放/拖动位置增长 */
    if ((st.isMain || st.isOp) && st.pl > 0) {
      const pw = w * clamp(st.pl, 0, 1);
      const rg2 = c.createLinearGradient(vx + pw, 0, vx, 0);
      rg2.addColorStop(0, 'rgba(255,58,58,.84)');
      rg2.addColorStop(1, 'rgba(255,58,58,.12)');
      c.fillStyle = rg2; c.fillRect(vx, y, pw, h);
    }
    const g = c.createLinearGradient(0, y + h * .34, 0, y + h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.78)'); c.fillStyle = g; c.fillRect(vx, y, w, h);
    c.restore();
    if (n.end && mem.ends.includes(id)) { c.fillStyle = '#f5c542'; c.font = '10.5px ' + FONT; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillText('★', vx + 7, y + 14.5); }
    c.fillStyle = st.after ? 'rgba(255,255,255,.78)' : '#fff'; c.font = '400 14px "OPPO Sans 4.0","Noto Sans SC",' + FONT; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillText(fitTxt(c, lb, w - 16), vx + 8, y + h - 8);
    if (st.isOp) {
      c.lineWidth = 2.2; c.strokeStyle = '#ffffff';
      c.beginPath(); c.roundRect(vx, y, w, h, rad); c.stroke();
    } else if (st.isMain) {
      const sg = c.createLinearGradient(vx, y, vx + w, y + h);
      sg.addColorStop(0, '#d01717'); sg.addColorStop(1, '#f36161');
      c.lineWidth = 2; c.strokeStyle = sg;
      c.beginPath(); c.roundRect(vx, y, w, h, rad); c.stroke();
    } else {
      c.lineWidth = .75; c.strokeStyle = 'rgba(255,255,255,.78)';
      c.beginPath(); c.roundRect(vx, y, w, h, rad); c.stroke();
    }
    c.restore();
  }
  function drawMetalTrim(c, x, y, w, h) {
    c.save();
    /* 1:135 暗底 rgba(0,0,0,0.12) + 1:136 暗红水平渐变 rgba(255,0,0,0.15 -> 0) */
    c.fillStyle = 'rgba(0,0,0,.12)';
    c.fillRect(x + 1, y + 2, w - 2, h - 4);
    const rg = c.createLinearGradient(x + 1, 0, x + w - 1, 0);
    rg.addColorStop(0, 'rgba(255,0,0,.15)');
    rg.addColorStop(1, 'rgba(255,0,0,0)');
    c.fillStyle = rg;
    c.fillRect(x + 1, y + 2, w - 2, h - 4);
    /* 精确按 Figma 1:137-1:139 & 1:144-1:146 UV 切片绘制左右对称金属边框（含转角铆钉） */
    if (trimStripImg.complete && trimStripImg.naturalWidth) {
      const iw = trimStripImg.naturalWidth, ih = trimStripImg.naturalHeight;
      const sx = iw * .187258, sw = iw * .773407, syT = ih * .144097, syB = ih * .779514, shH = ih * .038194;
      const sxV = iw * .949584, swV = iw * .011080, syV = ih * .329981, shV = ih * .485991;
      const segW = Math.round(w * .768);
      /* 右上 1:144 + 右下 1:145 + 右竖 1:146 */
      c.drawImage(trimStripImg, sx, syT, sw, shH, x + w - segW, y, segW, 4.4);
      c.drawImage(trimStripImg, sx, syB, sw, shH, x + w - segW, y + h - 4.4, segW, 4.4);
      c.drawImage(trimStripImg, sxV, syV, swV, shV, x + w - 4, y + 4, 4, h - 4);
      /* 左上 1:137 + 左下 1:138 + 左竖 1:139（水平镜像以还原左上/左下转角铆钉） */
      c.save();
      c.translate(x + segW, y); c.scale(-1, 1);
      c.drawImage(trimStripImg, sx, syT, sw, shH, 0, 0, segW, 4.4);
      c.drawImage(trimStripImg, sx, syB, sw, shH, 0, h - 4.4, segW, 4.4);
      c.restore();
      c.save();
      c.translate(x + 4, y); c.scale(-1, 1);
      c.drawImage(trimStripImg, sxV, syV, swV, shV, 0, 4, 4, h - 4);
      c.restore();
    } else {
      c.strokeStyle = 'rgba(185,148,145,.55)'; c.lineWidth = 2;
      c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    }
    c.restore();
  }
  function trayRow(c, id, x, y, w, h, A, isPk, back, isCurMain) {
    const n = N[id], tw = Math.min(40, h - 8), th = tw, ty = y + (h - th) / 2, tx0 = x + 17;
    c.save(); c.globalAlpha = A;
    drawMetalTrim(c, x, y, w, h);
    if (isPk) { c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x + 2, y + 2, w - 4, h - 4); }
    /* 40×40 圆角缩略图 (Figma 17:903 / 17:914) */
    c.save(); c.beginPath(); c.roundRect(tx0, ty, tw, th, 3); c.clip();
    c.drawImage(thumb(id), 0, 160 * .22, 90, 90 * th / tw, tx0, ty, tw, th);
    c.restore();
    c.lineWidth = .6; c.strokeStyle = 'rgba(255,255,255,.24)'; c.beginPath(); c.roundRect(tx0, ty, tw, th, 3); c.stroke();
    const tx = tx0 + tw + 9, star = n.end && mem.ends.includes(id), right = x + w - 12; let tail = 0;
    c.textBaseline = 'middle'; c.textAlign = 'right';
    const rightTag = isCurMain ? '目前主线' : back ? back : '';
    if (rightTag) {
      c.font = '400 12px "OPPO Sans 4.0","Noto Sans SC",' + FONT;
      const twTxt = c.measureText(rightTag).width;
      c.fillStyle = '#a6a6a6';
      c.fillText(rightTag, right, y + h / 2 + .5);
      /* 绘制 Figma 1:159 左侧小箭头 + 虚点 */
      const ax = right - twTxt - 14, ay = y + h / 2;
      c.strokeStyle = '#a6a6a6'; c.lineWidth = 1.2; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(ax + 4.5, ay - 3.8); c.lineTo(ax, ay); c.lineTo(ax + 4.5, ay + 3.8);
      c.moveTo(ax + 3.5, ay); c.lineTo(ax + 7.2, ay);
      c.moveTo(ax + 8.8, ay); c.lineTo(ax + 9.8, ay);
      c.stroke();
      tail = twTxt + 22;
    } else if (star) {
      c.fillStyle = '#f5c542'; c.font = '11.5px ' + FONT; c.fillText('\u2605', right, y + h / 2); tail = 18;
    }
    c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.font = '400 14px "OPPO Sans 4.0","Noto Sans SC",' + FONT;
    c.fillText(fitTxt(c, n.edge || n.label, w - (tx - x) - 14 - tail), tx, y + h / 2 + .5);
    c.restore();
  }
  function splitArrowGlyph(c, x, y, col, k, vertical) {
    /* 使用 Figma 导出的原始精确 SVG 图标（1-203 白色水平分叉 & 1-110 红色垂直向下分叉） */
    const sz = 12.9 * k;
    const im = vertical ? forkRImg : forkWImg;
    if (im && im.complete && im.naturalWidth) {
      c.save();
      c.drawImage(im, x - sz / 2, y - sz / 2, sz, sz);
      c.restore();
      return;
    }
    c.save(); c.translate(x, y); if (vertical) c.rotate(Math.PI / 2); c.scale(k, k);
    c.strokeStyle = col; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-5.5, 0); c.lineTo(-1.6, 0);
    c.bezierCurveTo(.5, 0, .6, -3.5, 4.5, -3.5);
    c.moveTo(-1.6, 0);
    c.bezierCurveTo(.5, 0, .6, 3.5, 4.5, 3.5);
    c.moveTo(2.4, -5.3); c.lineTo(4.9, -3.5); c.lineTo(2.4, -1.7);
    c.moveTo(2.4, 1.7); c.lineTo(4.9, 3.5); c.lineTo(2.4, 5.3);
    c.stroke();
    c.restore();
  }
  function drawInlineOrb(c, vx, y, orb, eTray, isSnapped, pullDx, vis) {
    const sc0 = orbScale[orb.gate] || 1, R0 = 13.48 * sc0;
    const ox = vx + (isSnapped ? clamp(pullDx * .22, -4.5, 4.5) : 0);
    const active = eTray > .35;
    c.save(); c.globalAlpha = vis;
    /* Figma 1:205 (34×34) + 1:204 (29.31×29.31) 双层极细同心白环 */
    c.strokeStyle = 'rgba(255,255,255,.2)';
    c.lineWidth = .5; c.beginPath(); c.arc(ox, y, 17 * sc0, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)';
    c.lineWidth = .6; c.beginPath(); c.arc(ox, y, 14.65 * sc0, 0, 7); c.stroke();
    /* Figma 1:202 / 1:109 26.97×26.97 圆核 + 0 0 4.69px rgba(255,255,255,0.6) 柔白发光 */
    c.save();
    c.shadowColor = 'rgba(255,255,255,.6)';
    c.shadowBlur = 4.7;
    c.fillStyle = active ? '#ffffff' : '#212124';
    c.beginPath(); c.arc(ox, y, R0, 0, 7); c.fill();
    c.restore();
    c.lineWidth = .6;
    c.strokeStyle = '#ffffff';
    c.beginPath(); c.arc(ox, y, R0, 0, 7); c.stroke();
    /* 内部图标：收起态为 Figma 1:203 白色水平分叉，松手展开态为 Figma 1:110 白底红色垂直分叉 */
    splitArrowGlyph(c, ox, y, active ? '#ff0000' : '#ffffff', sc0, active);
    c.restore();
    return ox;
  }
  function drawNeedle(c, x, y, h, isOp, grabbing) {
    /* Figma 1:222 / 1:129：2×55 白色竖杆 + 顶部 8×6 红芯白边椭圆帽 */
    c.save();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.roundRect(x - 1, y - 1, 2, h + 5, 1); c.fill();
    c.save();
    c.shadowColor = 'rgba(255,121,121,.85)'; c.shadowBlur = 4;
    c.fillStyle = '#e23333';
    c.beginPath(); c.ellipse(x, y - 3, 4, 3, 0, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(x, y - 3, 4, 3, 0, 0, 7); c.stroke();
    c.restore();
  }
  function drawPanel() {
    if (layDirty) relayout();
    const nowP = performance.now(), dtP = Math.min(.06, lastPanelTs ? (nowP - lastPanelTs) / 1000 : .016); lastPanelTs = nowP;
    syncBoxes(dtP);
    const opId = activeOp(), snapG = peek.open && peek.src === 'panel' ? peek.snapGate : null;
    const wantDim = (opId || snapG) ? 1 : 0;
    opDim += (wantDim - opDim) * Math.min(1, dtP * 14); if (Math.abs(wantDim - opDim) < .005) opDim = wantDim;
    const tyBase = MY + 42;
    { const g0 = activeGate(), c0 = g0 && lay.clusters.find(q => q.gate === g0), b0 = panelBase(); setPH(c0 ? Math.round(b0 + (92 + trayH(c0.alts.length) + (treeOpen() ? 3 : 46) - b0) * ease(shelf.t)) : b0); }
    const c = pctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, PH);
    const R = lay.R, n = R.length, mx = scrollMax(), et = ease(shelf.t), trackY = MY;
    const fid = snapG || opId || main.node, fk = fid + (snapG ? 'g' : peek.open ? 'p' : opId ? 's' : 'm'), snap = snapNext; snapNext = false;
    if (fk !== followKey) { followKey = fk; if (!opId && !snapG) userPan = false; }
    const fb = boxOf(fid), mb = boxOf(main.node), mi = R.indexOf(main.node);
    if (!sc && Math.abs(flingV) > .02) { sx -= flingV * 16; flingV *= .94; userPan = true; if (sx <= 0 || sx >= mx) flingV = 0; } else if (sc) flingV = 0;
    if (scrollTo != null) { sx += (scrollTo - sx) * .25; if (Math.abs(scrollTo - sx) < .5) { sx = scrollTo; scrollTo = null; } }
    else if (!userPan && !(sc && sc.from === 'panel' && sc.mode === 'pan') && fb && !shelf.gate) {
      const vx = fb.x - sx;
      if (snap || vx < 14 || vx + fb.w > W - 14) sx += (clamp(fb.x + fb.w / 2 - W / 2, 0, mx) - sx) * (snap ? 1 : .22);
    }
    sx = clamp(sx, 0, mx); hits = [];
    if (!n || !curBoxes.length) return;
    /* 笔直水平红轴（Figma 1:194 / 1:101：#FF0000 2px + 柔白光晕 0 0 4px rgba(255,255,255,.6)） */
    const bFirst = curBoxes[0], bLast = curBoxes[n - 1], f = clamp(main.t / N[main.node].dur, 0, 1);
    const lastOrb = lay.orbs[lay.orbs.length - 1];
    const xa = bFirst.x - sx - 16, xb = Math.max(bLast.x + bLast.w, lastOrb ? lastOrb.x + 20 : 0) - sx + 16;
    c.save(); c.globalAlpha = 1 - .38 * opDim;
    c.shadowColor = 'rgba(255,255,255,.6)'; c.shadowBlur = 4;
    c.strokeStyle = '#ff0000'; c.lineWidth = 2; c.beginPath(); c.moveTo(xa, trackY); c.lineTo(xb, trackY); c.stroke();
    c.restore();
    /* 章节单元矩形：红块永远贴轴左侧，宽度跟当前（拖动）位置实时走 */
    const dragP = !!(peek.open && (peek.src === 'panel' || peek.src === 'rail'));
    const hId = dragP ? peek.node : main.node, hT = dragP ? peek.t : main.t;
    const hIdx = R.indexOf(hId), hF = clamp(hT / Math.max(.05, N[hId].dur), 0, 1);
    const drawOrder = curBoxes.slice().sort((a, b) => (a.id === opId ? 2 : a.id === hId ? 1 : 0) - (b.id === opId ? 2 : b.id === hId ? 1 : 0));
    drawOrder.forEach(b => {
      const id = b.id, i = b.i, vx = b.x - sx; if (vx > W + 14 || vx + b.w < -14) return;
      const isMain = id === hId, isOp = id === opId;
      const pl = hIdx >= 0 && i < hIdx ? 1 : isMain ? hF : 0;
      nodeCard(c, id, vx, { x: b.x, y: trackY - b.h / 2, w: b.w, h: b.h }, { isMain, isOp, alpha: isOp ? 1 : (1 - .48 * opDim), after: hIdx >= 0 && i > hIdx && !isOp, pl });
    });
    curBoxes.forEach(b => {
      const vx = b.x - sx, isOp = b.id === opId, pad = isOp ? 8 : 0, by = trackY - b.h / 2;
      if (vx > W + 14 || vx + b.w < -14) return;
      hits.push({ type: 'node', id: b.id, i: b.i, x: vx - pad, cx: b.x, y: by - 4, w: b.w + pad * 2, h: b.h + 8, bw: b.w });
    });
    /* 轴上内嵌分支小球 + 仅在点击节点或拖到节点上松手后展开竖向正交分支托盘（Figma 1:98 外框 + 1:132 分支列表，拖动经过时不弹出） */
    const ag = activeGate();
    lay.orbs.forEach(orb => {
      const act = ag === orb.gate && orb.alts.length > 0, other = !!ag && !act;
      const vx = orb.x - sx, isSnap = snapG === orb.gate, e2 = act ? et : 0;
      const vis = (other ? 1 - .45 * et : 1) * (isSnap || act ? 1 : (1 - .38 * opDim));
      if (vx < -28 || vx > W + 28) { if (!act) return; }
      if (e2 > .02 && orb.alts.length) {
        const nA = orb.alts.length, tx = 6, tw = W - 12, ty = 92, th = trayH(nA), rowHeight = trayRowHeight(nA);
        const notchX = clamp(vx, tx + 22, tx + tw - 22);
        c.save(); c.globalAlpha = Math.min(1, e2 * 1.6);
        c.fillStyle = 'rgba(255,255,255,.06)';
        c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = .9;
        c.beginPath(); c.roundRect(tx, ty, tw, th, 12); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(notchX - 7, ty); c.lineTo(notchX, ty - 7); c.lineTo(notchX + 7, ty); c.closePath();
        c.fillStyle = 'rgba(255,255,255,.12)'; c.fill();
        c.restore();
        for (let i = 0; i < nA; i++) {
          const a = clamp(e2 * 1.8 - i * .15, 0, 1); if (a <= 0) continue;
          const ry = ty + TP + i * (rowHeight + TG) + (1 - ease(a)) * -8;
          const altId = orb.alts[i], isCurMain = altId === orb.mainChild;
          const mi = orb.merge[i];
          /* merge=-2 表示直接接回主线下一节，标签无信息量，不显示；只保留真正绕远汇流的节点名 */
          const backLbl = mi >= 0 ? N[R[mi]].label : '';
          trayRow(c, altId, 17, ry, W - 34, rowHeight, a, peek.open && peek.node === altId, backLbl, isCurMain);
          if (e2 > .55) hits.push({ type: 'alt', id: altId, gate: orb.gate, x: 17, cx: 17 + sx, y: ry, w: W - 34, h: rowHeight });
        }
        if (e2 > .4 && !treeOpen()) {
          const hy = ty + th + 22;
          c.save(); c.globalAlpha = clamp((e2 - .4) / .6, 0, 1) * .74;
          c.fillStyle = '#ffffff'; c.font = '400 14px "OPPO Sans 4.0","Noto Sans SC",' + FONT;
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('⌃  继续上滑查看剧情章节', W / 2, hy);
          c.restore();
          hits.push({ type: 'treeHint', x: 0, y: ty + th, w: W, h: 42 });
        }
      }
      const ox = drawInlineOrb(c, vx, trackY, orb, e2, isSnap, peek.pullDx || 0, vis);
      hits.push({ type: 'orb', gate: orb.gate, alts: orb.alts, x: ox - 20, cx: orb.x, y: trackY - 22, w: 40, h: 44 });
    });
    /* 竖向时间指针：与红块右缘严格重合（同一 x = 卡左 + 卡宽 × 进度） */
    if (!snapG && !(main.mode === 'gate' && !opId)) {
      const needleTarget = opId || hId, nb = boxOf(needleTarget);
      if (nb) {
        const nt = dragP && peek.node === needleTarget ? peek.t : opId ? selT : main.t;
        const nf = clamp(nt / Math.max(.05, N[needleTarget].dur), 0, 1), nx = nb.x - sx + nb.w * nf, nby = trackY - nb.h / 2;
        drawNeedle(c, nx, nby, nb.h, !!opId, !!(sc && sc.mode === 'scrub'));
        hits.push({ type: 'head', id: needleTarget, x: nx - 22, y: nby - 12, w: 44, h: nb.h + 24 });
      }
    }
    if (mx > 4) { if (mx - sx > 4) { const gr = c.createLinearGradient(W - 34, 0, W, 0); gr.addColorStop(0, 'rgba(13,13,16,0)'); gr.addColorStop(1, 'rgba(13,13,16,.92)'); c.fillStyle = gr; c.fillRect(W - 34, 0, 34, PH); } if (sx > 4) { const gl = c.createLinearGradient(0, 0, 34, 0); gl.addColorStop(0, 'rgba(13,13,16,.92)'); gl.addColorStop(1, 'rgba(13,13,16,0)'); c.fillStyle = gl; c.fillRect(0, 0, 34, PH); } }
  }
  function hitAt(x, y) { for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (x >= h.x - 3 && x <= h.x + h.w + 3 && y >= h.y - 3 && y <= h.y + h.h + 3) return h; } return null; }
  function openPanel() { selNode = null; opDim = 0; animW = {}; animH = {}; lastPanelTs = 0; relayout(); if (!panelOpen) { followKey = ''; snapNext = true; } panelOpen = true; panelEl.style.transition = ''; panelEl.style.transform = ''; app.classList.add('paneled'); panelIdle = performance.now() + 9000; }
  function closePanel() { if (peek.open) closePeek(); panelOpen = false; selNode = null; opDim = 0; shelf.gate = null; shelf.t = 0; scrollTo = null; panelEl.style.transition = ''; panelEl.style.transform = ''; app.classList.remove('paneled'); }

  /* ---------- 预览卡：只在拖动时出现；松手直接跳转；向上拉出去 = 取消 ---------- */
  function sizePeek() {
    const h = treeOpen() ? clamp(Math.round(H * .26), 44, 86) : 248;
    const w = treeOpen() ? Math.round(h * 150 / 248) : 150;
    peek.cardH = h; peek.cardW = w;
    const card = $('pkCard'); card.style.width = w + 'px'; card.style.height = h + 'px'; fit(pkC, w, h);
  }
  function setPeek(id, t) {
    if (!disc(id)) return; let n = N[id];
    if (t >= n.dur - 1e-3 && K[id] && K[id].length === 1 && disc(K[id][0])) { id = K[id][0]; t = 0; n = N[id]; }
    peek.node = id; peek.t = clamp(t, 0, Math.min(n.dur, mem.prog[id]));
  }
  function openPeek(id, t, src, via) {
    peek.via = via || null; peek.snapGate = null; peek.pullDx = 0;
    if (!peek.open) { peek.open = true; peek.cancel = false; peek.pull = 0; peek.src = src; app.classList.add('peeking'); $('peek').hidden = false; $('peek').style.setProperty('--pull', 0); $('peek').classList.remove('cancel', 'snapped'); sizePeek(); peek.cx = W / 2; moveCard(); }
    setPeek(id, t); syncPeekUI();
  }
  function closePeek() { peek.open = false; peek.cancel = false; peek.snapGate = null; peek.pullDx = 0; sc = null; app.classList.remove('peeking'); $('peek').classList.remove('snapped'); $('peek').hidden = true; }
  function moveCard() { $('pkCard').style.transform = 'none'; $('peek').style.setProperty('--pkX', '0px'); }
  function syncPeekUI() {
    const n = N[peek.node];
    $('pkTitle').textContent = n.title;
    $('pkTag').textContent = peek.snapGate ? '抉择' : (n.end && mem.ends.includes(n.id) ? n.tag : '');
    $('peek').classList.toggle('snapped', !!peek.snapGate);
    $('peek').classList.toggle('cancel', peek.cancel);
  }
  function setPull(v) {
    peek.pull = v; $('peek').style.setProperty('--pull', v.toFixed(3));
    const cancel = peek.cancel ? v > .78 : v >= 1;
    if (cancel !== peek.cancel) { peek.cancel = cancel; vibrate(cancel ? 12 : 6); syncPeekUI(); }
  }
  let pkSayKey = '';
  function drawPeek() {
    if (!peek.open) return;
    const n = N[peek.node]; kctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (Scenes.renderPeek) Scenes.renderPeek(kctx, peek.cardW, peek.cardH, n, Math.min(peek.t, n.dur - .001), amb, workId);
    else Scenes.render(kctx, peek.cardW, peek.cardH, n, Math.min(peek.t, n.dur - .001), amb, workId);
    let text = '';
    if (peek.snapGate || peek.t >= n.dur - 1e-3) text = K[peek.node] && K[peek.node].length > 1 ? n.ask.q : n.title;
    else { const L = n.lines[S.lineIdx(peek.node, peek.t)]; if (L.who !== '短信') text = (L.who ? L.who + '：' : '') + L.text; }
    if (text !== pkSayKey) { pkSayKey = text; $('pkSay').textContent = text; }
    const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const cur = String(Math.floor(peek.t / 60)).padStart(2, '0') + ':' + String(Math.floor(peek.t % 60)).padStart(2, '0');
    const tot = '/' + mmss(n.dur);
    if ($('pkTcur').textContent !== cur) $('pkTcur').textContent = cur;
    if ($('pkTtot').textContent !== tot) $('pkTtot').textContent = tot;
  }
  function commit() {
    const id = peek.node, t = peek.t, via = peek.via, fromPanel = peek.src === 'panel', snappedGate = peek.snapGate;
    selNode = null;
    if (snappedGate) {
      /* 拖到【节点】（分支小球）上松手：触发参考图1样式（展开剧情树内正交分支托盘），并与剧情播放共存 */
      closePeek();
      if (!panelOpen) openPanel();
      shelf.gate = snappedGate;
      userPan = true; scrollTo = null;
      panelIdle = performance.now() + 12000;
      vibrate([10, 18, 8]);
      return;
    }
    closePeek(); goto(id, t, true, via);
    if (fromPanel && panelOpen) {
      shelf.gate = null; userPan = false;
      panelIdle = performance.now() + 1150;
    } else if (panelOpen) closePanel();
    vibrate(14);
  }

  /* ---------- 拖动：松手即跳转；靠近分支小球产生磁吸阻尼；向上拉出去 = 取消 ---------- */
  const rel = e => { const r = playerBounds(); return { x: e.clientX - r.left, y: e.clientY - (r.bottom - panelEl.offsetHeight), ay: e.clientY - r.top }; };
  function scrubRail(e) {
    const geo = railGeom(), x = e.clientX - playerBounds().left;
    /* 底轴抉择点磁吸检测 */
    let nearGate = null, minD = 1e9;
    geo.segs.forEach((s, i) => {
      const id = s.id, okG = (s.to>=N[id].dur && geo.all.indexOf(id)<geo.all.length-1 && K[id] && K[id].length > 1 && full(id)) || (main.node === id && main.mode === 'gate');
      if (!okG) return;
      const gx = s.x1 + geo.gap / 2, d = Math.abs(x - gx);
      if (d < minD) { minD = d; nearGate = { id, gx, d }; }
    });
    const snapLim = peek.snapGate && nearGate && peek.snapGate === nearGate.id ? 16 : 11;
    if (nearGate && nearGate.d <= snapLim) {
      const wasSnap = peek.snapGate;
      peek.snapGate = nearGate.id; peek.node = nearGate.id; peek.t = N[nearGate.id].dur;
      peek.cx = nearGate.gx; moveCard(); syncPeekUI();
      if (wasSnap !== nearGate.id) vibrate(12);
      setPull(clamp((sc.sy - e.clientY - 14) / 96, 0, 1));
      return;
    }
    if (peek.snapGate) { peek.snapGate = null; vibrate(5); }
    let seg = geo.segs.find(s => x < s.x1 + geo.gap / 2) || geo.segs[geo.segs.length - 1];
    let t = clamp(seg.off+(x-seg.x0)/geo.pps,seg.off,seg.len); if (t < .25) t = 0;
    const was = peek.node; setPeek(seg.id, t); syncPeekUI(); peek.cx = x; moveCard(); if (was !== peek.node) vibrate(6);
    setPull(clamp((sc.sy - e.clientY - 14) / 96, 0, 1));
  }
  function scrubPanel(e) {
    const p = rel(e), cx = p.x + sx; if (!curBoxes.length) return;
    if (sc && sc.hit && sc.hit.type === 'alt') {
      let f = clamp((p.x - sc.hit.x - 6) / (sc.hit.w - 12), 0, 1); if (f < .06) f = 0; else if (f > .94) f = 1;
      setPeek(sc.hit.id, f * (N[sc.hit.id].dur - 2e-3)); peek.cx = p.x; moveCard(); panelIdle = performance.now() + 12000; setPull(clamp((sc.startY - p.y - 36) / 80, 0, 1)); return;
    }
    /* 章节间分支小球磁吸力场（进入 ±21px 吸住，拉出 ±27px 脱开） */
    let nearOrb = null, minD = 1e9;
    lay.orbs.forEach(o => { const d = Math.abs(cx - o.x); if (d < minD) { minD = d; nearOrb = o; } });
    const snapLim = (peek.snapGate && nearOrb && peek.snapGate === nearOrb.gate) ? 27 : 21;
    if (nearOrb && minD <= snapLim) {
      const wasSnap = peek.snapGate;
      peek.snapGate = nearOrb.gate; peek.pullDx = cx - nearOrb.x;
      peek.node = nearOrb.gate; peek.t = N[nearOrb.gate].dur;
      selNode = null;
      peek.cx = nearOrb.x - sx; moveCard(); syncPeekUI();
      if (wasSnap !== nearOrb.gate) vibrate(14);
      panelIdle = performance.now() + 12000;
      setPull(clamp((sc.startY - p.y - 22) / 70, 0, 1));
      return;
    }
    if (peek.snapGate) {
      /* 从磁吸球向左右挣脱时，顺滑切入对应侧章节格 */
      const prevOrb = lay.orbs.find(o => o.gate === peek.snapGate);
      peek.snapGate = null; peek.pullDx = 0; vibrate(5);
      if (prevOrb && sc) {
        const nextIdx = cx >= prevOrb.x ? Math.min(curBoxes.length - 1, prevOrb.gi + 1) : prevOrb.gi;
        sc.lockId = selNode = curBoxes[nextIdx].id;
      }
    }
    let b = sc && sc.lockId && boxOf(sc.lockId);
    if (b) {
      const limL = b.i > 0 && curBoxes[b.i - 1].hasOrb ? 36 : 26;
      const limR = b.hasOrb ? 36 : 26;
      if (cx < b.x - limL && b.i > 0) { b = curBoxes[b.i - 1]; sc.lockId = selNode = b.id; vibrate(8); }
      else if (cx > b.x + b.w + limR && b.i < curBoxes.length - 1) { b = curBoxes[b.i + 1]; sc.lockId = selNode = b.id; vibrate(8); }
    } else {
      b = curBoxes.find(q => cx < q.x + q.w + q.gapAfter / 2) || curBoxes[curBoxes.length - 1];
      if (sc) sc.lockId = selNode = b.id;
    }
    let f = clamp((cx - b.x - 7) / Math.max(20, b.w - 14), 0, 1); if (f < .04) f = 0; else if (f > .96) f = 1;
    const was = peek.node; setPeek(b.id, f * (N[b.id].dur - 2e-3)); syncPeekUI(); selT = peek.t; peek.cx = p.x; moveCard();
    if (was !== peek.node) vibrate(6);
    panelIdle = performance.now() + 12000;
    setPull(clamp((sc.startY - p.y - 22) / 70, 0, 1));
  }
  function endScrub() {
    if (!peek.open) { sc = null; return; }
    const cancel = peek.cancel; sc = null;
    if (cancel) { selNode = null; closePeek(); panelIdle = performance.now() + 7000; return; }
    commit();
  }
  const cap = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (x) { } };
  /* 底部进度线：只拖动 = 传统进度条（不展开剧情树）；先点一下 = 展开剧情树；抉择态同样可唤起并拖动回退 */
  // Pointer-up handles the rail action. Suppress the queued touch click on the new controls below the finger.
  for (const surface of [railEl, panelC]) {
    surface.addEventListener('touchend', event => event.preventDefault(), { passive: false });
  }
  railEl.onpointerdown = e => { railUntil = performance.now() + 2600; if (held()) return; cap(railEl, e); sc = { from: 'rail', sx: e.clientX, sy: e.clientY, moved: false }; };
  railEl.onpointermove = e => {
    if (!sc || sc.from !== 'rail') return;
    if (!sc.moved && Math.abs(e.clientX - sc.sx) > 6) {sc.windowStart=railGeom().start;sc.moved=true;openPeek(main.node,main.t,'rail');} if(sc.moved)sc.last=e;
    if (sc.moved) scrubRail(e);
  };
  railEl.onpointerup = e => {
    railUntil = performance.now() + 1150; if (!sc || sc.from !== 'rail') return;
    if (sc.moved) { endScrub(); return; }
    const still = Math.abs(e.clientY - sc.sy) < 12 && Math.abs(e.clientX - sc.sx) < 8; sc = null;
    if(still){const x=e.clientX-playerBounds().left,geo=railGeom();const hit=geo.segs.find(s=>full(s.id)&&s.to>=N[s.id].dur&&(K[s.id]||[]).length>1&&Math.abs(x-s.x1-geo.gap/2)<14);if(hit){openPanel();shelf.gate=hit.id;panelIdle=performance.now()+12000;}else panelOpen?closePanel():openPanel();}
  };
  railEl.onpointercancel = () => { if (sc && sc.moved) closePeek(); sc = null; };
  /* 剧情树：点任意节点 = 立即跳入播放，轴停留约 1.1s 后渐收方便反悔修正；抓指针或按住节点拖动 = 高亮聚焦精调预览，松手同样缓收 */
  panelC.onpointerdown = e => {
    if(held())return;cap(panelC,e);const p=rel(e),hit = hitAt(p.x, p.y);
    if (!panelOpen) openPanel();
    sc = { from: 'panel', sx: e.clientX, sy: e.clientY, px: e.clientX, pt: performance.now(), v: 0, mode: '', hit, startY: p.y, last: e, lockId: null, lpTimer: 0 };
    flingV = 0;
    if (hit && hit.type === 'head') {
      const tid = hit.id, t0 = main.t;
      selNode = tid; selT = t0; sc.mode = 'scrub'; sc.lockId = tid;
      openPeek(tid, t0, 'panel'); vibrate(10);
    } else if (hit && hit.type === 'orb') {
      sc.lpTimer = setTimeout(() => {
        if (sc && sc.from === 'panel' && !sc.mode) {
          sc.mode = 'scrub'; sc.lockId = hit.gate;
          openPeek(hit.gate, N[hit.gate].dur, 'panel');
          peek.snapGate = hit.gate; peek.cx = hit.cx - sx; moveCard(); syncPeekUI();
          vibrate(14);
        }
      }, 160);
    } else if (hit && hit.type === 'node') {
      sc.lpTimer = setTimeout(() => {
        if (sc && sc.from === 'panel' && !sc.mode) {
          const b = boxOf(hit.id); if (!b) return;
          const f0 = hit.id === main.node ? clamp(main.t / N[hit.id].dur, 0, 1) : clamp((p.x + sx - b.x - 7) / Math.max(20, b.w - 14), 0, 1);
          const t0 = Math.min(f0 * (N[hit.id].dur - 2e-3), mem.prog[hit.id] || 0);
          selNode = hit.id; selT = t0; sc.mode = 'scrub'; sc.lockId = hit.id;
          openPeek(hit.id, t0, 'panel'); vibrate(10);
        }
      }, 180);
    }
    panelIdle = performance.now() + 9000;
  };
  panelC.onpointermove = e => {
    if (!sc || sc.from !== 'panel') return; sc.last = e;
    if (!sc.mode && Math.hypot(e.clientX - sc.sx, e.clientY - sc.sy) > 7) {
      clearTimeout(sc.lpTimer);
      const dx0 = e.clientX - sc.sx, dy0 = e.clientY - sc.sy;
      if (dy0 > 10 && Math.abs(dy0) > Math.abs(dx0) * 1.25) { sc.mode = 'dismiss'; panelEl.style.transition = 'none'; }
      else if (!treeOpen() && dy0 < -12 && Math.abs(dy0) > Math.abs(dx0) * 1.2) { sc.mode = 'tree'; }
      else sc.mode = 'pan';
    }
    if (sc.mode === 'scrub') scrubPanel(e);
    else if (sc.mode === 'dismiss') { panelEl.style.transform = 'translateY(' + Math.max(0, e.clientY - sc.sy) + 'px)'; panelIdle = performance.now() + 9000; }
    else if (sc.mode === 'tree') { panelEl.style.transform = 'translateY(' + Math.max(-44, Math.min(0, (e.clientY - sc.sy) * .35)) + 'px)'; panelIdle = performance.now() + 9000; }
    else if (sc.mode === 'pan') { const now = performance.now(), dx = e.clientX - sc.px; sc.v = sc.v * .6 + .4 * dx / Math.max(8, now - sc.pt); sc.pt = now; sx = clamp(sx - dx, 0, scrollMax()); userPan = true; scrollTo = null; panelIdle = performance.now() + 8000; }
    sc.px = e.clientX;
  };
  panelC.onpointerup = e => {
    if (!sc || sc.from !== 'panel') return; const s = sc; clearTimeout(s.lpTimer);
    if (s.mode === 'scrub') { if (s.hit && s.hit.type === 'head' && Math.hypot(e.clientX - s.sx, e.clientY - s.sy) < 8) { selNode = null; sc = null; closePeek(); panelIdle = performance.now() + 5000; return; } endScrub(); return; }
    sc = null;
    if (s.mode === 'dismiss') { panelEl.style.transition = ''; panelEl.style.transform = ''; if (e.clientY - s.sy > 42) { closePanel(); vibrate(6); } return; }
    if (s.mode === 'tree') { panelEl.style.transition = ''; panelEl.style.transform = ''; if (e.clientY - s.sy < -32) { closePanel(); window.Section5?.openStoryTree(); vibrate(10); } return; }
    if (s.mode === 'pan') { if (performance.now() - s.pt < 80) flingV = clamp(s.v, -3, 3); return; }
    const h = s.hit;
    if (!h) { if (shelf.gate) shelf.gate = null; return; }
    if (h.type === 'treeHint') { closePanel(); window.Section5?.openStoryTree(); vibrate(10); return; }
    if (h.type === 'head') return;
    if (h.type === 'node') {
      const p = rel(e), b = boxOf(h.id) || { x: h.cx, w: h.bw || NW }, nn = N[h.id];
      let targetT = 0;
      if (h.id === main.node) {
        let f = clamp((p.x + sx - b.x - 7) / Math.max(20, b.w - 14), 0, 1); if (f < .1) f = 0;
        targetT = Math.min(f * nn.dur, mem.prog[h.id] || 0);
      }
      selNode = null; shelf.gate = null; userPan = false;
      goto(h.id, targetT, true);
      panelIdle = performance.now() + 1150;
      vibrate(12);
    } else if (h.type === 'orb') {
      /* 点击轴上分支节点球：展开/收起参考图1样式的正交分支托盘（与剧情播放共存） */
      shelf.gate = shelf.gate === h.gate ? null : h.gate; vibrate(8);
      if (shelf.gate) { selNode = null; userPan = true; scrollTo = null; panelIdle = performance.now() + 12000; }
    } else if (h.type === 'alt') {
      selNode = null; shelf.gate = null; userPan = false;
      goto(h.id, 0, true, h.gate);
      panelIdle = performance.now() + 1150;
      vibrate(12);
    }
  };
  panelC.onpointercancel = () => { if (sc) clearTimeout(sc.lpTimer); if (sc && sc.mode === 'scrub') closePeek(); selNode = null; panelEl.style.transition = ''; panelEl.style.transform = ''; sc = null; };

  /* ---------- 画面手势（四象） ---------- */
  const touch = $('touch');
  let g = null, lastTap = null, tapTimer = 0;
  function seekMark(txt, right) {
    const m = $('seekMark'); m.textContent = txt; m.style.left = right ? 'auto' : '10%'; m.style.right = right ? '10%' : 'auto'; m.hidden = false;
    clearTimeout(seekMark.t); seekMark.t = setTimeout(() => { m.hidden = true; }, 650);
  }
  function lineSeek(dir) {
    const n = N[main.node], i = S.lineIdx(main.node, main.t);
    if (dir < 0) { const k = main.t - n.lines[i].at > 1.2 ? i : Math.max(0, i - 1); main.t = n.lines[k].at; seekMark('◀◀', false); }
    else if (i + 1 < n.lines.length && n.lines[i + 1].at <= (mem.prog[main.node] || 0) + 1e-6) { main.t = n.lines[i + 1].at; seekMark('▶▶', true); }
    else seekMark('已是最新', true);
    mediaSeek(main.t);main.playing = true;
  }
  const lz = $('lockZone'), sfx = $('speedFx');
  function endFast() { temp = false; lz.classList.remove('show', 'armed'); app.classList.remove('lping'); hideHud(); }
  touch.onpointerdown = e => {
    if (held() || g || !e.isPrimary || e.button !== 0) return;
    cap(touch,e);
    const r = playerBounds(), x = e.clientX - r.left;
    const feed = app.dataset.mode === 'feed';
    const canFastForward = !feed || x < r.width * .3 || x > r.width * .7;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, right: x > W / 2, edge: x < 22, moved: false, lp: false, armed: false };
    if (canFastForward && !locked && main.mode === 'watch') g.timer = setTimeout(() => {
      if (g && !g.moved && main.mode === 'watch' && active) {
        if (panelOpen) closePanel();
        if (!main.playing) main.playing = true;
        g.lp = true; temp = true; vibrate(10);
        sfx.className = g.right ? 'r' : 'l';
        lz.classList.add('show'); app.classList.add('lping');
        showHud('▶▶  ' + set.fastRate + '×');
      }
    }, 260);
  };
  touch.onpointermove = e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (g.lp) {
      const was = g.armed;
      g.armed = dy < -36;
      if (g.armed && !was) vibrate(14);
      lz.classList.toggle('armed', g.armed); $('hud').classList.toggle('armed', g.armed); return;
    }
    if (!g.moved && Math.hypot(dx, dy) > 10) { g.moved = true; clearTimeout(g.timer); }
  };
  touch.onpointerup = e => {
    if (!g || e.pointerId !== g.id) return; clearTimeout(g.timer);
    const dx = e.clientX - g.x, dy = e.clientY - g.y, s = g; g = null;
    if (s.lp) { if (s.armed) { locked = true; vibrate([10, 30, 10]); } endFast(); return; }
    if (app.dataset.mode === 'feed') {
      if (!s.moved) singleTap(s);
      return;
    }
    if (!s.moved) { onTap(s); return; }
    if (s.edge && dx > 70 && Math.abs(dy) < 80) { askLeave(); return; }
    if (main.mode === 'gate') return;
    if (dy > 60 && Math.abs(dx) < 60 && panelOpen) closePanel();
  };
  touch.onpointercancel = () => { if (g) clearTimeout(g.timer); g = null; endFast(); };
  touch.addEventListener('touchmove', event => {
    if (app.dataset.mode === 'feed' && g?.lp && event.cancelable) event.preventDefault();
  }, { passive: false });
  touch.oncontextmenu = event => event.preventDefault();
  function onTap(s) {
    const now = performance.now();
    if (!locked && lastTap && now - lastTap.t < 280 && Math.abs(s.x - lastTap.x) < 60 && main.mode === 'watch') { clearTimeout(tapTimer); lastTap = null; lineSeek(s.right ? 1 : -1); ripple(s.x, s.y); return; }
    lastTap = { t: now, x: s.x }; tapTimer = setTimeout(() => { lastTap = null; singleTap(s); }, locked ? 0 : 250);
  }
  function singleTap(s) {
    if (panelOpen && !peek.open) { closePanel(); return; }
    if (locked) { locked = false; hideHud(); ripple(s.x, s.y); return; }
    if (main.mode === 'watch') { main.playing = !main.playing; ripple(s.x, s.y); vibrate(8); }
    showChrome();
  }

  /* ---------- 记录 / 退出 / 插话 ---------- */
  function closeOverlay() {
    if(!overlay)return;
    const episodesOpen=overlay.classList.contains('episode-layer');
    overlay.remove();overlay=null;
    if(episodesOpen){
      const trigger=$('viewerEpisodes');
      trigger.setAttribute('aria-expanded','false');
      panelIdle=performance.now()+9000;
      trigger.focus({preventScroll:true});
    }
  }
  function showEpisodes(list){
    closeOverlay();
    if(!panelOpen)openPanel();
    video.pause();
    const layer=document.createElement('div');
    layer.className='episode-layer';
    overlay=layer;
    layer.append(list);
    $('player').append(layer);
    $('viewerEpisodes').setAttribute('aria-expanded','true');
    (list.querySelector('[aria-current]')||list.querySelector('button'))?.focus({preventScroll:true});
    layer.onclick=e=>{if(e.target===layer)closeOverlay();};
    list.addEventListener('click',e=>{if(e.target.closest('button'))closeOverlay();},true);
    list.onkeydown=e=>{
      if(e.key!=='Tab')return;
      const items=list.querySelectorAll('button');
      const edge=e.shiftKey?items[0]:items[items.length-1];
      if(document.activeElement===edge){
        e.preventDefault();
        (e.shiftKey?items[items.length-1]:items[0]).focus();
      }
    };
  }
  function sheet(title) {
    closeOverlay();video.pause();const layer=document.createElement('div');layer.className='drama-layer';layer.dataset.dramaLayer='';
    const content=document.createElement('section');content.className='drama-sheet';content.setAttribute('role','dialog');content.setAttribute('aria-label',title);content.setAttribute('aria-modal','true');
    const head=document.createElement('header');const name=document.createElement('h2');name.textContent=title;head.append(name);
    const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','关闭');close.onclick=closeOverlay;head.append(close);content.append(head);
    const body=document.createElement('div');body.className='drama-body';content.append(body);layer.append(content);overlay=layer;$('player').append(layer);
    layer.onclick=e=>{if(e.target===layer)closeOverlay();};close.focus({preventScroll:true});return body;
  }
  function row(el,title,detail,fn){const b=document.createElement('button');b.className='drama-row';const label=document.createElement('b');label.textContent=title;b.append(label);if(detail){const d=document.createElement('small');d.textContent=detail;b.append(d);}b.disabled=!fn;if(fn)b.onclick=fn;el.append(b);return b;}
  const formatTime=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
  function segment(el,title,values,current,select) {const group=document.createElement('div');group.className='drama-setting';const h=document.createElement('b');h.textContent=title;group.append(h);const options=document.createElement('div');for(const [label,value] of values){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(value===current));b.onclick=()=>{select(value);applyPrefs();persist(prefKey,set);settings();};options.append(b);}group.append(options);el.append(group);}
  function applyPrefs(){app.classList.toggle('sub-lg',set.subs==='large');app.classList.toggle('sub-off',set.subs==='off');}
  function classicMenu(initial){
    closeOverlay();video.pause();remember();save();
    const api={close:closeOverlay, episode, prefs:set, setPref(key,value){set[key]=value;applyPrefs();persist(prefKey,set);vibrate(6);},chapters,replay,episodes(){closeOverlay();window.Theater?.episodes();},toast,
      slots(){return [mem.last,...(mem.saves||[mem.bookmark||null,null,null])];},store(i){mem.saves ||= [mem.bookmark||null,null,null];mem.saves[i]={node:main.node,t:main.t,ts:Date.now()};mem.bookmark=mem.saves[i];save();toast('已存入「存档 '+(i+1)+'」');},
      load(s){if(!N[s.node])return;closeOverlay();goto(s.node,s.t||0,true);},cover(id){return Scenes.media(workId,N[id]).poster;},describe(s){return S.chap(s.node)+' · '+formatTime(s.t||0);},endings(){return S.endings.map(id=>({...N[id],unlocked:mem.ends.includes(id)}));},count(){return mem.ends.length+' / '+NEND;},reset(){
        closeOverlay();closePanel();loadSerial++;playRequest=false;picking=false;locked=false;endFast();hideHud();
        previews.delete(slot());mem=emptyMem();
        if(inLobbyPreview){persist(slot(),mem);previews.set(slot(),mem);}
        goto('open',0,true);toast('已删除本集观看记忆');
      }};
    overlay=window.ClassicMenu.create(initial,api);$('player').append(overlay);
  }
  function settings(){classicMenu('settings');}
  function chapters(){closeOverlay();window.Theater?.episodes();}
  function menu(){classicMenu('menu');}
  function replay(){const el=sheet('从头重看本集？');row(el,'确认重看','从序章开始，保留已走过的分支',()=>{closeOverlay();closePanel();goto('open',0,true);});row(el,'继续当前进度','',closeOverlay);}
  function showLog(){const el=sheet('对话记录');for(const id of chainOf(main.node)){for(const line of N[id].lines){if(line.at>(id===main.node?main.t:mem.prog[id]))break;row(el,line.text,line.who||N[id].title,()=>{closeOverlay();goto(id,line.at,true);});}}}
  function askLeave(){closeOverlay();closePanel();window.Theater?.exitPlayer();}
  $('btnShow').onclick=settings;$('btnLog').onclick=showLog;$('btnMenu').onclick=askLeave;$('btnBack').onclick=askLeave;
  function status(){const r=route();const at=r.indexOf(main.node);const before=r.slice(0,at).reduce((n,id)=>n+N[id].dur,0);const duration=r.reduce((n,id)=>n+N[id].dur,0);return {workId,episode,title:S.title,chapter:S.chap(main.node),node:main.node,nodeTitle:N[main.node].title,nodeTime:main.t,nodeDuration:N[main.node].dur,time:before+main.t,duration,forced:main.mode==='gate',ending:main.mode==='ended',paused:main.mode!=='watch'||!main.playing||held(),panelOpen,preview:peek.open,previewTime:peek.t,snapped:peek.snapGate,tray:shelf.gate,atFront:main.t>=(mem.prog[main.node]||0)-.04&&at===r.length-1,locked,rate:curRate()};}
  function toggle(){if(main.mode==='watch'&&!held()){main.playing=!main.playing;mediaTick();showChrome();}}
  let playerFrame = 0;
  function syncFrameLoop() {
    if (active && initialized && !document.hidden) {
      if (!playerFrame) {
        last = performance.now();
        playerFrame = requestAnimationFrame(frame);
      }
    } else {
      cancelAnimationFrame(playerFrame);
      playerFrame = 0;
    }
  }
  function setActive(on){active=!!on;syncFrameLoop();if(!active){window.LiveHold?.release(video);hideMediaNotice();video?.pause();if(g)clearTimeout(g.timer);g=null;clearTimeout(tapTimer);lastTap=null;if(sc?.lpTimer)clearTimeout(sc.lpTimer);sc=null;closeOverlay();closePanel();locked=false;endFast();hideHud();if(initialized){remember();save();}}else{resize();showChrome();if(video?.error)showMediaError();else if(video&&(!mediaReady||video.readyState<2))waitForMedia(video);else if(main.mode==='gate'&&!inLobbyPreview)window.LiveHold?.engage(video,$('player'));}}
  function open(id='metro',group=1,preview=false,resumeSaved=false){const stories=window.DramaStories[id];if(!stories)return;group=Number(group);if(!stories[group-1])return;if(initialized&&workId===id&&episode===group&&inLobbyPreview===preview){return;}
    window.LiveHold?.release(video);
    const handoff = !resumeSaved && inLobbyPreview && workId===id && episode===group ? {node:main.node,t:main.t,paused:false} : null;
    previewCanvas.hidden=true;lastDrawn=-1;
    if(initialized){remember();save();}promote(id,group);loadSerial++;picking=false;closeOverlay();closePanel();if(g)clearTimeout(g.timer);g=null;clearTimeout(tapTimer);lastTap=null;locked=false;endFast();hideHud();clearTimeout(chapTimer);$('chap').classList.remove('on');$('echo').classList.remove('on');echoUntil=0;
    workId=id;episode=group;S=stories[group-1];N=S.nodes;K=S.children;NEND=S.endings.length;inLobbyPreview=preview;
    if(preview){
      mem=previews.get(slot())||emptyMem();
      previews.set(slot(),mem);
    } else {
      mem=Object.assign(emptyMem(),read(slot(),{}));
      if(handoff){
        const saved=mem.last;
        const previewPassedSave=saved && saved.node!==handoff.node && chainOf(handoff.node).includes(saved.node);
        if(enteringFromChoice || !saved || previewPassedSave || (saved.node===handoff.node && saved.t<=handoff.t)) mem.last=handoff;
      }
    }
    initialized=true;
    syncFrameLoop();
    for(const key of Object.keys(stripCache))delete stripCache[key];sx=0;flingV=0;animW={};animH={};orbScale={};subKey='';const b=mem.last;resize();goto(b&&N[b.node]?b.node:'open',b?.t||0,b?.paused!==true);}
  const onHide=()=>{if(initialized){video.pause();remember();save();}};
  window.addEventListener('pagehide',onHide);document.addEventListener('visibilitychange',()=>{if(document.hidden)onHide();syncFrameLoop();});
  document.addEventListener('keydown',e=>{if(!active||app.dataset.mode!=='viewer'||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='Escape'){if(overlay)closeOverlay();else if(peek.open)closePeek();else if(panelOpen)closePanel();}else if(e.key===' '&&!overlay&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle();}});


  /* ---------- 主循环 ---------- */
  function frame(ts) {
    playerFrame = requestAnimationFrame(frame);
    const dt = Math.min(.1, (ts - last) / 1000); last = ts;
    if (!active || !initialized) return;
    amb += dt * (isPaused ? .07 : 1);
    tickMain(dt);

    if(sc?.from==='rail' && sc.moved && sc.last && !peek.cancel){
      const geo=railGeom(),x=sc.last.clientX-playerBounds().left;
      const edge=Math.min(25,W*.07),left=PADX+edge,right=W-PADX-edge;
      const push=x<left?-clamp((left-x)/edge,0,1):x>right?clamp((x-right)/edge,0,1):0;
      if(push){const next=clamp(geo.start+push*geo.span*dt*1.2,0,geo.maxStart);if(Math.abs(next-geo.start)>.0001){sc.windowStart=next;scrubRail(sc.last);}}
    }
    if (sc && sc.from === 'panel' && sc.mode === 'scrub' && sc.last) {
      const p = rel(sc.last);
      if (p.x < 46) sx -= (46 - p.x) * .3; else if (p.x > W - 46) sx += (p.x - (W - 46)) * .3;
      sx = clamp(sx, 0, scrollMax()); scrubPanel(sc.last);
    }
    const stg = shelf.gate ? 1 : 0; if (shelf.gate) shelf.prev = shelf.gate;
    shelf.t += (stg - shelf.t) * Math.min(1, dt * 13); if (Math.abs(stg - shelf.t) < .005) { shelf.t = stg; if (!stg) shelf.prev = null; }
    isPaused = main.mode === 'watch' && !main.playing && !held() && !panelOpen;
    drawMain(); if (panelOpen) drawPanel(); else drawRail(); drawPeek(); updateSubs();
    if (panelOpen && !overlay && !peek.open && !sc && ts > panelIdle) closePanel();
    if (ts - lastSave > 2500) { lastSave = ts; remember(); save(); }
    const vis = main.mode !== 'watch' || !main.playing || ts < chromeUntil || panelOpen || locked;
    app.classList.toggle('hidechrome', !vis);
    app.classList.toggle('echoing', ts < echoUntil);
    const quietChapterRail = app.classList.contains('chapter-picker-open') && !panelOpen && !peek.open && !railActive();
    const want = !quietChapterRail && (isPaused || ts < railUntil || panelOpen || peek.open || railActive()) ? 1 : 0;
    ra += (want - ra) * Math.min(1, dt * (want ? 14 : 5));
    if (Math.abs(want - ra) < .004) ra = want;
    app.classList.toggle('paused', isPaused);
    app.classList.toggle('fast', (locked || temp) && main.mode === 'watch');
    /* 动态同步当前活跃的 Figma 画板 ID（供 figma-pixel-bridge 追踪与验收） */
    const activeFrameId = panelOpen ? (shelf.gate ? '1:94' : '1:187') : (peek.open && railActive()) ? '1:1347' : main.mode === 'gate' ? '1:232' : ra > .4 ? '1:1275' : '1:323';
    if ($('player').getAttribute('data-fpb-frame') !== activeFrameId) $('player').setAttribute('data-fpb-frame', activeFrameId);
  }

  /* ---------- 对外接口 ---------- */
  function graph(){
    if(!initialized||!S)return null;
    return {
      workId,episode,title:S.title,chapters:S.chapters,nodes:N,children:K,order:S.order,
      current:main.node,route:route(),mem,
      disc:id=>disc(id),
      posterOf:id=>Scenes.media(workId,N[id]).poster
    };
  }
  function jumpChapter(id){
    if(!N[id]||!disc(id))return;
    const play=main.mode!=='watch'||main.playing;
    closeOverlay();closePanel();
    goto(id,0,play,null,false);
  }
  function jumpNode(id,t=0){if(!N[id]||!disc(id))return;closeOverlay();closePanel();goto(id,t,true);}
  function cycleSpeed(){
    const rates=[1,1.25,1.5,2];
    const next=rates[(rates.indexOf(set.rate)+1)%rates.length];
    set.rate=next;persist(prefKey,set);mediaTick();vibrate(6);return next;
  }
  function unlockSpeed(){if(!locked)return;locked=false;endFast();}
  function getSpeed(){return {rate:curRate(),baseRate:set.rate||1,fast:locked||temp,fastRate:set.fastRate||2};}
  window.Drama={open,warm,previewStatus,watchHistory,setActive,status,toggle,settings,chapters,menu,replay,showEpisodes,graph,jumpChapter,jumpNode,cycleSpeed,getSpeed,unlockSpeed,openPanel,closePanel};
  window.addEventListener('resize',resize);
  new ResizeObserver(resize).observe($('player'));
  applyPrefs(); resize();
})();

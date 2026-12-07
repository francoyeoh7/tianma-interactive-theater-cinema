/* 雪线寻踪 · 基于 Sintel 镜头的分支互动改编。 */
(() => {
'use strict';
const base='media/sintel/', art=id=>base+id+'.jpg', film=id=>window.MediaVault.url(base+id+'.mp4');
const chapter=['雪线之上','旧日回声','向它伸手','山风之后'];
const shots={intro:['雪线之上',0],tracks:['穿过雪原',1],shelter:['旧日回声',1],approach:['向它伸手',2],rescue:['相认',3],retreat:['风雪之间',3]};
const observation={tracks:{view:'雪原',object:'雪中足迹',x:.242,y:.745,answer:'脚印绕过岩壁，沿着背风的一侧延伸。你记住了这条路。',clue:'雪中足迹'},shelter:{view:'营帐',object:'火边水壶',x:.55,y:.79,answer:'水壶还在火上。你用余温捂热布带，留作安抚幼龙之用。',clue:'暖过的布带'}};
const buttons={exit:'<path d="M13 5H5v14h8m-3-7h11m-5-4 4 4-4 4"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',audio:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8"/>',back:'<path d="m14 5-7 7 7 7"/>',arrow:'<path d="M4 12h14m-6-6 6 6-6 6"/>',check:'<path d="m4 12 5 5 11-11"/>',eye:'<path d="M2 12q10-15 20 0-10 15-20 0z"/><circle cx="12" cy="12" r="2.5"/>',tree:'<circle cx="5" cy="12" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M7 12h3l4-7h2m-6 7 4 7h2"/>'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+buttons[k]+'</svg>';
const btn=(id,text,cls='',attr='')=>'<button type="button" class="cg-btn '+cls+'" data-cg="'+id+'" '+attr+'>'+text+'</button>';
const main=(id,text)=>btn(id,text+icon('arrow'),'cg-primary');
const dbkey='tm:snow:journey:3',prefskey='tm:snow:options:3',copy=o=>JSON.parse(JSON.stringify(o));
function read(k,f){try{return JSON.parse(localStorage.getItem(k))||f;}catch{return f;}}function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}
function fresh(){return {phase:'film',id:'intro',time:0,seen:{},path:[],clues:[],kit:null,trust:0,outcome:null,tries:0,found:{}};}
const phases={film:'正在放映',observe:'镜头调查',kit:'选择携带物',touch:'时机判定',end:'行程结束'};
const endText={bond:['再一次相认','它看见你空着的手。你等到它靠近，再让解开的布带轻轻落在它身边。'],kin:['保留距离','它望了你一眼。你留在原地，让它带着属于自己的故事离开。'],flight:['消失的踪迹','它缩回了头。你的动作来得太急，山谷里只剩下回响。']};
let G=null,runId=0,stamp=0,frame=0,loadTimer=0;
function persist(){if(!G||!G.data||G.review||G.nodeReview)return;G.store.auto=copy(G.data);G.store.modified=Date.now();put(dbkey,G.store);}
function checkpoint(k){if(G.review||G.nodeReview)return;G.store.ch[k]=copy(G.data);persist();}
function phaseName(d){return d?shots[d.id]?.[0]+' · '+(phases[d.phase]||'进行中'):'空存档';}
function visit(id){if(!G.data.path.includes(id))G.data.path.push(id);}
function railNodes(d){
 const nodes=[];
 if(d.path.includes('tracks')&&(d.clues.includes('tracks')||d.path.includes('approach')||(d.seen.tracks||0)>=(G.lengths.tracks||6)-.2))nodes.push({after:'tracks',id:'snow-obs-tracks',title:'雪原调查 · 互动',tag:'镜头互动',poster:art('tracks')});
 if(d.path.includes('shelter')&&(d.clues.includes('shelter')||d.path.includes('approach')||(d.seen.shelter||0)>=(G.lengths.shelter||6)-.2))nodes.push({after:'shelter',id:'snow-obs-shelter',title:'营帐调查 · 互动',tag:'镜头互动',poster:art('shelter')});
 if(d.path.includes('approach')&&(d.tries>0||d.outcome||d.phase==='touch'||d.phase==='end'))nodes.push({after:'approach',id:'snow-touch-qte',title:'伸手时机 · QTE',tag:'呼吸 QTE',poster:art('approach')});
 return nodes;
}
function playNode(nodeId){
 if(!G?.data)return;
 if(!G.nodeReview)G.liveSaved=copy(G.data);
 G.nodeReview=nodeId;G.replay=null;G.paused=false;G.held=false;G.notice='';
 G.data=copy(G.liveSaved);
 if(nodeId==='snow-touch-qte'){
  G.data.id='approach';G.data.phase='touch';G.data.time=Math.max(0,(G.lengths.approach||6)-.08);
  G.tickStart=performance.now();source('approach',G.data.time);render();return;
 }
 const shot=nodeId==='snow-obs-shelter'?'shelter':'tracks';
 G.data.id=shot;G.data.phase='observe';G.data.clues=G.data.clues.filter(c=>c!==shot);
 G.data.time=Math.max(0,(G.lengths[shot]||6)-.08);source(shot,G.data.time);render();
}
function railState(){if(!G?.data||!G.rail)return;let d=G.data, src=G.liveSaved||d, id=G.replay?.id||d.id, v=G.video;
 G.rail.update({id,time:Math.max(0,G.seek??v.currentTime??0),duration:G.lengths[id]||6,seen:src.seen,path:src.path,playableNodes:railNodes(src),locked:!G.replay&&!G.nodeReview&&['observe','kit','touch'].includes(d.phase),mode:G.replay||G.nodeReview?'replay':d.phase==='film'?'film':d.phase==='kit'?'decision':d.phase==='end'?'film':'interaction',replay:!!(G.replay||G.nodeReview)});}
function railMount(){if(G.rail||!window.CineRail)return;const branches={tracks:['shelter','approach'],shelter:['tracks','approach'],approach:['rescue','retreat']};G.rail=CineRail.mount(G.railHost,{video:G.video,chapters:Object.keys(shots).map(id=>({id,title:shots[id][0],chapter:chapter[shots[id][1]],poster:art(id),checkpoint:id,duration:G.lengths[id]||7,choices:(branches[id]||[]).map(k=>({id:k,label:shots[k][0]}))})),onPlayNode:playNode,onReplay:(id,t)=>replayAt(id,t),onResume:()=>resumeLive(),onRestart:id=>requestRestart(id),onHold:h=>{if(!G)return;G.held=h;if(h)G.video.pause();else playCurrent();}});}
function currentFilm(){return G.replay?.id||(G.screen==='home'||G.screen==='load'?'intro':G.data?.id||'intro');}
function canPlay(){return G&&!G.modal&&!G.held&&!G.paused&&!document.hidden&&(G.replay||G.screen==='home'||G.screen==='play'&&G.data?.phase==='film');}
function playCurrent(){
 const hold=G&&!G.modal&&!document.hidden&&!G.replay&&G.screen==='play'&&['observe','kit','touch'].includes(G.data?.phase);
 if(hold){window.LiveHold?.engage(G.video,G.frame);return;}
 window.LiveHold?.release(G.video);
 if(canPlay()){G.video.playbackRate=G.transportRate||1;const p=G.video.play();if(p)p.catch(()=>{});}else G.video.pause();
}
function afterMeta(){if(!G)return;const v=G.video;G.lengths[currentFilm()]=v.duration||6;const target=Math.max(0,Math.min(G.seek||0,Math.max(0,(v.duration||0)-.02)));G.seek=null;if(Math.abs(target-v.currentTime)>.045)v.currentTime=target;layoutFilm();if(G.screen==='load')return;playCurrent();railState();}
function afterData(){if(!G)return;clearTimeout(loadTimer);G.loading=false;G.failed=false;if(G.screen==='load'){if(G.enterStory){G.enterStory=false;if(G.store.auto)continueState(G.store.auto);else start();return;}G.screen='home';G.video.loop=true;}render();playCurrent();}
function failed(){if(!G)return;clearTimeout(loadTimer);G.loading=false;G.failed=true;window.LiveHold?.release(G.video);G.video.pause();render();}
function source(id,t=0){let v=G.video;window.LiveHold?.release(v);clearTimeout(loadTimer);G.loading=true;G.failed=false;G.seek=t;G.frame.style.setProperty('--poster','url("'+art(id)+'")');v.style.objectPosition=G.screen==='play'?'50% 50%':'64% 50%';v.poster=art(id);v.loop=G.screen==='home'||G.screen==='load';v.muted=G.screen==='home'||G.screen==='load'||!G.prefs.sound;
 if(v.getAttribute('src')!==film(id)){v.src=film(id);v.load();}else if(v.readyState>=2){afterMeta();afterData();return;}else v.load();loadTimer=setTimeout(failed,22000);}
function seekAt(id,t){if(!G)return;G.data.id=id;G.data.time=t;source(id,t);render();}
function enterFilm(id,save=true){G.screen='play';G.replay=null;G.paused=false;G.held=false;G.notice='';G.data.id=id;G.data.phase='film';G.data.time=0;visit(id);if(save)checkpoint(id);source(id);render();}
function continueState(d){G.data=copy(d);if(G.data.phase==='touch')G.tickStart=performance.now();G.screen='play';G.modal=null;G.replay=null;G.paused=false;G.held=false;G.notice='';const t=G.data.time||0;source(G.data.id,t);render();}
function start(){G.store.ch={};G.review=false;G.modal=null;G.data=fresh();enterFilm('intro');}
function showHome(){if(!G)return;if(G.data)persist();G.modal=null;G.replay=null;G.review=false;G.data=null;G.screen='home';G.held=false;G.paused=false;G.notice='';source('intro');render();}
function replayAt(id,time){
 const d=G?.data;
 if(!d)return;
 if(!G.replay&&d.phase==='film'&&!G.loading){
  d.time=G.video.currentTime;
  d.seen[d.id]=Math.max(d.seen[d.id]||0,d.time);
 }
 if(id!==d.id&&!Object.hasOwn(d.seen,id))return;
 if(!G.replay)persist();
 G.replay={id};
 G.paused=false;
 G.held=false;
 source(id,Math.min(time,d.seen[id]||0));
 render();
}
function resumeLive(){if(!G?.data)return;if(G.liveSaved){G.data=copy(G.liveSaved);G.liveSaved=null;}G.nodeReview=null;G.replay=null;G.held=false;G.paused=false;source(G.data.id,G.data.time||0);render();}
function requestRestart(id){if(!G?.store.ch[id])return;G.confirm={id,kind:'checkpoint'};modal('confirm');}
function onTime(){if(!G||!G.data||G.screen!=='play'||G.seek!==null||G.loading||G.video.dataset.liveHold==='1')return;let v=G.video,d=G.data;if(G.replay){let limit=d.seen[G.replay.id]||0;if(v.currentTime>=limit-.05){v.pause();if(v.currentTime>limit+.07)v.currentTime=limit;}}else if(d.phase==='film'){d.time=v.currentTime;d.seen[d.id]=Math.max(d.seen[d.id]||0,d.time);if(performance.now()-stamp>900){persist();stamp=performance.now();}}railState();}
function ended(){if(!G||G.replay||G.modal||G.screen!=='play'||G.data.phase!=='film'||G.video.dataset.liveHold==='1')return;const d=G.data;d.time=G.video.duration;d.seen[d.id]=d.time;
 if(d.id==='intro'){enterFilm('tracks');return;}if(d.id==='tracks'||d.id==='shelter'){d.phase='observe';G.notice='';G.data.time=Math.max(0,d.time-.08);}
 else if(d.id==='approach'){d.phase='touch';G.tickStart=performance.now();}else d.phase='end';checkpoint(d.id+'-choice');persist();render();playCurrent();}
function examine(key){if(G.data.id!==key||G.data.phase!=='observe')return;let d=G.data;if(!d.clues.includes(key)){d.clues.push(key);d.trust++;}G.notice=observation[key].answer;persist();render();}
function pickKit(k){const d=G.data;d.kit=k;d.tries=0;G.notice='';enterFilm('approach');}
function pickResult(){const d=G.data;const phase=performance.now()-G.tickStart;const period=G.prefs.slow?3400:2400;const val=1-Math.abs((phase/period%1)*2-1);const tol=(d.kit==='cloth'?.16:.11)+(d.clues.includes('shelter')?.035:0);const ok=Math.abs(val-.65)<=tol;if(G.prefs.haptic)navigator.vibrate?.(ok?30:[30,40,30]);if(G.nodeReview){window.Theater?.toast?.(ok?'时机命中 · 已回到当前进度':'时机偏急 · 已回到当前进度');resumeLive();return;}d.tries++;d.outcome=ok?(d.trust>=2&&d.kit==='cloth'?'bond':'kin'):'flight';if(!G.review)G.store.outcomes[d.outcome]=true;enterFilm(ok?'rescue':'retreat');}
function modal(m){G.modal=m;G.video.pause();render();}function closeModal(){G.modal=null;if(G.data?.phase==='touch')G.tickStart=performance.now();render();playCurrent();}
function hidden(){if(!G)return;if(document.hidden){persist();G.video.pause();}else playCurrent();}
function marker(){const o=observation[G.data.id];const found=G.data.clues.includes(G.data.id);return btn('scan-'+G.data.id,'<i>'+icon(found?'check':'eye')+'</i><span>'+o.object+'</span>','cg-hot','style="left:'+(o.x*100)+'%;top:'+(o.y*100)+'%" aria-label="观察'+o.object+'"');}
function menuHome(){let auto=G.store.auto;return '<div class="cg-home"><div class="cg-home-head"><small>交互式电影</small><h1>雪线寻踪</h1><div class="cg-rule"></div></div><nav aria-label="游戏开场">'+btn(auto?'resume':'start',auto?'继续旅程':'开始旅程','cg-lead')+btn('slots','存档槽')+btn('chapters','章节选择')+btn('settings','设置')+btn('exit','退出影游')+'</nav></div>';}
function top(){return '<header class="cg-top">'+btn('exit',icon('exit'),'cg-icon','aria-label="退出影游"')+btn('menu',icon('menu'),'cg-icon','aria-label="游戏菜单"')+'</header>';}
function filmUI(){let d=G.data;const lines={intro:'她越过雪线，寻找记忆里的幼龙。',tracks:'风声盖住了远处的脚步。',shelter:'有些细节，只有停下来才能看清。',approach:'再走一步，它就会看见你。',rescue:'它认出了那个熟悉的身影。',retreat:'你停下了脚步。'};return (G.prefs.sub?'<p class="cg-subtitle">'+lines[d.id]+'</p>':'');}
function gameplay(){let d=G.data;if(G.replay)return '<aside class="cg-replaying">镜头回看 '+btn('resume-live','回到现场','cg-text')+'</aside>';if(d.phase==='film')return filmUI();if(d.phase==='observe'){let cur=d.id,alt=cur==='tracks'?'shelter':'tracks';return '<div class="cg-inspect"></div><div class="cg-lower"><p class="cg-eyebrow">调查现场　'+d.clues.length+' / 2</p><h2>'+shots[cur][0]+'</h2><p>'+(G.notice||'点画面中的标记，查看这个镜头留下的线索。')+'</p><div class="cg-actions">'+btn('camera-'+alt,'切到'+observation[alt].view,'cg-minor')+(d.clues.length?main('to-kit','准备靠近'):'')+'</div></div>';}
 if(d.phase==='kit')return '<div class="cg-lower"><p class="cg-eyebrow">'+d.clues.length+' 条观察记录</p><h2>带什么靠近它？</h2><p>空出一只手。它会留意你带来的东西。</p><div class="cg-tools">'+btn('kit-cloth','<strong>柔软布带</strong><small>包扎与安抚</small>')+btn('kit-staff','<strong>旅行杖</strong><small>留出安全距离</small>')+'</div></div>';
 if(d.phase==='touch')return '<div class="cg-lower"><p class="cg-eyebrow">'+(d.kit==='cloth'?'手持布带':'拄着旅行杖')+'</p><h2>等它接近</h2><p>呼吸环合进亮圈时，轻按伸手。</p><button type="button" class="cg-breath" data-cg="reach" aria-label="在呼吸平稳时伸手"><i></i><b>伸手</b></button></div>';
 const ending=endText[d.outcome]||endText.flight;return storyEnding(ending[0],'cg',[['retry','回到伸手前'],['home','回到开场']]);}
function listrow(k,t,s,off=false){return btn(k,'<span><strong>'+t+'</strong><small>'+s+'</small></span>'+icon('arrow'),'cg-listrow',off?'disabled':'');}
function sheets(){let m=G.modal,body='';if(m==='menu'){body='<h2>旅程手册</h2>'+listrow('close','继续游戏','')+listrow('slots','存档槽','自动记录与两个手动存档')+listrow('chapters','章节选择','')+listrow('settings','设置','')+listrow('home','回到开场','');}
 if(m==='slots'){body='<h2>存档槽</h2>'+listrow('resume','自动存档',phaseName(G.store.auto),!G.store.auto);for(let i=0;i<2;i++){let s=G.store.slots[i];body+='<div class="cg-slot">'+listrow('read-'+i,'存档 '+(i+1),phaseName(s),!s)+(G.data?btn('write-'+i,'写入','cg-small'):'')+'</div>';}if(G.store.auto){body+=listrow('new','重新开始','替换自动存档，保留手动存档');}}
 if(m==='chapters'){body='<h2>章节选择</h2>'+['intro','tracks','approach',G.store.ch['rescue']?'rescue':'retreat'].map((id,i)=>{let ok=G.store.ch[id];return listrow('visit-'+id,'第'+['一','二','三','四'][i]+'章　'+(ok?chapter[i]:'未探索'),ok?'从章节起点回访':'',!ok);}).join('');}
 if(m==='confirm'){const action=G.confirm?.kind;body='<h2>'+(action==='write'?'覆盖这份手动存档？':action==='read'?'读取手动存档？':action==='checkpoint'?'重开这个检查点？':'重新开始旅程？')+'</h2><p>'+(action==='write'?'当前位置将写入这个栏位。':action==='read'?'读档后将从该位置继续，并更新自动存档。':'确认后自动存档将从此处继续。')+'</p>'+main('confirm','确认')+btn('close','取消','cg-minor');}
 if(m==='settings'){const toggle=(k,label,on,off)=>'<div class="cg-setting"><span>'+label+'</span>'+btn('pref-'+k,G.prefs[k]?on:off,'cg-small')+'</div>';body='<h2>设置</h2><game-choice-side></game-choice-side>'+toggle('sound','原电影声音','开启','静音')+toggle('sub','剧情字幕','开启','关闭')+toggle('slow','时机判定','舒缓','标准')+toggle('haptic','触感','开启','关闭')+'<p>画质固定 · 可横屏游玩</p>'+btn('forget','删除观看记忆-测试','cg-minor');}
 return '<div class="cg-backdrop"><div class="cg-sheet" role="dialog" aria-modal="true">'+btn('close',icon('back')+'返回','cg-back')+body+'</div></div>';}
function rhythm(now){if(!G||G.data?.phase!=='touch'||G.modal||G.replay)return;const period=G.prefs.slow?3400:2400;const val=1-Math.abs((((now-G.tickStart)/period)%1)*2-1);const el=G.controls.querySelector('.cg-breath');if(!el)return;el.style.setProperty('--radius',String(.56+val*.68));el.dataset.ready=String(Math.abs(val-.65)<=((G.data.kit==='cloth'?.16:.11)+(G.data.clues.includes('shelter')?.035:0)));frame=requestAnimationFrame(rhythm);}
function render(){if(!G)return;cancelAnimationFrame(frame);const play=G.screen==='play';const videoStage=play&&G.data?G.data.phase:'home';G.frame.dataset.state=G.screen;G.frame.dataset.phase=G.replay?'replay':videoStage;G.frame.dataset.scene=currentFilm();G.frame.style.setProperty('--inspect-art','url("'+art(currentFilm())+'")');G.railHost.hidden=!play||!!G.modal;G.marks.replaceChildren();layoutFilm();
 if(G.screen==='load'||G.failed){G.controls.innerHTML='<div class="cg-loading"><small>交互式电影</small><h1>雪线寻踪</h1><p>'+(G.failed?'镜头载入失败，连接恢复后可重试。':'正在载入电影镜头…')+'</p>'+(G.failed?main('reload','重试'):'')+btn('exit','退出','cg-minor')+'</div>';return;}
 let html=play?top()+'<p class="cg-section">'+(G.review?'章节回访 · ':'')+chapter[shots[G.data.id][1]]+'</p>'+gameplay():menuHome();if(G.modal)html+=sheets();G.controls.innerHTML=html;
 if(play&&G.data.phase==='observe'&&!G.replay&&!G.modal){G.marks.innerHTML=marker();layoutFilm();}if(play&&G.data.phase==='touch'&&!G.modal&&!G.replay)frame=requestAnimationFrame(rhythm);if(play){railMount();railState();}if(G.loading&&play&&!G.failed){const n=document.createElement('div');n.className='cg-buffer';n.textContent='载入镜头…';G.controls.append(n);}G.transport?.update();}
function layoutFilm(){if(!G)return;const v=G.video,box=G.media.getBoundingClientRect(),rw=box.width,rh=box.height;if(!rw||!rh)return;const vw=v.videoWidth||1280,vh=v.videoHeight||544,scale=Math.max(rw/vw,rh/vh),w=vw*scale,h=vh*scale;const portrait=G.frame.clientWidth<G.frame.clientHeight;const focus={tracks:.19,shelter:.56,approach:.57,intro:.51,rescue:.52,retreat:.53};const cx=G.screen==='play'?(portrait?focus[currentFilm()]??.5:.5):.64;G.media.style.setProperty('--framing',(cx*100)+'%');v.style.objectPosition=(cx*100)+'% 50%';G.marks.style.width=w+'px';G.marks.style.height=h+'px';G.marks.style.left=((rw-w)*cx)+'px';G.marks.style.top=((rh-h)/2)+'px';}
function confirm(){let {kind,id}=G.confirm||{};G.confirm=null;G.modal=null;if(kind==='new'){start();return;}if(kind==='write'){G.store.slots[id]=copy(G.data);put(dbkey,G.store);modal('slots');return;}if(kind==='checkpoint'){G.review=false;continueState(G.store.ch[id]);persist();return;}if(kind==='read'){G.review=false;continueState(G.store.slots[id]);persist();}}
function action(e){let b=e.target.closest('[data-cg]');if(!b||b.disabled||!G)return;const k=b.dataset.cg;if(k==='exit'){let cb=G.onExit;leave();cb?.();return;}if(k==='reload'){source(currentFilm(),G.data?.time||0);return;}if(k==='start'){start();return;}if(k==='resume'){G.review=false;continueState(G.store.auto);return;}if(k==='home'){if(G.onHome)G.onHome();else showHome();return;}if(k==='close'){closeModal();return;}if(k==='confirm'){confirm();return;}if(k==='new'){G.confirm={kind:'new'};modal('confirm');return;}if(['slots','settings','chapters','menu'].includes(k)){modal(k);return;}
 if(k==='forget'){G.onDeleteMemory(dbkey);return;}
 if(k.startsWith('pref-')){let id=k.slice(5);G.prefs[id]=!G.prefs[id];put(prefskey,G.prefs);G.video.muted=G.screen!=='play'||!G.prefs.sound;render();return;}
 if(k.startsWith('write-')||k.startsWith('read-')){let [type,id]=k.split('-');if(type==='write'&&!G.store.slots[id]){G.store.slots[id]=copy(G.data);put(dbkey,G.store);render();return;}G.confirm={kind:type,id};modal('confirm');return;}
 if(k.startsWith('visit-')){let cp=G.store.ch[k.slice(6)];if(cp){G.review=true;continueState(cp);}return;}if(k==='resume-live'){resumeLive();return;}if(!G.data)return;
 if(k==='pause'){G.paused=!G.paused;playCurrent();render();return;}if(k.startsWith('scan-')){examine(k.slice(5));return;}if(k.startsWith('camera-')){let id=k.slice(7);G.notice='';if(G.data.seen[id]){G.data.id=id;G.data.phase='observe';seekAt(id,Math.max(0,(G.data.seen[id]||0)-.08));}else enterFilm(id);return;}
 if(k==='to-kit'){if(G.nodeReview){resumeLive();return;}G.data.phase='kit';G.notice='';persist();render();return;}if(k.startsWith('kit-')){pickKit(k.slice(4));return;}if(k==='reach'){pickResult();return;}if(k==='retry'){requestRestart('approach-choice');return;}}
function keydown(e){if(e.key!=='Escape'||!G)return;e.stopPropagation();if(G.modal)closeModal();else if(G.screen==='play')modal('menu');}
function leave(){if(!G)return;const old=G;persist();G=null;runId++;clearTimeout(loadTimer);cancelAnimationFrame(frame);old.rail?.destroy();old.transport?.destroy();old.resize?.disconnect();document.removeEventListener('visibilitychange',hidden);old.root.removeEventListener('click',action);old.root.removeEventListener('keydown',keydown);old.video.pause();old.video.removeAttribute('src');old.video.load();old.root.replaceChildren();}
function open(root,opt={}){leave();const seq=++runId;root.innerHTML='<section class="cg-game" aria-label="雪线寻踪"><div class="cg-media"><video disablepictureinpicture muted playsinline preload="auto"></video><div class="cg-still"></div><div class="cg-marks"></div></div><div class="cg-tint"></div><div class="cg-controls"></div><div class="cg-railhost"></div></section>';const frame=root.firstElementChild,video=frame.querySelector('video');
 G={root,frame,video,media:frame.querySelector('.cg-media'),marks:frame.querySelector('.cg-marks'),controls:frame.querySelector('.cg-controls'),railHost:frame.querySelector('.cg-railhost'),screen:'load',data:null,store:read(dbkey,{auto:null,ch:{},slots:[null,null],outcomes:{}}),prefs:read(prefskey,{sound:false,sub:true,slow:false,haptic:true}),lengths:{},focusAt:{tracks:1.6,shelter:1.5},held:false,paused:false,transportRate:1,enterStory:opt.enterStory,onHome:opt.onHome,onExit:opt.onExit,onDeleteMemory:opt.onDeleteMemory,seek:0,loading:true,review:false,notice:''};
 G.transport=window.GameTransport?.mount(G.frame,{canControl:()=>!!G&&G.screen==='play'&&!G.modal&&(!!G.replay||G.data?.phase==='film'),isPaused:()=>!!G?.paused,onClosePanel:()=>G?.rail?.closeTree(),onTapPause:()=>{if(!G)return;G.paused=!G.paused;playCurrent();render();},onHoldStart:()=>{if(!G)return;G.paused=false;playCurrent();render();},onRate:rate=>{if(!G)return;G.transportRate=rate;G.video.playbackRate=rate;if(!G.paused)playCurrent();}});
 for(const [event,fn] of [['loadedmetadata',afterMeta],['loadeddata',afterData],['canplay',()=>{if(G.loading)afterData();}],['error',failed],['ended',ended],['timeupdate',onTime]])video.addEventListener(event,()=>{if(seq===runId)fn();});G.resize=new ResizeObserver(layoutFilm);G.resize.observe(G.media);root.addEventListener('click',action);root.addEventListener('keydown',keydown);document.addEventListener('visibilitychange',hidden);source('intro');render();}
window.CinemaGame=Object.freeze({open,leave});
})();

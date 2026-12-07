/* Three original short interactive films. No external resources or services. */
(()=>{'use strict';
const catalog={echo:{title:'回声矿井',genre:'地层声学 · 轨道解谜',opening:'末班矿车断了联系。把耳朵贴近岩层，找出它经过的岔口。',chapter:['听见地层','道岔深处','矿灯重现','塌方尽头'],text:['黑暗里传来三次敲击。矿车就在下面。','三条轨道通向同一架升降机。','道岔依次扣紧，矿车的灯从隧道深处升起。','空洞吃掉了回声。矿车停在封闭的盲道。'],ending:['矿灯重现','误入盲道']},orbit:{title:'远星校时',genre:'空间观测 · 信标校准',opening:'远星探测器即将越过晨昏线。校准天线，再捕捉一束返航脉冲。',chapter:['晨昏交界','光窗过境','同步完成','错过窗口'],text:['太阳风推偏了天线。远星正在缓慢失去地球时间。','光窗只在行星翻过晨昏线时开启。','两地的时钟同时跳过一秒。探测器重新进入航线。','脉冲擦过接收阵列。这一圈没有留下时间基准。'],ending:['远星同秒','沉默的一圈']},tide:{title:'潮汐标本',genre:'潮池观察 · 野外记录',opening:'落潮留下一小片海。在下一道浪到来前，替海岸档案完成一次采样。',chapter:['退潮之后','潮池手记','留在潮池','扰动记录'],text:['潮池很浅。石缝里有呼吸，也有海水留下的空壳。','潮水快回来了。把记录和样本装进同一个编号。','照片和水样归档，潮池里的小生命仍在原处。','这只活体离开了栖息地，原位调查失去了参照。'],ending:['完整的潮池','中断的观察']}};
const ids=['intro','mid','good','bad'],asset=(work,part,ext)=>'media/anthology/'+work+'-'+part+'.'+ext,copy=o=>JSON.parse(JSON.stringify(o));
const sign={back:'‹',exit:'↩',menu:'☰'},b=(id,t,c='',attrs='')=>'<button type="button" class="an-button '+c+'" data-an="'+id+'" '+attrs+'>'+t+'</button>';
const action=(id,t)=>b(id,t,'an-primary'),p=t=>'<p class="an-copy">'+t+'</p>',h=t=>'<h2>'+t+'</h2>',small=t=>'<small class="an-kicker">'+t+'</small>';
let g=null,token=0,raf=0,timer=0,audio=null;
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f;}catch{return f;}};
function store(){if(!g||g.review)return;try{localStorage.setItem(g.key,JSON.stringify(g.book));}catch{}}
function persist(){if(!g?.d||g.replay||g.review||g.nodeReview)return;g.book.auto=copy(g.d);store();}
function initial(){return {phase:'film',clip:'intro',time:0,path:['intro'],seen:{},heard:[],order:[],angle:0,aligned:false,species:[],idguess:'',sample:'',flash:'',outcome:null};}
const gameMeta={
 echo:{first:['敲击岩层 · 解谜','声学解谜'],second:['道岔调度 · 解谜','轨道解谜']},
 orbit:{first:['天线校准 · 互动','视角校准'],second:['光窗曝光 · QTE','时机 QTE']},
 tide:{first:['潮池观察 · 互动','场景探索'],second:['标本封存 · 互动','采样判定']}
};
function tone(hz,duration){if(!g.prefs.sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});let o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.type='sine';o.frequency.value=hz;v.gain.setValueAtTime(.0002,t);v.gain.exponentialRampToValueAtTime(.09,t+.012);v.gain.exponentialRampToValueAtTime(.0002,t+duration);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+duration+.02);}catch{}}
function film(id,t=0){
 if(!g)return;
 const v=g.v,poster=asset(g.id,id,'jpg'),source=window.MediaVault.url(asset(g.id,id,'mp4'));
 window.LiveHold?.release(v);clearTimeout(timer);g.error=false;g.loading=true;g.seek=t;
 g.frame.style.setProperty('--scene','url("'+poster+'")');v.poster=poster;
 v.muted=!g.prefs.sound||g.screen!=='play';v.loop=false;g.activeClip=id;
 if(v.getAttribute('src')!==source){v.src=source;v.load();}
 else if(v.readyState>=2){meta();ready();return;}
 else v.load();
 timer=setTimeout(fail,18000);
}
function meta(){if(!g)return;let t=Math.max(0,Math.min(g.seek||0,Math.max(0,g.v.duration-.035)));if(Math.abs(g.v.currentTime-t)>.045)g.v.currentTime=t;if(Number.isFinite(g.v.duration))g.lens[g.activeClip]=g.v.duration;}
function ready(){if(!g)return;clearTimeout(timer);g.error=false;g.loading=false;if(g.screen==='loading'){if(g.enterStory){g.enterStory=false;if(g.book.auto){restore(g.book.auto);return;}g.d=initial();g.screen='play';jump('intro');return;}g.screen='home';}render();play();}
function fail(){if(!g)return;clearTimeout(timer);g.loading=false;g.error=true;window.LiveHold?.release(g.v);g.v.pause();render();}
function play(){if(!g)return;const hold=g.screen==='play'&&!g.sheet&&!g.error&&!document.hidden&&!g.replay&&['first','second'].includes(g.d?.phase);if(hold){window.LiveHold?.engage(g.v,g.frame);return;}window.LiveHold?.release(g.v);const allow=g.screen==='play'&&!g.sheet&&!g.hold&&!g.paused&&!g.error&&!document.hidden&&(g.replay||g.d.phase==='film');if(allow)g.v.play().catch(()=>{});else g.v.pause();}
function mark(id){if(!g.d.path.includes(id))g.d.path.push(id);if(!g.review&&!g.nodeReview)g.book.points[id]=copy(g.d);persist();}
function jump(id){if(g.nodeReview){window.Theater?.toast?.('玩法完成 · 已回到当前进度');resumeLive();return;}g.d.phase='film';g.d.clip=id;g.d.time=0;g.d.flash='';g.replay=null;g.paused=false;g.hold=false;mark(id);film(id);render();}
function finish(ok){if(g.nodeReview){window.Theater?.toast?.(ok?'操作成功 · 已回到当前进度':'操作结束 · 已回到当前进度');resumeLive();return;}g.d.outcome=ok?'good':'bad';jump(g.d.outcome);}
function afterFilm(){if(!g||g.screen!=='play'||g.sheet||g.replay||g.d.phase!=='film'||g.v.dataset.liveHold==='1')return;let d=g.d;d.time=g.v.duration;d.seen[d.clip]=d.time;d.phase=d.clip==='intro'?'first':d.clip==='mid'?'second':'end';if(d.phase==='second'){g.clock=performance.now();if(!g.review)g.book.points.puzzle=copy(d);}persist();render();play();}
function tick(){if(!g||g.screen!=='play'||g.loading||!g.d||g.v.dataset.liveHold==='1')return;let d=g.d;if(g.replay){const cap=d.seen[g.replay]||0;if(g.v.currentTime>=cap-.025){g.v.pause();if(g.v.currentTime>cap+.05)g.v.currentTime=cap;}}else if(d.phase==='film'){d.time=g.v.currentTime;d.seen[d.clip]=Math.max(d.seen[d.clip]||0,d.time);if(Date.now()-g.wrote>900){g.wrote=Date.now();persist();}}updateRail();}
function railNodes(d){
 const meta=gameMeta[g.id];if(!meta)return [];
 const nodes=[];
 if(d.path.includes('mid')||d.phase==='first'||d.phase==='second'||d.phase==='end'||(d.seen.intro||0)>=(g.lens.intro||5)-.2){
  nodes.push({after:'intro',id:'an-first',title:meta.first[0],tag:meta.first[1],poster:asset(g.id,'intro','jpg')});
 }
 if(d.phase==='second'||d.phase==='end'||d.outcome){
  nodes.push({after:'mid',id:'an-second',title:meta.second[0],tag:meta.second[1],poster:asset(g.id,'mid','jpg')});
 }
 return nodes;
}
function playNode(nodeId){
 if(!g?.d)return;
 if(!g.nodeReview)g.liveBackup=copy(g.d);
 g.nodeReview=nodeId;g.replay=null;g.paused=false;g.hold=false;
 g.d=copy(g.liveBackup);
 if(nodeId==='an-first'){
  g.d.clip='intro';g.d.phase='first';g.d.heard=[];g.d.angle=0;g.d.species=[];g.d.flash='';
  film('intro',Math.max(0,(g.lens.intro||5)-.08));
 }else{
  g.d.clip='mid';g.d.phase='second';g.d.order=[];g.d.sample='';g.d.flash='';g.clock=performance.now();
  film('mid',Math.max(0,(g.lens.mid||5)-.08));
 }
 render();
}
function updateRail(){if(!g?.d||g.screen!=='play')return;if(!g.rail&&window.CineRail){g.rail=CineRail.mount(g.railHost,{video:g.v,chapters:ids.map((id,i)=>({id,title:g.spec.chapter[i],chapter:i<2?'第'+['一','二'][i]+'章':'结局',poster:asset(g.id,id,'jpg'),duration:5,checkpoint:id,choices:id==='intro'&&g.id==='echo'?[{id:'mid',label:g.spec.chapter[1]},{id:'bad',label:g.spec.chapter[3]}]:id==='mid'?[{id:'good',label:g.spec.chapter[2]},{id:'bad',label:g.spec.chapter[3]}]:[]})),onPlayNode:playNode,onReplay:replayAt,onResume:resumeLive,onRestart:id=>confirmPoint(id),onHold:hold=>{g.hold=hold;play();}});}const d=g.d,src=g.liveBackup||d;g.rail?.update({id:g.replay||d.clip,time:g.loading?g.seek:g.v.currentTime,duration:g.lens[g.activeClip]||5,seen:src.seen,path:src.path,playableNodes:railNodes(src),locked:!g.replay&&!g.nodeReview&&['first','second'].includes(d.phase),mode:g.replay||g.nodeReview?'replay':(d.phase==='film'||d.phase==='end')?'film':'interaction',replay:!!(g.replay||g.nodeReview)});}
function replayAt(id,time){
 const d=g.d;
 if(!g.replay&&!g.nodeReview&&d.phase==='film'&&g.activeClip===d.clip&&!g.loading){
  d.time=g.v.currentTime;
  d.seen[d.clip]=Math.max(d.seen[d.clip]||0,d.time);
 }
 if(g.liveBackup){g.d=copy(g.liveBackup);g.liveBackup=null;}
 g.nodeReview=null;
 if(id!==g.d.clip&&!Object.hasOwn(g.d.seen,id))return;
 persist();
 g.replay=id;
 g.paused=false;
 film(id,Math.min(time,g.d.seen[id]||0));
 render();
}
function resumeLive(){if(g.liveBackup){g.d=copy(g.liveBackup);g.liveBackup=null;}g.nodeReview=null;g.replay=null;g.hold=false;g.paused=false;film(g.d.clip,g.d.time);render();}
function restore(d,review=false){g.d=copy(d);g.screen='play';g.review=review;g.replay=null;g.sheet=null;g.hold=false;g.paused=false;g.clock=performance.now();film(g.d.clip,g.d.time);render();}
function confirmPoint(id){if(!g.book.points[id])return;g.confirm=id;g.sheet='confirm';play();render();}
function signalLevel(){const t=((performance.now()-g.clock)/(g.prefs.slow?3600:2500))%1;return 1-Math.abs(2*t-1);}
function animateSignal(){if(!g||g.sheet||g.id!=='orbit'||g.d?.phase!=='second'||g.replay)return;const a=g.controls.querySelector('.an-pulse');if(a){const n=signalLevel();a.style.setProperty('--pos',(n*100)+'%');a.dataset.lit=String(n>=.58&&n<=.78);}raf=requestAnimationFrame(animateSignal);}
const echoes=[['左壁','短 · 长',170],['顶层','短 · 短',320],['右壁','长 · 短 · 短',490]];
function wave(note){return '<div class="an-wave" aria-hidden="true">'+note.split(' · ').map(v=>'<i class="'+(v==='长'?'long':'')+'"></i>').join('')+'</div>';}
function echoView(d){if(d.phase==='first')return small('勘探笔记　'+d.heard.length+' / 3')+h('敲击岩层')+p('分别敲击三处岩壁。末班车留下的呼叫是「长、短、短」。')+'<div class="an-rocks">'+echoes.map(([name,n],i)=>b('listen-'+i,'<strong>'+name+'</strong>'+((d.heard.includes(i))?wave(n):'<small>轻敲</small>'))).join('')+'</div>'+p(d.flash||'敲击后会留下可读的回声记录。')+(d.heard.length===3?'<div class="an-picks">'+[0,1,2].map((i)=>b('trace-'+i,'追踪'+echoes[i][0])).join('')+'</div>':'');return small('道岔调度')+h('安排矿车路线')+p('先经过泵房，再穿竖井，最后到提升台。依次点入三段轨道。')+'<div class="an-route">'+(d.order.length?d.order.map(i=>['提升台','泵房','竖井'][i]).join(' → '):'尚未铺设')+'</div><div class="an-picks">'+['提升台','泵房','竖井'].map((t,i)=>b('track-'+i,t,'',d.order.includes(i)?'disabled':'')).join('')+'</div><div class="an-actions">'+b('erase','撤回一段','an-quiet',d.order.length?'':'disabled')+b('launch','放行矿车','an-primary',d.order.length===3?'':'disabled')+'</div>';}
function orbitView(d){if(d.phase==='first')return small('远星测定')+h('转动接收阵列')+p('把天线的长指针转到北偏东 60°，与金色基准线重合。')+'<div class="an-orbit-knob" style="--rot:'+d.angle+'deg"><i></i><b></b><em>'+d.angle+'°</em></div><div class="an-picks">'+b('ccw','逆转 30°')+b('cw','顺转 30°')+action('align','锁定')+'</div>'+p(d.flash||'每次转动 30°。');return small('脉冲观测')+h('捕捉光窗')+p('追踪光点的移动。它穿入浅色观测区时触发曝光。')+'<div class="an-pulse"><i></i><b></b></div>'+action('expose','曝光并校时');}
const fauna=[['海星','画面中部的橙色个体长着五条腕。'],['海胆','岩边的深色圆球覆盖着细长的棘。']];
function tideView(d){if(d.phase==='first')return small('潮池观察　'+d.species.length+' / 2')+h('近看潮池')+p(d.flash||'点画面中的两个位置，记录它们各自的形态。')+(d.species.length===2?'<div class="an-question">哪一种个体长着五条腕？</div><div class="an-picks">'+b('ident-0','海星')+b('ident-1','海胆')+'</div>':'');return small('海岸档案')+h('装入样本袋')+p('任务要求“保留原位的活体，带回周围水样”。先选择采样物，再封存。')+'<div class="an-picks">'+[['water','一管潮水'],['star','橙色海星'],['urchin','带棘海胆']].map(([k,t])=>b('sample-'+k,t,d.sample===k?'selected':'','aria-pressed="'+(d.sample===k)+'"')).join('')+'</div>'+b('seal','封存样本','an-primary',d.sample?'':'disabled');}
function actPuzzle(k){const d=g.d;if(g.id==='echo'){if(k.startsWith('listen-')){let i=+k.slice(7);if(!d.heard.includes(i))d.heard.push(i);d.flash=echoes[i][0]+'回声：'+echoes[i][1]+'。';const sess=token;echoes[i][1].split(' · ').forEach((v,j)=>setTimeout(()=>{if(g&&token===sess)tone(echoes[i][2],v==='长'?.30:.09);},j*350));}else if(k.startsWith('trace-')){if(k==='trace-2')jump('mid');else finish(false);return;}else if(k.startsWith('track-')){let i=+k.slice(6);if(!d.order.includes(i))d.order.push(i);}else if(k==='erase'){d.order.pop();}else if(k==='launch'){finish(d.order.join()==='1,2,0');return;}}
 if(g.id==='orbit'){if(k==='cw'||k==='ccw'){d.angle=(360+d.angle+(k==='cw'?30:-30))%360;d.flash='';tone(300+d.angle,.08);}else if(k==='align'){if(d.angle===60){d.aligned=true;jump('mid');return;}d.flash='视轴尚未重合。读数 '+d.angle+'°，目标 60°。';}else if(k==='expose'){let n=signalLevel();finish(n>=.58&&n<=.78);return;}}
 if(g.id==='tide'){if(k.startsWith('look-')){let i=+k.slice(5);if(!d.species.includes(i))d.species.push(i);d.flash=fauna[i][1];}else if(k.startsWith('ident-')){if(k==='ident-0'){jump('mid');return;}d.flash='海胆的特征是棘。再观察橙色个体。';}else if(k.startsWith('sample-'))d.sample=k.slice(7);else if(k==='seal'){finish(d.sample==='water');return;}}
 persist();render();}
function sheetHTML(){const s=g.sheet;let body='';if(s==='menu')body=h('旅程菜单')+b('close','继续游戏')+b('chapters','章节记录')+b('settings','设置')+b('home','返回开场');if(s==='settings')body=h('设置')+'<game-choice-side></game-choice-side>'+b('sound','声音　'+(g.prefs.sound?'开':'关'))+b('slow','光窗速度　'+(g.prefs.slow?'舒缓':'标准'),' ',g.id==='orbit'?'':'hidden')+b('forget','删除观看记忆-测试');if(s==='chapters')body=h('章节记录')+ids.map((id,i)=>b('visit-'+id,g.book.points[id]?g.spec.chapter[i]:'未探索章节','',g.book.points[id]?'':'disabled')).join('')+p('回访保留原进度。');if(s==='confirm')body=h(g.confirm==='new'?'重新开始？':'回到这个检查点？')+p('确认后将从此处继续自动存档。')+action('confirm','确认')+b('close','取消');return '<div class="an-cover"><section class="an-sheet" role="dialog">'+b('close','‹ 返回','an-back')+body+'</section></div>';}
function render(){if(!g)return;cancelAnimationFrame(raf);let d=g.d,s=g.screen,html='';g.frame.dataset.view=s;g.frame.dataset.phase=d?.phase||'';g.railHost.hidden=s!=='play'||!!g.sheet;g.img.style.backgroundImage='url("'+asset(g.id,s==='home'||s==='loading'?'poster':g.activeClip,'jpg')+'")';if(s==='loading'||g.error){html='<section class="an-home">'+small(g.spec.genre)+'<h1>'+g.spec.title+'</h1>'+p(g.error?'镜头加载失败。检查连接后重试。':'正在载入开场镜头…')+(g.error?action('retry-load','重新加载'):'')+b('exit','退出')+'</section>';}
 else if(s==='home'){html='<section class="an-home">'+small(g.spec.genre)+'<h1>'+g.spec.title+'</h1>'+p(g.spec.opening)+action(g.book.auto?'continue':'start',g.book.auto?'继续游戏':'开始游戏')+'<div class="an-links">'+b('chapters','章节')+b('settings','设置')+(g.book.auto?b('new','重新开始'):'')+b('exit','退出')+'</div></section>';}
 else{html='<div class="an-toolbar">'+b('exit',sign.exit,'','aria-label="退出影游"')+b('menu',sign.menu,'','aria-label="游戏菜单"')+'</div>';if(d.phase==='film'&&!g.replay)html+='<p class="an-sub">'+g.spec.text[ids.indexOf(d.clip)]+'</p>';else if(!g.replay&&d.phase==='end'){html+=storyEnding(g.spec.ending[d.outcome==='good'?0:1],'an',[['retry-puzzle','返回上个操作'],['home','返回开场']]);}else if(!g.replay){let panel=g.id==='echo'?echoView(d):g.id==='orbit'?orbitView(d):tideView(d);html+='<section class="an-panel">'+panel+'</section>';if(g.id==='tide'&&d.phase==='first')html+='<div class="an-spots">'+[0,1].map(i=>b('look-'+i,(d.species.includes(i)?'✓ '+fauna[i][0]:'◎ 观察'),'an-spot spot-'+i)).join('')+'</div>';}}
 if(g.sheet)html+=sheetHTML();g.controls.innerHTML=html;if(s==='play'){updateRail();g.transport?.update();if(g.id==='orbit'&&d.phase==='second'&&!g.sheet&&!g.replay)animateSignal();}else g.transport?.update();}
function doAction(e){let el=e.target.closest('[data-an]');if(!g||!el||el.disabled)return;let k=el.dataset.an;if(k==='forget'){g.onDeleteMemory(g.key);return;}if(k==='exit'){let cb=g.onExit;leave();cb?.();return;}if(k==='retry-load'){film(g.activeClip,g.d?.time||0);render();return;}if(['menu','settings','chapters'].includes(k)){g.sheet=k;play();render();return;}if(k==='close'){g.sheet=null;render();play();return;}if(k==='sound'||k==='slow'){g.prefs[k]=!g.prefs[k];g.v.muted=!g.prefs.sound;try{localStorage.setItem(g.key+':prefs',JSON.stringify(g.prefs));}catch{}render();return;}if(k==='home'){if(g.onHome){g.onHome();return;}persist();g.screen='home';g.sheet=null;g.review=false;g.replay=null;g.v.pause();render();return;}if(k==='start'){g.review=false;g.d=initial();g.sheet=null;g.book.points={};g.screen='play';jump('intro');return;}if(k==='continue'){restore(g.book.auto);return;}if(k==='new'){g.confirm='new';g.sheet='confirm';render();return;}if(k==='confirm'){if(g.confirm==='new'){g.d=initial();g.screen='play';g.book.points={};g.sheet=null;g.review=false;jump('intro');}else{restore(g.book.points[g.confirm]);persist();}return;}if(k.startsWith('visit-')){const pt=g.book.points[k.slice(6)];if(pt)restore(pt,true);return;}if(k==='resume-live'){resumeLive();return;}if(k==='retry-puzzle'){const id=g.book.points.puzzle?'puzzle':'intro';confirmPoint(id);return;}if(g.d&&!g.sheet&&!g.replay)actPuzzle(k);}
function leave(){if(!g)return;persist();let o=g;g=null;token++;cancelAnimationFrame(raf);clearTimeout(timer);o.transport?.destroy();o.rail?.destroy();o.root.removeEventListener('click',doAction);document.removeEventListener('visibilitychange',o.visibility);o.v.pause();o.v.removeAttribute('src');o.v.load();o.root.replaceChildren();}
function open(id,root,opt={}){if(!catalog[id]||!root)throw Error('Unknown anthology work');leave();const seq=++token;root.innerHTML='<section class="an-game" data-work="'+id+'"><div class="an-img"></div><video muted playsinline></video><div class="an-shade"></div><div class="an-controls"></div><div class="an-rail"></div></section>';const frame=root.firstElementChild,key='tm:anthology:v1:'+id;g={id,key,root,frame,img:frame.querySelector('.an-img'),v:frame.querySelector('video'),controls:frame.querySelector('.an-controls'),railHost:frame.querySelector('.an-rail'),book:read(key,{auto:null,points:{}}),prefs:read(key+':prefs',{sound:true,slow:false}),spec:catalog[id],screen:'loading',lens:{},enterStory:opt.enterStory,onHome:opt.onHome,onExit:opt.onExit,onDeleteMemory:opt.onDeleteMemory,wrote:0,visibility:()=>{if(document.hidden)persist();play();}};g.transport=window.GameTransport?.mount(frame,{canControl:()=>!!g&&g.screen==='play'&&!g.sheet&&!g.error&&(!!g.replay||g.d?.phase==='film'),isPaused:()=>!!g?.paused,onClosePanel:()=>g?.rail?.closeTree(),onTapPause:()=>{if(!g)return;g.paused=!g.paused;play();render();},onHoldStart:()=>{if(!g)return;g.paused=false;play();},onRate:rate=>{if(g?.v)g.v.playbackRate=rate;}});for(const [type,fn] of [['loadedmetadata',meta],['loadeddata',ready],['error',fail],['ended',afterFilm],['timeupdate',tick]])g.v.addEventListener(type,()=>{if(g&&token===seq)fn();});root.addEventListener('click',doAction);document.addEventListener('visibilitychange',g.visibility);film('intro');render();}
window.AnthologyGame=Object.freeze({open,leave});})();

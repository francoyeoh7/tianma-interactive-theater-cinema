(() => {
  'use strict';
  const shots = {
    arrival:['封锁线','最后一班渡船还在等放行信号。屋顶的四台中继已经离线，机房里还有一份旧密钥。',['roof','vault']],
    roof:['天台阵列','扫过屋顶的电磁风暴正在收窄通讯范围。恢复四台浮空中继，渡船就能收到你的坐标。',['beacon','dark']],
    vault:['地下机房','监听器里有两组载波。趁它们重合的时候写入密钥。',['sync','beacon']],
    sync:['密钥交接','窗口只会亮三次。点亮两次，就能接通档案频道。',['archive','beacon']],
    beacon:['最后一次广播','渡船和城市档案共用一条频段，备用电源只够一次传输。',['dawn','archive','dark']],
    dawn:['渡口的光','一长两短的灯光穿过河面。最后一班渡船靠岸，等候的人全都上了船。',[]],
    archive:['城市记忆','天线熄灭前，最后一份城市档案完成了传输。接收端亮起另一盏灯。',[]],
    dark:['静默地带','风暴盖过了应答。渡船退回桥墩后，等待下一次窗口。',[]]
  };
  const path = (id, ext) => 'media/relay/'+id+'.'+ext;
  const key='tm:relay:journey:1';
  const fresh=()=>({id:'arrival',phase:'film',time:0,path:['arrival'],seen:{}});
  let teardown=null;
  function open(root,options){
    teardown?.();
    const abort=new AbortController();
    let save;
    try{save=JSON.parse(localStorage.getItem(key));}catch{}
    let journey=save?.id && shots[save.id] ? save : fresh(), screen='home', replay='', held=false, paused=false;
    // Earlier saves store the transition out of the rooftop, before FPS had its own marker.
    journey.playedArena ||= journey.phase==='arena' || journey.path.some((id,i)=>
      id==='roof' && ['beacon','dark'].includes(journey.path[i+1]));
    journey.playedSync ||= journey.path.includes('sync');
    journey.playedTune ||= journey.phase==='tune' || journey.path.some((id,i)=>
      id==='beacon' && ['dawn','dark'].includes(journey.path[i+1]));
    let reviewingArena=false, reviewingSync=false, reviewingTune=false, reviewCueHits=[false,false,false];
    let stopArena=null, raf=0, loaded=false,lastWrite=0;
    const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:abort.signal});
    root.innerHTML='<section class="relay-game"><video muted playsinline preload="auto"></video><div class="relay-wash"></div><div class="relay-content"></div><div class="relay-track"></div><div class="relay-arena" hidden></div><button class="relay-exit" aria-label="退出影游">‹</button></section>';
    const player=root.firstElementChild,video=player.querySelector('video'),ui=player.querySelector('.relay-content');
    const railHost=player.querySelector('.relay-track'),arena=player.querySelector('.relay-arena');
    const button=(act,label)=>'<button data-relay="'+act+'">'+label+'</button>';
    const settings=document.createElement('details');
    settings.className='relay-settings';
    settings.innerHTML='<summary aria-label="播放设置" title="播放设置"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 7h5m6 0h7M3 17h10m6 0h2"/><circle cx="11" cy="7" r="3"/><circle cx="16" cy="17" r="3"/></svg></summary><div class="relay-prefs"><game-choice-side></game-choice-side><button class="relay-forget" type="button">删除观看记忆-测试</button></div>';
    player.append(settings);
    listen(settings,'click',event=>{
      if(event.target.closest('.relay-forget')){options.onDeleteMemory(key);return;}
      if(event.target.closest('game-choice-side button'))settings.open=false;
    });
    listen(player,'pointerdown',event=>{if(!settings.contains(event.target))settings.open=false;});
    const current=()=>replay||journey.id;
    journey.cueHits=Array.isArray(journey.cueHits)?journey.cueHits:[false,false,false];
    const cues=[{start:1.0,end:3.0,x:45,y:52,label:'接入终端'},{start:4.0,end:6.2,x:58,y:45,label:'锁定载波'},{start:7.3,end:9.6,x:49,y:50,label:'发送密钥'}];
    let cueIndex=-1,cueButton=null,cueResult=null;
    function updateCue(){
      const activeSync = reviewingSync ? (replay==='sync') : (!replay && current()==='sync' && journey.phase==='film');
      if(screen!=='play'||!activeSync||!loaded)return;
      const hits=reviewingSync?reviewCueHits:journey.cueHits;
      const t=video.currentTime,index=cues.findIndex(cue=>t>=cue.start&&t<cue.end);
      if(index!==cueIndex){
        cueButton?.remove();cueButton=null;cueIndex=index;
        if(index>=0){
          const cue=cues[index],b=document.createElement('button');cueButton=b;b.type='button';b.className='signal-cue';
          b.style.setProperty('--cue-x',cue.x+'%');b.style.setProperty('--cue-y',cue.y+'%');b.setAttribute('aria-label',cue.label);
          b.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="cue-guide" cx="32" cy="32" r="27"/><circle class="cue-clock" cx="32" cy="32" r="27" pathLength="1"/><path d="M24 32h16m-8-8v16"/></svg><span></span>';
          b.querySelector('span').textContent=cue.label;
          b.onclick=()=>{if(cueIndex!==index||video.currentTime>=cue.end||document.hidden||held||paused)return;hits[index]=true;if(!reviewingSync)store();updateCue();};ui.append(b);
        }
      }
      if(cueButton){const hit=!!hits[index],cue=cues[index];cueButton.disabled=hit;cueButton.classList.toggle('hit',hit);cueButton.style.setProperty('--remain',Math.max(0,(cue.end-t)/(cue.end-cue.start)));if(hit)cueButton.querySelector('span').textContent='已同步';}
      if(cueResult)cueResult.textContent=hits.filter(Boolean).length+' / 3';
    }

    function store(){try{localStorage.setItem(key,JSON.stringify(journey));}catch{}}
    function syncVideo(){
      const inGate=screen==='play' && !reviewingArena && !reviewingTune && !replay && journey.phase==='gate' && !document.hidden && loaded;
      if(inGate){window.LiveHold?.engage(video,player);return;}
      window.LiveHold?.release(video);
      if(screen==='play' && !reviewingArena && !reviewingTune && (replay||journey.phase==='film') && !held && !paused && !document.hidden && loaded)video.play().catch(e=>{if(e.name==='NotAllowedError'){paused=true;transport.update();}});
      else video.pause();
    }
    function startSyncReview(){
      reviewingTune=false;cancelAnimationFrame(raf);
      reviewingSync=true;reviewCueHits=[false,false,false];
      replay='sync';paused=false;load(0);
    }
    const rail=CineRail.mount(railHost,{video,chapters:Object.entries(shots).map(([id,[title,,choices]])=>({id,title,duration:id==='sync'?10.8:6,poster:path(id,'jpg'),choices:choices.map(k=>({id:k,label:shots[k][0]}))})),
      onHold:value=>{held=value;syncVideo();},
      onPlayNode:nodeId=>{
        if(nodeId==='relay-sync-qte')startSyncReview();
        else if(nodeId==='relay-tune-qte')calibrate(true,true);
        else startArena(true);
      },
      onReplay:(id,time)=>{reviewingSync=false;reviewingTune=false;cancelAnimationFrame(raf);replay=id;paused=false;load(time);},
      onResume:resumeJourney
    });
    const transport=GameTransport.mount(player,{
      canControl:()=>screen==='play' && !reviewingArena && !reviewingTune && !!(replay||journey.phase==='film') && !video.error,
      isPaused:()=>paused,onClosePanel:()=>rail.closeTree(),
      onTapPause:()=>{paused=!paused;syncVideo();transport.update();},
      onHoldStart:()=>{paused=false;syncVideo();},onRate:rate=>video.playbackRate=rate
    });
    function updateRail(){
      railHost.hidden=screen!=='play'||journey.phase==='arena'||reviewingArena||reviewingTune;
      if(railHost.hidden)return;
      const playableNodes=[];
      if(journey.playedArena)playableNodes.push({after:'roof',id:'relay-fps',title:'屋顶中继 · FPS',tag:'FPS 实战',poster:path('roof','jpg')});
      if(journey.playedSync||journey.path.includes('sync'))playableNodes.push({after:'sync',id:'relay-sync-qte',title:'密钥交接 · QTE',tag:'定时 QTE',poster:path('sync','jpg')});
      if(journey.playedTune)playableNodes.push({after:'beacon',id:'relay-tune-qte',title:'渡口灯号 · QTE',tag:'脉冲校准',poster:path('beacon','jpg')});
      rail.update({id:current(),duration:loaded?video.duration:6,time:loaded?video.currentTime:0,path:journey.path,seen:journey.seen,
        playableNodes,
        quiet:!replay && journey.phase!=='film',
        locked:!replay&&!['film','end'].includes(journey.phase),mode:replay?'replay':'film',replay:!!replay});
    }
    function render(){
      const [title,line]=shots[current()];
      player.dataset.phase=screen==='home'?'home':reviewingTune?'tune':replay?'film':journey.phase;
      const titleBlock=(label,heading,body,actions)=>'<section class="relay-caption"><small>'+label+'</small><h2>'+heading+'</h2><p>'+body+'</p><div>'+actions+'</div></section>';
      if(screen==='home'){
        ui.innerHTML=titleBlock('科幻 · 生存冒险','余烬中继',shots.arrival[1],button('start',save?'继续旅程':'开始旅程'))+
          '<a class="relay-credit" href="https://mango.blender.org/sharing/" target="_blank" rel="noopener">影片剪辑自 Tears of Steel · (CC) Blender Foundation | mango.blender.org · CC BY 3.0</a>';
      }else if(video.error){
        ui.innerHTML=titleBlock('镜头加载失败',title,'请重新载入本段镜头。',button('reload','重新载入'));
      }else if(reviewingTune){
        // Rendered by calibrate()
      }else if(replay||journey.phase==='film'){
        if(current()==='sync'&&(!replay||reviewingSync)){cueIndex=-1;cueButton=null;ui.innerHTML='<div class="signal-caption"><span>'+(reviewingSync?'游戏节点回玩 · 密钥交接':'密钥交接')+'</span><output></output></div>';cueResult=ui.querySelector('output');updateCue();}
        else ui.innerHTML='<p class="relay-sub">'+line+'</p>';
      }else if(journey.phase==='end'){
        ui.innerHTML=storyEnding(title,'relay',[['retry','回到分岔口'],['restart','重新开始']]);
      }else if(journey.phase==='gate'){
        const gates={
          arrival:['从哪里接通中继？',[['roof','上屋顶'],['vault','潜入机房']]],
          roof:['天台阵列',[['deploy','接入脉冲阵列']]],
          vault:['接通哪条线路？',[['sync','接入档案终端'],['beacon','转往广播台']]],
          beacon:['最后一次广播，发给谁？',[['sos','发送靠岸灯号'],['archive','传出档案']]]
        };
        const [prompt,choices]=gates[journey.id];
        const group=document.createElement('section');
        group.className='relay-story-choices';
        const question=document.createElement('h2');
        question.textContent=prompt;
        group.append(question);
        const list=document.createElement('div');
        list.className='relay-choice-list';
        for(const [action,label] of choices){
          const choice=storyChoice(label);
          choice.dataset.relay=action;
          list.append(choice);
        }
        group.append(list);
        ui.replaceChildren(group);
      }else if(journey.phase==='arena'){ui.replaceChildren();}
      transport.update();updateRail();syncVideo();
    }
    let seekTo=0;
    function load(time=0){
      window.LiveHold?.release(video);
      loaded=false;held=false;seekTo=time;
      video.poster=path(current(),'jpg');video.src=path(current(),'mp4');video.load();
      render();
    }
    function go(id){
      reviewingSync=false;reviewingTune=false;cancelAnimationFrame(raf);
      replay='';paused=false;journey.id=id;journey.phase='film';journey.time=0;
      if(id==='sync'){journey.cueHits=[false,false,false];journey.playedSync=true;}
      journey.path.push(id);journey.seen[id]??=0;
      store();load();
    }
    function resumeJourney(){
      reviewingSync=false;reviewingTune=false;cancelAnimationFrame(raf);
      replay='';paused=false;load(journey.time);
    }
    function continueReplay(){
      const index=journey.path.lastIndexOf(replay);
      const next=index>=0 ? journey.path[index+1] : null;
      if(!next || next===journey.id){resumeJourney();return;}
      replay=next;paused=false;load();
    }
    function finishFilm(){
      if(!loaded || reviewingArena || reviewingTune || screen!=='play' || video.dataset.liveHold==='1')return;
      if(reviewingSync){reviewingSync=false;resumeJourney();return;}
      if(replay){
        if(replay==='roof' && journey.playedArena)startArena(true,continueReplay);
        else if(replay==='beacon' && journey.playedTune)calibrate(true,true,continueReplay);
        else continueReplay();
        return;
      }
      if(journey.phase!=='film')return;
      journey.time=video.duration;journey.seen[journey.id]=video.duration;
      if(journey.id==='sync'){go(journey.cueHits.filter(Boolean).length>=2?'archive':'beacon');return;}
      journey.phase=shots[journey.id][2].length?'gate':'end';store();render();
    }
    function startArena(review,afterReview=resumeJourney){
      if(!arena.hidden)return;
      window.LiveHold?.release(video);
      reviewingSync=false;reviewingTune=false;cancelAnimationFrame(raf);
      reviewingArena=review;
      video.pause();
      if(!review){journey.phase='arena';journey.playedArena=true;store();}
      arena.hidden=false;
      render();
      stopArena=playRelayArena(arena,ok=>{
        stopArena=null;
        arena.hidden=true;
        reviewingArena=false;
        if(review)afterReview();
        else go(ok?'beacon':'dark');
      });
    }
    function calibrate(rescue,review=false,afterReview=resumeJourney){
      window.LiveHold?.release(video);
      reviewingSync=false;cancelAnimationFrame(raf);
      reviewingTune=review;
      video.pause();
      if(!review){journey.phase='tune';if(rescue)journey.playedTune=true;store();}
      render();
      let steps=0,misses=0,elapsed=0,last=0;
      const aim=()=>.5-.5*Math.cos(elapsed*(rescue?[1.9,3.4,3.4][steps]:2.7));
      const note=rescue?'灯号按长、短、短依次亮起。亮点进入光带时确认。':'连续校准两组载波。亮点进入光带时确认。';
      ui.innerHTML='<section class="relay-caption"><small>'+(review?'游戏节点回玩 · 信号同步':'信号同步')+'</small><h2>'+(rescue?'渡口灯号':'密钥写入')+'</h2><p>'+note+'</p><div class="relay-meter"><i></i></div><output></output>'+button('pulse','确认脉冲')+(review?button('exit-review','返回当前进度'):'')+'</section>';
      const meter=ui.querySelector('.relay-meter i'),output=ui.querySelector('output');
      const target=rescue?3:2;
      function draw(now){
        if(!document.hidden)elapsed+=Math.min(.05,(now-(last||now))/1000);
        last=now;meter.style.left=(aim()*100)+'%';raf=requestAnimationFrame(draw);
      }
      function feedback(){output.textContent='已同步 '+steps+' / '+target+'　剩余容错 '+(2-misses);}
      feedback();raf=requestAnimationFrame(draw);
      ui.querySelector('[data-relay=pulse]').onclick=()=>{
        if(aim()>=.54 && aim()<=.84)steps++;else misses++;
        elapsed=0;feedback();
        if(steps===target||misses===2){
          cancelAnimationFrame(raf);
          if(review){reviewingTune=false;afterReview();}
          else go(steps===target?(rescue?'dawn':'archive'):(rescue?'dark':'beacon'));
        }
      };
    }
    listen(video,'loadedmetadata',()=>{if(screen==='play')video.currentTime=Math.max(0,Math.min(video.duration-.03,seekTo));});
    listen(video,'loadeddata',()=>{loaded=true;transport.update();updateRail();syncVideo();});
    listen(video,'timeupdate',()=>{
      if(screen!=='play'||!loaded||video.dataset.liveHold==='1')return;
      if(replay){
        // Completed chapters advance on 'ended'. At a partially watched frontier, rejoin live playback.
        const limit=journey.seen[replay]||0;
        if(!reviewingArena && !reviewingSync && !reviewingTune && replay===journey.id && journey.phase==='film' &&
           limit < video.duration-.05 && video.currentTime>=limit){resumeJourney();return;}
      }
      else if(journey.phase==='film'){journey.time=video.currentTime;journey.seen[current()]=Math.max(journey.seen[current()]||0,journey.time);if(Date.now()-lastWrite>800){lastWrite=Date.now();store();}}
      updateCue();updateRail();
    });
    listen(video,'ended',finishFilm);listen(video,'error',render);
    listen(document,'visibilitychange',()=>{syncVideo();if(screen==='play')store();});
    listen(player.querySelector('.relay-exit'),'click',()=>{
      if(reviewingArena){
        stopArena?.();stopArena=null;reviewingArena=false;arena.hidden=true;
        resumeJourney();return;
      }
      if(reviewingTune||reviewingSync){resumeJourney();return;}
      leave();options.onExit();
    });
    listen(ui,'click',e=>{
      const act=e.target.closest('button')?.dataset.relay;if(!act)return;
      if(act==='exit-review'){resumeJourney();return;}
      if(act==='start'){
        screen='play';if(['arena','tune'].includes(journey.phase))journey.phase='gate';load(journey.time);
      }else if(act==='reload')load(journey.time);
      else if(act==='deploy')startArena(false);
      else if(act==='tune'||act==='sos')calibrate(act==='sos',false);
      else if(act==='retry'){
        journey.path.pop();journey.id=journey.path.at(-1)||'arrival';journey.time=journey.seen[journey.id]||0;if(journey.id==='sync'){journey.phase='film';journey.time=0;journey.cueHits=[false,false,false];}else journey.phase='gate';store();load(journey.time);
      }else if(act==='restart'){journey=fresh();store();load();}
      else if(shots[act])go(act);
    });
    teardown=()=>{window.LiveHold?.release(video);if(screen==='play')store();abort.abort();cancelAnimationFrame(raf);stopArena?.();transport.destroy();rail.destroy();video.pause();video.removeAttribute('src');video.load();root.replaceChildren();};
    screen='play';if(['arena','tune'].includes(journey.phase))journey.phase='gate';load(journey.time);
  }
  function leave(){const fn=teardown;teardown=null;fn?.();}
  window.RelayGame={open,leave};
})();
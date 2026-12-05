(() => {
  'use strict';
  const limit=30, clamp=t=>Math.max(0,Math.min(limit,t));
  const clock=t=>'00:'+String(Math.floor(clamp(t))).padStart(2,'0');
  window.createLobbyPreview=function({enter:openEpisode,swap}){
    const app=document.getElementById('app'), player=document.getElementById('player');
    const feed=document.getElementById('feedUI'), touch=document.getElementById('touch');
    const media=document.createElement('video');
    media.className='lobby-trailer-source';media.setAttribute('aria-hidden','true');
    media.muted=media.defaultMuted=media.playsInline=true;
    for(const a of ['muted','playsinline','webkit-playsinline'])media.setAttribute(a,'');
    media.setAttribute('x5-playsinline','true');media.disablePictureInPicture=true;media.preload='metadata';
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
    canvas.className='lobby-trailer-frame';canvas.hidden=true;
    player.insertBefore(media,player.querySelector('#shade'));media.after(canvas);
    const feedback=document.createElement('div');
    feedback.className='preview-feedback';
    feedback.innerHTML='<span class="preview-timing"></span><button type="button" class="preview-lock"></button><span class="preview-countdown" role="status"></span>';
    feed.append(feedback);
    const timing=feedback.querySelector('.preview-timing'),hint=feedback.querySelector('button'),count=feedback.querySelector('.preview-countdown');
    const rateBadge=document.createElement('button');rateBadge.type='button';rateBadge.className='preview-rate';rateBadge.textContent='▶▶  2.0 倍速播放中';feed.append(rateBadge);
    const resume=document.createElement('button');resume.type='button';resume.className='preview-resume';resume.setAttribute('aria-label','继续预览');resume.textContent='▶';feed.append(resume);
    let work='',ep=0,on=false,loaded='',paused=false,locked=false,hold=null,drag=null,watch=null,range=null;
    let frame=0,lastPaint=-1,countText='',session=0,request=0,blocked=false,entering=false,viewTime=0,transitionTimer=0,pendingSeek=null;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const valid=()=>on&&!document.hidden&&app.dataset.mode==='feed'&&app.dataset.channel==='drama';
    const fast=()=>locked||!!hold?.live;
    function state(){
      const mode=entering?'enter':drag?.moved?'scrub':hold?.live?(hold.armed?'armed':'hold'):locked?'locked':'idle';
      if(app.dataset.trailerState!==mode)app.dataset.trailerState=mode;
      app.classList.toggle('trailer-paused',paused||blocked);
      canvas.parentElement?.classList.toggle('trailer-mounted',!!work);
      hint.textContent=mode==='armed'?'松手锁定2.0倍速播放':mode==='locked'?'轻点解锁':'上划锁定倍速';
      hint.dataset.symbol=mode==='armed'||mode==='locked'?'lock':'up';
      rateBadge.setAttribute('aria-label',locked?'解除两倍速':'两倍速播放中');
      media.playbackRate=fast()?2:1;
    }
    function paint(){
      if(media.readyState>=2&&!media.seeking&&lastPaint!==media.currentTime&&media.videoWidth){
        if(canvas.width!==media.videoWidth||canvas.height!==media.videoHeight){canvas.width=media.videoWidth;canvas.height=media.videoHeight;}
        ctx.drawImage(media,0,0,canvas.width,canvas.height);lastPaint=media.currentTime;canvas.hidden=false;
      }
      const time=drag?.moved?viewTime:media.currentTime||0;
      const pct=(clamp(time)/limit*100).toFixed(2)+'%';
      if(watch)watch.style.setProperty('--preview-fill',pct);
      app.style.setProperty('--trailer-progress',pct);
      if(range)range.value=String(clamp(time));
      const cur=clock(time);
      if(timing.dataset.cur!==cur){timing.dataset.cur=cur;timing.innerHTML='<b>'+cur+'</b><span>/00:30</span>';}
      const inDetail=app.classList.contains('drama-detail-open');
      const msg=inDetail||time<26||drag?.moved||entering?'':time>=29?'即将进入剧集':(29-Math.floor(time))+' 秒后进入剧集';
      if(msg!==countText){countText=msg;count.textContent=msg;}
      count.classList.toggle('visible',!!msg);
    }
    function loop(){
      cancelAnimationFrame(frame);frame=0;
      if(!valid())return;
      paint();frame=requestAnimationFrame(loop);
    }
    function play(){
      if(!valid()||paused||blocked||drag?.moved||entering||!loaded)return;
      const serial=++request;
      media.play().catch(e=>{if(serial!==request||!valid()||e.name==='AbortError')return;blocked=true;state();});
    }
    function stopGesture(){
      if(hold)clearTimeout(hold.timer);
      hold=null;drag=null;locked=false;app.classList.remove('lping');state();
    }
    function setActive(value){
      if(value===on)return;
      on=value;
      if(!on){++request;++session;clearTimeout(transitionTimer);entering=false;media.pause();stopGesture();cancelAnimationFrame(frame);return;}
      if(loaded!==work){media.src='media/lobby-trailers/'+work+'.mp4';loaded=work;media.load();}
      state();play();loop();
    }
    function select(id,episode,poster){
      if(work===id&&ep===episode)return;
      setActive(false);work=id;ep=episode;loaded='';pendingSeek=null;paused=blocked=entering=false;
      media.removeAttribute('src');media.load();
      lastPaint=-1;canvas.hidden=true;player.style.setProperty('--trailer-poster','url("'+poster+'")');state();paint();
    }
    function leave(){setActive(false);work='';ep=0;loaded='';canvas.hidden=true;player.classList.remove('trailer-mounted');delete app.dataset.trailerState;app.classList.remove('trailer-paused');}
    function enter(){
      if(!valid()||entering)return;
      const owner=work,serial=++session;entering=true;++request;media.pause();state();paint();
      transitionTimer=setTimeout(()=>{
        if(serial!==session||!valid())return;
        const bounds=player.getBoundingClientRect(),outer=app.getBoundingClientRect();
        const cover=document.createElement('canvas');cover.className='preview-handoff';
        if(!canvas.hidden){cover.width=canvas.width;cover.height=canvas.height;cover.getContext('2d').drawImage(canvas,0,0);}
        Object.assign(cover.style,{left:(bounds.left-outer.left)+'px',top:(bounds.top-outer.top)+'px',width:bounds.width+'px',height:bounds.height+'px',backgroundImage:player.style.getPropertyValue('--trailer-poster')});
        app.append(cover);openEpisode(owner);
        if(window.Drama.status().paused)window.Drama.toggle();
        const formal=document.getElementById('dramaVideo');
        const fade=()=>{cover.classList.add('gone');setTimeout(()=>cover.remove(),reduce.matches?0:340);};
        if(!formal||formal.readyState>=2)requestAnimationFrame(()=>requestAnimationFrame(fade));
        else{const timer=setTimeout(fade,950);formal.addEventListener('loadeddata',()=>{clearTimeout(timer);fade();},{once:true});}
      },reduce.matches?0:200);
    }
    function seek(time){
      viewTime=clamp(time);
      if(media.readyState>=1)media.currentTime=Math.min(viewTime,Number.isFinite(media.duration)?media.duration:limit);
      else pendingSeek=viewTime;
      paint();
    }
    function bind(button){
      watch=button;
      if(!button.querySelector('.preview-watch-needle')){
        const needle=document.createElement('i');needle.className='preview-watch-needle';needle.setAttribute('aria-hidden','true');button.append(needle);
      }
      const el=document.createElement('input');el.type='range';el.min='0';el.max='30';el.step='0.1';el.value=String(media.currentTime||0);
      el.className='preview-accessible-seek';el.setAttribute('aria-label','预览进度（秒）');watch.after(el);range=el;
      el.oninput=()=>seek(Number(el.value));el.onchange=()=>{if(Number(el.value)>=limit)enter();};
      let swallow=false;
      button.addEventListener('click',e=>{if(swallow&&e.detail){e.preventDefault();e.stopImmediatePropagation();}swallow=false;},true);
      button.onpointerdown=e=>{
        if(!valid()||entering||!e.isPrimary||e.button!==0)return;
        swallow=false;drag={id:e.pointerId,x:e.clientX,from:media.currentTime,moved:false};button.setPointerCapture(e.pointerId);
      };
      function target(e){const rect=button.getBoundingClientRect();return (e.clientX-rect.left)/rect.width*limit;}
      button.onpointermove=e=>{
        if(!drag||e.pointerId!==drag.id)return;
        if(!drag.moved&&Math.abs(e.clientX-drag.x)<5)return;
        if(!drag.moved){drag.moved=true;++request;media.pause();state();}
        seek(target(e));
      };
      function finish(e,cancel){
        if(!drag||e.pointerId!==drag.id)return;
        const previous=drag;drag=null;if(!previous.moved)return;
        swallow=true;seek(cancel?previous.from:target(e));state();
        if(!cancel&&viewTime>=limit-.012){enter();return;}play();
      }
      button.onpointerup=e=>finish(e,false);button.onpointercancel=e=>finish(e,true);button.onlostpointercapture=e=>finish(e,true);
      button.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();const t=e.key==='Home'?0:e.key==='End'?limit:media.currentTime+(e.key==='ArrowRight'?1:-1)*2;seek(t);if(t>=limit)enter();
      };
      paint();
    }
    function toggle(){
      if(locked){locked=false;state();return;}
      if(blocked||media.error){blocked=paused=false;if(media.error)media.load();state();play();return;}
      paused=!paused;if(paused){++request;media.pause();}else play();state();
    }
    const surface=document.createElement('div');surface.className='trailer-touch';
    surface.innerHTML='<i class="trailer-edge left"></i><i class="trailer-edge right"></i>';touch.append(surface);
    surface.oncontextmenu=e=>e.preventDefault();
    surface.onpointerdown=e=>{
      if(!valid()||entering||hold||!e.isPrimary||e.button!==0)return;
      const edge=e.target.classList.contains('trailer-edge');
      hold={id:e.pointerId,x:e.clientX,y:e.clientY,edge,live:false,armed:false,moved:false};
      if(edge){
        e.target.setPointerCapture(e.pointerId);
        if(!locked)hold.timer=setTimeout(()=>{if(!hold||hold.moved||!valid())return;hold.live=true;paused=blocked=false;app.classList.add('lping');state();play();},260);
      }
    };
    surface.onpointermove=e=>{
      if(!hold||e.pointerId!==hold.id)return;
      const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
      if(hold.live){const arm=dy < -40;if(hold.armed!==arm){hold.armed=arm;state();}return;}
      if(Math.hypot(dx,dy)>8){hold.moved=true;clearTimeout(hold.timer);}
    };
    function release(e,cancel){
      if(!hold||e.pointerId!==hold.id)return;
      const g=hold;hold=null;clearTimeout(g.timer);app.classList.remove('lping');
      if(g.live){locked=!cancel&&g.armed;state();return;}
      if(cancel)return;
      const dy=e.clientY-g.y;
      if(g.edge&&Math.abs(dy)>52&&Math.abs(dy)>Math.abs(e.clientX-g.x)*1.3){swap(dy<0?1:-1);return;}
      if(!g.moved)toggle();
    }
    surface.onpointerup=e=>release(e,false);surface.onpointercancel=e=>release(e,true);
    surface.onlostpointercapture=e=>release(e,true);
    resume.onclick=toggle;hint.onclick=rateBadge.onclick=()=>{if(locked)toggle();};
    media.onended=()=>{if(!valid()||drag?.moved||entering)return;if(app.classList.contains('drama-detail-open')){seek(0);play();return;}enter();};
    media.onloadedmetadata=()=>{if(pendingSeek!==null){const t=pendingSeek;pendingSeek=null;seek(t);}};
    media.onloadeddata=()=>{if(valid()){paint();play();}};
    media.onerror=()=>{if(loaded&&valid()){blocked=true;state();}};
    return {bind,select,setActive,enter,leave};
  };
})();

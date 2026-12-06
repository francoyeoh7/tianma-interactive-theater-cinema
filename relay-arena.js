/* Rooftop relay: first-person traversal and pulse tagging in world coordinates. */
window.playRelayArena = function (host, finish, suspended=()=>false, haptics=()=>true) {
  host.innerHTML = '<canvas aria-label="屋顶中继站"></canvas><div class="ar-status"><b>恢复空中中继</b><span></span></div><div class="ar-bearing" aria-hidden="true"></div><i class="ar-reticle"></i><div class="ar-stick" aria-label="移动摇杆"><i></i></div><button class="ar-fire" aria-label="发射脉冲">脉冲</button><button class="ar-focus" aria-pressed="false">聚焦</button><output class="ar-feedback"></output><small class="ar-help">左侧移动 · 右侧滑动瞄准 · 脉冲标记</small>';
  const canvas = host.querySelector('canvas'), ctx = canvas.getContext('2d');
  const status = host.querySelector('.ar-status span'), stick = host.querySelector('.ar-stick');
  const thumb = stick.firstElementChild, fireButton = host.querySelector('.ar-fire');
  const keys = new Set(), abort = new AbortController();
  const on = (el,type,fn) => el.addEventListener(type,fn,{signal:abort.signal});
  const sky = new Image(); sky.src = 'media/relay/arrival.jpg';
  // Both renderers use the same first-person artwork and screen-space pose.
  const carry=new Image(), sight=new Image();
  carry.src='media/relay/pulse-carry.webp';
  sight.src='media/relay/pulse-focus.webp';
  let focusBlend=0;
  let x=0,z=0,yaw=0,pitch=0,moveX=0,moveY=0,look=null,stickId=null;
  let time=0,remaining=36,last=0,flash=0,shot=0,frame=0,done=false,hit=false;
  const targets=[{x:0,z:13,h:2.4},{x:7,z:19,h:3},{x:-8,z:20,h:3.3},{x:2,z:27,h:4}];
  const pylons=[[-6,8],[6,11],[-10,18],[10,23],[-5,30],[7,32]];
  let width=1,height=1;
  let world=null, focused=false,feedbackUntil=0,audio=null;
  const bearing=host.querySelector('.ar-bearing'),feedback=host.querySelector('.ar-feedback');
  const focus=host.querySelector('.ar-focus');
  on(focus,'click',()=>{focused=!focused;focus.setAttribute('aria-pressed',String(focused));});
  import('./relay-view.js?v=270c7053').then(module=>{if(!done)world=module.createRoof(host);}).catch(()=>{});
  function focal(){return Math.max(width*.63,height*.53)*(focused?1.65:1);}
  function project(wx,wz,wh){
    const dx=wx-x,dz=wz-z,depth=dz*Math.cos(yaw)+dx*Math.sin(yaw);
    if(depth<.4)return null;
    const lens=focal();
    return {x:width/2+(dx*Math.cos(yaw)-dz*Math.sin(yaw))*lens/depth,
      y:height*(.5+pitch)-(wh-1.8)*lens/depth,scale:lens/depth};
  }
  function drone(t,i){
    return project(t.x+Math.sin(time*.9+i)*.65,t.z,t.h+.22*Math.sin(time*1.6+i));
  }
  function pulse(){
    if(done || suspended() || shot>.15)return;
    try{audio=audio||new AudioContext();const osc=audio.createOscillator(),gain=audio.createGain();osc.connect(gain);gain.connect(audio.destination);osc.frequency.setValueAtTime(530,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(130,audio.currentTime+.11);gain.gain.setValueAtTime(.035,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.13);osc.start();osc.stop(audio.currentTime+.14);}catch{}
    flash=.15;shot=.36;hit=false;
    for(const [i,t] of targets.entries()){
      const p=drone(t,i);
      if(!t.tagged && p && Math.hypot(p.x-width/2,p.y-height/2)<Math.max(19,p.scale*.88)){
        t.tagged=true;hit=true;remaining+=2;feedback.textContent='链路已恢复　+2 秒';feedbackUntil=time+1.2;if(haptics())navigator.vibrate?.(18);break;
      }
    }
  }
  function stop(){
    done=true;world?.dispose();audio?.close();cancelAnimationFrame(frame);abort.abort();host.replaceChildren();
  }
  function update(now){
    if(done)return;
    const dt=document.hidden||suspended()?0:Math.min(.045,(now-(last||now))/1000); last=now;
    const forward=moveY+Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
    const strafe=moveX+Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    yaw+=(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))*dt*1.8;
    pitch=Math.max(-.45,Math.min(.45,pitch+(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')))*dt*.6));
    const radius=18-Math.min(11,time*.32);
    x=Math.max(-14,Math.min(14,x+(Math.cos(yaw)*strafe+Math.sin(yaw)*forward)*dt*6));
    z=Math.max(-4,Math.min(30,z+(Math.cos(yaw)*forward-Math.sin(yaw)*strafe)*dt*6));
    const outside=Math.hypot(x,z-10)>radius;
    time+=dt;remaining-=dt*(outside?2:1);flash=Math.max(0,flash-dt);shot=Math.max(0,shot-dt);
    width=host.clientWidth;height=host.clientHeight;
    const dpr=Math.min(devicePixelRatio,1.5);
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    if(world){world.draw({width,height,x,z,yaw,pitch,time,shot,targets,focal:focal()});}
    else {
    ctx.fillStyle='#192e36';ctx.fillRect(0,0,width,height);
    if(sky.naturalWidth){
      const offset=((yaw/(2*Math.PI)*width)%width+width)%width;
      for(let j=0;j<=1;j++)ctx.drawImage(sky,j*width-offset,height*(pitch-.06),width,height*.68);
    }
    const horizon=height*(.5+pitch),floor=ctx.createLinearGradient(0,horizon,0,height);
    floor.addColorStop(0,'#263b42');floor.addColorStop(1,'#0e191f');
    ctx.fillStyle=floor;ctx.fillRect(0,horizon,width,height-horizon);
    function line(a,b,color){
      if(!a||!b)return;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    }
    for(let i=-16;i<=38;i+=2){
      for(let j=-16;j<=38;j+=4){
        line(project(i,j,0),project(i,j+4,0),'#ffffff16');
        line(project(j,i,0),project(j+4,i,0),'#b2d8d419');
      }
    }
    for(let i=0;i<80;i++){
      const point=k=>project(radius*Math.cos(k*Math.PI/40),10+radius*Math.sin(k*Math.PI/40),.05);
      line(point(i),point(i+1),'#71f1df');
    }
    for(const [px,pz] of pylons){
      const top=project(px,pz,2.4),base=project(px,pz,0);if(!top||!base)continue;
      ctx.fillStyle='#172327';ctx.fillRect(top.x-top.scale*.27,top.y,top.scale*.54,base.y-top.y);
      ctx.fillStyle='#bee8da';ctx.fillRect(top.x-top.scale*.27,top.y,top.scale*.54,3);
    }
    targets.forEach((t,i)=>{
      const p=drone(t,i);if(!p||t.tagged)return;
      const r=Math.max(7,p.scale*.55);ctx.save();ctx.translate(p.x,p.y);
      ctx.fillStyle='#192a31';ctx.strokeStyle='#ffb779';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(-r*1.5,0);ctx.lineTo(0,-r*.55);ctx.lineTo(r*1.5,0);ctx.lineTo(0,r*.6);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff0c8';ctx.beginPath();ctx.arc(0,0,r*.23,0,Math.PI*2);ctx.fill();ctx.restore();
    });
    }
    focusBlend+=Math.sign(Number(focused)-focusBlend)*Math.min(dt*6,Math.abs(Number(focused)-focusBlend));
    const sighted=focusBlend>.5 && sight.naturalWidth;
    const prop=sighted?sight:carry;
    if(prop.naturalWidth){
      const scale=sighted?Math.min(height*.49/578,width*.85/620):Math.min(height*.49/604,width*.94/1006);
      const step=Math.min(1,Math.hypot(forward,strafe));
      const sway=Math.sin(time*(step?6:1.4))*(1+step*2);
      const lift=(1-Math.abs(2*focusBlend-1))*height*.09;
      const kick=shot/.36;
      const tipX=width*(.49+.035*(1-focusBlend))+sway;
      const tipY=height-prop.height*scale+3+lift+kick*6+Math.abs(sway)*.5;
      const left=tipX-(sighted?107:17)*scale;
      ctx.drawImage(prop,left,tipY,prop.width*scale,prop.height*scale);
      if(flash){
        const y=tipY+6*scale;
        const burst=ctx.createRadialGradient(tipX,y,0,tipX,y,18);
        burst.addColorStop(0,'#ffffe9');burst.addColorStop(.2,'#b4fff1da');burst.addColorStop(1,'#79fce400');
        ctx.save();ctx.globalAlpha=flash/.15;ctx.fillStyle=burst;ctx.fillRect(tipX-18,y-18,36,36);
        ctx.strokeStyle=hit?'#a6ffe5':'#cce7e8';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(tipX,y);ctx.lineTo(width/2,height/2);ctx.stroke();ctx.restore();
      }
    }
    const count=targets.filter(t=>t.tagged).length;
    if(time>feedbackUntil)feedback.textContent='';
    const next=targets.filter(t=>!t.tagged).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
    if(next){
      const angle=Math.atan2(next.x-x,next.z-z)-yaw;
      const direction=Math.atan2(Math.sin(angle),Math.cos(angle))*180/Math.PI;
      bearing.textContent=(direction < -9?'‹　':direction>9?'　› ':'')+Math.round(Math.hypot(next.x-x,next.z-z))+' m';
      bearing.style.left=Math.max(14,Math.min(86,50+direction*.45))+'%';
    }
    status.textContent=count+' / 4　·　'+Math.ceil(Math.max(0,remaining))+' 秒'+(outside?'　移入光圈':'');
    if(count===4||remaining<=0){stop();finish(count===4);return;}
    frame=requestAnimationFrame(update);
  }
  on(stick,'pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);});
  on(stick,'pointermove',e=>{
    if(e.pointerId!==stickId)return;
    const r=GameViewport.rect(stick);const dx=(GameViewport.point(host,e).x-r.left-r.width/2)/32,dy=(GameViewport.point(host,e).y-r.top-r.height/2)/32;
    const n=Math.max(1,Math.hypot(dx,dy));moveX=dx/n;moveY=-dy/n;thumb.style.transform='translate('+moveX*22+'px,'+-moveY*22+'px)';
  });
  on(stick,'lostpointercapture',()=>{stickId=null;moveX=moveY=0;thumb.style.transform='';});
  on(canvas,'pointerdown',e=>{look={id:e.pointerId,x:GameViewport.point(host,e).x,y:GameViewport.point(host,e).y};canvas.setPointerCapture(e.pointerId);});
  on(canvas,'pointermove',e=>{
    if(look?.id!==e.pointerId)return;
    yaw+=(GameViewport.point(host,e).x-look.x)*(focused?.002:.004);pitch=Math.max(-.45,Math.min(.45,pitch-(GameViewport.point(host,e).y-look.y)/height*.85));
    look.x=GameViewport.point(host,e).x;look.y=GameViewport.point(host,e).y;
  });
  on(canvas,'lostpointercapture',()=>{look=null;});
  on(fireButton,'pointerdown',pulse);
  on(window,'keydown',e=>{if(suspended())return;if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='Space')pulse();});
  on(window,'keyup',e=>keys.delete(e.code));on(window,'blur',()=>keys.clear());
  frame=requestAnimationFrame(update);return stop;
};
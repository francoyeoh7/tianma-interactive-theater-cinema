(() => {
  'use strict';
  const titles={
    mask:{en:'Mask Protocol',accent:'#e6b19b',key:'tm:mask:journey:4',song:'寒廊断锋',
      credit:'城市与档案影像改编自《Tears of Steel》，导演 Ian Hubert，© Blender Foundation，CC BY 3.0。画面与声音经剪辑、调色，配以原创互动剧情。',
      stills:[
        ['blackout','失联前夜','七号站断讯，两份录像正被覆盖。'],['lookout','桥头目击','哨位镜头里，有人第三次经过街口。'],
        ['negative','底片残像','四秒钟的时差保住了最后一份备份。'],['ally','西仓突围','林岚已经抵达七号站西仓。','warehouse'],
        ['confront','寒廊决断','白面首领挡住了唯一的出口。','corridor'],['duel','白面激斗','一场连续的近身交锋，十一次出手机会。','combat'],
        ['ally-end','终局破晓','警报响起，只够下达一道指令。','finale'],['escape','过桥之后','西仓外侧的最后一道闸。'],
        ['names','名单之外','失踪人员留下的最后一帧影像。'],['silence','末班讯号','关闸之后，耳机里仍有一个声音。']]},
    relay:{en:'Ember Relay',accent:'#f2b878',key:'tm:relay:journey:1',song:'渡口频率',credit:'影片取自 Tears of Steel · Blender Foundation（CC BY 3.0），重新剪辑并加入互动。',stills:[
      ['arrival','封锁线','最后一班渡船仍然停在河心。'],['roof','天台阵列','浮空中继围绕天线排列。'],['vault','地下机房','监听器等待第二组载波。'],['beacon','广播台','同一条频段连接着两岸。'],['sync','密钥交接','终端上的提示随镜头亮起。'],['archive','城市记忆','档案已经穿过封锁线。'],['dawn','渡口的光','一长两短，是渡船靠岸的信号。'],['dark','静默地带','风暴淹没了最后一次应答。']]},
    sintel:{en:'Sintel',accent:'#eed9a3',key:'tm:snow:journey:3',song:'雪脊的风',credit:'影片取自 Sintel · Blender Foundation（CC BY 3.0），重新剪辑并加入互动。',stills:[
      ['intro','雪线之上','从雪原启程。'],['tracks','雪中足迹','足印沿背风的一侧消失。'],['shelter','火边的营帐','炉火里还留着一点温度。'],['approach','山谷相遇','在幼龙靠近时做出选择。'],['rescue','相认','山风穿过两人之间。'],['retreat','风雪之间','风吹过雪地上的脚印。']]},
    harbor:{en:'Fogbound Harbor',accent:'#f5ad7f',key:'tm-cinema-harbor-play-v2',song:'雾号',stills:[
      ['look','雾中的来船','在潮尺、电台和灯塔之间搜集线索。'],['power','给谁送电','三格电力要分给岸台与灯塔。'],['signal','最后一盏灯','决定航向，发出引航信号。'],['end','交班记录','灯光熄灭前，记下来船的去向。']]},
    echo:{en:'Echo Mine',accent:'#e9bc81',song:'岩层回声',stills:[['intro','听见地层','一串敲击从封闭的岔道传出来。'],['mid','道岔深处','三条轨道通往同一架升降机。'],['good','矿灯重现','矿车的灯从深处升起。'],['bad','塌方尽头','盲道里只有回声。']]},
    orbit:{en:'Orbital Meridian',accent:'#9edaff',song:'晨昏轨道',stills:[['intro','晨昏交界','太阳风推偏了信标。'],['mid','光窗过境','越过晨昏线，捕捉返航脉冲。'],['good','同步完成','两地的时钟同时跳过一秒。'],['bad','错过窗口','这条轨道还在等待下一圈信号。']]},
    tide:{en:'Tidal Atlas',accent:'#97e0c3',song:'潮间带',stills:[['intro','退潮之后','海面退去，潮池露出石缝。'],['mid','潮池手记','照片和水样各有自己的编号。'],['good','留在潮池','原位观察记录已经归档。'],['bad','扰动记录','空下来的石缝留下了另一种记录。']]}
  };
  const icons={story:'M4 5h6c2 0 2 1 2 2 0-1 1-2 3-2h5v14h-6l-2 1-2-1H4z M12 7v12',music:'M9 17V6l10-2v11 M9 17c0 3-6 4-6 1s6-4 6-1 M19 15c0 3-6 4-6 1s6-4 6-1',archive:'M3 7h7l2 2h9v10H3z M4 7V5h6l2 2',memory:'M4 6h16v13H4z M6 16l4-4 4 3 2-2 3 3',award:'M8 3h8v6a4 4 0 0 1-8 0z M9 14l-2 7 5-3 5 3-2-7',people:'M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M3 20c0-7 12-7 12 0 M16 6c4 0 4 6 0 6 M17 15c3 0 4 2 4 5',settings:'M4 7h6m4 0h6M4 17h10m4 0h2 M12 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M16 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4',exit:'M13 4H4v16h9 M10 12h11m-5-5 5 5-5 5',back:'m14 5-7 7 7 7',play:'m8 4 12 8-12 8z'};
  const glyph=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>';
  const make=(tag,cls,label)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e;};
  let dispose=null;
  function close(){dispose?.();dispose=null;}
  function savedJourney(id){
    const spec=titles[id];
    if(!spec)return null;
    let save;
    try { save=JSON.parse(localStorage.getItem(spec.key||'tm:anthology:v1:'+id)); } catch { return null; }
    if(!save)return null;
    const run=id==='relay'||id==='mask'?(save.id?save:null):save.auto||save.current;
    const chapter=run?.id||run?.stage||run?.clip;
    const still=spec.stills.find(([key,,,alias])=>(alias||key)===chapter);
    return {save,run,note:still?.[1]||'已保存进度',ts:Number(save.modified)||0};
  }
  function open(root,id,w,actions){
    close();const spec=titles[id];
    const read=key=>{try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}};
    const {save={},run}=savedJourney(id)||{};
    const checkpoints=save.checkpoints||save.ch||save.points||{};
    const path=new Set([...(run?.path||[]),...Object.keys(run?.seen||{}),...Object.keys(checkpoints),run?.stage,run?.id,run?.clip]);
    const visited=spec.stills.filter(([key,,,chapter])=>path.has(chapter || key));
    const completed=id==='sintel'?Object.values(save.outcomes||{}).some(Boolean):!!(run?.outcome||run?.phase==='end'||run?.stage==='end');
    const art=key=>(id==='relay'||id==='sintel'||id==='mask')?'media/'+id+'/'+key+'.jpg':id==='harbor'?(key==='look'?w.poster:w.banner):'media/anthology/'+id+'-'+key+'.jpg';
    const stage=make('section','game-title');stage.dataset.game=id;stage.setAttribute('aria-label',w.name+'主界面');stage.style.setProperty('--title-accent',spec.accent);
    const film=make('video','title-film');film.poster=id==='mask'?'media/mask/title-standoff.jpg':w.banner;film.muted=film.defaultMuted=true;film.loop=true;film.playsInline=true;film.preload='metadata';film.setAttribute('webkit-playsinline','');
    const heading=make('header','title-wordmark');heading.append(make('h1','',w.name),make('p','',spec.en));
    if(id==='mask'){
      const wordmark=make('img');
      wordmark.src='media/mask/case-wordmark.webp';
      wordmark.alt=w.name;
      heading.querySelector('h1').replaceChildren(wordmark);
    }
    const utilities=make('nav','title-utilities'),menu=make('nav','title-menu'),panel=make('section','title-panel');panel.hidden=true;
    const soundtrack=make('audio');soundtrack.preload='none';soundtrack.loop=true;soundtrack.src=window.MediaVault.url('media/title-music/'+id+'.m4a');
    const ctrl=new AbortController();let origin=null;
    const createButton=(key,label,fn)=>{const b=make('button');b.type='button';b.dataset.titleAction=key;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=glyph(key);b.append(make('span','',label));b.onclick=fn;return b;};
    function background(){if(document.hidden||!panel.hidden||read('tm:title:'+id).still){film.pause();return;}if(!film.hasAttribute('src'))film.src=window.MediaVault.url(id==='mask'?'media/mask/title-standoff.mp4':w.pv);film.play().catch(()=>{});}
    function dismiss(){panel.querySelector('video')?.pause();panel.hidden=true;menu.inert=false;utilities.inert=false;launch.inert=false;soundtrack.pause();background();origin?.focus({preventScroll:true});}
    function show(title,fn){
      origin=document.activeElement;panel.replaceChildren();panel.hidden=false;menu.inert=utilities.inert=launch.inert=true;film.pause();
      const head=make('header');const back=createButton('back','返回',dismiss);head.append(make('h2','',title),back);panel.append(head);fn();back.focus({preventScroll:true});
    }
    function gallery(list){
      const grid=make('div','title-gallery');for(const [key,name,detail] of list){const f=make('figure'),im=make('img');im.src=art(key);im.alt='';const cap=make('figcaption');cap.append(make('strong','',name),make('p','',detail));f.append(im,cap);grid.append(f);}panel.append(grid);
    }
    function play(){close();actions.play();}
    function section(key,label,fn){return createButton(key,label,()=>show(label,fn));}
    const storyMenu=id!=='mask' ? createButton('story','故事线',play) : section('story','故事线',()=>{
      gallery(run?spec.stills.filter(([key,,,chapter])=>run.path?.includes(chapter||key)):spec.stills.slice(0,1));
      if(run){
        const restart=make('button','title-setting','从序章重新开始');
        restart.onclick=()=>{if(!window.confirm('从《失联前夜》重新开始本次故事？'))return;close();actions.play(true);};
        panel.append(restart);
      } else panel.append(createButton('play','进入序章',play));
    });
    menu.append(storyMenu,
      section('music','原声',()=>{panel.append(make('h3','',spec.song),make('p','','标题主题曲'));soundtrack.controls=true;panel.append(soundtrack);soundtrack.play().catch(()=>{});}),
      section('archive','档案库',()=>gallery(spec.stills.slice(0,3))),
      section('memory','回忆',()=>{if(visited.length)gallery(visited);else panel.append(make('p','','开始故事后，走过的章节会留在这里。'));}),
      section('award','成就',()=>{for(const [text,yes] of [['初次启程',!!run],['深入故事',visited.length>=2],['抵达结局',completed]]){const row=make('p','title-award');row.append(make('b','',text),make('span','',yes?'已达成':'未达成'));panel.append(row);}})
    );
    utilities.append(section('people','制作人员',()=>{panel.append(make('h3','',w.name),make('p','','互动改编与标题音乐 · 天马剧场 Demo'));if(spec.credit)panel.append(make('p','',spec.credit));
        if(id==='mask'){
          const credits=make('video','case-credits');
          credits.controls=true;credits.playsInline=true;credits.preload='none';credits.src=window.MediaVault.url('media/mask/source-credits.mp4');
          credits.setAttribute('aria-label','原片片尾演职员表');
          const source=make('a','','原片与授权');source.href='https://mango.blender.org/about/';source.target='_blank';source.rel='noopener';
          panel.append(credits,source);
        }}),
      section('settings','设置',()=>{const pref=read('tm:title:'+id);const b=make('button','title-setting');const paint=()=>{b.textContent='动态背景　'+(pref.still?'已关闭':'已开启');b.setAttribute('aria-pressed',String(!pref.still));};paint();b.onclick=()=>{pref.still=!pref.still;try{localStorage.setItem('tm:title:'+id,JSON.stringify(pref));}catch{}paint();};panel.append(b,make('game-choice-side'));}),
      createButton('exit','退出',()=>{close();actions.exit();}));
    const launch=createButton('play',run?'继续游戏':'开始游戏',play);launch.className='title-launch';
    if(id==='mask') {
      menu.setAttribute('aria-label','游戏菜单');
      const current=spec.stills.find(([key,,,chapter])=>(chapter||key)===run?.id);
      launch.append(make('small','case-bookmark',current?.[1]||'失联前夜'));
    }
    if(id==='mask'){
      const stack=make('div','case-sections');
      stack.append(heading,menu);
      stage.append(film,stack,utilities,launch,panel);
    }else stage.append(film,heading,menu,utilities,launch,panel);
    root.replaceChildren(stage);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)soundtrack.pause();background();},{signal:ctrl.signal});
    stage.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();if(!panel.hidden)dismiss();else{close();actions.exit();}}});
    dispose=()=>{ctrl.abort();soundtrack.pause();film.pause();film.removeAttribute('src');film.load();stage.remove();};background();
  }
  window.GameTitle={open,close,savedJourney};
})();

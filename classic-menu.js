(() => {
'use strict';
/* Original release icons are inserted below by the local build. */
  const sv = (d, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + d + '</svg>';
  const I = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m8 5 12 7-12 7z"/></svg>',
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
    back: sv('<path d="m15 5-7 7 7 7"/>', ' stroke-width="2.2"'),
    gear: sv('<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M18.5 5.5l-1.9 1.9M7.4 16.6l-1.9 1.9"/>'),
    home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 3 10.5V21h6.2v-6h5.6v6H21V10.5z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4.2"/><path d="M3.8 21c.6-4.4 4-6.6 8.2-6.6s7.6 2.2 8.2 6.6z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
    save: sv('<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>'),
    refresh: sv('<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>', ' stroke-width="2.1"'),
    lock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V8a5 5 0 0 1 10 0v2h1.5v11h-13V10zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>',
    share: sv('<path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>', ' stroke-width="2.2"'),
    cc: sv('<rect x="3" y="5" width="18" height="14" rx="4.5"/><path d="M10.2 10.1a2.3 2.3 0 1 0 0 3.8M16.2 10.1a2.3 2.3 0 1 0 0 3.8"/>', ' stroke-width="1.9"'),
    ff: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 5.5v13l8-6.5zM12 5.5v13l8-6.5z"/></svg>',
    timer: sv('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.8h5"/>', ' stroke-width="1.9"'),
    vib: sv('<rect x="8" y="3.5" width="8" height="17" rx="2.5"/><path d="M4.5 8v8M19.5 8v8M2 10.5v3M22 10.5v3"/>', ' stroke-width="1.9"'),
    book: sv('<path d="M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M8.5 9h6M8.5 12.5h6"/>', ' stroke-width="1.9"')
  };
function create(initial,api){
 const layer=document.createElement('div');layer.className='classic-drawer';const mask=document.createElement('div');mask.className='mask';mask.onclick=api.close;layer.append(mask);
 const sheet=document.createElement('section');sheet.className='sheet in';sheet.setAttribute('role','dialog');layer.append(sheet);
 const el=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls||'';if(text)n.textContent=text;return n;};
 function base(id,title,aside=''){sheet.id=id;sheet.setAttribute('aria-label',title||'播放器菜单');sheet.replaceChildren(el('div','grab'));if(title){const h=el('div','sh');h.append(el('h3','',title),el('em','',aside));if(api.game){const close=el('button','game-sheet-close','×');close.setAttribute('aria-label','关闭设置');close.onclick=api.close;h.append(close);}sheet.append(h);}const body=el('div','bd');sheet.append(body);sheet.scrollTop=0;return body;}
 const settingsList=[['subs',I.cc,'字幕',[['normal','标准'],['large','大'],['off','关']]],['fastRate',I.ff,'倍速',[[1.5,'1.5×'],[2,'2×'],[3,'3×'],[10,'10×']]],['haptic',I.vib,'震动',[[true,'开'],[false,'关']]]];
 function segment(box,d,i){const [key,ic,name,vals]=d,row=el('div','srow');row.style.setProperty('--d',i*45+'ms');const ico=el('span','sr-ic');ico.innerHTML=ic;const seg=el('div','seg');seg.setAttribute('aria-label',name);seg.style.setProperty('--n',vals.length);const ind=el('i','seg-ind');seg.append(ind);const paint=()=>{const idx=Math.max(0,vals.findIndex(v=>v[0]===api.prefs[key]));ind.style.transform='translateX('+idx*100+'%)';[...seg.querySelectorAll('button')].forEach((b,k)=>{b.classList.toggle('on',k===idx);b.setAttribute('aria-pressed',String(k===idx));});};vals.forEach(([value,label])=>{const b=el('button','',label);b.onclick=()=>{api.setPref(key,value);paint();};seg.append(b);});row.append(ico,el('span','sr-lb',name),seg);box.append(row);paint();}
 function quick(grid,icon,text,fn){const b=el('button','qact');const glyph=el('span','qa-ic');glyph.innerHTML=icon;b.append(glyph,el('span','qa-lb',text));b.onclick=fn;grid.append(b);}
 function extra(parent,title,fn){const b=el('button','classic-link',title);b.onclick=fn;parent.append(b);}
 function controls(body,rows){const box=el('div','sset');body.append(box);rows.forEach((row,i)=>segment(box,row,i));}
 function menu(){const body=base('sheetMenu','');const qa=el('div','qacts');body.append(qa,el('div','sdiv'));quick(qa,I.save,'存档',()=>slots(false));quick(qa,I.refresh,'读档',()=>slots(true));quick(qa,I.star,'图鉴',gallery);controls(body,settingsList);const more=el('button','classic-more','···');more.setAttribute('aria-label','更多菜单');more.onclick=moreMenu;sheet.firstElementChild.append(more);resetButton(body,menu);}
 function gameSettings(){
   const body=base('sheetGameSettings','播放设置');
   controls(body,settingsList);
   body.append(document.createElement('game-choice-side'));
   resetButton(body,gameSettings);
   if(sheet.isConnected) sheet.querySelector('.game-sheet-close').focus({preventScroll:true});
 }
 function moreMenu(){const body=base('sheetMenuMore','更多菜单');const actions=el('div','classic-links');extra(actions,'章节目录',api.chapters);extra(actions,'选集',api.episodes);extra(actions,'更多设置',settings);body.append(actions);const back=el('div','classic-links');extra(back,'返回菜单',menu);body.append(back);}
 function settings(){const body=base('sheetSet','播放设置');controls(body,[...settingsList,['rate',I.play,'播放',[[1,'1×'],[1.5,'1.5×'],[2,'2×']]]]);const actions=el('div','classic-links');extra(actions,'画质固定 · 432 × 768',()=>{});extra(actions,'从头重看',api.replay);resetButton(actions,settings);extra(actions,'返回菜单',menu);body.append(actions);}
 function resetButton(parent,back){const button=el('button','lred','删除观看记忆-测试');button.onclick=()=>confirmReset(back);parent.append(button);}
 function confirmReset(back){const b=base('sheetReset',api.game?'删除本作的观看记忆？':'删除第 '+api.episode+' 集的观看记忆？');b.append(el('p','classic-note',api.game?'将清除本作的观看进度和分支记录，从开场重新播放。':'将清除本集的进度、分支、结局和手动存档，并从头播放。'));const grid=el('div','classic-links');extra(grid,'取消',back);extra(grid,'确认删除',api.reset);b.append(grid);if(api.game) grid.firstElementChild.focus({preventScroll:true});}
 function slots(read){const b=base('sheetSave',read?'读档':'存档',read?'选择存档继续':'点右上角存入');const grid=el('div','svgrid');b.append(grid);const values=api.slots();values.forEach((s,i)=>{const name=i?'存档 '+i:'自动存档',cell=el('div','svc'+(s?'':' empty')),pic=el('span','tc');if(s)pic.style.backgroundImage='url("'+api.cover(s.node)+'")';else pic.innerHTML=I.plus;const cap=el('div','cap');cap.append(el('b','',name),el('small','',s?api.describe(s):'空'));cell.append(pic,cap);if(!read&&i){const save=el('button','wr');save.setAttribute('aria-label','存入'+name);save.innerHTML=I.save;save.onclick=e=>{e.stopPropagation();api.store(i-1);slots(false);};cell.append(save);}cell.tabIndex=0;cell.setAttribute('role','button');cell.setAttribute('aria-label',name);cell.onclick=()=>{if(s)api.load(s);else if(!read&&i){api.store(i-1);slots(false);}};cell.onkeydown=e=>{if(e.target===cell&&[' ','Enter'].includes(e.key)){e.preventDefault();cell.click();}};grid.append(cell);});}
 function gallery(){const b=base('sheetDex','结局图鉴',api.count());const grid=el('div','dex');api.endings().forEach(n=>{const btn=el('button','');if(n.unlocked){const img=el('img');img.src=api.cover(n.id);img.alt='';const c=el('div','cap');c.append(el('em','',n.tag),el('b','',n.title));btn.append(img,c);btn.onclick=()=>api.load({node:n.id,t:0});}else{btn.append(el('div','lock','?'));btn.setAttribute('aria-label','未解锁结局');btn.onclick=()=>api.toast('还没走到这里');}grid.append(btn);});b.append(grid);}
 if(api.game){sheet.setAttribute('aria-modal','true');gameSettings();}
 else if(initial==='settings')settings();else menu();
 return layer;
}
window.ClassicMenu={create};
})();

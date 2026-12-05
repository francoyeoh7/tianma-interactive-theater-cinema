(() => {
  const key='tm:choice-side';
  let side='right';
  try { if(localStorage.getItem(key)==='left') side='left'; } catch {}
  const stage=document.getElementById('gameStage');
  stage.dataset.choiceSide=side;
  window.choicePlacement={
    get side(){return side;},
    set(value){
      side=value==='left'?'left':'right';
      stage.dataset.choiceSide=side;
      try{localStorage.setItem(key,side);}catch{}
    }
  };
  class GameChoiceSide extends HTMLElement {
    connectedCallback(){
      if(!this.firstElementChild){
        this.innerHTML='<fieldset><legend>横屏选项位置</legend><button type="button" data-side="left">左侧</button><button type="button" data-side="right">右侧</button></fieldset>';
        this.onclick=event=>{const b=event.target.closest('button[data-side]');if(b){choicePlacement.set(b.dataset.side);this.update();}};
      }
      this.update();
    }
    update(){for(const b of this.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.side===side));}
  }
  customElements.define('game-choice-side',GameChoiceSide);
})();
window.storyChoice = function (label, seen = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'choice' + (seen ? ' was' : '');
  button.innerHTML = '<span class="ch-bg"></span><span class="ch-red"></span>' +
    '<i class="ch-tL"></i><i class="ch-tR"></i><i class="ch-bL"></i><i class="ch-bR"></i><i class="ch-vL"></i><i class="ch-vR"></i>' +
    '<span class="tx"><b></b></span>';
  button.querySelector('b').textContent = label;
  if (seen) button.insertAdjacentHTML('beforeend','<span class="seen">已走过</span>');
  return button;
};

window.storyEnding = function(title, actionKey, actions) {
  const ending = document.createElement('section');
  ending.className = 'story-ending';
  const heading = document.createElement('h2');
  heading.textContent = title;
  const controls = document.createElement('div');
  controls.className = 'ending-choices';
  for (const [action,label] of actions) {
    const choice = storyChoice(label);
    choice.dataset[actionKey] = action;
    controls.append(choice);
  }
  ending.append(heading,controls);
  return ending.outerHTML;
};

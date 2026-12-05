window.GameViewport = {
  point(el,event) {return {x:event.clientX,y:event.clientY};},
  rect(el) {return el.getBoundingClientRect();}
};

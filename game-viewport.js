window.GameViewport = {
  rotated(el) {return !!el.closest('.relay-turned');},
  point(el,e) {return this.rotated(el) ? {x:e.clientY,y:-e.clientX} : {x:e.clientX,y:e.clientY};},
  rect(el) {
    const r=el.getBoundingClientRect();
    return this.rotated(el) ? {left:r.top,right:r.bottom,top:-r.right,bottom:-r.left,width:r.height,height:r.width} : r;
  }
};
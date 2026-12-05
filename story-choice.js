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

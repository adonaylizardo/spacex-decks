(function(){
  var root=document.documentElement;
  var slides=[].slice.call(document.querySelectorAll('.slide'));
  var N=slides.length, cur=0;
  var label=document.body.getAttribute('data-foot')||'';
  function logos(){return '<span class="logos">'+
    '<img class="lg lg-sxsi" src="logos/spacex-black.png" alt="SpaceX">'+
    '<img class="lg lg-grok" src="logos/grokbot-lockup-black.png" alt="Grok Bot">'+
    '</span>';}
  [].forEach.call(document.querySelectorAll('[data-logos]'),function(el){el.innerHTML=logos()});
  slides.forEach(function(s,i){
    if(s.hasAttribute('data-nofoot'))return;
    var f=document.createElement('div');f.className='foot';
    f.innerHTML=logos()+'<span class="ev">'+label+'</span><span class="n">'+(i+1)+' / '+N+'</span>';
    s.appendChild(f);
  });
  function fit(){
    var vw=window.innerWidth, vh=window.innerHeight, cw=1920, ch=1080;
    var portrait = vw/vh < 0.8;
    root.classList.toggle('portrait',portrait);
    if(portrait){cw=1080;ch=Math.round(Math.min(2400,Math.max(1600,1080*vh/vw)));}
    var s=Math.min(vw/cw,vh/ch);
    root.style.setProperty('--cw',cw+'px');root.style.setProperty('--ch',ch+'px');root.style.setProperty('--s',s);
  }
  // Video: big play overlay, tap-to-toggle on touch, nav zones never over the video
  var navL=document.getElementById('nav-l'), navR=document.getElementById('nav-r');
  [].forEach.call(document.querySelectorAll('.vbox'),function(box){
    var v=box.querySelector('video'), btn=box.querySelector('.vplay');
    function sync(){box.classList.toggle('paused',v.paused)}
    ['play','pause','ended','playing'].forEach(function(ev){v.addEventListener(ev,sync)});sync();
    if(btn)btn.addEventListener('click',function(e){e.stopPropagation();var p=v.play();if(p&&p.catch)p.catch(function(){})});
    var t0=null;
    v.addEventListener('touchstart',function(e){var t=e.touches[0];t0={x:t.clientX,y:t.clientY}},{passive:true});
    v.addEventListener('touchend',function(e){
      if(!t0)return;var t=e.changedTouches[0],r=v.getBoundingClientRect();
      var moved=Math.abs(t.clientX-t0.x)>12||Math.abs(t.clientY-t0.y)>12;t0=null;
      if(moved)return;
      // leave the bottom control bar to the native controls
      if(t.clientY>r.bottom-Math.max(48,r.height*.18))return;
      e.preventDefault();e.stopPropagation();
      if(v.paused){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause();
    },{passive:false});
  });
  function placeNav(){
    var v=slides[cur]&&slides[cur].querySelector('.vbox');
    if(!v){navL.style.cssText='';navR.style.cssText='';return}
    var r=v.getBoundingClientRect(), gap=8;
    var wl=Math.max(0,r.left-gap), wr=Math.max(0,window.innerWidth-r.right-gap);
    navL.style.cssText=wl<24?'display:none':'width:'+wl+'px';
    navR.style.cssText=wr<24?'display:none':'width:'+wr+'px';
  }
  function pauseAll(){[].forEach.call(document.querySelectorAll('video'),function(v){try{v.pause()}catch(e){}})}
  function go(i){
    var nx=Math.max(0,Math.min(N-1,i));
    if(nx!==cur)pauseAll();
    cur=nx;
    slides.forEach(function(s,k){s.classList.toggle('on',k===cur)});
    root.classList.toggle('has-video',!!slides[cur].querySelector('video'));
    placeNav();
    var h='#'+(cur+1); if(location.hash!==h)history.replaceState(null,'',h);
    var g=document.querySelectorAll('#grid a');[].forEach.call(g,function(a,k){a.classList.toggle('cur',k===cur)});
  }
  function fromHash(){var n=parseInt(location.hash.slice(1),10);go(isNaN(n)?0:n-1)}
  var grid=document.getElementById('grid');
  slides.forEach(function(s,i){var a=document.createElement('a');a.href='#'+(i+1);
    a.innerHTML='<span>'+(i+1)+'</span>'+(s.getAttribute('data-title')||'');
    a.onclick=function(e){e.preventDefault();go(i);grid.classList.remove('on')};grid.appendChild(a)});
  document.addEventListener('keydown',function(e){
    if(/input|textarea/i.test(e.target.tagName))return;
    var k=e.key;
    // On the video slide, space/K toggles playback instead of advancing
    var v=slides[cur].querySelector('video');
    if(v&&(k===' '||k==='k'||k==='K')&&!e.shiftKey){e.preventDefault();if(v.paused)v.play();else v.pause();return}
    if(document.activeElement&&document.activeElement.tagName==='VIDEO')document.activeElement.blur();
    if(k==='ArrowRight'||k==='ArrowDown'||k==='PageDown'||(k===' '&&!e.shiftKey)){e.preventDefault();go(cur+1)}
    else if(k==='ArrowLeft'||k==='ArrowUp'||k==='PageUp'||(k===' '&&e.shiftKey)){e.preventDefault();go(cur-1)}
    else if(k==='Home')go(0);else if(k==='End')go(N-1);
    else if(k==='f'||k==='F'){if(!document.fullscreenElement)root.requestFullscreen&&root.requestFullscreen();else document.exitFullscreen()}
    else if(k==='b'||k==='B'||k==='.'){var b=document.getElementById('black');b.style.display=b.style.display==='block'?'none':'block'}
    else if(k==='g'||k==='G'){grid.classList.toggle('on')}
    else if(k==='Escape'){grid.classList.remove('on')}
    else if(k==='n'||k==='N'){var n=slides[cur].querySelector('.notes');if(n)console.log('Notas '+(cur+1)+': '+n.textContent.trim())}
  },true);
  document.getElementById('nav-l').onclick=function(){go(cur-1)};
  document.getElementById('nav-r').onclick=function(){go(cur+1)};
  var tx=null,ty=null;
  window.addEventListener('touchstart',function(e){if(e.target.closest&&e.target.closest('video')){tx=null;return}tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
  window.addEventListener('touchend',function(e){if(tx===null)return;var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))go(cur+(dx<0?1:-1));tx=null},{passive:true});
  window.addEventListener('resize',function(){fit();placeNav()});window.addEventListener('hashchange',fromHash);
  fit();fromHash();
  window.__deck={go:go,N:N,slides:slides};
})();

(function(){
var c=document.getElementById('clock');
function t(){if(!c)return;try{c.textContent='VAN(BC) '+new Date().toLocaleTimeString('en-US',{timeZone:'America/Vancouver',hour:'numeric',minute:'2-digit'})}catch(e){c.textContent='VAN(BC)'}}
t();setInterval(t,30000);
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var h=document.querySelector('.hero h1');
if(h&&!rm){var i=0;h.setAttribute('aria-label',h.textContent);h.innerHTML=h.textContent.trim().split(/\s+/).map(function(w){return '<span class="w" aria-hidden="true"><i style="--i:'+(i++)+'">'+w+'</i></span>'}).join(' ')}
var els=document.querySelectorAll('.idx,main h2,.card,.item,.crow,.skillgrid>div,.tabs,.lede2,#gbform,.sub');
els.forEach(function(e,n){e.classList.add('rv');e.style.setProperty('--d',((n%3)*80)+'ms')});
if('IntersectionObserver' in window&&!rm){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});els.forEach(function(e){io.observe(e)})}
else els.forEach(function(e){e.classList.add('in')});
document.querySelectorAll('[data-t]').forEach(function(b){b.addEventListener('click',function(){setTimeout(function(){document.querySelectorAll('.pane.on .rv').forEach(function(e){e.classList.add('in')})},30)})});
var hc=document.querySelector('.hc'),sc=document.querySelector('.sculpt');
if(hc&&sc&&!rm&&matchMedia('(hover:hover)').matches){
 window.addEventListener('mousemove',function(e){var r=hc.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/innerWidth,y=(e.clientY-(r.top+r.height/2))/innerHeight;hc.classList.add('tilt');sc.style.transform='rotateY('+(x*55).toFixed(1)+'deg) rotateX('+(-y*40).toFixed(1)+'deg)'});
 document.addEventListener('mouseleave',function(){hc.classList.remove('tilt');sc.style.transform=''});
}
})();

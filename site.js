(function(){
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches,D=document;
var c=D.getElementById('clock');function tick(){try{c.textContent='VAN[BC] '+new Date().toLocaleTimeString('en-US',{timeZone:'America/Vancouver',hour:'numeric',minute:'2-digit'})}catch(e){}}tick();setInterval(tick,20000);
if(window.Lenis&&!rm){var lenis=new Lenis({anchors:{offset:-(innerWidth<700?81:56)},autoRaf:true});window.__lenis=lenis}
// cursor
var dot=D.getElementById('dot');
if(fine){D.documentElement.classList.add('cur');addEventListener('mousemove',function(e){dot.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';var t=e.target;dot.classList.toggle('inv',!!(t.closest&&(t.closest('.ink')||t.closest('.float:not(:hover)')||t.closest('.badge')||t.closest('.blade.k'))));dot.classList.toggle('on',!!(t.closest&&t.closest('a,button,input')))},{passive:true})}
// scroll spy + header tone
var links=[].slice.call(D.querySelectorAll('nav a')),work=D.getElementById('work'),about=D.querySelector('.other'),contact=D.getElementById('contact');
function spy(){var y=innerHeight*.4,cur='';if(work.getBoundingClientRect().top<y)cur='work';if(about.getBoundingClientRect().top<y)cur='about';if(contact.getBoundingClientRect().top<y)cur='contact';
links.forEach(function(a){a.classList.toggle('on',a.dataset.s===cur)});var ct=contact.getBoundingClientRect().top;D.body.classList.toggle('onink',ct<28);D.body.classList.toggle('lowink',ct<innerHeight-40)}
addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);spy();
// giant heading
var g=D.getElementById('giant');function fit(){if(innerWidth<700){g.style.fontSize='';return}g.style.fontSize='100px';var w=g.getBoundingClientRect().width,cw=g.parentNode.clientWidth;if(w)g.style.fontSize=(100*cw/w*.995)+'px'}
if(D.fonts&&D.fonts.ready)D.fonts.ready.then(fit);fit();addEventListener('resize',fit);
// fan
var fan=D.getElementById('fan'),P=[['Data analysis','471,046','Collision records, Transport Canada'],['Data analysis','Null result','Signal vs noise, published as found'],['Machine learning','RMSE 1.38','Final grades, 0 to 20 scale'],['Code','GitHub','lautrevor / data-science-portfolio']];
for(var i=0;i<8;i++){var p=P[i%4],b=D.createElement('div');b.className='blade'+(i%2?' k':'');b.style.setProperty('--i',i);var h='<span>['+p[0]+']</span><b>'+p[1]+'</b><span>'+p[2]+'</span>';b.innerHTML='<div>'+h+'</div><div>'+h+'</div>';fan.appendChild(b)}
// marquee duplicate
var tr=D.getElementById('track');tr.innerHTML+=tr.innerHTML;
// monogram follows pointer
var m=D.querySelector('.mono3d'),s=D.querySelector('.sculpt');
if(fine&&!rm){addEventListener('mousemove',function(e){if(scrollY>innerHeight||m.classList.contains('has-gl'))return;var x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;m.classList.add('tilt');s.style.transform='rotateY('+(x*60).toFixed(1)+'deg) rotateX('+(-y*40).toFixed(1)+'deg)'},{passive:true})}
// copy
var cp=D.getElementById('copy');cp.addEventListener('click',function(){var done=function(){cp.textContent='Copied';cp.classList.add('ok');setTimeout(function(){cp.textContent='Copy';cp.classList.remove('ok')},1500)};
if(navigator.clipboard)navigator.clipboard.writeText('trevorlau12@gmail.com').then(done,done);else done()});
})();

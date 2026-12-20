(function(){
var box=document.getElementById('skyBox');if(!box)return;
var c=box.querySelector('canvas'),x=c.getContext('2d'),tip=box.querySelector('.tip'),list=document.getElementById('marks'),count=document.getElementById('count'),form=document.getElementById('gbform'),msg=document.getElementById('gbmsg');
var ENDPOINT=(window.GUESTBOOK_URL||'').trim();var KEY='tl_marks_v1',LAST='tl_last_mark';
var COLORS={iris:'#8052ff',saffron:'#ffb829',verdant:'#1fb898',white:'#ffffff'};var marks=[],W,H;
function esc(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
var BAD=/(https?:|www\.|\.com|fuck|shit|bitch|cunt|nigg|fag|slut)/i;
function load(cb){if(ENDPOINT){fetch(ENDPOINT).then(function(r){return r.json()}).then(function(d){marks=d;cb()}).catch(function(){marks=local();cb()})}else{marks=local();cb()}}
function local(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function save(m){if(ENDPOINT){return fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)}).catch(function(){})}try{var a=local();a.push(m);localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
function size(){var d=Math.min(devicePixelRatio||1,2),r=c.getBoundingClientRect();W=r.width;H=r.height;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);draw()}
function tri(cx,cy,s,col,glow){x.strokeStyle=col;x.shadowColor=col;x.shadowBlur=glow?14:0;x.lineWidth=1.5;x.beginPath();for(var k=0;k<3;k++){var a=-1.5708+k*2.0944;var px=cx+Math.cos(a)*s,py=cy+Math.sin(a)*s;k?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();x.stroke()}
function draw(){x.clearRect(0,0,W,H);marks.forEach(function(m){tri(m.x*W,m.y*H,9,COLORS[m.c]||'#fff',true)});x.shadowBlur=0}
function render(){draw();list.innerHTML='';marks.slice(-8).reverse().forEach(function(m){var li=document.createElement('li');li.innerHTML='<b>'+esc(m.n||'Anonymous')+'</b>'+(m.t?' <span>'+esc(m.t)+'</span>':'');list.appendChild(li)});
 count.textContent=marks.length+(marks.length===1?' mark':' marks')+(ENDPOINT?' so far':' on this device')}
c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,hit=null;marks.forEach(function(m){var dx=m.x*W-mx,dy=m.y*H-my;if(dx*dx+dy*dy<200)hit=m});
 if(hit){tip.textContent=(hit.n||'Anonymous')+(hit.t?': '+hit.t:'');tip.style.left=Math.min(mx+12,W-200)+'px';tip.style.top=(my-26)+'px';tip.style.opacity=1}else tip.style.opacity=0});
c.addEventListener('pointerleave',function(){tip.style.opacity=0});
form.addEventListener('submit',function(e){e.preventDefault();msg.textContent='';var n=form.name.value.trim().slice(0,30),t=form.note.value.trim().slice(0,80),col=form.color.value||'iris';
 if(BAD.test(n+' '+t)){msg.textContent='Please keep it friendly and link-free.';return}
 var today=new Date().toDateString();try{if(localStorage.getItem(LAST)===today){msg.textContent='One mark per day. Come back tomorrow.';return}}catch(er){}
 var m={n:n,t:t,c:col,x:.06+Math.random()*.88,y:.1+Math.random()*.8};marks.push(m);save(m);try{localStorage.setItem(LAST,today)}catch(er){}
 form.reset();render();msg.textContent='Added. Thanks for stopping by.'});
size();addEventListener('resize',size);load(render);
})();

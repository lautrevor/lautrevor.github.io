(function(){
var cv=document.getElementById('pad');if(!cv)return;
var cx=cv.getContext('2d'),form=document.getElementById('noteform'),msg=document.getElementById('gbmsg'),wall=document.getElementById('wall'),count=document.getElementById('count');
var ENDPOINT=(window.GUESTBOOK_URL||'').trim(),KEY='tl_notes_v1',LAST='tl_last_note',bg='#89cff0',strokes=[],cur=null,notes=[];
var BAD=/(https?:|www\.|\.com|fuck|shit|bitch|cunt|nigg|fag|slut)/i;
function paint(){cx.fillStyle=bg;cx.fillRect(0,0,520,520);cx.strokeStyle='#080707';cx.lineWidth=8;cx.lineCap='round';cx.lineJoin='round';
 strokes.forEach(function(s){cx.beginPath();cx.moveTo(s[0][0],s[0][1]);if(s.length===1)cx.lineTo(s[0][0]+.1,s[0][1]);for(var i=1;i<s.length;i++)cx.lineTo(s[i][0],s[i][1]);cx.stroke()})}
function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*520/r.width,(e.clientY-r.top)*520/r.height]}
cv.addEventListener('pointerdown',function(e){e.preventDefault();cv.setPointerCapture(e.pointerId);cur=[pos(e)];strokes.push(cur);paint()});
cv.addEventListener('pointermove',function(e){if(!cur)return;cur.push(pos(e));paint()});
['pointerup','pointercancel','pointerleave'].forEach(function(n){cv.addEventListener(n,function(){cur=null})});
[].forEach.call(document.querySelectorAll('.sw'),function(b){b.addEventListener('click',function(){bg=b.dataset.c;[].forEach.call(document.querySelectorAll('.sw'),function(x){x.classList.toggle('on',x===b)});paint()})});
document.getElementById('clr').addEventListener('click',function(){strokes=[];paint()});
function esc(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function local(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function ok(n){return n&&typeof n.img==='string'&&/^data:image\/(png|jpeg);base64,/.test(n.img)}
function render(){wall.innerHTML='';var list=notes.filter(ok).slice(-40).reverse();
 if(!list.length){wall.innerHTML='<p class="empty">No notes yet. Be the first.</p>'}
 list.forEach(function(n,i){var d=document.createElement('div');d.className='note';d.style.setProperty('--r',(((i*37)%9)-4)+'deg');d.innerHTML='<img alt="Drawing by '+esc(n.n||'Anonymous')+'" src="'+n.img+'"><span>'+esc(n.n||'Anonymous')+'</span>';wall.appendChild(d)});
 count.textContent=list.length?list.length+(list.length===1?' note':' notes')+(ENDPOINT?'':' · saved on this device'):''}
function load(){if(ENDPOINT){fetch(ENDPOINT).then(function(r){return r.json()}).then(function(d){notes=d;render()}).catch(function(){notes=local();render()})}else{notes=local();render()}}
form.addEventListener('submit',function(e){e.preventDefault();var n=form.name.value.trim().slice(0,30);
 if(!strokes.length){msg.textContent='Draw something first.';return}
 if(BAD.test(n)){msg.textContent='Please keep the name friendly and link-free.';return}
 var today=new Date().toDateString();try{if(localStorage.getItem(LAST)===today){msg.textContent='One note per day. Come back tomorrow.';return}}catch(er){}
 var t=document.createElement('canvas');t.width=t.height=260;t.getContext('2d').drawImage(cv,0,0,260,260);
 var note={n:n,img:t.toDataURL('image/png')};notes.push(note);
 if(ENDPOINT){fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(note)}).catch(function(){})}
 else{try{var a=local();a.push(note);localStorage.setItem(KEY,JSON.stringify(a.slice(-40)))}catch(er){}}
 try{localStorage.setItem(LAST,today)}catch(er){}
 strokes=[];paint();form.reset();render();msg.textContent='Stuck. Thanks for stopping by.'});
paint();load();
})();

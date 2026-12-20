(function(){
var facts=["I speak English, Cantonese and Mandarin.","My Chinese name is 劉俊邦.","I was born in Hong Kong.","Off the keyboard: gym, golf and swimming.","Yes, I still play Pokémon GO.","I think in English, but use Canto at home.","I am into personal finance and investing.","I helped build CourseMonkey. It is live!"],i=0;
var b=document.getElementById('fact-btn'),f=document.getElementById('fact');
if(b)b.addEventListener('click',function(){f.textContent=facts[i++%facts.length]});
var form=document.getElementById('gbform');if(!form)return;
var list=document.getElementById('marks'),count=document.getElementById('count'),msg=document.getElementById('gbmsg');
var ENDPOINT=(window.GUESTBOOK_URL||'').trim(),KEY='tl_marks_v2',LAST='tl_last_mark',marks=[];
var BAD=/(https?:|www\.|\.com|fuck|shit|bitch|cunt|nigg|fag|slut)/i;
function esc(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function local(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function render(){list.innerHTML='';marks.slice(-10).reverse().forEach(function(m){var li=document.createElement('li');li.innerHTML='<b>'+esc(m.n||'Anonymous')+'</b>'+(m.t?' <span>'+esc(m.t)+'</span>':'');list.appendChild(li)});
 count.textContent=marks.length?marks.length+(marks.length===1?' mark':' marks')+(ENDPOINT?' so far':' saved on this device'):'No marks yet. Be the first.'}
function load(){if(ENDPOINT){fetch(ENDPOINT).then(function(r){return r.json()}).then(function(d){marks=d;render()}).catch(function(){marks=local();render()})}else{marks=local();render()}}
form.addEventListener('submit',function(e){e.preventDefault();msg.textContent='';var n=form.name.value.trim().slice(0,30),t=form.note.value.trim().slice(0,80);
 if(BAD.test(n+' '+t)){msg.textContent='Please keep it friendly and link-free.';return}
 var today=new Date().toDateString();try{if(localStorage.getItem(LAST)===today){msg.textContent='One mark per day. Come back tomorrow.';return}}catch(er){}
 var m={n:n,t:t};marks.push(m);
 if(ENDPOINT){fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)}).catch(function(){})}else{try{var a=local();a.push(m);localStorage.setItem(KEY,JSON.stringify(a))}catch(er){}}
 try{localStorage.setItem(LAST,today)}catch(er){}
 form.reset();render();msg.textContent='Added. Thanks for stopping by.'});
load();
})();

(function(){
var c=document.getElementById('portrait');if(!c||!window.PORTRAIT)return;
var x=c.getContext('2d'),D=window.PORTRAIT.p,N=D.length,asp=window.PORTRAIT.aspect;
var COL=['#ffffff','#ffb829','#ff9bb5','#8052ff','#15846e','#8052ff','#5b7bff'];
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var hx=new Float32Array(N),hy=new Float32Array(N),px=new Float32Array(N),py=new Float32Array(N),vx=new Float32Array(N),vy=new Float32Array(N),
 sz=new Float32Array(N),ang=new Float32Array(N),ph=new Float32Array(N),cl=new Uint8Array(N),W,H,dpr=1,fx,fy,fw,fh;
var ptr={x:-999,y:-999,down:false},mode={swirl:0,dance:false,t:0};
function size(){dpr=Math.min(devicePixelRatio||1,2);var r=c.getBoundingClientRect();W=r.width;H=r.height;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
 fh=Math.min(H*.96,W/asp*.96);fw=fh*asp;fx=(W-fw)/2;fy=(H-fh)/2;
 for(var i=0;i<N;i++){var d=D[i];var nx=fx+d[0]*fw,ny=fy+d[1]*fh;if(!hx[i]){px[i]=nx+(Math.random()-.5)*W;py[i]=ny+(Math.random()-.5)*H*.8;}
 hx[i]=nx;hy[i]=ny;cl[i]=d[2];ph[i]=d[3];sz[i]=(1.3+d[3]*1.7)*(fh/560)+.7;ang[i]=d[3]*6.283}
 if(reduce){for(var j=0;j<N;j++){px[j]=hx[j];py[j]=hy[j]}draw()}}
function draw(){x.clearRect(0,0,W,H);x.lineWidth=1;x.lineJoin='round';
 for(var k=0;k<COL.length;k++){x.strokeStyle=COL[k];x.beginPath();for(var i=0;i<N;i++){if(cl[i]!==k)continue;var s=sz[i],a=ang[i],X=px[i],Y=py[i];
 x.moveTo(X+Math.cos(a)*s,Y+Math.sin(a)*s);x.lineTo(X+Math.cos(a+2.0944)*s,Y+Math.sin(a+2.0944)*s);x.lineTo(X+Math.cos(a+4.1888)*s,Y+Math.sin(a+4.1888)*s);x.closePath()}x.stroke()}}
function step(){mode.t+=.04;var R=70,R2=R*R;
 for(var i=0;i<N;i++){var tx=hx[i],ty=hy[i];
  if(mode.dance){tx+=Math.sin(mode.t*2+hy[i]*.03)*(10+ (fh-(hy[i]-fy))*.02);ty+=Math.abs(Math.sin(mode.t*2))*-8*(1-(hy[i]-fy)/fh*.5)}
  vx[i]+=(tx-px[i])*.035;vy[i]+=(ty-py[i])*.035;
  var dx=px[i]-ptr.x,dy=py[i]-ptr.y,d2=dx*dx+dy*dy;
  if(d2<R2*(ptr.down?4:1)){var d=Math.sqrt(d2)+.01,f=(1-d/(R*(ptr.down?2:1)));if(ptr.down){vx[i]+=(-dy/d)*f*2.4-dx/d*f*.9;vy[i]+=(dx/d)*f*2.4-dy/d*f*.9}else{vx[i]+=dx/d*f*3.2;vy[i]+=dy/d*f*3.2}}
  if(mode.swirl>0){var cx=W/2,cy=H/2,rx=px[i]-cx,ry=py[i]-cy,rd=Math.sqrt(rx*rx+ry*ry)+1;vx[i]+=-ry/rd*.9;vy[i]+=rx/rd*.9}
  vx[i]*=.86;vy[i]*=.86;px[i]+=vx[i];py[i]+=vy[i]}
 if(mode.swirl>0)mode.swirl--;}
function loop(){step();draw();requestAnimationFrame(loop)}
function pos(e){var r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
c.addEventListener('pointermove',function(e){var p=pos(e);ptr.x=p.x;ptr.y=p.y});
c.addEventListener('pointerleave',function(){ptr.x=ptr.y=-999;ptr.down=false});
c.addEventListener('pointerdown',function(e){var p=pos(e);ptr.x=p.x;ptr.y=p.y;ptr.down=true;fact()});
addEventListener('pointerup',function(){ptr.down=false});
var facts=["I speak English, Cantonese and Mandarin.","My Chinese name is 劉俊邦.","I was born in Hong Kong.","Off the keyboard: gym, golf and swimming.","Yes, I still play Pokémon GO.","I think in English, but use Canto at home.","I am into personal finance and investing.","I helped build CourseMonkey. It is live!"],fi=0,ft;
var fe=document.getElementById('fact');
function fact(){if(!fe)return;fe.textContent=facts[fi++%facts.length];clearTimeout(ft);ft=setTimeout(function(){fe.textContent=''},4500)}
function burst(){for(var i=0;i<N;i++){var a=Math.random()*6.283,s=6+Math.random()*14;vx[i]+=Math.cos(a)*s;vy[i]+=Math.sin(a)*s}}
document.querySelectorAll('[data-fx]').forEach(function(b){b.addEventListener('click',function(){var f=b.dataset.fx;
 if(f==='scatter')burst();else if(f==='swirl')mode.swirl=120;else if(f==='dance'){mode.dance=!mode.dance;b.classList.toggle('on',mode.dance)}})});
size();addEventListener('resize',function(){size()});
if(!reduce)requestAnimationFrame(loop);
})();

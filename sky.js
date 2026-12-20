(function(){
var c=document.getElementById('sky');if(!c)return;var x=c.getContext('2d'),W,H,P=[],cols=['#8052ff','#ffb829','#15846e','#6a7bff','#b06cff'];
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function size(){var d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)}
function init(){P=[];var n=Math.round(W*H/16000);for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.12,vy:(Math.random()-.5)*.12,r:Math.random()*Math.PI*2,s:3+Math.random()*4,c:cols[i%cols.length],a:.25+Math.random()*.6})}
function draw(){x.clearRect(0,0,W,H);x.lineWidth=1;for(var i=0;i<P.length;i++){var p=P[i];if(!reduce){p.x+=p.vx;p.y+=p.vy;p.r+=.002;if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10;if(p.y<-10)p.y=H+10;if(p.y>H+10)p.y=-10}
x.globalAlpha=p.a;x.strokeStyle=p.c;x.beginPath();for(var k=0;k<3;k++){var a=p.r+k*2.0944;var px=p.x+Math.cos(a)*p.s,py=p.y+Math.sin(a)*p.s;k?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();x.stroke()}
if(!reduce)requestAnimationFrame(draw)}
size();init();draw();addEventListener('resize',function(){size();init();if(reduce)draw()});
})();

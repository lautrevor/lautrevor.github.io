(function(){var c=document.getElementById('clock');if(!c)return;
function t(){try{c.textContent='VAN(BC) '+new Date().toLocaleTimeString('en-US',{timeZone:'America/Vancouver',hour:'numeric',minute:'2-digit'})}catch(e){c.textContent='VAN(BC)'}}
t();setInterval(t,30000)})();

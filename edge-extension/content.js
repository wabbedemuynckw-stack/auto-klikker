(function () {
'use strict';
if (document.getElementById('akw-edge-panel')) return;
const VERSION='1.1.0', MAX_CPS=20;
const panel=document.createElement('section'); panel.id='akw-edge-panel';
panel.innerHTML=[
'<style>',
'#akw-edge-panel{position:fixed;right:18px;bottom:18px;z-index:2147483647;width:380px;max-width:calc(100vw - 24px);max-height:calc(100vh - 32px);overflow:auto;background:#15171b;color:#b9c3cf;border:2px solid #ff3545;border-radius:11px;padding:10px 13px;font:12px/1.4 Consolas,monospace;box-shadow:0 0 16px #ff354533}',
'#akw-edge-panel *{box-sizing:border-box}#akw-edge-panel button,#akw-edge-panel input,#akw-edge-panel select{font:inherit;background:#20242a;color:#d4dbe4;border:1px solid #4d5964;border-radius:6px;padding:4px 7px}#akw-edge-panel button{cursor:pointer}',
'#akw-edge-panel .top{display:flex;justify-content:space-between;align-items:center;gap:6px}.brand{color:#ff626b;font-weight:bold}.state{color:#ff5963;font-weight:bold}.active{border-color:#39d98a!important}.active .state{color:#39d98a!important}.line{margin:6px 0}.muted{color:#9299a3;font-size:10px}.rate{width:55px;text-align:center;color:#ff737b}.extras{margin-top:7px;padding-top:7px;border-top:1px solid #34383e}.hidden{display:none!important}.history{max-height:130px;overflow:auto;line-height:1.55}.target{overflow-wrap:anywhere;color:#f0c674}.primary{border-color:#39a875!important;background:#17382b!important}.footer{border-top:1px solid #34383e;margin-top:7px;padding-top:5px;color:#9299a3;font-size:10px}',
'@media(max-width:420px){#akw-edge-panel{right:8px;bottom:8px;width:calc(100vw - 16px)}}',
'</style>',
'<div class="top"><span class="brand">AUTO KLIKKER WABSKIE v'+VERSION+'</span><span><button id="akw-info">INFO [I]</button> <button id="akw-settings">⚙</button> <button id="akw-close">×</button></span></div>',
'<div class="line state" id="akw-state">🔴 AC: UIT</div>',
'<div class="line">Klikdoel: <span class="target" id="akw-target">Nog niet gekozen</span></div>',
'<div class="line"><button id="akw-pick">Kies doel</button> <button id="akw-clear">Wis doel</button></div>',
'<div class="line">Snelheid: <button id="akw-minus">−</button> <input class="rate" id="akw-rate" type="number" min="1" max="20" value="10"> <button id="akw-plus">+</button> CPS <span class="muted">(max. 20)</span></div>',
'<div class="line">Modus: <select id="akw-mode"><option value="steady">Normaal</option><option value="ramp">Langzame opstart</option><option value="instant">Direct</option></select></div>',
'<div class="line"><label><input id="akw-pause-hidden" type="checkbox" checked> Pauzeer wanneer tabblad niet actief is</label></div>',
'<div class="line"><button class="primary" id="akw-start">▶ START</button> <button id="akw-stop">■ STOP</button> <span class="muted">Live: <b id="akw-live">0</b> CPS</span></div>',
'<div class="line muted" id="akw-status">Kies een doel op de pagina om te beginnen.</div>',
'<div class="extras hidden" id="akw-info-box">S = Start/stop · I = Info · M = volgende modus · A = achtergrondpauze · X = sluiten.<br>Gebruikt gewone programmatische klikken. Sommige websites weigeren die; er wordt geen websitebeveiliging omzeild.</div>',
'<div class="extras hidden" id="akw-settings-box"><strong>Updategeschiedenis</strong><div class="history muted">1.1.0 — Eerste afgewerkte Edge-testversie<br>1.0.9 — Betere klikcompatibiliteit<br>1.0.8 — Nieuwe naam en versiegeschiedenis<br>1.0.7 — Automatische updatecontrole<br>1.0.6 — Plus- en minknoppen<br>1.0.5 — Update-instellingen<br>1.0.4 — Sneltoetsen hersteld<br>1.0.3 — Kleiner bedieningspaneel<br>1.0.2 — Compactere vormgeving<br>1.0.1 — Nieuw ontwerp<br>1.0.0 — Eerste versie</div><p class="muted">Automatische updates worden door Edge geregeld na goedkeuring en publicatie in Microsoft Edge Add-ons. Lokale testversies krijgen geen winkelupdates.</p></div>',
'<div class="footer">[M] Modus · [A] Achtergrondpauze · [I] Info · [S] Start/stop · [X] Sluiten</div>'
].join('');
document.documentElement.appendChild(panel);
const $=id=>panel.querySelector('#akw-'+id);
let target=null, active=false, timer=null, startedAt=0, accumulator=0, clickCount=0, lastDisplay=performance.now(), picker=null, modeIndex=0;
const modes=['steady','ramp','instant'];
function status(t){$('status').textContent=t;}
function cps(){const n=Math.floor(Number($('rate').value)||1);$('rate').value=Math.max(1,Math.min(MAX_CPS,n));return Number($('rate').value);}
function setMode(n){modeIndex=(n+modes.length)%modes.length;$('mode').value=modes[modeIndex];}
function stop(message){active=false;if(timer)clearInterval(timer);timer=null;accumulator=0;panel.classList.remove('active');$('state').textContent='🔴 AC: UIT';$('live').textContent='0';if(message)status(message);}
function start(){
 if(!target||!target.isConnected){stop();status('Kies eerst een geldig klikdoel.');return;}
 stop();active=true;startedAt=performance.now();lastDisplay=startedAt;clickCount=0;accumulator=0;panel.classList.add('active');$('state').textContent='🟢 AC: AAN';status('Actief op het gekozen element.');
 timer=setInterval(()=>{
  if(!active)return;
  if($('pause-hidden').checked&&document.hidden){stop('Gepauzeerd omdat dit tabblad niet actief is.');return;}
  if(!target||!target.isConnected){stop('Het gekozen doel bestaat niet meer.');return;}
  const now=performance.now(),elapsed=now-startedAt;let rate=cps();
  if($('mode').value==='ramp')rate=Math.max(1,Math.floor(rate*Math.min(1,elapsed/4000)));else if($('mode').value==='steady')rate=Math.max(1,Math.floor(rate*Math.min(1,elapsed/1500)));
  accumulator+=rate/20;
  while(accumulator>=1&&active&&target&&target.isConnected){try{target.click();}catch(e){stop('Klikken op dit element lukte niet.');break;}accumulator-=1;clickCount++;}
  if(now-lastDisplay>=500){$('live').textContent=String(Math.round(clickCount/Math.max(.5,elapsed/1000)));lastDisplay=now;}
 },50);
}
function pickTarget(){
 stop('Klik nu op het element dat je wilt selecteren.');
 if(picker)document.removeEventListener('click',picker,true);
 picker=e=>{if(panel.contains(e.target))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();target=e.target;document.removeEventListener('click',picker,true);picker=null;$('target').textContent=(target.tagName||'element').toLowerCase()+(target.id?'#'+target.id:'');status('Doel geselecteerd. Druk op START.');};
 document.addEventListener('click',picker,true);
}
function closePanel(){stop();if(picker)document.removeEventListener('click',picker,true);panel.remove();}
$('pick').addEventListener('click',pickTarget);
$('clear').addEventListener('click',()=>{stop();target=null;$('target').textContent='Nog niet gekozen';status('Klikdoel gewist.');});
$('start').addEventListener('click',start);$('stop').addEventListener('click',()=>stop('Gestopt.'));
$('close').addEventListener('click',closePanel);
$('info').addEventListener('click',()=>$('info-box').classList.toggle('hidden'));
$('settings').addEventListener('click',()=>$('settings-box').classList.toggle('hidden'));
$('minus').addEventListener('click',()=>{$('rate').value=Math.max(1,cps()-1);});
$('plus').addEventListener('click',()=>{$('rate').value=Math.min(MAX_CPS,cps()+1);});
$('rate').addEventListener('change',cps);
$('mode').addEventListener('change',()=>{modeIndex=modes.indexOf($('mode').value);});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 const t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;
 if(!document.getElementById('akw-edge-panel'))return;
 const k=e.key.toLowerCase();
 if(k==='s'){e.preventDefault();active?stop('Gestopt via sneltoets.'):start();}
 if(k==='i')$('info-box').classList.toggle('hidden');
 if(k==='m')setMode(modeIndex+1);
 if(k==='a')$('pause-hidden').checked=!$('pause-hidden').checked;
 if(k==='x')closePanel();
},true);
})();
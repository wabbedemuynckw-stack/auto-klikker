(function () {
  'use strict';
  if (document.getElementById('acp-panel')) return;

  const VERSION = '1.0.1';
  const MAX_CPS = 20;
  const panel = document.createElement('section');
  panel.id = 'acp-panel';
  panel.innerHTML = `
    <style>
      #acp-panel{position:fixed;right:18px;bottom:18px;z-index:2147483647;width:320px;background:#10131b;color:#f4f6fb;border:2px solid #e34b55;border-radius:15px;padding:15px;font:13px/1.45 Arial,sans-serif;box-shadow:0 10px 34px #0009}
      #acp-panel *{box-sizing:border-box}#acp-panel header{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:16px;letter-spacing:.4px;margin-bottom:9px}
      #acp-panel button,#acp-panel input,#acp-panel select{background:#242a38;color:#fff;border:1px solid #465064;border-radius:8px;padding:8px}
      #acp-panel button{cursor:pointer;font-weight:700}#acp-panel button:hover{filter:brightness(1.18)}
      #acp-panel .wide{width:100%;margin:5px 0}#acp-panel .row{display:flex;gap:8px;align-items:center;margin:8px 0}#acp-panel .row>*{flex:1;min-width:0}
      #acp-panel .muted{color:#aab3c4;font-size:11px}#acp-panel .stat{font-size:23px;font-weight:800}#acp-panel .green{border-color:#35c47b}#acp-panel .orange{border-color:#f0a83c}
      #acp-panel .hidden{display:none!important}#acp-panel label{display:block;margin:7px 0}
      #acp-panel .statusbar{display:flex;align-items:center;justify-content:space-between;background:#1a1f2b;border-radius:8px;padding:7px 9px;margin:0 0 11px;font-weight:800}
      #acp-panel .state{color:#ff737b}#acp-panel.green .state{color:#50dc96}#acp-panel.orange .state{color:#ffc15c}
      #acp-panel .section-title{font-size:10px;letter-spacing:1px;color:#8792a6;font-weight:800;margin:11px 0 4px}
      #acp-panel .keygrid{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:8px}
      #acp-panel .keygrid span{background:#1b2130;border-radius:6px;padding:5px 7px;font-size:10px;color:#c5ccda}
    </style>
    <header><span>AUTO CLICKER PRO</span><button id="acp-close" title="Sluiten">✕</button></header>
    <div class="statusbar"><span>STATUS</span><span class="state" id="acp-state">● UIT</span></div>
    <div class="row"><div><div class="muted">LIVE CPS</div><div class="stat" id="acp-live">0</div></div><div><div class="muted">TARGET CPS · MAX. 20</div><input id="acp-rate" type="number" min="1" max="20" value="10"></div></div>
    <div class="section-title">BEDIENING</div>
    <div class="row"><select id="acp-mode"><option value="turbo">Turbo</option><option value="normal" selected>Normaal</option><option value="slow">Langzame opstart</option></select><button id="acp-pick">Kies doel</button></div>
    <button class="wide" id="acp-toggle">▶ START</button>
    <div class="section-title">VEILIGHEID</div>
    <div class="row"><label><input id="acp-anti" type="checkbox" checked> Anti-Crash: AAN</label><label><input id="acp-scan" type="checkbox" checked> Website-scan: AAN</label></div>
    <div class="row"><button id="acp-settings">⚙ Instellingen</button><button id="acp-info">[I] INFO</button></div>
    <div class="keygrid"><span>[S] Start / Stop</span><span>[M] Modus</span><span>[A] Anti-Crash</span><span>[W] Website-scan</span><span>[I] Info</span><span>[X] Sluiten</span></div>
    <div id="acp-settings-box" class="hidden"><label><input id="acp-update" type="checkbox" checked> Updates controleren</label><label><input id="acp-auto-install" type="checkbox"> Automatisch installeren</label><button id="acp-check" class="wide">Controleer update</button><div id="acp-update-message" class="muted"></div><p class="muted">Automatisch installeren staat standaard uit. Je kunt een update ook uitstellen en later opnieuw controleren.</p></div>
    <div id="acp-info-box" class="hidden muted">Turbo start meteen. Normaal bouwt op in 2–5 seconden. Langzame opstart bouwt op in 10–15 seconden. Alleen het door jou gekozen element wordt aangeklikt. De praktische limiet is 20 CPS; websites kunnen synthetische klikken weigeren. S = start/stop, M = modus, A = Anti-Crash, W = website-scan, I = info, X = sluiten.</div>
    <div class="muted" id="acp-status">Selecteer eerst een doel op deze pagina.</div>
  `;
  document.documentElement.appendChild(panel);
  const $ = id => panel.querySelector('#acp-' + id);
  let target = null, running = false, timer = null, count = 0, lastCountAt = performance.now(), startedAt = 0, actualCps = 0;
  let updateBusy = false;
  function status(s){ $('status').textContent=s; }
  function stop(){running=false;if(timer)clearInterval(timer);timer=null;$('toggle').textContent='▶ START';panel.classList.remove('green');$('state').textContent='● UIT';$('live').textContent='0';actualCps=0;}
  function start(){
    if(!target || !target.isConnected){status('Kies eerst een geldig doel.');return;}
    running=true;startedAt=performance.now();lastCountAt=startedAt;count=0;$('toggle').textContent='■ STOP';$('state').textContent='● AAN';panel.classList.add('green');status('Actief — alleen het gekozen doel wordt aangeklikt.');
    timer=setInterval(()=>{
      if(!running||updateBusy)return;
      const now=performance.now();
      let desired=Math.max(1,Math.min(MAX_CPS,Number($('rate').value)||1));
      let mode=$('mode').value, ramp=1;
      if(mode==='normal') ramp=Math.min(1,(now-startedAt)/3500);
      if(mode==='slow') ramp=Math.min(1,(now-startedAt)/12000);
      let rate=Math.max(1,Math.floor(desired*ramp));
      if($('scan').checked){
        const drift=now-lastCountAt;
        if(drift>220){rate=Math.min(rate,2);}
      }
      if($('anti').checked && document.hidden) {status('Gepauzeerd: tabblad niet zichtbaar.');return;}
      const n=Math.max(1,Math.floor(rate/5));
      for(let i=0;i<n;i++){ if(target && target.isConnected) target.click(); else {stop();status('Doel bestaat niet meer.');break;} count++; }
      const elapsed=now-lastCountAt;
      if(elapsed>=500){actualCps=Math.round((count/(now-startedAt))*10)/10;$('live').textContent=String(Math.min(MAX_CPS,Math.round((count/(now-startedAt))*10)));lastCountAt=now;}
    },200);
  }
  $('toggle').addEventListener('click',()=>running?stop():start());
  $('pick').addEventListener('click',()=>{
    stop();status('Klik nu op het element dat je wilt aanklikken.');
    const pick=e=>{if(panel.contains(e.target))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();target=e.target;document.removeEventListener('click',pick,true);status('Doel gekozen: '+(target.tagName||'element').toLowerCase());};
    document.addEventListener('click',pick,true);
  });
  $('close').addEventListener('click',()=>{stop();panel.remove();});
  $('settings').addEventListener('click',()=>$('settings-box').classList.toggle('hidden'));
  $('info').addEventListener('click',()=>$('info-box').classList.toggle('hidden'));
  $('rate').addEventListener('change',()=>{$('rate').value=Math.max(1,Math.min(MAX_CPS,Number($('rate').value)||1));});
  let availableUpdate = null;
  const PAGES = 'https://wabbedemuynckw-stack.github.io/auto-klikker/';
  function newerVersion(a,b){
    const x=String(a).split('.').map(Number), y=String(b).split('.').map(Number);
    for(let i=0;i<3;i++){if((x[i]||0)>(y[i]||0))return true;if((x[i]||0)<(y[i]||0))return false;}
    return false;
  }
  async function checkUpdate(manual){
    if(!$('update').checked){if(manual)status('Updatecontrole staat uit.');return;}
    panel.classList.add('orange');status('Update controleren…');
    try{
      const res=await fetch(PAGES+'version.json?check='+Date.now(),{cache:'no-store'});
      if(!res.ok)throw new Error('Updatebestand niet bereikbaar');
      const info=await res.json();
      if(!newerVersion(info.version,VERSION)){
        $('update-message').textContent='Je gebruikt de nieuwste versie ('+VERSION+').';
        status('Geen update beschikbaar.');panel.classList.remove('orange');return;
      }
      availableUpdate=info;
      $('update-message').textContent='Nieuwe versie '+info.version+' beschikbaar: '+(info.release_notes||'Nieuwe versie.');
      status('Update beschikbaar.');
      if($('auto-install').checked){installUpdate();return;}
      const accept=document.createElement('button');accept.textContent='ACCEPTEREN';accept.className='wide';
      const later=document.createElement('button');later.textContent='LATER';later.className='wide';
      accept.addEventListener('click',installUpdate);
      later.addEventListener('click',()=>{ $('update-message').textContent='Update uitgesteld. Je kunt later opnieuw controleren.'; status('Update uitgesteld.'); });
      $('update-message').append(accept,later);
    }catch(e){status('Updatecontrole mislukt. Probeer later opnieuw.');$('update-message').textContent='Updatecontrole niet gelukt: '+e.message;}
    panel.classList.remove('orange');
  }
  async function installUpdate(){
    if(!availableUpdate)return;
    updateBusy=true;stop();panel.classList.add('orange');status('Update installeren…');
    try{
      const res=await fetch(PAGES+'app.js?update='+Date.now(),{cache:'no-store'});
      if(!res.ok)throw new Error('Download mislukt');
      const source=await res.text();
      if(!source.includes("const VERSION = '"+availableUpdate.version+"'"))throw new Error('Versiecontrole mislukt');
      panel.remove();
      const blob=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
      const script=document.createElement('script');script.src=blob;
      script.onload=()=>URL.revokeObjectURL(blob);
      script.onerror=()=>{URL.revokeObjectURL(blob);status('Update laden mislukt.');};
      document.documentElement.appendChild(script);
    }catch(e){updateBusy=false;panel.classList.remove('orange');status('Update mislukt; huidige versie blijft beschikbaar.');$('update-message').textContent='Installeren is niet gelukt. Probeer later opnieuw.';}
  }
  $('check').addEventListener('click',()=>checkUpdate(true));
  if($('update').checked)checkUpdate(false);
  document.addEventListener('keydown',e=>{
    if(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
    if(e.key.toLowerCase()==='s')running?stop():start();
    if(e.key.toLowerCase()==='m')$('mode').selectedIndex=($('mode').selectedIndex+1)%3;
    if(e.key.toLowerCase()==='a')$('anti').checked=!$('anti').checked;
    if(e.key.toLowerCase()==='w')$('scan').checked=!$('scan').checked;
    if(e.key.toLowerCase()==='i')$('info-box').classList.toggle('hidden');
    if(e.key.toLowerCase()==='x')$('close').click();
  });
  document.addEventListener('visibilitychange',()=>{if($('anti').checked&&document.hidden&&running)status('Anti-Crash: tabblad op achtergrond.');});
  status('AUTO CLICKER PRO v'+VERSION+' geladen. Kies een doel.');
})();
(function () {
  'use strict';
  if (document.getElementById('acp-panel')) return;

  const VERSION = '1.0.9';
  const MAX_CPS = 20;
  const panel = document.createElement('section');
  panel.id = 'acp-panel';
  panel.innerHTML = `
    <style>
      #acp-panel{position:fixed;right:18px;bottom:18px;z-index:2147483647;width:440px;max-width:calc(100vw - 24px);background:#15171b;color:#b9c3cf;border:2px solid #ff3545;border-radius:11px;padding:9px 14px 8px;font:12px/1.35 Consolas,Monaco,"Courier New",monospace;box-shadow:0 0 15px #ff354533}
      #acp-panel *{box-sizing:border-box}#acp-panel button,#acp-panel input,#acp-panel select{font:inherit;background:#20242a;color:#d4dbe4;border:1px solid #4d5964;border-radius:6px;padding:3px 7px}
      #acp-panel button{cursor:pointer}#acp-panel button:hover{filter:brightness(1.2)}
      #acp-panel .top{display:flex;align-items:center;justify-content:space-between;margin-bottom:2px}
      #acp-panel .state{color:#ff5963;font-weight:700;letter-spacing:.2px}
      #acp-panel.green{border-color:#39d98a;box-shadow:0 0 15px #39d98a33}#acp-panel.green .state{color:#39d98a}
      #acp-panel.orange{border-color:#ffad42;box-shadow:0 0 15px #ffad4233}
      #acp-panel .info{color:#80d9ff;border-color:#5795aa;background:#1a2931;font-weight:700;padding:2px 9px}
      #acp-panel .line{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:1px 0}
      #acp-panel .blue{color:#70d7f4}#acp-panel .red{color:#ff626b}#acp-panel .muted{color:#858d98}
      #acp-panel .rate{width:52px;padding:0 3px;color:#ff737b;border:0;background:transparent}
      #acp-panel .mode{border:0;background:transparent;color:#ff737b;padding:0;max-width:170px}
      #acp-panel .footer{border-top:1px solid #34383e;margin-top:5px;padding-top:4px;color:#9299a3;font-size:10px;white-space:normal}
      @keyframes acp-update-blink{0%,100%{border-color:#ff3545;box-shadow:0 0 15px #ff354566}50%{border-color:#39d98a;box-shadow:0 0 22px #39d98a}}#acp-panel.update-found{animation:acp-update-blink .5s linear infinite}
      #acp-panel .hidden{display:none!important}#acp-panel .countdown{font-size:10px;color:#aab3bd;margin-right:5px}#acp-panel .extras{margin-top:7px;padding-top:6px;border-top:1px solid #34383e;font-size:12px}
      #acp-panel .extras button{margin:3px 4px 3px 0}#acp-panel label{cursor:pointer}#acp-panel .history{margin-top:5px;padding-top:5px;border-top:1px solid #34383e}#acp-panel .history select{max-width:95px}
      @media(max-width:420px){#acp-panel{right:8px;bottom:8px;padding:10px 12px;font-size:12px}#acp-panel .footer{font-size:10px}}
    </style>
    <div class="top"><span class="state" id="acp-state">🔴 AC: OFF (S: Start/Stop)</span><span><button class="info" id="acp-info">ℹ INFO [I]</button> <span id="acp-update-countdown" class="countdown">⟳ 05:00</span><button id="acp-settings-open" title="Update-instellingen">⚙ Updates</button> <button id="acp-close" title="Sluiten">×</button></span></div>
    <div class="line blue">🛡️ Anti-Crash: <label><input id="acp-anti" type="checkbox" checked> <span id="acp-anti-label">ON</span></label> (Max: 20 CPS) &nbsp;|&nbsp; <label><input id="acp-scan" type="checkbox" checked> <span id="acp-scan-label">Scan: ON</span></label></div>
    <div class="line red">⚡ Live CPS: <span id="acp-live">0</span></div>
    <div class="line red">🚀 Target: <button id="acp-minus" type="button" aria-label="Verlaag target CPS">−</button> <input class="rate" id="acp-rate" type="number" min="1" max="20" value="10"> <button id="acp-plus" type="button" aria-label="Verhoog target CPS">+</button> CPS &nbsp; <button id="acp-pick">Kies doel</button></div>
    <div class="line red">⚙️ Mode: <select class="mode" id="acp-mode"><option value="turbo">Turbo (direct)</option><option value="normal" selected>Normaal</option><option value="slow">Langzame opstart</option></select></div>
    <div class="footer">[M] Mode &nbsp;|&nbsp; [A] Anti-Crash &nbsp;|&nbsp; [W] Scan &nbsp;|&nbsp; [I] Info &nbsp;|&nbsp; [S] Start/Stop &nbsp;|&nbsp; [X] Sluit</div>
    <div id="acp-info-box" class="extras hidden">Start/stop: S. Modus: M. Anti-Crash: A. Website-scan: W. Info: I. Sluiten: X.<br>De kliklimiet is 20 CPS. Websites kunnen automatische klikken weigeren.<br><button id="acp-toggle">▶ START</button></div>
    <div id="acp-settings-box" class="extras hidden"><label><input id="acp-update" type="checkbox" checked> Updates controleren</label> <label>Elke <select id="acp-update-interval"><option value="5" selected>5 min</option><option value="10">10 min</option><option value="15">15 min</option><option value="30">30 min</option><option value="60">60 min</option></select></label><br><label><input id="acp-auto-install" type="checkbox"> Automatisch installeren</label> <button id="acp-check">Controleer nu</button><div id="acp-update-message" class="muted"></div><div class="history"><strong>Updategeschiedenis</strong><br><label>Versie kiezen: <select id="acp-history-version"><option value="1.0.0">1.0.0</option><option value="1.0.1">1.0.1</option><option value="1.0.2">1.0.2</option><option value="1.0.3">1.0.3</option><option value="1.0.4">1.0.4</option><option value="1.0.5">1.0.5</option><option value="1.0.6">1.0.6</option><option value="1.0.7">1.0.7</option><option value="1.0.8">1.0.8</option><option value="1.0.9" selected>1.0.9 (nieuwste)</option></select></label> <button id="acp-use-version">Gebruik versie</button><div id="acp-history-message" class="muted">Kies een versie om die te gebruiken. Oudere versies kunnen functies missen.</div><div class="muted" style="margin-top:4px">1.0.0 — Eerste versie<br>1.0.1 — Nieuw ontwerp<br>1.0.2 — Compactere vormgeving<br>1.0.3 — Kleiner bedieningspaneel<br>1.0.4 — Sneltoetsen hersteld<br>1.0.5 — Update-instellingen toegevoegd<br>1.0.6 — Plus- en minknoppen voor CPS<br>1.0.7 — Automatische updatecontrole en timer<br>1.0.8 — Nieuwe naam en versiegeschiedenis<br>1.0.9 — Betere klikcompatibiliteit en nauwkeurigere kliksnelheid</div></div></div>
    <div class="muted" id="acp-status" style="font-size:10px;margin-top:3px">Selecteer eerst een doel op deze pagina.</div>
  `
  document.documentElement.appendChild(panel);
  const $ = id => panel.querySelector('#acp-' + id);
  let target = null, running = false, timer = null, count = 0, lastCountAt = performance.now(), startedAt = 0, actualCps = 0, clickAccumulator = 0;
  let updateBusy = false;
  let updateCountdown=300,updateIntervalTimer=null,countdownTimer=null,blinkTimer=null,updateFound=false;
  function status(s){ $('status').textContent=s; }
  function performClick(el){
    const common={bubbles:true,cancelable:true,composed:true,view:window,button:0,buttons:1,detail:1};
    try{
      if(typeof PointerEvent==='function'){
        el.dispatchEvent(new PointerEvent('pointerover',{...common,pointerId:1,pointerType:'mouse',isPrimary:true}));
        el.dispatchEvent(new PointerEvent('pointermove',{...common,pointerId:1,pointerType:'mouse',isPrimary:true}));
        el.dispatchEvent(new PointerEvent('pointerdown',{...common,pointerId:1,pointerType:'mouse',isPrimary:true}));
        el.dispatchEvent(new PointerEvent('pointerup',{...common,pointerId:1,pointerType:'mouse',isPrimary:true,buttons:0}));
      }
      el.dispatchEvent(new MouseEvent('mouseover',common));
      el.dispatchEvent(new MouseEvent('mousedown',common));
      el.dispatchEvent(new MouseEvent('mouseup',{...common,buttons:0}));
      el.dispatchEvent(new MouseEvent('click',{...common,buttons:0}));
    }catch(err){try{el.click();}catch(_){}}
  }
  function stop(){running=false;if(timer)clearInterval(timer);timer=null;$('toggle').textContent='▶ START';panel.classList.remove('green');$('state').textContent='🔴 AC: OFF (S: Start/Stop)';$('live').textContent='0';actualCps=0;}
  function start(){
    if(!target || !target.isConnected){status('Kies eerst een geldig doel.');return;}
    running=true;startedAt=performance.now();lastCountAt=startedAt;count=0;clickAccumulator=0;$('toggle').textContent='■ STOP';$('state').textContent='🟢 AC: ON (S: Start/Stop)';panel.classList.add('green');status('Actief — alleen het gekozen doel wordt aangeklikt.');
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
      clickAccumulator += rate / 20;
      while(clickAccumulator >= 1){
        if(!target || !target.isConnected){stop();status('Doel bestaat niet meer.');break;}
        performClick(target);
        clickAccumulator -= 1;
        count++;
      }
      const elapsed=now-lastCountAt;
      if(elapsed>=500){actualCps=Math.round((count/(now-startedAt))*10)/10;$('live').textContent=String(Math.min(MAX_CPS,Math.round((count/(now-startedAt))*10)));lastCountAt=now;}
    },50);
  }
  $('toggle').addEventListener('click',()=>running?stop():start());
  $('pick').addEventListener('click',()=>{
    stop();status('Klik nu op het element dat je wilt aanklikken.');
    const pick=e=>{if(panel.contains(e.target))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();target=e.target;document.removeEventListener('click',pick,true);status('Doel gekozen: '+(target.tagName||'element').toLowerCase());};
    document.addEventListener('click',pick,true);
  });
  $('close').addEventListener('click',()=>{stop();panel.remove();});
  $('settings-open').addEventListener('click',()=>$('settings-box').classList.toggle('hidden'));
  $('info').addEventListener('click',()=>$('info-box').classList.toggle('hidden'));
  $('scan').addEventListener('change',()=>{$('scan-label').textContent='Scan: '+($('scan').checked?'ON':'OFF');});
  $('anti').addEventListener('change',()=>{$('anti-label').textContent=$('anti').checked?'ON':'OFF';});
  $('rate').addEventListener('change',()=>{$('rate').value=Math.max(1,Math.min(MAX_CPS,Number($('rate').value)||1));});
  $('minus').addEventListener('click',()=>{$('rate').value=Math.max(1,(Number($('rate').value)||1)-1);});
  $('plus').addEventListener('click',()=>{$('rate').value=Math.min(MAX_CPS,(Number($('rate').value)||1)+1);});
  let availableUpdate = null;
  const PAGES = 'https://wabbedemuynckw-stack.github.io/auto-klikker/';
  function newerVersion(a,b){
    const x=String(a).split('.').map(Number), y=String(b).split('.').map(Number);
    for(let i=0;i<3;i++){if((x[i]||0)>(y[i]||0))return true;if((x[i]||0)<(y[i]||0))return false;}
    return false;
  }
  function stopBlink(){if(blinkTimer)clearTimeout(blinkTimer);blinkTimer=null;panel.classList.remove('update-found');}
  function showUpdateActions(){const box=$('update-message');box.textContent='Update '+availableUpdate.version+' is klaar.';const install=document.createElement('button');install.textContent='UPDATE INSTALLEREN';install.addEventListener('click',installUpdate);const later=document.createElement('button');later.textContent='LATER';later.addEventListener('click',()=>{box.textContent='Update uitgesteld. Je kunt later opnieuw controleren.';});box.append(' ',install,' ',later);}
  function blinkForUpdate(){stopBlink();panel.classList.add('update-found');blinkTimer=setTimeout(()=>{panel.classList.remove('update-found');blinkTimer=null;if($('auto-install').checked)installUpdate();else showUpdateActions();},5000);}
  function resetUpdateSchedule(){if(updateIntervalTimer)clearInterval(updateIntervalTimer);if(countdownTimer)clearInterval(countdownTimer);const mins=Math.max(1,Number($('update-interval').value)||5);updateCountdown=mins*60;updateIntervalTimer=setInterval(()=>{if($('update').checked&&!updateBusy)checkUpdate(false);updateCountdown=mins*60;},mins*60000);countdownTimer=setInterval(()=>{if(!$('update').checked){$('update-countdown').textContent='⏸ uit';return;}updateCountdown=Math.max(0,updateCountdown-1);const mm=String(Math.floor(updateCountdown/60)).padStart(2,'0'),ss=String(updateCountdown%60).padStart(2,'0');$('update-countdown').textContent='⟳ '+mm+':'+ss;},1000);}
  async function checkUpdate(manual){
    if(updateBusy)return;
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
      if(updateFound)return;
      updateFound=true;availableUpdate=info;
      $('update-message').textContent='Nieuwe versie '+info.version+' beschikbaar: '+(info.release_notes||'Nieuwe versie.');
      status('Update beschikbaar.');blinkForUpdate();
    }catch(e){status('Updatecontrole mislukt. Probeer later opnieuw.');$('update-message').textContent='Updatecontrole niet gelukt: '+e.message;}
    panel.classList.remove('orange');
  }
  async function installUpdate(){
    stopBlink();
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
  const VERSION_FILES={
    '1.0.0':'91c0a7da820f8f32a0e54ab1597c3f6af1e5a677',
    '1.0.1':'ce5f3088d456a6756ff6a17d5d31e66ac749e80e',
    '1.0.2':'f4467d68771f90dc1176209e97a93fac935b4443',
    '1.0.3':'9b32dff71b0414395f8812959d2af969bd928181',
    '1.0.4':'d34a8e2756e0b3b1184a859721d8346385995b39',
    '1.0.5':'36de822169ff7978a032d65f8943723a711dd85b',
    '1.0.6':'b5ea8ce70a9b61145d6855b1ee67986a9920eb85',
    '1.0.7':'b66b27885aec497ef65e6bf75c39cc251b6dcb0b',
    '1.0.8':'26f63498c394056e394447c80eb75d53d0d99d8b'
  };
  $('use-version').addEventListener('click',async()=>{
    const selected=$('history-version').value;
    if(selected===VERSION){$('history-message').textContent='Deze versie is al actief.';return;}
    $('history-message').textContent='Versie '+selected+' ophalen…';
    try{
      const url=selected==='1.0.9'?PAGES+'app.js?history='+Date.now():'https://raw.githubusercontent.com/wabbedemuynckw-stack/auto-klikker/'+VERSION_FILES[selected]+'/app.js';
      const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw new Error('Versie niet beschikbaar');
      const source=await response.text();if(!source.includes("const VERSION = '"+selected+"'"))throw new Error('Versiecontrole mislukt');
      $('history-message').textContent='Versie '+selected+' wordt gestart…';stop();panel.remove();const blob=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));const script=document.createElement('script');script.src=blob;script.onload=()=>URL.revokeObjectURL(blob);script.onerror=()=>{URL.revokeObjectURL(blob);alert('Deze versie kon niet worden gestart.');};document.documentElement.appendChild(script);
    }catch(e){$('history-message').textContent='Ophalen mislukt: '+e.message;}
  });
  $('check').addEventListener('click',()=>checkUpdate(true));
  $('update-interval').addEventListener('change',resetUpdateSchedule);
  $('update').addEventListener('change',()=>{if($('update').checked){resetUpdateSchedule();checkUpdate(false);}else $('update-countdown').textContent='⏸ uit';});
  resetUpdateSchedule();
  if($('update').checked)checkUpdate(false);
  document.addEventListener('keydown',e=>{
    if(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    const key=String(e.key||'').toLowerCase();
    let handled=true;
    switch(key){
      case 's': running?stop():start(); break;
      case 'm': $('mode').selectedIndex=($('mode').selectedIndex+1)%3; $('mode').dispatchEvent(new Event('change',{bubbles:true})); break;
      case 'a': $('anti').checked=!$('anti').checked; $('anti').dispatchEvent(new Event('change',{bubbles:true})); break;
      case 'w': $('scan').checked=!$('scan').checked; $('scan').dispatchEvent(new Event('change',{bubbles:true})); break;
      case 'i': $('info-box').classList.toggle('hidden'); break;
      case 'x': stop(); panel.remove(); break;
      default: handled=false;
    }
    if(handled){e.preventDefault();e.stopPropagation();}
  },true);
  document.addEventListener('visibilitychange',()=>{if($('anti').checked&&document.hidden&&running)status('Anti-Crash: tabblad op achtergrond.');});
  status('AUTO KLIKKER WABSKIE v'+VERSION+' geladen. Kies een doel.');
})();
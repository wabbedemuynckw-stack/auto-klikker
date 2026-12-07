(function () {
  'use strict';
  if (document.getElementById('akw-edge-panel')) return;

  const MAX_CPS = 20;
  const panel = document.createElement('section');
  panel.id = 'akw-edge-panel';
  panel.innerHTML = `
    <style>
      #akw-edge-panel{position:fixed;right:16px;bottom:16px;z-index:2147483647;width:310px;max-width:calc(100vw - 32px);background:#15171b;color:#d4dbe4;border:2px solid #ff3545;border-radius:10px;padding:12px;font:13px/1.45 Consolas,monospace;box-shadow:0 4px 20px #0008}
      #akw-edge-panel *{box-sizing:border-box}#akw-edge-panel button,#akw-edge-panel input{font:inherit;color:inherit;background:#252a32;border:1px solid #596575;border-radius:5px;padding:5px}
      #akw-edge-panel button{cursor:pointer}#akw-edge-panel .head{display:flex;justify-content:space-between;align-items:center;font-weight:bold;color:#ff626b}
      #akw-edge-panel .row{margin-top:9px}#akw-edge-panel .muted{color:#9aa5b2;font-size:11px}
      #akw-edge-panel input[type=number]{width:58px}#akw-edge-panel .green{color:#39d98a}#akw-edge-panel .history{max-height:120px;overflow:auto}
      #akw-edge-panel .hide{display:none!important}
    </style>
    <div class="head"><span>AUTO KLIKKER WABSKIE</span><button id="akw-close" aria-label="Sluiten">×</button></div>
    <div class="row" id="akw-state">🔴 UIT</div>
    <div class="row">Doel: <span id="akw-target">Nog niet gekozen</span></div>
    <div class="row"><button id="akw-pick">Kies klikdoel</button></div>
    <div class="row">Snelheid: <input id="akw-rate" type="number" min="1" max="20" value="10"> CPS (max. 20)</div>
    <div class="row"><button id="akw-start">START</button> <button id="akw-stop">STOP</button></div>
    <div class="row muted">Live: <span id="akw-live">0</span> klikken/s</div>
    <div class="row"><button id="akw-settings">Instellingen en geschiedenis</button></div>
    <div id="akw-extra" class="row hide">
      <strong>Updategeschiedenis</strong>
      <div class="history muted">
        1.0.9 — Edge-extensie voorbereid<br>
        1.0.8 — Nieuwe naam en versiegeschiedenis<br>
        1.0.7 — Automatische updatecontrole en timer<br>
        1.0.6 — Plus- en minknoppen voor CPS<br>
        1.0.5 — Update-instellingen toegevoegd<br>
        1.0.4 — Sneltoetsen hersteld<br>
        1.0.3 — Kleiner bedieningspaneel<br>
        1.0.2 — Compactere vormgeving<br>
        1.0.1 — Nieuw ontwerp<br>
        1.0.0 — Eerste versie
      </div>
      <p class="muted">Bij installatie via Microsoft Edge Add-ons ontvangt de extensie updates via Edge. Een niet-gepubliceerde testversie werkt niet automatisch bij.</p>
    </div>
    <div class="row muted">Tip: websites kunnen automatische klikken weigeren. Deze extensie probeert geen websitebeveiliging te omzeilen.</div>
  `;
  document.documentElement.appendChild(panel);
  const el = id => panel.querySelector('#akw-' + id);
  let target = null, timer = null, active = false, started = 0, clicks = 0, last = performance.now(), picker = null;

  function stop() {
    active = false;
    if (timer) clearInterval(timer);
    timer = null;
    el('state').textContent = '🔴 UIT';
    el('state').classList.remove('green');
    el('live').textContent = '0';
  }
  function start() {
    if (!target || !target.isConnected) {
      el('state').textContent = 'Kies eerst een klikdoel.';
      return;
    }
    stop();
    active = true;
    started = performance.now();
    last = started;
    clicks = 0;
    el('state').textContent = '🟢 ACTIEF';
    el('state').classList.add('green');
    timer = setInterval(() => {
      if (!active) return;
      if (document.hidden) { stop(); el('state').textContent = 'Gepauzeerd: tabblad niet actief'; return; }
      if (!target || !target.isConnected) { stop(); el('state').textContent = 'Klikdoel niet meer beschikbaar'; return; }
      const rate = Math.max(1, Math.min(MAX_CPS, Math.floor(Number(el('rate').value) || 1)));
      target.click();
      clicks++;
      const now = performance.now();
      if (now - last >= 1000) {
        el('live').textContent = String(Math.round(clicks * 1000 / (now - started)));
        last = now;
      }
    }, 1000 / Math.max(1, Math.min(MAX_CPS, Number(el('rate').value) || 1)));
  }
  el('pick').addEventListener('click', () => {
    stop();
    el('state').textContent = 'Klik op het gewenste element op de pagina.';
    picker = event => {
      if (panel.contains(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      target = event.target;
      document.removeEventListener('click', picker, true);
      picker = null;
      el('target').textContent = (target.tagName || 'element').toLowerCase();
      el('state').textContent = 'Doel gekozen. Klaar om te starten.';
    };
    document.addEventListener('click', picker, true);
  });
  el('start').addEventListener('click', start);
  el('stop').addEventListener('click', stop);
  el('settings').addEventListener('click', () => el('extra').classList.toggle('hide'));
  el('rate').addEventListener('change', () => {
    el('rate').value = Math.max(1, Math.min(MAX_CPS, Math.floor(Number(el('rate').value) || 1)));
    if (active) start();
  });
  el('close').addEventListener('click', () => {
    stop();
    if (picker) document.removeEventListener('click', picker, true);
    panel.remove();
  });
})();
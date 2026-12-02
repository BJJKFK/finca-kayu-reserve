/* 01-12-2026 a (Bart: "één schermpje ... ik kies de datum van aankomst, en dan de datum van vertrek, in hetzelfde scherm ... aankomst en
   vertrek in een fellere kleur, de nachten ertussen een iets vagere kleur"): één kalender voor aankomst en vertrek, zoals Google Flights.
   Gebruikt in checkin.html (camperaanvraag) en index.html (Plus: kampeerplek, kamer, gastenverblijf).
   Werkt bovenop de bestaande datumvakjes: die blijven in de pagina (onzichtbaar) en houden hun waarde (JJJJ-MM-DD), zodat alle bestaande
   controles en opslag gewoon doorwerken. Na OK krijgen ze de nieuwe waarde met de gewone input- en change-gebeurtenissen.
   Geen nieuwe teksten voor gasten: maand- en dagnamen komen van de browser (Intl) in de taal van de pagina; de koppen zijn de labels van de
   vakjes zelf; de knop heet OK. Zonder <dialog> (heel oude browser) blijven de gewone datumvakjes. */
(function(){
  'use strict';
  if (typeof window === 'undefined' || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  var VALUE = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  var ISO = /^\d{4}-\d{2}-\d{2}$/;
  function plus(iso, n){ var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function vandaag(){
    try { var o = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).forEach(function(p){ o[p.type] = p.value; });
      var v = o.year + '-' + o.month + '-' + o.day; if (ISO.test(v)) return v; } catch(e){}
    var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  }
  function nachten(a, u){ return Math.round((new Date(u + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5); }
  /* review 01-12: één Intl.DateTimeFormat per taal en soort onthouden (een nieuwe per dag kostte op een trage telefoon bijna een seconde per tik) */
  var FMT = {};
  function fmt(iso, taal, opt){
    var sl = taal + '|' + JSON.stringify(opt);
    try { if (!FMT[sl]) FMT[sl] = new Intl.DateTimeFormat(taal, Object.assign({ timeZone: 'UTC' }, opt)); return FMT[sl].format(new Date(iso + 'T12:00:00Z')); } catch(e){ return iso; }
  }
  function kort(iso, taal){
    if (!ISO.test(iso || '')) return '';
    var o = { weekday: 'short', day: 'numeric', month: 'short' }; if (iso.slice(0, 4) !== vandaag().slice(0, 4)) o.year = 'numeric';
    return fmt(iso, taal, o);
  }
  function maandNaam(jm, taal){ var s = fmt(jm + '-15', taal, { month: 'long', year: 'numeric' }); return s.charAt(0).toUpperCase() + s.slice(1); }
  function dagKoppen(taal){ var r = []; for (var i = 0; i < 7; i++) r.push(fmt(plus('2026-11-30', i), taal, { weekday: 'narrow' })); return r; } /* 30-11-2026 is een maandag */
  function labelVan(el){ var l = el.id ? document.querySelector('label[for="' + el.id + '"]') : null; return l ? l.textContent.replace(/\*\s*$/, '').trim() : ''; }

  var CSS = '' +
    'dialog#dkDlg{position:fixed;inset:auto 0 0 0;margin:0 auto;width:100vw;max-width:480px;height:min(92vh,760px);max-height:none;border:0;padding:0;border-radius:20px 20px 0 0;background:#fff;color:#1F1F1F;display:none;flex-direction:column;overflow:hidden;font-family:inherit;box-shadow:0 -6px 24px rgba(0,0,0,.18)}' +
    'dialog#dkDlg[open]{display:flex}' +
    'dialog#dkDlg::backdrop{background:rgba(30,29,27,.45)}' +
    '#dkDlg .dkkop{display:flex;align-items:stretch;gap:8px;padding:12px 12px 8px;border-bottom:1px solid #EADFD5}' +
    '#dkDlg .dkx{flex:0 0 40px;height:40px;align-self:center;border:0;background:none;font-size:26px;line-height:1;color:#5F6368;cursor:pointer;border-radius:20px}' +
    '#dkDlg .dkvak{flex:1 1 0;min-width:0;text-align:left;border:1px solid #DADCE0;border-radius:10px;padding:6px 10px;background:#fff;font:inherit;color:#1F1F1F;cursor:pointer}' +
    '#dkDlg .dkvak small{display:block;font-size:12px;color:#5F6368;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#dkDlg .dkvak b{display:block;font-size:15px;font-weight:600;min-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#dkDlg .dkvak.actief{border:2px solid var(--accent,#9E543E);padding:5px 9px}' +
    '#dkDlg .dkweek{display:grid;grid-template-columns:repeat(7,1fr);padding:6px 12px;font-size:12px;color:#5F6368;text-align:center;border-bottom:1px solid #F1EAE3}' +
    '#dkDlg .dklijst{flex:1 1 auto;overflow-y:auto;padding:0 12px 12px;-webkit-overflow-scrolling:touch}' +
    '#dkDlg .dkmaand h4{margin:16px 4px 8px;font-size:15px;font-weight:600}' +
    '#dkDlg .dkgrid{display:grid;grid-template-columns:repeat(7,1fr);row-gap:2px}' +
    '#dkDlg .dkdag{position:relative;height:44px;border:0;background:none;padding:0;font:inherit;font-size:15px;color:#1F1F1F;cursor:pointer}' +
    '#dkDlg .dkdag span{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%}' +
    '#dkDlg .dkdag.nu span{box-shadow:inset 0 0 0 1.5px #5F6368;font-weight:600}' +
    '#dkDlg .dkdag:disabled{color:#BDBDBD;cursor:default}' +
    '#dkDlg .dkdag.tussen{background:var(--dkzacht,#F3E3DC)}' +
    '#dkDlg .dkdag.begin.heeftuit{background:linear-gradient(to right,transparent 50%,var(--dkzacht,#F3E3DC) 50%)}' +
    '#dkDlg .dkdag.eind{background:linear-gradient(to right,var(--dkzacht,#F3E3DC) 50%,transparent 50%)}' +
    '#dkDlg .dkdag.begin span, #dkDlg .dkdag.eind span{background:var(--accent,#9E543E);color:#fff;font-weight:700;box-shadow:none}' +
    '#dkDlg .dkvoet{display:flex;align-items:center;gap:12px;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #EADFD5}' +
    '#dkDlg .dknacht{flex:1 1 auto;font-size:14px;color:#5F6368}' +
    '#dkDlg .dkok{flex:0 0 auto;min-width:96px;height:44px;border:0;border-radius:22px;background:var(--accent,#9E543E);color:#fff;font:inherit;font-size:16px;font-weight:600;cursor:pointer}' +
    '#dkDlg .dkok:disabled{background:#E0E0E0;color:#8A8A8A;cursor:default}' +
    'input.dkverborgen{position:absolute !important;opacity:0 !important;width:1px !important;height:1px !important;min-height:0 !important;padding:0 !important;border:0 !important;pointer-events:none !important}' +
    /* kalendertje rechts in het vakje, zodat je ziet dat je kunt tikken (Google-grijs) */
    'input.dkveld{cursor:pointer;caret-color:transparent;padding-right:42px;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%235F6368%27 stroke-width=%271.8%27 stroke-linecap=%27round%27%3E%3Crect x=%273.5%27 y=%275%27 width=%2717%27 height=%2715.5%27 rx=%272.5%27/%3E%3Cpath d=%27M3.5 10h17M8 3v4M16 3v4%27/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;background-size:20px 20px}';

  var dlg = null, staat = null, cssGezet = false;
  /* opmaak meteen bij het koppelen (anders staan de gewone datumvakjes tot de eerste keer openen nog in beeld) */
  function zorgCss(){ if (cssGezet) return; cssGezet = true; var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
  function maakDlg(){
    if (dlg) return dlg;
    zorgCss();
    dlg = document.createElement('dialog'); dlg.id = 'dkDlg'; dlg.setAttribute('aria-labelledby', 'dkKopIn');
    dlg.innerHTML = '<div class="dkkop"><button type="button" class="dkx" aria-label="×">×</button>' +
      '<button type="button" class="dkvak" data-dkvak="in"><small id="dkKopIn"></small><b></b></button>' +
      '<button type="button" class="dkvak" data-dkvak="uit"><small></small><b></b></button></div>' +
      '<div class="dkweek"></div><div class="dklijst"></div>' +
      '<div class="dkvoet"><span class="dknacht"></span><button type="button" class="dkok">OK</button></div>';
    document.body.appendChild(dlg);
    dlg.querySelector('.dkx').onclick = function(){ dlg.close(); };
    dlg.addEventListener('close', function(){ var s = staat; staat = null; if (s && s.terug) try { s.terug.focus({ preventScroll: true }); } catch(e){} });
    dlg.addEventListener('click', function(e){
      if (e.target === dlg){ dlg.close(); return; } /* tik naast het venster */
      var v = e.target.closest('[data-dkvak]'); if (v && staat){ staat.kies = v.dataset.dkvak === 'uit' && staat.a ? 'uit' : 'in'; teken(false); return; }
      var d = e.target.closest('[data-dkdag]'); if (d && !d.disabled && staat){ tik(d.dataset.dkdag); }
    });
    dlg.querySelector('.dkok').onclick = function(){
      var s = staat; if (!s || !s.a || !s.u) return;
      zet(s.inEl, s.a); zet(s.uitEl, s.u);
      dlg.close();
    };
    return dlg;
  }
  function zet(el, w){
    if (el.value === w) return;
    el.value = w;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function grenzen(s){
    var o = s.opties, min = o.min ? o.min() : '', maxIn = o.maxIn ? o.maxIn() : '', mn = o.maxNachten || 0;
    return { min: ISO.test(min) ? min : '', maxIn: ISO.test(maxIn) ? maxIn : '', mn: mn };
  }
  function magDag(s, d, g){
    if (g.min && d < g.min) return false;
    if (s.kies === 'in' || !s.a) return !(g.maxIn && d > g.maxIn);
    /* vertrek kiezen: een dag vóór of op aankomst wordt een nieuwe aankomst */
    if (d <= s.a) return !(g.maxIn && d > g.maxIn);
    return !(g.mn && nachten(s.a, d) > g.mn);
  }
  function tik(d){
    var s = staat;
    if (s.kies === 'in' || !s.a || d <= s.a){ s.a = d; s.u = ''; s.kies = 'uit'; }
    else { s.u = d; s.kies = 'in'; } /* klaar; een volgende tik begint opnieuw bij aankomst (zoals Google Flights) */
    teken(false);
    var knop = dlg.querySelector('[data-dkdag="' + d + '"]'); if (knop) try { knop.focus({ preventScroll: true }); } catch(e){} /* review: focus niet kwijt na een keuze met het toetsenbord */
  }
  function teken(scroll){
    var s = staat, taal = s.opties.taal ? s.opties.taal() : (document.documentElement.lang || 'nl'), nu = vandaag();
    var vakken = dlg.querySelectorAll('[data-dkvak]');
    vakken[0].querySelector('small').textContent = labelVan(s.inEl); vakken[0].querySelector('b').textContent = kort(s.a, taal);
    vakken[1].querySelector('small').textContent = labelVan(s.uitEl); vakken[1].querySelector('b').textContent = kort(s.u, taal);
    vakken[0].classList.toggle('actief', s.kies === 'in'); vakken[1].classList.toggle('actief', s.kies === 'uit');
    dlg.querySelector('.dkweek').innerHTML = dagKoppen(taal).map(function(k){ return '<span>' + k + '</span>'; }).join('');
    /* maanden: van de vroegste toegestane maand (of een paar maanden terug als er geen grens is) tot ruim een jaar vooruit */
    var g = grenzen(s); s.g = g; var begin = g.min || plus(nu, -(s.opties.terug || 92)), basis = s.a && s.a < begin ? s.a : begin;
    var eind = g.maxIn ? plus(g.maxIn, g.mn || 31) : plus(nu, s.opties.vooruit || 548); if (s.u && s.u > eind) eind = s.u;
    var jm = basis.slice(0, 7), html = '';
    for (var n = 0; jm <= eind.slice(0, 7) && n < 40; n++){
      var eerste = jm + '-01', wd = (new Date(eerste + 'T12:00:00Z').getUTCDay() + 6) % 7, cel = '';
      for (var i = 0; i < wd; i++) cel += '<span></span>';
      for (var d = eerste; d.slice(0, 7) === jm; d = plus(d, 1)){
        var k = 'dkdag', mag = magDag(s, d, g);
        if (d === nu) k += ' nu';
        if (s.a && d === s.a){ k += ' begin'; if (s.u) k += ' heeftuit'; }
        if (s.u && d === s.u) k += ' eind';
        if (s.a && s.u && d > s.a && d < s.u) k += ' tussen';
        cel += '<button type="button" class="' + k + '" data-dkdag="' + d + '"' + (mag ? '' : ' disabled') + ' aria-label="' + fmt(d, taal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '"' +
          (s.a === d || s.u === d ? ' aria-pressed="true"' : '') + '><span>' + Number(d.slice(8)) + '</span></button>';
      }
      html += '<div class="dkmaand" data-dkmaand="' + jm + '"><h4>' + maandNaam(jm, taal) + '</h4><div class="dkgrid">' + cel + '</div></div>';
      var y = +jm.slice(0, 4), m = +jm.slice(5, 7) + 1; if (m > 12){ m = 1; y++; } jm = y + '-' + (m < 10 ? '0' : '') + m;
    }
    var lijst = dlg.querySelector('.dklijst'), oudScroll = lijst.scrollTop;
    lijst.innerHTML = html;
    if (scroll){
      var doel = lijst.querySelector('[data-dkmaand="' + (s.a || nu).slice(0, 7) + '"]') || lijst.querySelector('[data-dkmaand="' + nu.slice(0, 7) + '"]');
      lijst.scrollTop = doel ? doel.offsetTop - lijst.offsetTop : 0;
    } else lijst.scrollTop = oudScroll;
    var nt = dlg.querySelector('.dknacht');
    nt.textContent = s.a && s.u && s.opties.nachtTekst ? s.opties.nachtTekst(nachten(s.a, s.u)) : '';
    dlg.querySelector('.dkok').disabled = !(s.a && s.u);
  }
  function open(inEl, uitEl, opties, kies, terug){
    maakDlg();
    var a = ISO.test(inEl.value) ? inEl.value : '', u = ISO.test(uitEl.value) && a && uitEl.value > a ? uitEl.value : '';
    staat = { inEl: inEl, uitEl: uitEl, opties: opties, a: a, u: u, kies: kies === 'uit' && a ? 'uit' : 'in', terug: terug };
    dlg.showModal();
    teken(true);
  }
  /* koppel(aankomst, vertrek, opties): opties.taal(), opties.min(), opties.maxIn(), opties.maxNachten, opties.nachtTekst(n),
     opties.terug (dagen terug zonder ondergrens), opties.vooruit (dagen vooruit zonder bovengrens) */
  function koppel(inEl, uitEl, opties){
    if (!inEl || !uitEl || inEl.dataset.dkGekoppeld) return;
    opties = opties || {};
    zorgCss();
    [inEl, uitEl].forEach(function(el, i){
      el.dataset.dkGekoppeld = '1';
      var veld = document.createElement('input');
      veld.type = 'text'; veld.readOnly = true; veld.maxLength = 40; veld.className = 'dkveld'; veld.setAttribute('inputmode', 'none'); veld.setAttribute('autocomplete', 'off');
      veld.id = el.id + '_dk'; veld.setAttribute('aria-haspopup', 'dialog');
      /* review: het zichtbare vakje heet zoals het label (ook na een taalwissel of een ander label); tik op het label opent de kiezer */
      var labEl = el.id ? document.querySelector('label[for="' + el.id + '"]') : null;
      if (labEl){ if (!labEl.id) labEl.id = el.id + '_dklabel'; veld.setAttribute('aria-labelledby', labEl.id); }
      el.insertAdjacentElement('afterend', veld);
      el.classList.add('dkverborgen'); el.tabIndex = -1; el.setAttribute('aria-hidden', 'true');
      var ververs = function(){
        var taal = opties.taal ? opties.taal() : (document.documentElement.lang || 'nl');
        veld.value = kort(VALUE.get.call(el), taal);
        /* klassen van het echte vakje (bijvoorbeeld fout-veld of filled) ook op het zichtbare vakje */
        var k = (el.className || '').split(/\s+/).filter(function(x){ return x && x !== 'dkverborgen'; }); k.push('dkveld'); veld.className = k.join(' ');
      };
      Object.defineProperty(el, 'value', { configurable: true, get: function(){ return VALUE.get.call(this); }, set: function(w){ VALUE.set.call(this, w); ververs(); } });
      new MutationObserver(ververs).observe(el, { attributes: true, attributeFilter: ['class'] });
      el.addEventListener('focus', function(){ veld.focus({ preventScroll: true }); });
      el._dkVerver = ververs;
      var openHier = function(e){ if (e) e.preventDefault(); if (el.disabled) return; open(inEl, uitEl, opties, i === 0 ? 'in' : 'uit', veld); };
      veld.addEventListener('click', openHier);
      veld.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown'){ openHier(e); } });
      if (labEl) labEl.addEventListener('click', openHier);
      ververs();
    });
  }
  /* taalwissel (checkin.html): de zichtbare vakjes opnieuw opmaken */
  function ververs(){ document.querySelectorAll('input[data-dk-gekoppeld]').forEach(function(el){ if (el._dkVerver) el._dkVerver(); }); }
  window.DatumKiezer = { koppel: koppel, ververs: ververs, _plus: plus };
})();

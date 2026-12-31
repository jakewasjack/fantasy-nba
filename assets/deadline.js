// Deadline Night: onboarding de cuatro pantallas. Se abre desde el aviso y desde el mercado.
// Usa assets/ilustra.js (ILU) y assets/gm.js (GMS). DN.tira es el carrusel, que también usa Box Score (assets/plato.js). DN.open({ jornada, estrella, planB, gm, alTerminar })
window.DN = (() => {
  const CSS = `
.dnon{position:fixed;inset:0;z-index:60;background:var(--bg-canvas,#F4F4F4);color:var(--text-primary,#303030);display:flex;flex-direction:column;font:16px/1.45 var(--font-body,system-ui);overflow:hidden}
.dnon *{box-sizing:border-box}
.dnon .dn-t{display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;flex:1;min-height:0;scrollbar-width:none}.dnon .dn-t::-webkit-scrollbar{display:none}
.dnon section{flex:0 0 100%;min-width:0;height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow-y:auto;display:flex;flex-direction:column}
.dnon .in{width:100%;max-width:460px;margin:0 auto;padding:0 20px 14px;display:flex;flex-direction:column;gap:12px}
.dnon .fill{flex:1;justify-content:center;padding-top:22px}
.dnon h2{font:400 34px/1.17 'Anton SC',Impact,sans-serif!important;text-transform:uppercase;margin:0!important;color:var(--text-primary,#303030);text-wrap:balance}.dnon .fill h2{padding-right:44px}
.dnon p{margin:0;color:var(--greyscale-black80,#595959)}
.dnon p b,.dnon li b{color:var(--text-primary,#303030)}
.dnon .esc{position:relative;flex:1 1 200px;min-height:190px;overflow:hidden}.dnon .esc canvas{position:absolute;left:0;top:0;width:100%;height:380px;display:block}
.dnon .esc::after{content:'';position:absolute;inset:auto 0 0;height:56px;background:linear-gradient(#F4F4F400,#F4F4F4)}
.dnon .x{position:absolute;z-index:3;top:calc(8px + env(safe-area-inset-top));right:10px;width:44px;height:44px;min-height:0;padding:0!important;border-radius:22px!important;background:var(--bg-surface,#fff)!important;border:0!important;color:var(--text-primary,#303030)!important;box-shadow:0 1px 6px rgba(32,32,32,.18);display:grid;place-items:center}
.dnon .sem{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}
.dnon .sem span{height:44px;background:var(--bg-surface,#fff);display:grid;place-items:center;font-size:14px;color:var(--greyscale-black80,#595959)}
.dnon .sem span:first-child{border-radius:10px 0 0 10px}.dnon .sem .l{background:var(--accent-default,#F8B538);color:var(--text-primary,#303030);font-weight:700;border-radius:0 10px 10px 0}
.dnon .sem i{font-style:normal;font-size:14px;line-height:1.25;color:#6d6d6d;grid-column:1/6;padding-top:4px}.dnon .sem i.d{grid-column:6/8;color:var(--text-primary,#303030);font-weight:700;text-align:right}
.dnon .fi{background:var(--bg-surface,#fff);border-radius:16px;overflow:hidden;box-shadow:0 4px 32px rgba(32,32,32,.13)}
.dnon .fi .cab{position:relative;height:138px}.dnon .fi .cab canvas{position:absolute;inset:0;width:100%;height:100%}
.dnon .fi .cab b{position:absolute;left:14px;bottom:10px;font:400 26px/1 'Anton SC',Impact,sans-serif;text-transform:uppercase;color:#fff;text-shadow:0 2px 0 #17120f,0 0 8px #17120f}
.dnon .fi ul{list-style:none;margin:0;padding:2px 14px}.dnon .fi li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 12px;align-items:center;padding:11px 0;border-top:1px solid #e6e6e6}.dnon .fi li:first-child{border:0}
.dnon .fi li b{font-size:16px}.dnon .fi li span{grid-column:1;font-size:14px;line-height:1.35;color:#6d6d6d}.dnon .fi li em{grid-column:2;grid-row:1/3;font-style:normal;font:400 28px/1 'Anton SC',Impact,sans-serif}
.dnon .fi li canvas{grid-column:2;grid-row:1/3;width:52px;height:56px;border-radius:10px;display:block}
.dnon .du{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:end}
.dnon .eq{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:14px;color:var(--greyscale-black80,#595959);transition:opacity .2s}
.dnon .hu{height:84px;width:84px;border-radius:16px;border:2px dashed var(--border-default,#ACACAC);position:relative;overflow:hidden}.dnon .hu.on{border:3px solid var(--accent-default,#F8B538)}.dnon .hu.pb{border:3px solid #fff;box-shadow:0 1px 6px rgba(32,32,32,.2)}.dnon .hu canvas{position:absolute;inset:0;width:100%;height:100%}
.dnon .hu:not(.on):not(.pb) canvas{display:none}
.dnon .ba{height:64px;width:100%;display:flex;align-items:flex-end;justify-content:center}.dnon .ba i{display:grid;place-items:center;width:72%;border-radius:10px 10px 0 0;background:#dcdcdc;font:400 24px/1 'Anton SC',Impact,sans-serif;color:var(--text-primary,#303030);transition:height .28s cubic-bezier(.2,.8,.3,1)}.dnon .ba i.g{background:var(--accent-default,#F8B538)}
.dnon .re{background:var(--bg-surface,#fff);box-shadow:0 4px 32px rgba(32,32,32,.13);border-radius:16px;padding:12px 14px;min-height:72px}.dnon .re b{display:block;font-size:17px;margin-bottom:2px}
.dnon .pj{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.dnon .pj button{height:44px;min-height:0;padding:0!important;border-radius:10px!important;border:1px solid var(--border-default,#ACACAC)!important;background:var(--bg-surface,#fff)!important;color:var(--text-primary,#303030)!important;font-size:16px;font-weight:600}.dnon .pj button[aria-pressed=true]{background:var(--accent-default,#F8B538)!important;border-color:var(--accent-default,#F8B538)!important}
.dnon .ho{list-style:none;margin:0;padding:0}.dnon .ho li{position:relative;padding:0 0 14px 90px;font-size:15px;line-height:1.35;color:var(--greyscale-black80,#595959)}
.dnon .ho li b{display:block;font-size:16px}.dnon .ho time{position:absolute;left:0;top:0;width:48px;text-align:right;font:400 19px/1.1 'Anton SC',Impact,sans-serif}
.dnon .ho li::before{content:'';position:absolute;left:62px;top:4px;bottom:-4px;width:4px;background:#d4d4d4}.dnon .ho li::after{content:'';position:absolute;left:57px;top:4px;width:14px;height:14px;border-radius:50%;background:var(--bg-canvas,#F4F4F4);border:3px solid var(--border-default,#ACACAC)}
.dnon .ho li.pu::before{background:var(--accent-default,#F8B538)}.dnon .ho li.k::after{background:var(--accent-default,#F8B538);border-color:var(--accent-default,#F8B538)}.dnon .ho li:last-child::before{display:none}.dnon .ho li:last-child{padding-bottom:0}
.dnon .pie{flex:none;width:100%;max-width:460px;margin:0 auto;padding:8px 20px calc(18px + env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:space-between;gap:14px}
.dnon .pu2{display:flex;gap:7px}.dnon .pu2 i{width:8px;height:8px;border-radius:4px;background:var(--border-default,#ACACAC);transition:width .2s}.dnon .pu2 i.on{width:24px;background:var(--text-primary,#303030)}
.dnon .sg{min-height:48px;min-width:150px;padding:0 22px!important;border:0!important;border-radius:var(--radius-md,10px)!important;background:var(--accent-default,#F8B538)!important;color:var(--text-primary,#303030)!important;font-weight:600!important;font-size:16px}
.dnon button:focus-visible{outline:3px solid var(--text-primary,#303030);outline-offset:2px}
@media(max-width:350px),(max-height:600px){.dnon .esc canvas{top:-64px}.dnon .re{padding:9px 12px;font-size:14px!important;min-height:0!important}.dnon .in p{font-size:14.5px}.dnon .pj button{height:40px}.dnon .ba{height:46px!important}.dnon .hu{height:64px!important}.dnon h2{font-size:28px!important}.dnon .in{gap:9px}.dnon .fi .cab{height:104px}.dnon .esc{min-height:150px}.dnon .fill{padding-top:14px}.dnon .ho li{padding-bottom:10px;font-size:14px}.dnon .ba{height:58px}.dnon .hu{height:80px;width:78px}.dnon .re{min-height:80px;font-size:15px}}
@media(prefers-reduced-motion:reduce){.dnon *{transition:none!important}}`;
  const RIVAL = 1; let raf = 0;
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Carrusel a pantalla completa, común a los onboardings: DN.tira({ nombre, secciones, fin, alTerminar, alCerrar, en })
  function tira(o){
    if(document.querySelector('.dnon')) return null;
    if(!document.getElementById('dn-css')){ const s = document.createElement('style'); s.id = 'dn-css'; s.textContent = CSS; document.head.append(s); }
    const el = document.createElement('div'), antes = document.activeElement, N = o.secciones.length; let n = 0;
    el.className = 'dnon'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.nombre);
    el.innerHTML = `<button class="x" aria-label="Cerrar"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
    <div class="dn-t">${o.secciones.map((h, i) => `<section aria-label="${i + 1} de ${N}">${h}</section>`).join('')}</div><div class="pie"><div class="pu2" aria-hidden="true">${'<i></i>'.repeat(N)}</div><button class="sg"></button></div>`;
    (o.en || document.body).append(el);
    const $ = s => el.querySelector(s), tr = $('.dn-t'), sg = $('.sg');
    const cerrar = fin => { removeEventListener('keydown', tecla); removeEventListener('resize', ajusta); el.remove(); if(antes && antes.isConnected) antes.focus({ preventScroll:true }); if(fin && o.alTerminar) o.alTerminar(); else if(o.alCerrar) o.alCerrar(); };
    const ir = k => tr.scrollTo({ left:k * tr.clientWidth, behavior:quieto() ? 'auto' : 'smooth' });
    const pinta = () => { el.querySelectorAll('.pu2 i').forEach((x, i) => x.classList.toggle('on', i === n)); sg.textContent = n === N - 1 ? o.fin : 'Siguiente'; el.querySelectorAll('section').forEach((s, i) => s.inert = i !== n); };
    const tecla = e => { if(e.key === 'Escape') cerrar(); else if(e.key === 'ArrowRight' && n < N - 1) ir(n + 1); else if(e.key === 'ArrowLeft' && n) ir(n - 1); };
    const ajusta = () => { tr.scrollLeft = n * tr.clientWidth; };
    tr.addEventListener('scroll', () => { const k = Math.round(tr.scrollLeft / tr.clientWidth); if(k !== n){ n = k; pinta(); } }, { passive:true });
    sg.onclick = () => n === N - 1 ? cerrar(true) : ir(n + 1); $('.x').onclick = () => cerrar();
    addEventListener('keydown', tecla); addEventListener('resize', ajusta); pinta(); sg.focus({ preventScroll:true });
    return { el, cerrar, ir, paso:() => n };
  }
  function open(o){
    const E = o.estrella, B = o.planB; let puja = 2;
    const T = tira({ nombre:'Cómo funciona Deadline Night', fin:'Ir al mercado', alTerminar:o.alTerminar, alCerrar:o.alCerrar, en:o.en, secciones:[
      `<div class="esc"><canvas role="img" aria-label="Dos directivos negocian un fichaje por teléfono"></canvas></div>
        <div class="in"><h2>El lunes es Deadline Night</h2><p>Casi todos los fichajes llegan el último día. Desde la J${o.jornada}, ese día tiene sus propias reglas.</p>
          <div class="sem">${['mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map(x => `<span>${x}</span>`).join('')}<span class="l">lun</span><i>Salas de negociación</i><i class="d">Deadline Night</i></div>
          <p>El fichaje que nadie te haya disputado al llegar el lunes <b>ya es tuyo</b>.</p></div>`,
      `<div class="in fill"><h2>Ficha, puja y elige un plan B</h2><p>El lunes, cada fichaje lleva dos respuestas que solo ves tú.</p>
          <div class="fi"><div class="cab"><canvas data-b="E" aria-hidden="true"></canvas><b>${E.nom}</b></div><ul>
            <li><b>Tu puja secreta</b><span>Lo que pagarías al rival si también lo quiere</span><em>2M</em></li>
            <li><b>Tu plan B</b><span>${B.nom} entra en su hueco si lo pierdes</span><canvas data-b="B" aria-hidden="true"></canvas></li></ul></div>
          <p>Mientras tanto, ${E.nom} ya sale en tu plantilla y <b>lo puedes alinear</b>.</p></div>`,
      `<div class="in fill"><h2>A las 22:00 gana la puja más alta</h2><p>Otro equipo también quiere a ${E.nom} y puja ${RIVAL}M. Prueba con la tuya:</p>
          <div class="pj" role="group" aria-label="Tu puja">${[0, 1, 2, 3].map(x => `<button data-p="${x}">${x}M</button>`).join('')}</div>
          <div class="du"><div class="eq"><div class="hu" data-h="yo"><canvas aria-hidden="true"></canvas></div><div class="ba"><i></i></div>Tú</div><div class="eq"><div class="hu" data-h="el"><canvas aria-hidden="true"></canvas></div><div class="ba"><i></i></div>Otro equipo</div></div>
          <div class="re" aria-live="polite"></div><p>Si nadie más lo pide, es tuyo y <b>no pagas nada extra</b>.</p></div>`,
      `<div class="in fill"><h2>Tu lunes, hora a hora</h2>
          <ol class="ho"><li class="pu"><time>00:00</time><b>Empieza la puja</b>Las salas sin acuerdo también pasan a puja.</li>
            <li class="pu"><time></time><b>¿Alguien más lo quiere?</b>Verás «Disputado». No sabrás quién es, pero puedes subir tu puja.</li>
            <li class="k"><time>22:00</time><b>Se resuelve solo</b>Te avisamos de si es tuyo o entra tu plan B.</li>
            <li><time>22:01</time><b>Últimos retoques</b>Aquí ya no hay puja: ficha quien llega primero.</li>
            <li><time>00:00</time><b>Cierre de la jornada</b>Alineaciones cerradas.</li></ol>
          <p style="font-size:14px">Si una jornada cierra a otra hora, la puja se resuelve siempre 2 horas antes.</p></div>`] });
    if(!T) return; const { el, cerrar, ir } = T;
    const $ = s => el.querySelector(s), cv = $('.esc canvas'), t0 = performance.now();
    const duelo = () => { const gano = puja >= RIVAL, emp = puja === RIVAL, [yo, ot] = ['yo', 'el'].map(k => el.querySelector(`[data-h=${k}]`)), [by, bo] = el.querySelectorAll('.ba i');
      yo.className = 'hu ' + (gano ? 'on' : 'pb'); ot.className = 'hu ' + (gano ? '' : 'on'); ILU.bust(yo.firstChild, gano ? E : B); if(!gano) ILU.bust(ot.firstChild, E);
      const h = x => 34 + x * 22 + '%'; by.style.height = h(puja); bo.style.height = h(RIVAL); by.textContent = puja + 'M'; bo.textContent = RIVAL + 'M'; by.className = gano ? 'g' : ''; bo.className = gano ? '' : 'g';
      el.querySelectorAll('.pj button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === puja));
      $('.re').innerHTML = emp ? `<b>Empate: decide quién llegó antes</b>Si lo pediste primero, ${E.nom} es tuyo y pagas ${puja}M al otro equipo.` : gano ? `<b>${E.nom} es tuyo</b>Pagas su precio, como siempre, y ${puja}M al otro equipo.` : `<b>Se lo queda el otro equipo</b>Cobras su ${RIVAL}M y entra ${B.nom}, tu plan B.`; };
    el.querySelectorAll('[data-b]').forEach(c => ILU.bust(c, c.dataset.b === 'E' ? E : B));
    el.querySelectorAll('.pj button').forEach(b => b.onclick = () => { puja = +b.dataset.p; duelo(); });
    duelo();
    const cuadro = now => { if(!el.isConnected) return; const n = T.paso(), t = quieto() ? 6 : (now - t0) / 1000; if(n === 0 || t < .1) GMS.draw(cv, 3, o.gm, t); if(!quieto() && t < 40) raf = requestAnimationFrame(cuadro); }; raf = requestAnimationFrame(cuadro);
    return { cerrar, ir };
  }
  return { open, tira };
})();

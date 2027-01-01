// Analítica de uso: aviso de consentimiento, registro y panel del comisionado. Se carga desde usoArma (index.html) solo si la liga tiene leagues.ui.uso_from.
// Sin un «sí» no se registra nada. No se guarda nada en el dispositivo: la respuesta y los datos viven en Supabase (uso_state, uso_consent_set, uso_log, uso_panel).
// Al cambiar este archivo, subir IL_V en index.html.
window.USO = (() => {
  const calma = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  let st = null, demo = false, liga = null, cola = [], raf = 0;
  const css = document.createElement('style'); css.textContent = `
.usb{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:13;max-width:420px;margin:0 auto;box-sizing:border-box;padding:16px 16px 14px;background:var(--bg-surface);color:var(--text-primary);border:1px solid rgba(48,48,48,.14);border-radius:16px;box-shadow:0 10px 34px rgba(20,10,28,.28);font:400 14px/1.4 var(--font-body)}
html.navon .usb{bottom:calc(var(--navm,0px) + var(--navm-gap,2px) + 10px)}html.navkb .usb{display:none}
.usb h3{margin:0 0 4px;font-size:16px;line-height:1.3;font-weight:700}.usb p{margin:0}
.usb .co{display:flex;align-items:flex-end;margin-top:6px}.usb .co>p{flex:1;min-width:0;padding-bottom:12px;color:var(--greyscale-black80)}.usb .co canvas{flex:none;display:block;width:158px;height:114px;margin:-24px -10px 0 0;pointer-events:none}
.usb .bt,.uss .bt{display:grid;grid-template-columns:1fr 1fr;gap:10px}.usb .bt{padding-top:12px;border-top:1px solid #E4E4E4}.usb .b2,.uss .b2{height:44px;padding:0 8px}
html .usb .lk{display:inline;min-height:0;height:auto;padding:0!important;border:0;background:none!important;color:var(--text-primary)!important;font:inherit;text-decoration:underline;text-underline-offset:2px}
.usb button:focus-visible,.uss button:focus-visible{outline:3px solid #303030;outline-offset:2px}
@media(prefers-reduced-motion:no-preference){.usb{animation:usup .36s cubic-bezier(.2,.9,.3,1.1)}}@keyframes usup{from{transform:translateY(60px);opacity:0}}
@media(max-width:350px){.usb .co canvas{width:132px;height:95px;margin-top:0}}
.uss h2{margin:0 0 8px}.uss h3{font-size:14px;margin:14px 0 4px}.uss ul{margin:0;padding-left:18px;font-size:14px;line-height:1.5}.uss p{margin:0;font-size:14px;line-height:1.5}.uss .bt{position:sticky;bottom:-28px;margin:14px -20px -28px;padding:12px 20px calc(16px + env(safe-area-inset-bottom));background:var(--bg-surface);border-top:1px solid #E4E4E4}.uss:focus{outline:0}
.usp .card{padding:14px}.usp h2.t2{margin-top:22px}.usp .n{font-weight:600;font-size:14px}.usp .s{font-size:12px;color:var(--greyscale-black80)}
.usp .eq+.eq{margin-top:16px}.usp .eqh{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.usp .eqh .n{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.usp .eqh .s{flex:none}
.usp .di{display:grid;grid-template-columns:repeat(28,1fr);gap:2px;margin:6px 0 4px}.usp .di i{height:18px;border-radius:3px;background:#E9E9E9}.usp .di i.si{background:#303030}.usp .di i.fu{background:none;box-shadow:inset 0 0 0 1px #E4E4E4}
.usp table{width:100%;border-collapse:collapse;font-size:13px}.usp th{font-weight:400;font-size:12px;color:var(--greyscale-black80);text-align:center;padding:0 2px 8px;vertical-align:bottom}.usp th:first-child,.usp td:first-child{text-align:left}.usp td{padding:9px 2px;border-top:1px solid #E4E4E4;text-align:center;font-variant-numeric:tabular-nums}.usp td:last-child,.usp th:last-child{text-align:right}.usp td.yo{color:var(--greyscale-black80)}
.usp .v{display:inline-block;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:600;white-space:nowrap;background:#EDEDED;color:#303030}.usp .v.queda{background:#A9E5C3}.usp .v.rehace{background:#FFE8C1}.usp .v.va{background:#F7B1B1}
.usp .ba{display:grid;grid-template-columns:96px 1fr auto;gap:10px;align-items:center;font-size:13px}.usp .ba+.ba{margin-top:9px}.usp .ba span{height:10px}.usp .ba span i{display:block;height:100%;min-width:2px;border-radius:0 4px 4px 0;background:#303030}.usp .ba b{font-weight:400;font-variant-numeric:tabular-nums}
.usp .dm{margin:10px 0 0;padding:10px 12px;border-radius:10px;background:var(--accent-subtle);font-size:13px}`; document.head.append(css);

  const quien = () => { const m = S.members.find(x => x.id === S.league.commissioner_id); return esc((m && m.name || 'el comisionado').trim().split(/\s+/)[0]); };
  const botones = () => `<div class="bt"><button class="b2 sec" data-ok="0">No, gracias</button><button class="b2 sec" data-ok="1">Vale</button></div>`;

  // ---------- Aviso ----------
  // Solo en las cuatro pestañas y sin otra capa encima. Las dos respuestas pesan lo mismo y no hay aspa: cerrar no es contestar
  const toca = () => S.league && S.league.draft_status === 'cerrado' && !S.view && !S.room && !S.trade && !$('#gb') && !$('.pdv,.dnv,.dnon,.h2menu,.arcm,.pgsh,.qhsh');
  function aviso(){ const v = $('.usb'), on = st && st.on && st.ok == null && toca(); if(!on){ if(v && (!st || st.ok != null || S.view || S.room || S.trade)){ v.remove(); cancelAnimationFrame(raf); } return; } if(v) return;
    const e = document.createElement('section'); e.className = 'usb'; e.setAttribute('role', 'region'); e.setAttribute('aria-label', 'Permiso para recoger datos de uso');
    e.innerHTML = `<h3>Banner de cookies, pero sin cookies</h3><p>¿Podemos apuntar qué secciones usas y cuánto rato? Es para decidir qué mejoramos y qué quitamos.</p>
      <div class="co"><p>Lo verá ${quien()}, con el nombre de tu equipo. Ni anuncios ni venta de datos. <button class="lk" data-mas>Qué se guarda</button></p><canvas aria-hidden="true"></canvas></div>${botones()}`;
    e.onclick = ev => { const b = ev.target.closest('button'); if(!b) return; b.dataset.ok ? responde(b.dataset.ok === '1') : detalle(); };
    document.body.append(e); if(ilOn()) ilLoad().then(() => window.PODIO || jsLoad('podio')).then(() => { const t0 = performance.now(), cv = e.querySelector('canvas'); let ult = 0;
      const f = now => { if(!cv.isConnected) return; const t = calma() ? 3 : (now - t0) / 1000; if(now - ult > 30 || t >= 2){ ult = now; PODIO.comi(cv, 1, t); } if(t < 2) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }, () => {}); else e.querySelector('canvas').remove(); }
  async function responde(ok){ if(demo){ st = { ...st, ok }; toast('Vista previa: no se ha guardado nada'); }
    else { document.querySelectorAll('[data-ok]').forEach(b => b.disabled = true); const { data, error } = await sb.rpc('uso_consent_set', { p_league:S.league.id, p_ok:ok }); if(error){ document.querySelectorAll('[data-ok]').forEach(b => b.disabled = false); return fail(error); }
      st = data; cola = []; cur = null; toast(ok ? 'Gracias. Puedes cambiarlo en Perfil y ajustes.' : 'Hecho: no guardamos nada.'); if(ok) entrada(); }
    $('.uss')?.parentNode.remove(); aviso(); if(S.view === 'perfil') ajuste(); }
  function detalle(){ const back = document.activeElement, v = document.createElement('div'); v.className = 'pgsh'; const fin = () => { v.remove(); if(back && back.isConnected) back.focus({ preventScroll:true }); };
    v.innerHTML = `<div class="pgb uss" role="dialog" aria-modal="true" aria-label="Qué se guarda" tabindex="-1"><div class="between"><h2 class="t2">Qué se guarda</h2><button class="pgx" aria-label="Cerrar">✕</button></div>
      <h3>Sí apuntamos</h3><ul><li>Qué días y a qué hora entras</li><li>Qué secciones ves y cuánto rato</li><li>Qué funciones usas y si las terminas o las dejas a medias</li></ul>
      <h3>No apuntamos</h3><ul><li>Lo que escribes</li><li>Dónde estás ni qué móvil tienes</li><li>Nada de lo que haces fuera de esta app</li></ul>
      <h3>Quién lo ve y hasta cuándo</h3><p>Lo ve ${quien()}, responsable de la app, con el nombre de tu equipo. Se guarda en la base de datos de la liga. Al acabar la temporada se borra el detalle y quedan solo los totales.</p>
      <h3>Si dices que no</h3><p>La app funciona igual. Puedes cambiar de respuesta cuando quieras en Perfil y ajustes, y al decir que no se borra lo que hubiera.</p>${botones()}</div>`;
    v.onclick = e => { const b = e.target.closest('button'); if(e.target === v || b && b.className === 'pgx') fin(); else if(b && b.dataset.ok) responde(b.dataset.ok === '1'); };
    v.onkeydown = e => { if(e.key === 'Escape') return fin(); if(e.key !== 'Tab') return; const b = [...v.querySelectorAll('button')], a = document.activeElement; if(e.shiftKey && (a === b[0] || a === v.firstElementChild)){ e.preventDefault(); b[b.length - 1].focus(); } else if(!e.shiftKey && a === b[b.length - 1]){ e.preventDefault(); b[0].focus(); } };
    document.body.append(v); v.firstElementChild.focus({ preventScroll:true }); }
  // Línea en Perfil y ajustes para ver y cambiar la respuesta
  function ajuste(){ const u = $('#usoAj'); if(!u) return; if(!st || !st.on){ u.innerHTML = ''; return; }
    u.innerHTML = `<button class="lnk grow">Datos de uso</button><span class="small muted">${st.ok == null ? 'Sin responder' : st.ok ? 'Sí' : 'No'} ›</span>`; u.querySelector('button').onclick = detalle; }

  // ---------- Registro ----------
  const graba = () => !demo && st && st.on && st.ok === true && S.league && S.league.id === liga;
  const mete = (t, q, x = {}) => { if(graba() && cola.length < 300) cola.push({ t, q, ...x, _:Date.now() }); };
  async function envia(){ if(!graba() || !cola.length) return; const L = cola.splice(0, 100), l = liga; try {
      const { data } = await sb.auth.getSession(); if(!data.session) return;
      const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/uso_log', { method:'POST', keepalive:true, headers:{ apikey:SUPABASE_KEY, authorization:'Bearer ' + data.session.access_token, 'content-type':'application/json' },
        body:JSON.stringify({ p_league:l, p_rows:L.map(({ _, ...r }) => ({ ...r, h:Math.max(0, Math.round((Date.now() - _) / 1000)) })) }) });
      if(!r.ok && r.status >= 500) throw 0; } catch(e){ if(liga === l) cola = L.concat(cola).slice(0, 300); } }
  const entrada = () => { mete('entrada', 'app'); };
  const pantalla = () => S.view ? (S.view === 'qh' ? 'bill' : S.view === 'bs' ? 'boxscore' : S.view) : S.tab === 'mercado' ? (S.trade ? 'sala_traspaso' : S.room ? 'sala_fichaje' : S.mk && S.mk.mode === 'ranking' ? 'ranking' : 'mercado') : S.tab === 'pred' ? 'playground' : S.tab === 'equipo' ? 'plantilla' : S.tab;
  // Cada segundo con la app delante: qué pantalla hay y, en Hoy, qué bloques se están viendo. Tras 60 s sin tocar nada deja de contar
  const BLQ = [['mercadohoy', '.mk2'], ['movimientos', '.nba2'], ['trash_bloque', '.tt2'], ['gametime', '.gtc']]; let cur = null, seg = 0, blo = {}, toque = Date.now(), fuera = 0;
  const cierra = () => { if(cur && seg) mete('vista', cur, { s:seg }); for(const k in blo) mete('bloque', k, { s:blo[k] }); seg = 0; blo = {}; };
  function late(){ aviso(); if(document.hidden || !graba()) return; const q = pantalla(); if(q !== cur){ cierra(); cur = q; } if(Date.now() - toque > 6e4) return; seg++;
    if($('.pdv')){ return; } if(q === 'hoy') for(const [k, s] of BLQ){ const e = $(s); if(!e) continue; const r = e.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if(v >= Math.min(r.height, innerHeight) * .5) blo[k] = (blo[k] || 0) + 1; } }
  // Acciones: se leen de las llamadas que la app ya hace, cuando terminan bien
  const RPC = { save_lineup:'alineacion', request_swap:'fichajes', request_sign:'fichajes', release_player:'fichajes', make_offer:'fichajes', respond_offer:'fichajes', propose_trade:'traspasos', respond_trade:'traspasos', post_trade_message:'traspasos', dn_bid:'deadline', dn_sign:'deadline',
    post_wall:'trash', post_reply:'trash', impugnar:'impugno', react:'reacciones', chronicle_read:'chronicle', cup_save:'copa', interview_answer:'entrevista', activate_booster:'boosters', live_swap:'cambio' };
  let bsm = 'boxscore';
  function tras(f, a, d){ if(f === 'arcade_submit') mete('uso', ARC.reto ? 'reto' : 'arcade', { f:'fin' }); else if(f === 'post_beat') mete('uso', 'arcade', { f:'fin' }); else if(f === 'bill_laps_add') mete('uso', 'bill', { f:'fin' });
    else if(f === 'bs_start'){ bsm = a && a.p_mode === 'reto' ? 'reto' : 'boxscore'; mete('uso', bsm, { f:'inicio' }); } else if(f === 'bs_answer'){ if(d && d.done) mete('uso', bsm, { f:'fin' }); } else if(RPC[f]) mete('uso', RPC[f]); }
  function engancha(){ const rpc = sb.rpc.bind(sb);
    sb.rpc = (f, a, o) => { const r = rpc(f, a, o), t = r.then.bind(r); r.then = (ok, ko) => t(x => { try { if(x && !x.error) tras(f, a, x.data); } catch(e){} return ok ? ok(x) : x; }, ko); return r; };
    const pon = (n, g) => { const o = window[n]; if(typeof o === 'function') window[n] = function(...x){ try { g(...x); } catch(e){} return o.apply(this, x); }; };
    for(const n of ['arcStart', 'airStart', 'woPlay']) pon(n, () => mete('uso', ARC.reto ? 'reto' : 'arcade', { f:'inicio' })); pon('qhNew', () => mete('uso', 'bill', { f:'inicio' })); pon('mzPasa', () => mete('uso', 'mercadohoy')); pon('wallToggle', () => { if(!S.wallAll) mete('uso', 'trash'); });
    document.addEventListener('click', e => { const t = e.target; if(!t.closest) return; if(t.closest('.pdt')) mete('uso', 'podio'); else if(t.closest('.nba2 button')) mete('uso', 'movimientos'); }, true);
    for(const ev of ['pointerdown', 'scroll', 'keydown', 'touchmove']) addEventListener(ev, () => { toque = Date.now(); }, { passive:true, capture:true });
    document.addEventListener('visibilitychange', () => { if(document.hidden){ fuera = Date.now(); cierra(); cur = null; envia(); } else { toque = Date.now(); if(fuera && Date.now() - fuera > 18e5) entrada(); } });
    setInterval(late, 1000); setInterval(envia, 20000); }
  let puesto = false;
  async function arma(d){ demo = !!d; cola = []; cur = null; seg = 0; blo = {}; liga = S.league.id;
    if(demo) st = { on:true, ok:null }; else { st = null; const { data, error } = await sb.rpc('uso_state', { p_league:liga }); if(error || !data || S.league.id !== liga) return; st = data; }
    if(!puesto){ puesto = true; engancha(); } entrada(); aviso(); ajuste(); }

  // ---------- Panel del comisionado ----------
  const PAN = { hoy:'Hoy', plantilla:'Plantilla', mercado:'Mercado', playground:'Playground', liga:'Liga', jugador:'Ficha de jugador', jornada:'Box score', arcade:'Arcade', boxscore:'Box Score', bill:'BILL', hemeroteca:'The Chronicle', prensa:'Sala de prensa', notis:'Avisos', perfil:'Perfil', reglas:'Reglas', copa:'Copa NBA', entrevista:'Entrevista', sala_traspaso:'Sala de traspaso', sala_fichaje:'Sala de fichaje', cambio:'Cambio en directo' };
  const VER = { queda:'Se queda', rehace:'Se rehace', va:'Se va', sindatos:'Sin datos' };
  const iso = d => d.toLocaleDateString('sv-SE', { timeZone:'Europe/Madrid' }), corto = t => t.trim().split(/\s+/)[0];
  function ejemplo(){ const E = S.members.map(m => ({ u:m.id, team:m.team, ok:true, comi:m.id === S.league.commissioner_id })).sort((a, b) => a.comi - b.comi), az = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); }, hoy = new Date();
    const dias = E.flatMap((e, k) => Array.from({ length:28 }, (_, i) => az(i + k * 40 + 3) < [.5, .92, .97][k % 3] ? { u:e.u, d:iso(new Date(hoy - i * 864e5)), n:1 + (az(i + k) > .6) } : null).filter(Boolean));
    const F = [['Trash Talk', 4, 3, 5, 'queda'], ['Impugno!', 1, 0, 3, 'rehace'], ['Reacciones', 0, 0, 5, 'va'], ['The Chronicle', 0, 4, 5, 'rehace'], ['Reto semanal', 4, 3, 5, 'queda'], ['Box Score, duelos', 2, 3, 4, 'rehace'], ['BILL', 0, 0, 1, 'va'], ['Ranking de jugadores', 3, 4, 2, 'queda']];
    return { desde:iso(new Date(hoy - 35 * 864e5)), hasta:iso(hoy), equipos:E, dias, horas:E.map((e, k) => ({ u:e.u, h:[22, 8, 23][k % 3], n:20 })), semanas:Array.from({ length:5 }, (_, i) => ({ w:i + 1, fin:true })),
      funciones:F.map(([n, a, b, c, v]) => ({ k:n, n, v, c:Object.fromEntries(E.map((e, i) => [e.u, [[a, b, c][e.comi ? 2 : i % 2], 5]])), ahora:[] })), vistas:E.filter(e => !e.comi).flatMap(e => [['hoy', 2400], ['plantilla', 1900], ['mercado', 1500], ['playground', 620], ['jugador', 480]].map(([q, s]) => ({ u:e.u, q, s }))), medias:[{ q:'reto', i:14, f:11 }, { q:'bill', i:5, f:1 }] }; }
  async function panel(d){ if(!isComm()) return closeView(); $('#tab').innerHTML = '<p class="muted" style="margin-top:14px">Cargando…</p>'; let D; if(d || demo) D = ejemplo(); else { const { data, error } = await sb.rpc('uso_panel', { p_league:S.league.id }); if(error) return fail(error); D = data; } if(S.view !== 'uso') return;
    const E = D.equipos || [], si = E.filter(e => e.ok), otros = si.filter(e => !e.comi), hoy = new Date(D.hasta + 'T12:00'), ds = Array.from({ length:28 }, (_, i) => { const x = new Date(hoy); x.setDate(x.getDate() - 27 + i); return iso(x); }), fin = (D.semanas || []).filter(s => s.fin).length;
    const fd = x => new Date(x + 'T12:00').toLocaleDateString('es-ES', { weekday:'short', day:'numeric', month:'short' });
    const eq = e => { if(!e.ok) return `<div class="eq"><div class="eqh"><span class="n">${esc(e.team)}</span><span class="s">${e.ok === false ? 'Ha dicho que no' : 'Sin responder'}</span></div></div>`; const m = new Map(D.dias.filter(x => x.u === e.u).map(x => [x.d, x.n])), h = D.horas.filter(x => x.u === e.u).sort((a, b) => b.n - a.n)[0], v = ds.filter(x => x >= D.desde), n = v.filter(x => m.has(x)).length;
      return `<div class="eq"><div class="eqh"><span class="n">${esc(e.team)}</span><span class="s">${n} de ${v.length} ${v.length === 1 ? 'día' : 'días'}</span></div><div class="di" role="img" aria-label="Ha entrado ${n} de ${v.length} días">${ds.map(x => `<i class="${x < D.desde ? 'fu' : m.has(x) ? 'si' : ''}" title="${fd(x)}: ${m.has(x) ? m.get(x) + (m.get(x) === 1 ? ' entrada' : ' entradas') : x < D.desde ? 'sin medir' : 'no entró'}"></i>`).join('')}</div>${h ? `<div class="s">Sobre todo hacia las ${h.h} h</div>` : ''}</div>`; };
    const V = {}; D.vistas.filter(x => otros.some(e => e.u === x.u)).forEach(x => V[x.q] = (V[x.q] || 0) + x.s); const vs = Object.entries(V).sort((a, b) => b[1] - a[1]).slice(0, 8), mx = vs[0] ? vs[0][1] : 1, mi = s => s < 60 ? s + ' s' : Math.round(s / 60).toLocaleString('es-ES') + ' min';
    const col = [...otros, ...si.filter(e => e.comi)], N = { arcade:'Arcade libre', reto:'Reto semanal', boxscore:'Box Score, duelos', bill:'BILL' };
    $('#tab').innerHTML = `<div class="usp"><p style="margin-top:14px"><a href="#" onclick="openView('comi');return false">← Volver</a></p><h1>Uso de la app</h1>
      <p class="small muted" style="margin-top:0">${fin} ${fin === 1 ? 'jornada terminada' : 'jornadas terminadas'} desde el ${fd(D.desde)}. Solo cuentan los equipos que han dicho que sí.</p>${d || demo ? '<p class="dm"><b>Datos de ejemplo.</b> Así se verá cuando empiece la medición.</p>' : ''}
      <h2 class="t2">Quién entra</h2><div class="card">${E.map(eq).join('')}<p class="s" style="margin:12px 0 0">Últimos 28 días. Relleno: entró ese día.</p></div>
      <h2 class="t2">Qué se usa</h2><div class="card"><table><thead><tr><th scope="col">Jornadas con uso</th>${col.map(e => `<th scope="col">${esc(corto(e.team))}</th>`).join('')}<th scope="col">Va camino de</th></tr></thead><tbody>${D.funciones.map(f => `<tr><td>${esc(f.n)}</td>${col.map(e => { const c = f.c[e.u]; return `<td class="${e.comi ? 'yo' : ''}">${c ? c[0] + '/' + c[1] : '–'}</td>`; }).join('')}<td><span class="v ${f.v}">${VER[f.v]}</span></td></tr>`).join('')}</tbody></table>
        <p class="s" style="margin:10px 0 0">Tu equipo se enseña, pero no cuenta. Se queda: los demás la usan en la mitad de sus jornadas o más. Se va: nadie llega a una de cada cuatro. Hacen falta 4 jornadas.</p></div>
      <h2 class="t2">Dónde pasan el rato</h2><div class="card">${vs.length ? vs.map(([q, s]) => `<div class="ba" title="${PAN[q] || q}: ${mi(s)}"><div>${PAN[q] || esc(q)}</div><span><i style="width:${Math.round(s / mx * 100)}%"></i></span><b>${mi(s)}</b></div>`).join('') : '<p class="muted small" style="margin:0">Todavía no hay datos.</p>'}${vs.length ? '<p class="s" style="margin:12px 0 0">Suma de los demás equipos, sin el tuyo.</p>' : ''}</div>
      <h2 class="t2">Lo que se deja a medias</h2><div class="card">${D.medias.length ? `<table><thead><tr><th scope="col"></th><th scope="col">Empezadas</th><th scope="col">Terminadas</th></tr></thead><tbody>${D.medias.map(x => `<tr><td>${N[x.q] || esc(x.q)}</td><td>${x.i}</td><td>${x.f}</td></tr>`).join('')}</tbody></table>` : '<p class="muted small" style="margin:0">Todavía no hay datos.</p>'}</div></div>`; }
  return { arma, panel, ajuste, detalle };
})();

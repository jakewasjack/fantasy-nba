/* Box Score: diez preguntas de estadísticas para duelos y para el reto semanal.
   Las preguntas, el reloj y los puntos los lleva el servidor (bs_start, bs_answer, bs_next): aquí solo se pinta. */
const BSQ = (() => {
  const CORTE = '30 dic 2026', LEY = { pts:'puntos', reb:'rebotes', ast:'asistencias', stl:'robos', blk:'tapones', fg3:'triples', g:'partidos', ppg:'puntos por partido', ppo:'puntos en playoffs', td:'triples-dobles', as:'veces All-Star', ring:'anillos' };
  const nf = n => Number(n).toLocaleString('es-ES', { useGrouping:'always', maximumFractionDigits:2 }), sg = ms => nf(Math.round(ms / 1000));
  const tm = u => esc(member(u).team), me = () => S.user.id, m$ = m => m ? m + 'M' : 'Sin dinero';
  const rpc = async (f, a) => { const { data, error } = await sb.rpc(f, a); if(error) throw error; return data; };
  const quedan = t => { const m = Math.max(1, Math.ceil((new Date(t) - Date.now()) / 6e4)); return m >= 60 ? Math.floor(m / 60) + ' h' : m + ' min'; };
  const put = (html, top) => { clearInterval(tick); $('#tab').innerHTML = html; navmPaint(); if(top) window.scrollTo(0, 0); };
  const back = '<p style="margin-top:14px"><a href="#" onclick="BSQ.out();return false">← Volver a Playground</a></p>';
  // P: partida en curso { g: pregunta que manda el servidor, fin: hora límite, ord, r: resultado ya contestado }
  let P = null, V = { v:'lobby' }, tick = 0, busy = false;
  const here = () => S.view === 'bs';
  const go = v => { V = v; if(here()) draw(true); else openView('bs'); };

  // ---------- Tarjetas: Playground, Hoy y avisos
  const st = () => S.bs || {};
  const open = d => d.st === 'abierto' && new Date(d.exp) > new Date();
  const mine = d => d.to === me() && open(d);
  function card(d){ const yo = me(), rec = d.to === yo, riv = rec ? d.from : d.to; let tag, txt, bt = '';
    if(d.st === 'jugando' || (d.st === 'aceptado' && rec)){ tag = '<span class="dnt dis">A medias</span>'; txt = 'Tu partida está empezada y el reloj sigue corriendo.'; bt = '<button class="b2" onclick="BSQ.resume()">Seguir jugando</button>'; }
    else if(d.st === 'aceptado'){ tag = '<span class="dnt">Jugando</span>'; txt = `Ha aceptado y está jugando. Tú hiciste ${nf(d.mine)}.`; }
    else if(d.st === 'abierto'){ tag = `<span class="dnt ${rec ? 'dis' : ''}">${rec ? 'Te reta' : 'Esperando'}</span>`;
      txt = !open(d) ? 'Han pasado las 24 horas. Se cierra en unos minutos.' : rec ? `Ya ha jugado. Tienes ${quedan(d.exp)} para responder.${d.used ? ' Ya tienes tu duelo con dinero de esa jornada, así que este no puedes aceptarlo.' : ''}` : `Hiciste ${nf(d.mine)}. No verá tu marca hasta que juegue. Le quedan ${quedan(d.exp)}.`;
      if(rec && open(d)) bt = `${d.used ? '' : `<button class="b2" onclick="BSQ.accept(${d.id},this)">${d.stake ? `Aceptar por ${d.stake}M` : 'Aceptar'}</button>`}<button class="b2 sec" onclick="BSQ.reject(${d.id},this)">Rechazar</button>`; }
    else if(d.st === 'final'){ const g = d.winner === yo; tag = `<span class="dnt ${g ? 'ok' : ''}">${d.winner ? (g ? 'Ganado' : 'Perdido') : 'Empate'}</span>`; txt = `${nf(d.mine)} a ${nf(d.other)}${d.stake && d.winner ? ` · ${g ? '+' : '−'}${d.stake}M` : ''}`;
      bt = `<button class="b2 sec" onclick="BSQ.duel(${d.id})">Ver el duelo</button>`; }
    else { tag = `<span class="dnt">${{ caducado:'Caducado', rechazado:'Rechazado' }[d.st] || 'Anulado'}</span>`; txt = `${d.st === 'caducado' ? 'Pasaron las 24 horas.' : d.st === 'anulado' ? 'No terminaste tu partida.' : rec ? 'Lo rechazaste.' : 'No ha aceptado.'}${d.stake && !rec ? ` Recuperas ${d.stake}M.` : ''}`; }
    return `<div class="dnf"><div class="a bs">${avatar(riv, 44)}<div><div class="n">${tm(riv)}</div><div class="small muted">Box Score · ${d.stake ? `apuesta de ${d.stake}M` : 'sin dinero'}</div></div>${tag}</div><p class="no2 ${bt ? '' : 'z'}" style="margin:0">${txt}</p>${bt ? `<div class="bt">${bt}</div>` : ''}</div>`; }
  const medias = () => st().play && st().play.mode === 'reto' ? `<div class="card between"><div><div class="name">Tienes el reto a medias</div><div class="small muted">Pregunta ${st().play.n + 1} de 10. El reloj sigue corriendo.</div></div><button class="b2 s" onclick="BSQ.resume()">Seguir</button></div>` : '';
  const hoy = () => !st().on ? '' : medias() + st().duels.filter(d => mine(d) || (st().play && st().play.duel === d.id)).map(card).join('');
  function slot(){ if(!st().on) return ''; const l = st().duels.slice().sort((a, b) => mine(b) - mine(a) || b.id - a.id);
    return `<div class="between" style="margin:32px 0 16px"><h2 class="t2" style="margin:0">Duelos</h2><button class="b2 s" onclick="BSQ.sheet()">Retar</button></div>${medias()}
      ${l.map(card).join('') || '<div class="card" style="padding:16px"><div class="name">Nadie te ha retado todavía</div><p class="small muted" style="margin:4px 0 0">Elige rival, juega tú primero y que intente superarte.</p></div>'}`; }

  // ---------- Portada del juego
  function lobby(){ const s = st(), c = retoCur(), hoyReto = c && c.game === 'boxscore';
    const guia = c => `<button class="b2 ${c}qhw" onclick="BSQ.guide()"${c ? ' style="margin-top:8px"' : ''}>Cómo funcionan los duelos</button>`;
    put(`<div class="bshero"><canvas role="img" aria-label="Un presentador de concurso lanza una pregunta con dos respuestas"></canvas><a href="#" onclick="BSQ.out();return false">← Volver a Playground</a><h1>Box Score</h1></div><div class="qh">
      <p class="qhi">Diez preguntas de estadísticas y palmarés de la NBA, de fácil a difícil y con el reloj en marcha. Gana quien suma más puntos.</p>
      ${bsSoon() ? `<p class="qhi"><b>Se abre el ${bsWhen()}.</b></p>${guia('')}`
      : s.play ? `<p class="qhi"><b>Tienes una partida a medias y el reloj sigue corriendo.</b></p><button class="b2 qhw" onclick="BSQ.resume()">Seguir jugando</button>`
      : `${hoyReto && s.reto === 'abierto' ? '<button class="b2 qhw" onclick="BSQ.start(\'reto\')">Jugar el reto de la semana</button><p class="small muted" style="text-align:center;margin:8px 0 14px">Una sola partida. El reloj empieza al tocar.</p>' : ''}
      ${hoyReto && s.reto === 'hecho' ? '<p class="qhi">Ya has jugado el reto de esta semana.</p>' : ''}
      <button class="b2 ${hoyReto && s.reto === 'abierto' ? 'sec ' : ''}qhw" onclick="BSQ.sheet()">Retar a un rival</button><button class="b2 sec qhw" onclick="BSQ.start('entrena')" style="margin-top:8px">Entrenar</button>${guia('sec ')}`}
      <h2 class="t2">Cómo se puntúa</h2><div class="card" style="padding:4px 14px"><ul class="list">
      <li><div class="grow"><div class="name">A o B</div><div class="small muted">12 segundos</div></div><span class="price">100</span></li>
      <li><div class="grow"><div class="name">Uno de cuatro</div><div class="small muted">15 segundos</div></div><span class="price">150</span></li>
      <li><div class="grow"><div class="name">Ordena cinco</div><div class="small muted" style="white-space:normal">30 segundos. Si casi lo clavas, también suma.</div></div><span class="price">200</span></li>
      <li><div class="grow"><div class="name">Rapidez</div><div class="small muted">Solo si aciertas del todo</div></div><span class="price">+50</span></li></ul></div>
      <p class="small muted">En un duelo empatado a puntos gana quien haya tardado menos.</p></div>`);
    const cv = $('.bshero canvas'); plato().then(() => cv.isConnected && PLATO.cabecera(cv), () => {}); }
  // Presentador y onboarding: si no cargan, la portada funciona igual
  const plato = async () => { await ilLoad(); for(const [f, g] of [['gm', 'GMS'], ['deadline', 'DN'], ['plato', 'PLATO']]) if(!window[g]) await jsLoad(f); };
  async function guide(){ if(busy) return; busy = true; try { await plato(); } catch(e){ return fail(e); } finally { busy = false; } const r = S.members.find(m => m.id !== me()) || { id:me() };
    PLATO.onboarding({ abierto:bsOn(), cuando:bsSoon() ? bsWhen() : '', yo:{ av:avatar(me(), 56) }, rival:{ n:tm(r.id), av:avatar(r.id, 56) }, alTerminar:() => bsOn() && sheet() }); }

  // ---------- Retar: la misma hoja que la puja de Deadline Night
  function sheet(){ dnClose(); if(st().play) return toast('Tienes una partida a medias: termínala antes', true);
    const riv = S.members.filter(m => m.id !== me()), Q = { a:null, m:0 }, v = document.createElement('div'); S.dnBack = document.activeElement; v.className = 'dnv';
    const wait = u => st().duels.some(d => d.from === me() && d.to === u && ['jugando','abierto','aceptado'].includes(d.st)); Q.a = (riv.find(m => !wait(m.id)) || {}).id;
    if(!Q.a) return toast('Ya has retado a toda la liga. Espera a que respondan.');
    const why = () => st().used ? 'Ya tienes tu duelo con dinero de esta jornada. Sin dinero puedes retar cuanto quieras.' : st().busy.includes(Q.a) ? `${tm(Q.a)} ya tiene su duelo con dinero de esta jornada.` : st().cash < 1 ? 'No te llega el saldo para apostar.' : '';
    const dib = () => { const no = why(); if(no) Q.m = 0;
      v.innerHTML = `<div class="dnh" tabindex="-1" role="dialog" aria-modal="true" aria-label="Retar a un rival"><h2>Retar a un rival</h2><p>Juegas tú primero. Tu rival tiene 24 horas para responder a las mismas preguntas.</p>
        <h3>Contra quién</h3><ul class="pb bsr">${riv.map(m => `<li><button data-r="${m.id}" aria-pressed="${Q.a === m.id}" ${wait(m.id) ? 'disabled' : ''}>${avatar(m.id, 40)}<span>${esc(m.team)}${wait(m.id) ? '<small>Ya tenéis un reto en marcha</small>' : ''}</span><i></i></button></li>`).join('')}</ul>
        <h3>La apuesta</h3><p>${no || 'Tu millón queda bloqueado hasta que se resuelva. Quien gana se lleva los dos. Solo un duelo con dinero por jornada.'}</p>
        <div class="nu" role="group" aria-label="Apuesta" style="--c:2">${[0, 1].map(x => `<button data-m="${x}" aria-pressed="${Q.m === x}" ${x && no ? 'disabled' : ''}>${m$(x)}</button>`).join('')}</div>
        <button class="b2" data-ok>Jugar mi turno</button><button class="b2 sec" data-no>Cancelar</button></div>`; };
    dib(); document.body.append(v); document.body.style.overflow = 'hidden'; v.firstChild.focus({ preventScroll:true });
    v.onkeydown = e => { if(e.key === 'Escape') dnClose(); };
    v.onclick = e => { const b = e.target.closest('button'); if(e.target === v || (b && 'no' in b.dataset)) return dnClose(); if(!b) return; const y = v.firstChild.scrollTop;
      const re = s => { dib(); v.firstChild.scrollTop = y; v.querySelector(s).focus({ preventScroll:true }); };
      if(b.dataset.r){ Q.a = b.dataset.r; re(`[data-r="${Q.a}"]`); } else if(b.dataset.m){ Q.m = +b.dataset.m; re(`[data-m="${Q.m}"]`); }
      else if('ok' in b.dataset){ dnClose(); start('reta', { p_rival:Q.a, p_stake:Q.m }); } }; }

  // ---------- Partida
  function take(g){ P = { g, fin:Date.now() + g.left, ord:[], r:null }; V = { v:'q' }; }
  async function start(mode, x){ if(busy) return; busy = true;
    try { const g = await rpc('bs_start', { p_league:S.league.id, p_mode:mode, ...x }); take(g.answered ? await rpc('bs_next', { p_game:g.id }) : g); if(here()) draw(true); else openView('bs'); }
    catch(e){ fail(e); await loadBS(); if(here()) draw(); else if(['hoy','pred'].includes(S.tab) && !S.view) render(); }
    finally { busy = false; } }
  const resume = () => start('sigue');
  function accept(id, b){ if(b) b.disabled = true; start('acepta', { p_duel:id }); }
  async function reject(id, b){ if(busy) return; if(b.dataset.ok !== '1'){ b.dataset.ok = '1'; b.textContent = 'Confirmar'; return; } busy = true;
    try { await rpc('bs_reject', { p_duel:id }); toast('Reto rechazado'); } catch(e){ fail(e); } busy = false; await loadBS(); if(here()) go({ v:'lobby' }); else render(); }
  function play(top){ const { g } = P, q = g.q; if(P.r) return solved(top);
    put((g.mode === 'entrena' ? back : '') + `<div class="qh"><div class="qht" style="margin-top:14px"><span>Pregunta <b>${g.n + 1}</b> de 10</span><span>Llevas <b>${nf(g.total)}</b></span><span><b id="bsSeg"></b> s</span></div><div class="bsbar" aria-hidden="true"><i></i></div>
      <div class="qhq"><div class="qhc">${{ ab:'A o B', op:'Uno de cuatro', or:'Ordena cinco' }[q.k]}</div><p>${esc(q.q)}</p></div>
      <div class="qho ${q.k === 'or' ? 'ord' : ''}">${q.o.map((t, i) => `<button onclick="BSQ.tap(${i})"><i>${q.k === 'or' ? '' : 'ABCD'[i]}</i><span>${esc(t)}</span></button>`).join('')}</div>
      ${q.k === 'or' ? '<p class="qhs" style="font-weight:400">Tócalos en orden. Otro toque lo quita.</p><button class="b2 qhw" id="bsOk" onclick="BSQ.order()" disabled>Confirmar</button>' : ''}</div>`, top);
    if(q.k === 'or') mark();
    const t = () => { const bar = $('.bsbar'); if(!here() || !P || !bar) return clearInterval(tick); const r = P.fin - Date.now(); if(r <= 0){ clearInterval(tick); return send(null); }
      $('#bsSeg').textContent = Math.ceil(r / 1000); bar.firstChild.style.transform = `scaleX(${Math.min(1, r / g.lim)})`; bar.classList.toggle('fin', r < 4000); };
    tick = setInterval(t, 100); t(); }
  function mark(){ document.querySelectorAll('.qho button').forEach((b, i) => { const k = P.ord.indexOf(i); b.classList.toggle('sel', k >= 0); b.querySelector('i').textContent = k >= 0 ? k + 1 : ''; b.setAttribute('aria-pressed', k >= 0); }); $('#bsOk').disabled = P.ord.length < 5; }
  function tap(i){ if(!P || P.r || P.out) return; if(P.g.q.k !== 'or'){ document.querySelectorAll('.qho button')[i].classList.add('sel'); return send(i); } const k = P.ord.indexOf(i); k >= 0 ? P.ord.splice(k, 1) : P.ord.push(i); mark(); }
  // Si falla la red se reintenta con la misma respuesta: el servidor solo admite la primera
  async function send(res){ const X = P; if(!X || X.r || X.out) return; X.out = true; clearInterval(tick); document.querySelectorAll('.qho button,#bsOk').forEach(b => b.disabled = true);
    for(let k = 0; ; k++){ try { X.r = await rpc('bs_answer', { p_game:X.g.id, p_n:X.g.n, p_res:res }); break; }
      catch(e){ if(k < 2 && !e.code){ await new Promise(r => setTimeout(r, 500)); continue; }
        X.out = false; if(P !== X || !here()) return; if(!e.code){ put(`<div class="qh" style="text-align:center;padding-top:18px"><h2 class="t2" style="margin:0">Sin conexión</h2><p class="qhi">Tu respuesta no ha llegado y el reloj sigue corriendo.</p><button class="b2 qhw">Reintentar</button></div>`); $('#tab .qhw').onclick = () => send(res); return; }
        fail(e); P = null; await loadBS(); return go({ v:'lobby' }); } }
    X.out = false; X.res = res; if(P === X && here()) solved(); }
  function solved(top){ const { g, r } = P, q = g.q, or = q.k === 'or', ley = r.v && LEY[q.c], ord = or ? r.a : q.o.map((_, i) => i), bien = or ? r.p >= 200 : r.p > 0;
    const say = r.r == null ? 'Se acabó el tiempo.' : bien ? `Correcto. +${r.p}` : r.p ? `Casi. +${r.p}` : or ? 'Ese no era el orden.' : 'No era esa.';
    put((g.mode === 'entrena' ? back : '') + `<div class="qh"><div class="qht" style="margin-top:14px"><span>Pregunta <b>${g.n + 1}</b> de 10</span><span>Llevas <b>${nf(r.total)}</b></span></div><div class="bsbar" aria-hidden="true"><i style="transform:scaleX(${Math.max(0, 1 - r.m / g.lim)})"></i></div>
      <div class="qhq"><div class="qhc">${or ? 'El orden bueno' : 'La respuesta'}</div><p>${esc(q.q)}</p></div>
      <div class="qho fin ${or ? 'ord' : ''}">${ord.map((i, k) => { const c = or ? (r.r && r.r[k] === i ? 'ok' : r.r ? 'ko' : '') : i === r.a ? 'ok' : i === r.r ? 'ko' : '';
        return `<button disabled class="${c}"><i>${or ? k + 1 : 'ABCD'[i]}</i><span>${esc(q.o[i])}</span>${r.v ? `<em>${nf(r.v[i])}</em>` : ''}</button>`; }).join('')}</div>
      <p class="qhs" role="status">${say}${r.note ? ` <span style="font-weight:400">${esc(r.note)}</span>` : ''}</p><button class="b2 qhw" id="bsNx" onclick="BSQ.next(this)">${r.done ? 'Ver mi marca' : 'Siguiente'}</button>
      ${ley ? `<p class="bscorte">${ley[0].toUpperCase() + ley.slice(1)} · ${['ppo','as','ring'].includes(q.c) ? '' : 'temporada regular · '}datos a ${CORTE}</p>` : ''}</div>`, top);
    $('#bsNx').focus({ preventScroll:true }); }
  async function next(b){ if(busy) return; busy = true; b.disabled = true; const { g, r } = P;
    try { if(!r.done){ take(await rpc('bs_next', { p_game:g.id })); }
      else { await Promise.all([loadBS(), loadReto()]); const D = g.duel && st().duels.find(d => d.id === g.duel); P = null; V = D && D.st === 'final' ? { v:'duel', id:g.duel } : { v:'end', g, r }; }
      if(here()) draw(true); }
    catch(e){ fail(e); if(b.isConnected) b.disabled = false; } finally { busy = false; } }
  function end({ g, r }){ let t, p, b; const pg = c => `<button class="b2 ${c}qhw" onclick="BSQ.out()" ${c ? 'style="margin-top:8px"' : ''}>Volver a Playground</button>`;
    if(g.mode === 'entrena'){ t = 'Fin del entrenamiento'; p = 'Esta partida no cuenta para nada.'; b = '<button class="b2 qhw" onclick="BSQ.start(\'entrena\')">Otra vez</button>' + pg('sec '); }
    else if(g.mode === 'reto'){ const c = retoCur(), k = c ? c.rows.findIndex(x => x.u === me()) : -1; t = k > 0 ? `Vas ${k + 1}º en el reto` : k === 0 ? 'Lideras el reto' : 'Reto terminado'; p = k < 0 ? 'Con cero puntos no entras en la tabla de la semana.' : 'Tu marca ya está en la tabla de la semana.'; b = pg(''); }
    else { t = 'Reto enviado'; p = `${tm(g.rival)} tiene 24 horas para responder. No verá tu marca hasta que juegue.`; b = pg(''); }
    put(`<div class="qh" style="text-align:center;padding-top:18px"><h2 class="t2" style="margin:0">${t}</h2><div class="qhpts">${nf(r.total)} puntos</div><p class="qhi">${p}</p><p class="small muted">${r.hits} de 10 preguntas con puntos · ${sg(r.ms)} s en total</p>${b}</div>`); }

  // ---------- El destape
  async function duelView(id){ if(!V.d){ put(back + '<p class="muted">Cargando…</p>'); const W = V; try { W.d = await rpc('bs_duel', { p_duel:id }); } catch(e){ return fail(e); } if(V !== W || !here()) return;
      if(!W.d){ const c = (st().duels || []).find(d => d.id === id); return put(back + (c ? card(c) : '<p class="muted">Este duelo ya no está disponible.</p>')); } }
    const d = V.d, g = d.winner === me(), t = !d.winner ? 'Empate total' : g ? (d.stake ? `Ganas ${d.stake}M` : 'Ganas el duelo') : d.stake ? `Pierdes ${d.stake}M` : 'Pierdes el duelo';
    put(back + `<div class="rt" style="cursor:default"><div class="rth"><b>Duelo de Box Score</b><span>${m$(d.stake)}</span></div><div class="rtm"><div class="rtt">${t}</div></div>
      <div class="bsvs">${[[me(), d.mine], [d.rival, d.other]].map(([u, x]) => `<div class="${d.winner === u ? 'g' : ''}">${avatar(u, 56)}<div class="eq">${tm(u)}</div><b>${nf(x)}</b></div>`).join('<span>vs</span>')}</div>
      ${d.mine === d.other ? `<p class="rtp" style="text-align:center">Empate a puntos. ${d.winner ? `Decide el reloj: ${nf(d.ms / 1000)} s frente a ${nf(d.oms / 1000)} s.` : 'También en tiempo: cada uno recupera lo suyo.'}</p>` : ''}</div>
      <button class="b2 qhw" onclick="BSQ.sheet()">${d.winner && !g ? 'Pedir la revancha' : 'Retar otra vez'}</button>
      <h2 class="t2">Pregunta a pregunta</h2><div class="card" style="padding:4px 14px"><div class="bsdet"><span class="h" style="text-align:left">Pregunta</span><span class="h">Tú</span><span class="h">${esc(member(d.rival).team.slice(0, 3).toUpperCase())}</span>
      ${d.rows.map(x => `<span>${esc(x.q)}</span><b class="${x.a ? '' : 'z'}">${x.a}</b><b class="${x.b ? '' : 'z'}">${x.b}</b>`).join('')}</div></div>`, true); }

  function draw(top){ if(P) return play(top); if(V.v === 'duel') return duelView(V.id); if(V.v === 'end') end(V); else lobby(); if(top) window.scrollTo(0, 0); }
  const out = () => { P = null; V = { v:'lobby' }; closeView(); };
  return { draw, hoy, slot, sheet, guide, start, resume, accept, reject, tap, order:() => send([...P.ord]), next, out, duel:id => { P = null; go({ v:'duel', id }); }, lobby:() => { if(P && P.r && P.r.done) P = null; if(!P) V = { v:'lobby' }; openView('bs'); }, playing:() => !!P };
})();

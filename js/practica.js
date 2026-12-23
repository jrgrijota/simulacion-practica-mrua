'use strict';
// ============================================================
//  MRUA con fotopuertas · práctica de laboratorio
//  Estado, física y manejo del banco. El dibujo está en banco.js
//  y el guion y el cuaderno, en cuaderno.js.
//
//  Criterio: nada de ruido oculto que no tenga causa. El carrito
//  baja con a = g·(sen θ − μ·cos θ)·m / (m + m_rot): el rozamiento
//  de rodadura y el giro de las ruedas lo frenan un poco, y por eso
//  la masa influye en milésimas. El electroimán tarda entre 0,6 y
//  2,4 ms en soltar: es lo único que hace bailar los tiempos. Lo
//  demás depende de dónde ponga el alumno la fotopuerta y de cómo
//  lea la escala.
// ============================================================

const REDUCIDO = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CLAVE_TEMA = 'sim-practica-mrua-tema';
const H_PASO = 0.0005;        // s: paso de integración
const M_CARRO = 0.250, M_PESA = 0.100, M_ROT = 0.0015;   // kg
const T_RETO = 1.5;           // s: el reto

// ── Estado ─────────────────────────────────────────────────
const E = {
    nivel: 'guiada', curso: 'eso', tema: 'claro', fijo: false, rampa: null,
    ts: 0, gate: 320, lupa: 100,
    c: { r: R_SALIDA, v: 0, est: 'iman', pesas: 0, sube: null },
    cont: { marcha: false, t0: 0, t: 0, dt: 0, tSuelta: 0, paso: 0, entra: null },
    fotos: [], verFotos: false, tFoto: 0,
    medidas: [], aviso: null, panX: 0, bloqueado: false,
};
let ahora = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const guiada = () => E.nivel === 'guiada';

// ── Física ─────────────────────────────────────────────────
function aRampa(rampa, pesas) {
    const s = rampa.h / 1000, c = Math.sqrt(1 - s * s), m = M_CARRO + M_PESA * pesas;
    return G * (s - rampa.mu * c) * m / (m + M_ROT);
}
const aMm = () => aRampa(E.rampa, E.c.pesas) * 1000;     // mm/s²
function aSubida() { const s = E.rampa.h / 1000, m = M_CARRO + M_PESA * E.c.pesas; return G * 1000 * (s + E.rampa.mu * Math.sqrt(1 - s * s)) * m / (m + M_ROT); }
const X_SALIDA = R_SALIDA + FRENTE;                      // la bandera sale de 10,0 cm

function avanzar(dt) {
    const c = E.c, k = E.cont;
    if (c.est === 'iman' && k.marcha && E.ts + dt >= k.tSuelta) { c.est = 'libre'; c.v = 0; dt = Math.max(0, E.ts + dt - k.tSuelta); E.ts = k.tSuelta; }
    if (c.est === 'libre') {
        let n = Math.max(1, Math.ceil(dt / H_PASO)); const h = dt / n, a = aMm();
        while (n--) {
            const r0 = c.r, t0 = E.ts;
            // al rodar hacia arriba (tras el rebote en el tope) el rozamiento también tira hacia abajo
            const acel = c.v >= 0 ? a : aSubida();
            c.v += acel * h; c.r += c.v * h; E.ts += h;
            if (c.r + LARGO_C >= R_TOPE && c.v > 0) { c.r = R_TOPE - LARGO_C; c.v = -c.v * .22; if (Math.abs(c.v) < 25) c.v = 0; }
            if (c.r <= R_SALIDA && c.v < 0) { c.r = R_SALIDA; c.v = 0; }
            cruces(r0, c.r, t0, E.ts);
            if (c.v === 0 && c.r >= R_TOPE - LARGO_C - .01) { c.est = 'tope'; break; }
        }
        fotos();
    } else E.ts += dt;
    if (c.est === 'sube') {
        const s = c.sube, f = clamp((ahora - s.t0) / s.dur, 0, 1), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        c.r = s.r0 + (R_SALIDA - s.r0) * e;
        if (f >= 1) { c.r = R_SALIDA; c.est = 'iman'; c.sube = null; anunciar(i18n.t('Carrito sujeto por el electroimán.')); if (guiada()) actualizarInterfaz(); }
    }
    if (k.marcha) k.t = E.ts - k.t0;
}
// La fotopuerta: el contador para t cuando el borde delantero de la bandera corta el haz y mide Δt mientras la bandera lo tapa
function cruces(r0, r1, t0, t1) {
    const k = E.cont, g = E.gate;
    const corte = (x0, x1) => (x0 < g && x1 >= g) ? t0 + (t1 - t0) * (g - x0) / (x1 - x0) : null;
    const ent = corte(r0 + FRENTE, r1 + FRENTE), sal = corte(r0 + FRENTE - BANDERA, r1 + FRENTE - BANDERA);
    if (ent != null && k.marcha && k.entra == null) { k.entra = ent; k.marcha = false; k.t = ent - k.t0; k.dt = 0; }
    if (sal != null && k.entra != null && k.salida == null) { k.salida = sal; k.dt = sal - k.entra; registrarMedida(); }
}
function fotos() {
    const k = E.cont;
    if (k.tSuelta == null || E.c.est !== 'libre') return;
    while (E.tFoto <= E.ts - k.tSuelta + 1e-9 && E.fotos.length < 40) {
        // posición exacta del carrito en ese instante (movimiento uniformemente acelerado desde la salida)
        const t = E.tFoto, x = R_SALIDA + .5 * aMm() * t * t;
        if (x + LARGO_C > R_TOPE) { E.tFoto = 1e9; break; }
        E.fotos.push(x); E.tFoto += 0.1;
    }
}

// ── Contador ───────────────────────────────────────────────
function soltar() {
    const c = E.c, k = E.cont;
    if (c.est !== 'iman') { aviso(i18n.t(c.est === 'libre' ? 'El carrito ya está bajando.' : 'Lleva antes el carrito hasta el electroimán: tócalo cuando esté parado.')); return; }
    if (k.marcha) return;
    Object.assign(k, { marcha: true, t0: E.ts, t: 0, dt: 0, entra: null, salida: null, tSuelta: E.ts + 0.0006 + Math.random() * 0.0018 });
    E.fotos = []; E.tFoto = 0; renderFotos();
    anunciar(i18n.t('Carrito suelto.'));
}
// Si se coge el carrito antes de que la bandera llegue al haz, esa bajada no vale: el contador se para
function pararBajada() {
    const k = E.cont;
    if (!k.marcha) return;
    k.marcha = false; k.tSuelta = null; renderContador();
    aviso(i18n.t('Has parado el carrito antes de la fotopuerta: esa bajada no cuenta. Súbelo al electroimán y suéltalo otra vez.'));
}
function ceroContador() {
    const k = E.cont; if (k.marcha) return;
    k.t = 0; k.dt = 0; renderContador();
}
function registrarMedida() {
    const k = E.cont, rd = v => Math.floor(v * 10000 + 1e-6) / 10000;
    E.medidas.push({ id: E.medidas.length + 1, t: k.t, dt: k.dt, vt: rd(k.t), vdt: rd(k.dt), gate: E.gate, pesas: E.c.pesas, rampa: E.rampa.id, usado: false, usadoDt: false });
    if (guiada()) actualizarInterfaz();
}

// ── Parámetros del enlace ──────────────────────────────────
function buscarRampa(id) { return RAMPAS_GUIADA.concat(RAMPAS_LIBRE).find(c => String(c.id) === String(id).toUpperCase()); }
function listaRampas() { return guiada() ? RAMPAS_GUIADA : RAMPAS_LIBRE; }
function leerParametros() {
    const p = new URLSearchParams(location.search);
    const pedida = p.get('rampa') ? buscarRampa(p.get('rampa')) : null;
    if (p.get('nivel') === 'libre' || (pedida && !pedida.guiada && p.get('nivel') !== 'guiada')) E.nivel = 'libre';
    if (/^bach/i.test(p.get('curso') || '')) E.curso = 'bach';
    const lista = listaRampas();
    E.rampa = pedida && lista.includes(pedida) ? pedida : guiada() ? lista[0] : lista[Math.floor(Math.random() * lista.length)];
    E.fijo = p.get('fijo') === '1' && E.rampa === pedida;
    let tema = p.get('tema');
    const valido = t => ['claro', 'oscuro', 'contraste'].includes(t);
    if (!valido(tema)) { try { tema = localStorage.getItem(CLAVE_TEMA); } catch (e) { tema = null; } }
    if (valido(tema)) E.tema = tema;
}
function rellenarRampas() {
    const sel = document.getElementById('select-rampa');
    sel.innerHTML = '';
    listaRampas().forEach(c => { const o = document.createElement('option'); o.value = c.id; o.textContent = i18n.t('Rampa {n}', { n: c.id }); sel.appendChild(o); });
    sel.value = String(E.rampa.id);
}
function enlaceClase() {
    const u = new URL(location.href), p = new URLSearchParams();
    if (i18n.lang !== 'es') p.set('lang', i18n.lang);
    p.set('nivel', E.nivel); p.set('curso', E.curso); p.set('rampa', E.rampa.id); p.set('fijo', 1);
    u.search = p.toString(); u.hash = '';
    return u.toString();
}

// ── Empezar ────────────────────────────────────────────────
function reiniciar() {
    Object.assign(E, { ts: 0, gate: 320, lupa: 100, medidas: [], aviso: null, fotos: [], tFoto: 0, verFotos: false });
    Object.assign(E.c, { r: R_SALIDA, v: 0, est: 'iman', pesas: 0, sube: null });
    Object.assign(E.cont, { marcha: false, t0: 0, t: 0, dt: 0, tSuelta: null, entra: null, salida: null });
    arrastre = null;
    cuadernoNuevo();
    dibujarBanco();
    prepararTeclasBanco();
    Object.keys(visto).forEach(k => delete visto[k]);
    pasoAnterior = -1;
    actualizarMandos();
    actualizarInterfaz();
}
// Antes de borrar un cuaderno con trabajo hecho se pide un segundo toque
let confirma = { que: '', t: 0 };
function hayTrabajo() { return guiada() ? Object.values(CU.ok).some(Boolean) : E.medidas.length > 2; }
function seguro(que) {
    if (!hayTrabajo() || (confirma.que === que && ahora - confirma.t < 6000)) { confirma = { que: '', t: 0 }; return true; }
    confirma = { que, t: ahora };
    aviso(i18n.t('Se borrará todo lo que llevas hecho. Pulsa otra vez para confirmar.'));
    return false;
}
function elegirRampa(id) {
    E.rampa = listaRampas().find(c => String(c.id) === String(id)) || E.rampa;
    document.getElementById('select-rampa').value = String(E.rampa.id);
    reiniciar();
}

// ── Avisos ─────────────────────────────────────────────────
function aviso(texto) { E.aviso = { txt: texto, t: ahora }; anunciar(texto); }
let ultimoAnuncio = '';
function anunciar(texto) {
    const a = document.getElementById('anuncio');
    a.textContent = texto === ultimoAnuncio ? texto + ' ' : texto;
    ultimoAnuncio = a.textContent;
}
let chipAnterior = '';
function renderChip() {
    const chip = document.getElementById('chip');
    if (E.aviso && ahora - E.aviso.t > 5200) E.aviso = null;
    const txt = E.aviso ? E.aviso.txt : '';
    if (txt === chipAnterior) return;
    chipAnterior = txt;
    chip.hidden = !txt; chip.className = 'estado aviso'; chip.textContent = txt;
}

// ── Acciones sobre el material ─────────────────────────────
const enMarcha = () => E.c.est === 'libre' || E.c.est === 'sube' || E.cont.marcha;
function moverPuertaA(r) {
    if (enMarcha()) { aviso(i18n.t('Espera a que el carrito se pare para mover la fotopuerta.')); return false; }
    E.gate = clamp(Math.round(r * 2) / 2, G_MIN, G_MAX);
    return true;
}
function moverLupaA(r) { E.lupa = clamp(Math.round(r * 2) / 2, 0, 1085); }
function subirCarro() {
    const c = E.c;
    if (c.est === 'iman' || c.est === 'sube') return;
    c.v = 0; c.est = 'sube'; c.sube = { r0: c.r, t0: ahora, dur: REDUCIDO ? 1 : 350 + (c.r - R_SALIDA) * .5 };
}
function ponerCarroEn(r) { const c = E.c; c.r = clamp(r, R_SALIDA, R_TOPE - LARGO_C); c.v = 0; c.est = 'cogido'; }
function soltarCarro() {
    const c = E.c;
    if (c.r - R_SALIDA < 25) { c.r = R_SALIDA; c.est = 'iman'; anunciar(i18n.t('Carrito sujeto por el electroimán.')); }
    else if (c.r >= R_TOPE - LARGO_C - .5) { c.est = 'tope'; }
    else { c.est = 'libre'; c.v = 0; E.cont.tSuelta = null; }
    if (guiada()) actualizarInterfaz();
}
function ponerPesa() {
    if (E.c.pesas >= 2) return;
    if (E.c.est === 'libre' || E.c.est === 'sube') { aviso(i18n.t('Espera a que el carrito se pare.')); return; }
    E.c.pesas++; renderPesas(); renderCarro();
    anunciar(i18n.t('Pesa puesta: el carrito tiene ahora {m} g.', { m: 250 + 100 * E.c.pesas }));
    if (guiada()) actualizarInterfaz();
}
function quitarPesa() {
    if (E.c.pesas <= 0 || E.c.est === 'libre' || E.c.est === 'sube') return;
    E.c.pesas--; renderPesas(); renderCarro(); prepararTeclasBanco();
    anunciar(i18n.t('Pesa quitada: el carrito tiene ahora {m} g.', { m: 250 + 100 * E.c.pesas }));
    if (guiada()) actualizarInterfaz();
}
function alternarFotos() {
    E.verFotos = !E.verFotos; renderFotos(); renderPlacaFotos();
    capa.botonFotos.onkeydown = teclaFotos;
    CU.tocado.fotos = true;
    if (guiada()) actualizarInterfaz();
}
function teclaFotos(e) { if (e.key === 'Enter' || e.key === ' ') { alternarFotos(); capa.botonFotos.focus(); e.preventDefault(); e.stopPropagation(); } }

function describirInstrumentos() {
    const T = (s, v) => i18n.t(s, v), c = E.c;
    const est = { iman: 'sujeto por el electroimán', libre: 'bajando', tope: 'parado contra el tope', cogido: 'en la mano', sube: 'subiendo' }[c.est];
    aviso([T('Contador: t = {t} s, Δt = {d} s.', { t: K.tiempoTexto(E.cont.t, 4), d: K.tiempoTexto(E.cont.dt, 4) }),
        T('Carrito de {m} g, {e}; el borde de su bandera está en {r} cm.', { m: 250 + 100 * c.pesas, e: T(est), r: i18n.num((c.r + FRENTE) / 10, 1) }),
        T('El haz de la fotopuerta está en {g} cm.', { g: i18n.num(E.gate / 10, 2) })].join(' '));
}

// ── Bucle ──────────────────────────────────────────────────
const visto = {};
function cambia(clave, valor) { if (visto[clave] === valor) return false; visto[clave] = valor; return true; }
let previo = 0, pasoAnterior = -1;
function tic(t) {
    ahora = t;
    const dt = Math.min(0.05, Math.max(0, (t - previo) / 1000 || 0));
    previo = t;
    if (!E.bloqueado) {
        avanzar(dt);
        try {   // un fallo en el cuaderno no debe parar el banco
            const paso = pasoActual();
            if (paso !== pasoAnterior) { pasoAnterior = paso; actualizarInterfaz(); }
        } catch (err) { console.error(err); }
        if (cambia('carro', E.c.r.toFixed(2) + E.c.est)) moverCarro();
        if (cambia('puerta', E.gate)) moverPuerta();
        if (cambia('lupa', E.lupa)) renderLupa();
        if (cambia('cont', Math.floor(E.cont.t * 1e4) + '|' + Math.floor(E.cont.dt * 1e4))) renderContador();
        if (cambia('fotos', E.fotos.length + '|' + E.verFotos)) renderFotos();
        const cerca = Math.abs(E.c.r + FRENTE - E.lupa) < 40 || Math.abs(E.gate - E.lupa) < 40;
        if (cambia('vista', E.lupa + '|' + E.gate + '|' + (cerca ? E.c.r.toFixed(1) : ''))) renderVista();
        if (cambia('pulso', objetoDelPaso())) renderPulso(posPulso(objetoDelPaso()));
    }
    renderChip();
    requestAnimationFrame(tic);
}
// Objeto del banco que toca manejar en el paso guiado
function objetoDelPaso() {
    if (!guiada() || arrastre || enMarcha()) return '';
    const paso = pasoActual(), c = E.c;
    if (paso === 1) return CU.tocado.lupa ? '' : 'lupa';
    if (c.est === 'tope' && !CU.tocado.subir) return 'carro';
    if (paso === 2 && !CU.tocado.puerta) return 'puerta';
    if (paso === 2 && c.est === 'iman' && !E.medidas.length) return 'soltar';
    if (paso === 5 && c.pesas < 2 && c.est !== 'libre') return 'pesa';
    if (paso === 8 && !E.verFotos && !CU.tocado.fotos) return 'fotos';
    return '';
}
function posPulso(q) {
    if (q === 'lupa') { const p = mundo(E.lupa, -K.PERFIL / 2); return { x: p.x, y: p.y, r: 22 }; }
    if (q === 'carro') { const p = mundo(E.c.r + LARGO_C / 2, -K.RIEL - 22); return { x: p.x, y: p.y, r: 66 }; }
    if (q === 'puerta') { const p = mundo(E.gate, Y_HAZ - 14); return { x: p.x, y: p.y, r: 40 }; }
    if (q === 'soltar') return { x: CONT_X - K.CONT.w / 2 + 89, y: REPISA.y - K.CONT.h + 128, r: 34 };
    if (q === 'pesa') return { x: REPISA.x0 + 38, y: REPISA.y - 10, r: 24 };
    if (q === 'fotos') return { x: 528, y: APOYO + 49, r: 22 };
    return null;
}

// ── Ratón, dedo y teclado ──────────────────────────────────
let arrastre = null;
function puntoBanco(e) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
}
function objetoEn(e) {
    const en = g => g && g.contains(e.target);
    if (en(capa.contG._soltar)) return 'soltar';
    if (en(capa.contG._cero)) return 'cero';
    if (en(capa.botonFotos)) return 'fotos';
    if (en(capa.lupaMano)) return 'lupa';
    if (en(capa.puerta)) return 'puerta';
    if (en(capa.carro)) return 'carro';
    if (capa.enRepisa && capa.enRepisa.some(g => en(g))) return 'pesa';
    return '';
}
function tecla(g, ms) { g.classList.add('pulsada'); setTimeout(() => g.classList.remove('pulsada'), ms || 140); }
function prepararPuntero() {
    const cont = document.getElementById('lienzo');
    cont.addEventListener('pointerdown', e => {
        if (E.bloqueado || e.button > 0 || arrastre) return;
        const q = puntoBanco(e), que = objetoEn(e), c = E.c;
        if (que === 'soltar') { soltar(); tecla(capa.contG._soltar); e.preventDefault(); return; }
        if (que === 'cero') { ceroContador(); tecla(capa.contG._cero); e.preventDefault(); return; }
        if (que === 'fotos') { alternarFotos(); e.preventDefault(); return; }
        const r = rDeMundo(q.x, q.y);
        if (que === 'lupa') { arrastre = { que, dr: r - E.lupa }; CU.tocado.lupa = true; }
        else if (que === 'puerta') { if (enMarcha()) { aviso(i18n.t('Espera a que el carrito se pare para mover la fotopuerta.')); return; } arrastre = { que, dr: r - E.gate }; CU.tocado.puerta = true; }
        else if (que === 'carro') {
            if (c.est === 'sube') return;
            // ¿ha tocado una pesa del carrito? (por encima del cuerpo)
            const loc = capa.carroG.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
            const pl = p.matrixTransform(loc);
            arrastre = { que, dr: r - c.r, r0: r, era: c.est, movido: false, pesa: c.pesas > 0 && pl.y < -K.CARRO.alto - 14 && (pl.x < 45 || pl.x > LARGO_C * S - 45) };
            if (c.est === 'libre') { c.v = 0; c.est = 'cogido'; pararBajada(); }
        }
        else if (que === 'pesa') { arrastre = { que, x0: q.x, y0: q.y, movido: false }; }
        else return;
        arrastre.id2 = e.pointerId;
        try { cont.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
        cont.classList.add('cogiendo');
        e.preventDefault();
    });
    cont.addEventListener('pointermove', e => {
        const a = arrastre; if (!a || e.pointerId !== a.id2) return;
        const q = puntoBanco(e), r = rDeMundo(q.x, q.y);
        if (a.que === 'lupa') moverLupaA(r - a.dr);
        else if (a.que === 'puerta') moverPuertaA(r - a.dr);
        else if (a.que === 'carro') {
            if (!a.movido && Math.abs(r - a.r0) < 6) return;
            if (!a.movido && E.c.est !== 'cogido') { E.c.est = 'cogido'; pararBajada(); }
            a.movido = true; ponerCarroEn(r - a.dr);
        }
        else if (a.que === 'pesa') {
            if (!a.movido && Math.hypot(q.x - a.x0, q.y - a.y0) < 5) return;
            a.movido = true; a.x = q.x; a.y = q.y;
            const g = capa.enRepisa[capa.enRepisa.length - 1];
            g.setAttribute('transform', `translate(${q.x - a.x0} ${q.y - a.y0})`);
        }
    });
    const fin = e => {
        const a = arrastre; if (!a || (e.pointerId != null && e.pointerId !== a.id2)) return;
        arrastre = null; cont.classList.remove('cogiendo');
        const c = E.c;
        if (a.que === 'carro') {
            if (!a.movido) {
                if (a.pesa) quitarPesa();
                else if (a.era === 'tope' || (a.era === 'libre' && c.r > R_SALIDA + 25)) { CU.tocado.subir = true; subirCarro(); }
                else if (a.era === 'libre') { c.est = 'libre'; }
            } else soltarCarro();
        }
        else if (a.que === 'pesa') {
            const g = capa.enRepisa[capa.enRepisa.length - 1];
            if (g) g.removeAttribute('transform');
            const p = mundo(c.r + LARGO_C / 2, -K.RIEL - 30);
            if (!a.movido || Math.hypot(a.x - p.x, a.y - p.y) < 110) ponerPesa();
        }
        else if (a.que === 'puerta' && guiada()) actualizarInterfaz();
    };
    cont.addEventListener('pointerup', fin);
    cont.addEventListener('pointercancel', fin);
    // en el móvil, touch-action no basta dentro de un SVG: sin esto la página se desplaza y el gesto se cancela
    const coge = e => e.target.closest && e.target.closest('.coger');
    cont.addEventListener('touchstart', e => { if (coge(e)) e.preventDefault(); }, { passive: false });
    cont.addEventListener('touchmove', e => { if (arrastre) e.preventDefault(); }, { passive: false });
}
// Teclado, con el foco en cada objeto (se vuelve a preparar cada vez que se redibuja el banco)
function prepararTeclasBanco() {
    const paso = e => e.shiftKey ? 10 : 1, lr = e => e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    capa.puerta.onkeydown = e => { const d = lr(e); if (!d) return; if (moverPuertaA(E.gate + d * paso(e))) { CU.tocado.puerta = true; anunciar(i18n.t('Fotopuerta en {g} cm', { g: i18n.num(E.gate / 10, 2) })); } e.preventDefault(); };
    capa.lupaMano.onkeydown = e => { const d = lr(e); if (!d) return; moverLupaA(E.lupa + d * paso(e)); CU.tocado.lupa = true; e.preventDefault(); };
    capa.carro.onkeydown = e => {
        const c = E.c, d = lr(e);
        if (e.key === 'Enter') { if (c.est === 'tope' || c.est === 'cogido' && c.r > R_SALIDA + 25) { CU.tocado.subir = true; subirCarro(); } else if (c.est === 'cogido') soltarCarro(); e.preventDefault(); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { quitarPesa(); e.preventDefault(); }
        else if (d && c.est !== 'libre' && c.est !== 'sube') { ponerCarroEn(c.r + d * paso(e) * 5); e.preventDefault(); }
    };
    capa.carro.onkeyup = e => { if ((lr(e)) && E.c.est === 'cogido') soltarCarro(); };
    capa.enRepisa.forEach(g => { g.onkeydown = e => { if (e.key === 'Enter') { ponerPesa(); e.preventDefault(); } }; });
    capa.contG._soltar.onkeydown = e => { if (e.key === 'Enter') { soltar(); tecla(capa.contG._soltar); e.preventDefault(); } };
    capa.contG._cero.onkeydown = e => { if (e.key === 'Enter') { ceroContador(); tecla(capa.contG._cero); e.preventDefault(); } };
    capa.botonFotos.onkeydown = teclaFotos;
}
// La barra espaciadora pulsa SOLTAR desde cualquier sitio que no sea una casilla o un botón
function prepararTeclado() {
    document.addEventListener('keydown', e => {
        if (e.key !== ' ' && e.code !== 'Space') return;
        const a = document.activeElement, tag = a && a.tagName;
        const casilla = tag === 'INPUT' && a.classList.contains('caja') && !a.classList.contains('uni');   // en las casillas de números nunca hace falta un espacio
        if (E.bloqueado || (!casilla && (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON'))) return;
        if (a && a.closest && a.closest('.coger') && a !== capa.contG._soltar) return;
        e.preventDefault();
        if (e.repeat) return;
        soltar(); tecla(capa.contG._soltar);
    });
    // tras un clic de ratón o de dedo el botón suelta el foco: si no, la barra espaciadora volvería a pulsarlo
    document.addEventListener('click', e => { const b = e.detail > 0 && e.target.closest && e.target.closest('button'); if (b && !b.closest('#sobre')) b.blur(); });
    window.addEventListener('beforeunload', e => { if (hayTrabajo()) { e.preventDefault(); e.returnValue = ''; } });
}

// ── Botones y cabecera ─────────────────────────────────────
function actualizarMandos() {
    document.querySelectorAll('button[data-parte]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.parte === 'der') === (E.panX > 100)));
}
function setNivel(n) {
    E.nivel = n;
    document.body.classList.toggle('nivel-guiada', n === 'guiada');
    document.body.classList.toggle('nivel-libre', n === 'libre');
    document.getElementById('nivel-guiada').setAttribute('aria-pressed', n === 'guiada');
    document.getElementById('nivel-libre').setAttribute('aria-pressed', n === 'libre');
}
function setCurso(c) {
    E.curso = c;
    document.body.classList.toggle('curso-eso', c === 'eso');
    document.body.classList.toggle('curso-bach', c === 'bach');
    document.getElementById('curso-eso').setAttribute('aria-pressed', c === 'eso');
    document.getElementById('curso-bach').setAttribute('aria-pressed', c === 'bach');
}
function setTema(tema, guardar) {
    E.tema = tema;
    document.body.dataset.tema = tema;
    document.querySelectorAll('.menu-temas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === tema));
    if (guardar) { try { localStorage.setItem(CLAVE_TEMA, tema); } catch (e) { /* sin almacenamiento */ } }
}
function actualizarInterfaz() {
    renderGuion();
    renderCuaderno();
    document.getElementById('libre-rampa').textContent = i18n.t('Rampa n.º {n}', { n: E.rampa.id });
}
function prepararControles() {
    const sel = document.getElementById('select-rampa');
    rellenarRampas();
    sel.addEventListener('change', () => { if (seguro('rampa:' + sel.value)) elegirRampa(sel.value); else sel.value = String(E.rampa.id); sel.blur(); });
    sel.disabled = E.fijo;
    document.body.classList.toggle('fijo', E.fijo);
    const cambiarNivel = n => {
        if (E.nivel === n || !seguro('nivel:' + n)) return;
        setNivel(n);
        const lista = listaRampas();
        E.rampa = guiada() ? lista[0] : lista[Math.floor(Math.random() * lista.length)];
        rellenarRampas(); reiniciar();
    };
    document.getElementById('nivel-guiada').addEventListener('click', () => cambiarNivel('guiada'));
    document.getElementById('nivel-libre').addEventListener('click', () => cambiarNivel('libre'));
    const cambiarCurso = c => { if (E.curso === c) return; setCurso(c); if (CU.rectaOk) { CU.rectaOk = false; CU.ok.a = false; CU.terminado = false; } actualizarInterfaz(); };
    document.getElementById('curso-eso').addEventListener('click', () => cambiarCurso('eso'));
    document.getElementById('curso-bach').addEventListener('click', () => cambiarCurso('bach'));
    document.getElementById('btn-reiniciar').addEventListener('click', () => { if (seguro('reiniciar')) reiniciar(); });
    document.querySelectorAll('button[data-parte]').forEach(b => b.addEventListener('click', () => { E.panX = b.dataset.parte === 'der' ? 206 : 0; ajustar(); actualizarMandos(); }));
    const bs = document.getElementById('cont-soltar'), bc = document.getElementById('cont-cero');
    bs.addEventListener('click', soltar);
    bc.addEventListener('click', ceroContador);

    // menú de ajustes
    const menu = document.getElementById('menu-ajustes'), bAj = document.getElementById('btn-ajustes');
    const cerrar = () => { menu.hidden = true; bAj.setAttribute('aria-expanded', 'false'); };
    bAj.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; bAj.setAttribute('aria-expanded', String(!menu.hidden)); });
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) cerrar(); });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (!menu.hidden) { cerrar(); bAj.focus(); } else cerrarGrafica();
    });
    menu.querySelectorAll('.menu-temas button').forEach(b => b.addEventListener('click', () => setTema(b.dataset.tema, true)));
    document.getElementById('btn-azar').addEventListener('click', () => { if (!seguro('azar')) { cerrar(); return; } const l = listaRampas().filter(m => m !== E.rampa); elegirRampa(l[Math.floor(Math.random() * l.length)].id); cerrar(); });
    document.getElementById('btn-describir').addEventListener('click', () => { describirInstrumentos(); cerrar(); });
    document.getElementById('btn-enlace').addEventListener('click', () => {
        const url = enlaceClase(), nota = document.getElementById('nota-enlace');
        const hecho = () => { nota.textContent = i18n.t('Enlace copiado.'); anunciar(i18n.t('Enlace copiado.')); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(hecho, () => { nota.textContent = url; });
        else nota.textContent = url;
    });
    document.getElementById('btn-pantalla').addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    });
    const sello = document.getElementById('sello');
    if (['en', 'ca', 'eu', 'gl', 'va', 'pt'].includes(i18n.lang)) sello.href = 'https://simulaciencia.es/' + i18n.lang + '/';

    // pestañas del móvil
    const pest = p => {
        document.body.dataset.pestana = p;
        document.getElementById('tab-guion').setAttribute('aria-selected', p === 'guion');
        document.getElementById('tab-cuaderno').setAttribute('aria-selected', p === 'cuaderno');
    };
    document.getElementById('tab-guion').addEventListener('click', () => pest('guion'));
    document.getElementById('tab-cuaderno').addEventListener('click', () => pest('cuaderno'));
    pest('cuaderno');
}

// ── Tamaño: el diseño de 1366 × 768 se escala entero ───────
function ajustar(sinTransicion) {
    const raiz = document.documentElement;
    const vw = Math.min(window.innerWidth, raiz.clientWidth || window.innerWidth), vh = Math.min(window.innerHeight, raiz.clientHeight || window.innerHeight), b = document.body;
    const app = document.getElementById('app'), banco = document.getElementById('banco'), esc = document.getElementById('escenario');
    // Móvil girado (apaisado y con poco alto): el banco entero a la izquierda, a todo el alto,
    // y el guion y el cuaderno a la derecha con su propio desplazamiento
    const apaisado = vw >= 700 && vh <= 560 && vw > vh;
    const modo = apaisado ? 'apaisado' : vw < 700 ? 'movil' : vw < 1000 ? 'apilado' : 'escritorio';
    b.classList.toggle('escritorio', modo === 'escritorio');
    b.classList.toggle('apilado', modo === 'apilado' || modo === 'movil');
    b.classList.toggle('apaisado', modo === 'apaisado');
    banco.style.width = '';
    b.classList.toggle('movil', modo === 'movil');
    esc.style.transition = sinTransicion === true ? 'none' : '';
    if (modo === 'apaisado') {
        app.style.height = ''; app.style.transform = '';
        const cab = app.querySelector('.cabecera');
        const ew = esc.offsetWidth || 946, eh = esc.offsetHeight || 692;
        const s = Math.max(0.2, Math.min((vh - (cab ? cab.offsetHeight : 44) - 14) / eh, vw * 0.62 / ew));
        esc.style.transform = `scale(${s})`;
        banco.style.width = (ew * s) + 'px';
        banco.style.height = (eh * s) + 'px';
        return;
    }
    if (modo === 'escritorio') {
        const s = Math.min(vw / 1366, vh / 768);
        app.style.height = (vh / s) + 'px';
        app.style.transform = `translate(${Math.max(0, (vw - 1366 * s) / 2)}px, 0) scale(${s})`;
        esc.style.transform = ''; banco.style.height = '';
    } else {
        app.style.height = ''; app.style.transform = '';
        const bw = banco.clientWidth;
        if (modo === 'movil') {
            // El banco se ve por partes (740 de sus 946 unidades de ancho)
            const s = bw / 740;
            esc.style.transform = `scale(${s}) translate(${-E.panX}px, 0)`;
            banco.style.height = (APOYO + 34) * s + 'px';
        } else {
            const s = bw / W;
            esc.style.transform = `scale(${s})`;
            banco.style.height = (H * s) + 'px';
        }
    }
}

// ── Arranque ───────────────────────────────────────────────
function arrancar() {
    leerParametros();
    setNivel(E.nivel);
    setCurso(E.curso);
    setTema(E.tema, false);
    cuadernoNuevo();
    prepararControles();
    prepararCuaderno();
    ajustar();
    reiniciar();
    prepararPuntero();
    prepararTeclado();
    window.addEventListener('resize', () => ajustar());
    previo = performance.now();
    requestAnimationFrame(tic);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();

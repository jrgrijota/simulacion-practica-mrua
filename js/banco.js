'use strict';
// ============================================================
//  MRUA con fotopuertas · banco de laboratorio (SVG)
//  Escala única: 0,75 px = 1 mm, vista frontal, luz arriba a la
//  izquierda, encimera en y = 620. El carril, el carrito y la
//  fotopuerta se dibujan en las coordenadas del carril (x en mm
//  de la escala · 0,75) y el banco los gira el ángulo de la rampa.
// ============================================================

const K = window.KIT;
const W = K.W, H = K.H, APOYO = K.APOYO, S = K.S;
const R_INI = -30, R_FIN = 1120;          // extremos del perfil (mm de la escala)
const R_PATA1 = 50, R_PATA2 = 1050;       // apoyos: 100,0 cm entre ellos
const PATA = 27;                          // px de pata bajo el perfil
const XP = 850;                           // la pata baja, en la encimera
const R_SALIDA = 10;                      // trasera del carrito sujeto por el electroimán
const R_TOPE = 1090;                      // donde choca la delantera del carrito
const BANDERA = 10;                       // mm, ancho de la bandera
const FRENTE = 90;                        // mm, de la trasera al borde delantero de la bandera
const LARGO_C = 160;                      // mm, largo del carrito
const G_MIN = 150, G_MAX = 1000;          // dónde se puede poner la fotopuerta (haz)
const Y_HAZ = -K.RIEL - 57;                        // altura del haz en el carril (px)
const LUPA = { x: 400, y: 196, r: 132, z: 6 };
const REPISA = { x0: 612, x1: 936, y: 330 };
const CONT_X = 800;
const TACO_X = XP - 1000 * S;             // la pata alta, sobre el taco

let svg = null;
const capa = {};
const vaciar = K.vaciar;

function interactivo(g, rotulo, rol) {
    g.setAttribute('class', 'coger');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', rol || 'button');
    g.setAttribute('aria-label', rotulo);
}
function marcoFoco(g, x, y, w, h, r) {
    return K.el('rect', { class: 'foco', x, y, width: w, height: h, rx: r || 8, fill: 'none', stroke: '#005a80', 'stroke-width': 3, 'stroke-dasharray': '7 4' }, g);
}
function zona(g, x, y, w, h) { return K.el('rect', { x, y, width: w, height: h, fill: '#fff', opacity: 0 }, g); }

// ── Geometría de la rampa ──────────────────────────────────
const sen = () => E.rampa.h / 1000;
const cosT = () => Math.sqrt(1 - sen() * sen());
const yP = () => APOYO - PATA;            // cara de abajo del perfil sobre la pata baja
const lx = r => (r - R_PATA2) * S;        // x local de una lectura de la escala
// Punto del banco que corresponde a (r mm de la escala, y px local)
function mundo(r, y) {
    const s = sen(), c = cosT(), x = lx(r);
    return { x: XP + x * c - y * s, y: yP() + x * s + y * c };
}
// Lectura de la escala que queda bajo un punto del banco
function rDeMundo(x, y) {
    const s = sen(), c = cosT(), dx = x - XP, dy = y - yP();
    return R_PATA2 + (dx * c + dy * s) / S;
}

function crearLienzo() {
    const cont = document.getElementById('lienzo');
    cont.innerHTML = '';
    svg = K.el('svg', { id: 'svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'group', 'aria-label': i18n.t('Banco de laboratorio') }, cont);
    K.defs(svg);
    capa.fondo = K.g(svg);
    capa.pared = K.g(svg);
    capa.cablesFondo = K.g(svg);
    capa.patas = K.g(svg);
    capa.rampa = K.g(svg);              // todo lo que gira con el carril
    capa.carril = K.g(capa.rampa);
    capa.fotos = K.g(capa.rampa);
    capa.carro = K.g(capa.rampa);
    capa.puerta = K.g(capa.rampa);
    capa.cablePuerta = K.g(svg);
    capa.repisa = K.g(svg);
    capa.lupaMano = K.g(svg);
    capa.vista = K.g(svg);
    capa.pulso = K.g(svg, { class: 'pulso' });
}

// ── Lo que no cambia ───────────────────────────────────────
function dibujarBanco() {
    crearLienzo();
    const T = s => i18n.t(s);
    K.fondo(capa.fondo, { placas: [
        { x: 120, texto: T('Bandera de 10,0 mm') },
        { x: CONT_X, texto: T('Contador · 0,1 ms') }] });
    capa.placaFotos = K.g(capa.fondo);
    K.sombra(capa.fondo, TACO_X, 100, .3);
    K.sombra(capa.fondo, XP, 26, .3);

    capa.cartel = K.g(capa.pared);

    // repisa con el contador y las pesas
    K.repisa(capa.repisa, REPISA.x0, REPISA.x1, REPISA.y);
    capa.contG = K.contador(capa.repisa, CONT_X, REPISA.y);
    interactivo(capa.contG._soltar, T('Contador: soltar el carrito y poner en marcha el tiempo.'));
    capa.contG._soltar.setAttribute('class', 'tecla coger');
    interactivo(capa.contG._cero, T('Contador: poner a cero.'));
    capa.contG._cero.setAttribute('class', 'tecla coger');
    const yT = REPISA.y - K.CONT.h + 114;
    marcoFoco(capa.contG._soltar, CONT_X - K.CONT.w / 2 + 6, yT - 3, 166, 34);
    marcoFoco(capa.contG._cero, CONT_X - K.CONT.w / 2 + 173, yT - 3, 83, 34);
    capa.pesas = K.g(capa.repisa);

    // carril, apoyos y cables
    capa.cableIman = K.cable(capa.cablesFondo, '#7a1f17');
    capa.cableFoto = K.cable(capa.cablePuerta);
    capa.carro.setAttribute('aria-hidden', 'false');
    interactivo(capa.carro, T('Carrito. Flechas: moverlo por el carril. Intro: llevarlo al electroimán o soltarlo.'), 'slider');
    capa.puertaG = K.g(capa.puerta);
    interactivo(capa.puerta, T('Fotopuerta. Flechas: moverla por el carril.'), 'slider');
    capa.lupaG = K.g(capa.lupaMano);
    interactivo(capa.lupaMano, T('Lupa. Flechas: moverla sobre la escala.'), 'slider');
    K.lupaMano(capa.lupaG);
    zona(capa.lupaG, -20, -20, 56, 64);
    marcoFoco(capa.lupaG, -20, -20, 56, 64, 14);

    renderCartel(); renderRampa(); renderPesas(); renderPuerta(); renderCarro(); renderFotos(); renderLupa(); renderVista(); renderContador(); renderPlacaFotos();
}

function renderCartel() {
    vaciar(capa.cartel);
    const T = (s, v) => i18n.t(s, v);
    window.LAB.cartelHooke(capa.cartel, { x: 34, y: 40, titulo: T('RAMPA') + ' ' + E.rampa.id,
        texto: T('Taco de {h} cm', { h: i18n.num(E.rampa.h / 10, 1) }) });
}
// Taco, patas y carril: cambian solo con la rampa
function renderRampa() {
    vaciar(capa.patas); vaciar(capa.carril);
    const deg = Math.asin(sen()) * 180 / Math.PI, hpx = E.rampa.h * S;
    capa.rampa.setAttribute('transform', `translate(${XP} ${yP()}) rotate(${deg.toFixed(4)})`);
    K.taco(capa.patas, TACO_X, hpx, String(E.rampa.id));
    const a = mundo(R_PATA1, 0), b = mundo(R_PATA2, 0);
    K.pata(capa.patas, a.x, a.y, APOYO - hpx - a.y);
    K.pata(capa.patas, b.x, b.y, APOYO - b.y);
    K.carril(capa.carril, R_INI, R_FIN, 0, 1085).setAttribute('transform', `translate(${-R_PATA2 * S} 0)`);
    capa.iman = K.electroiman(capa.carril, lx(R_SALIDA), -K.RIEL - 28.5);
    K.tope(capa.carril, lx(R_TOPE));
    // cable del electroimán: baja por detrás del carril y corre por el copete hasta la repisa
    const ci = mundo(R_SALIDA - 17 / S, -K.RIEL - 28.5 - 12), cl = capa.contG._clavijas[1];
    const xs = REPISA.x0 + 14;
    K.ponCable(capa.cableIman, `M${ci.x} ${ci.y} C${ci.x - 14} ${ci.y - 50} ${ci.x + 40} ${APOYO - 60} ${ci.x + 90} ${APOYO - 24} L${xs - 30} ${APOYO - 24} Q${xs} ${APOYO - 24} ${xs} ${APOYO - 54} L${xs} ${REPISA.y + 30} C${xs} ${cl.y + 10} ${cl.x - 30} ${cl.y} ${cl.x - 5} ${cl.y}`);
}

function renderPesas() {
    vaciar(capa.pesas);
    const libres = 2 - E.c.pesas;
    capa.enRepisa = [];
    for (let i = 0; i < libres; i++) {
        const g = K.g(capa.pesas);
        K.pesa(g, REPISA.x0 + 38, REPISA.y - i * 8.5);
        capa.enRepisa.push(g);
    }
    if (libres) {
        const g = capa.enRepisa[libres - 1];
        interactivo(g, i18n.t('Pesa de 100 g. Intro: ponerla en el carrito.'));
        zona(g, REPISA.x0 + 20, REPISA.y - libres * 8.5 - 12, 36, 24);
        marcoFoco(g, REPISA.x0 + 18, REPISA.y - libres * 8.5 - 12, 40, 26, 6);
    }
}

function renderCarro() {
    vaciar(capa.carro);
    const cg = K.carrito(capa.carro, { pesas: E.c.pesas, rotulo: i18n.num(250 + 100 * E.c.pesas, 0) + ' g' });
    zona(cg, -4, -110, LARGO_C * S + 8, 104);
    marcoFoco(cg, -6, -112, LARGO_C * S + 12, 108, 10);
    capa.carroG = cg;
    moverCarro();
}
function moverCarro() {
    capa.carroG.setAttribute('transform', `translate(${lx(E.c.r).toFixed(2)} ${-K.RIEL})`);
    capa.carro.setAttribute('aria-valuenow', (+E.c.r || 0).toFixed(3));
    capa.carro.setAttribute('aria-valuetext', i18n.t(E.c.est === 'iman' ? 'Sujeto por el electroimán' : 'Carrito en el carril'));
    const corta = cortaHaz(E.c.r);
    if (capa.fotoG) K.fotoLuz(capa.fotoG, corta);
}
const cortaHaz = rb => rb + FRENTE >= E.gate && rb + FRENTE - BANDERA <= E.gate;

function renderPuerta() {
    vaciar(capa.puertaG);
    capa.fotoG = K.fotopuerta(capa.puertaG, Y_HAZ);
    zona(capa.puertaG, -22, Y_HAZ - 62, 54, 130);
    marcoFoco(capa.puertaG, -22, Y_HAZ - 62, 54, 130, 6);
    moverPuerta();
}
function moverPuerta() {
    capa.puerta.setAttribute('transform', `translate(${lx(E.gate).toFixed(2)} 0)`);
    capa.puerta.setAttribute('aria-valuetext', i18n.t('Fotopuerta en el carril'));
    const a = mundo(E.gate, Y_HAZ - 59), cl = capa.contG._clavijas[0];
    K.ponCable(capa.cableFoto, `M${a.x} ${a.y} C${a.x} ${a.y - 90} ${cl.x - 120} ${cl.y + 40} ${cl.x - 5} ${cl.y}`);
}

// Fotos cada 0,1 s de la última bajada (la cámara rápida del móvil)
function renderFotos() {
    vaciar(capa.fotos);
    if (!E.verFotos || !E.fotos.length) return;
    const b0 = K.CARRO.bandera[0], b1 = K.CARRO.bandera[1], yt = -K.RIEL - K.CARRO.alto - 14, hb = 36 * S;
    E.fotos.forEach((r, i) => {
        const g = K.g(capa.fotos, { transform: `translate(${lx(r).toFixed(2)} 0)` });
        K.el('rect', { x: b0, y: yt - hb, width: b1 - b0, height: hb, fill: '#5b2a9e', opacity: .3 }, g);
        K.el('line', { x1: b1, y1: yt - hb - (i % 5 ? 4 : 10), x2: b1, y2: -K.PERFIL + 3, stroke: '#5b2a9e', 'stroke-width': i % 5 ? 1 : 1.6, opacity: .75 }, g);
        if (i % 5 === 0) K.txt(g, b1, yt - hb - 14, i ? i18n.num(i / 10, 1) + ' s' : '0', { 'font-size': 13, 'font-weight': 700, fill: '#4a2286', 'text-anchor': 'middle' });
    });
}
function renderPlacaFotos() {
    vaciar(capa.placaFotos);
    const g = K.g(capa.placaFotos);
    interactivo(g, i18n.t(E.verFotos ? 'Ocultar las fotos cada 0,1 s' : 'Ver las fotos cada 0,1 s'));
    const x = 528, y = APOYO + 12 + 24, w = 236;
    K.el('rect', { x: x - w / 2 + 1, y: y + 2, width: w, height: 26, rx: 13, fill: '#1d2a35', opacity: .2 }, g);
    K.el('rect', { x: x - w / 2, y, width: w, height: 26, rx: 13, fill: E.verFotos ? '#005a80' : '#fff', stroke: '#005a80', 'stroke-width': 1.6 }, g);
    K.txt(g, x, y + 18, (E.verFotos ? '◉ ' : '○ ') + i18n.t('Fotos cada 0,1 s'), { 'font-size': 15, 'font-weight': 650, fill: E.verFotos ? '#fff' : '#005a80', 'text-anchor': 'middle' });
    marcoFoco(g, x - w / 2 - 4, y - 4, w + 8, 34, 16);
    capa.botonFotos = g;
}

function renderLupa() {
    const q = mundo(E.lupa, -K.PERFIL / 2);
    capa.lupaG.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`);
    capa.lupaMano.setAttribute('aria-valuetext', i18n.t('Lupa sobre {v} cm', { v: i18n.num(E.lupa / 10, 1) }));
}

// ── Vista ampliada ×6 de la escala alrededor de la lupa ─────
function vistaCinta(c, _x, _y, R) {
    const z = LUPA.z * S, el = K.el, v0 = E.lupa, Z = LUPA.z, Es = K.ESC;      // px de la vista por mm
    const X = r => (r - v0) * z, Y = y => (y + K.PERFIL / 2) * Z;
    // perfil, ranuras y lámina de la escala
    el('rect', { x: -R, y: Y(-K.PERFIL - 3), width: 2 * R, height: 2 * R, fill: 'url(#gPerfil)' }, c);
    el('rect', { x: -R, y: Y(-K.PERFIL - 3), width: 2 * R, height: 3 * Z, fill: 'url(#gAluH)' }, c);
    el('rect', { x: -R, y: Y(-K.PERFIL), width: 2 * R, height: K.PERFIL * Z, fill: 'url(#pCepillo)', transform: 'scale(1)' }, c);
    [Es.r1, Es.r2].forEach(q => {
        el('rect', { x: -R, y: Y(q[0]), width: 2 * R, height: (q[1] - q[0]) * Z, fill: 'url(#gRanura)' }, c);
        el('line', { x1: -R, y1: Y(q[1]) + 1, x2: R, y2: Y(q[1]) + 1, stroke: '#fff', 'stroke-width': 2, opacity: .85 }, c);
    });
    const ct = Y(Es.top), cb = Y(Es.bot);
    el('rect', { x: -R, y: Y(Es.top - .6), width: 2 * R, height: Y(Es.bot + .4) - Y(Es.top - .6), fill: 'url(#gEscala)' }, c);
    el('line', { x1: -R, y1: ct, x2: R, y2: ct, stroke: '#1d2125', 'stroke-width': 1.4 }, c);
    el('rect', { x: -R, y: Y(0), width: 2 * R, height: R, fill: '#dde4e8' }, c);
    for (let v = Math.floor(v0 - R / z) - 1; v <= Math.ceil(v0 + R / z) + 1; v++) {
        if (v < 0 || v > 1085) continue;
        const x = X(v), len = (v % 10 === 0 ? 5.2 : v % 5 === 0 ? 3.6 : 2.4) * Z;
        el('line', { x1: x, y1: ct, x2: x, y2: ct + len, stroke: '#15181b', 'stroke-width': v % 10 === 0 ? 2.6 : v % 5 === 0 ? 1.9 : 1.4 }, c);
        if (v % 10 === 0) K.txt(c, x, cb - 7, String(v / 10), { 'font-size': 26, 'font-weight': 600, fill: '#14171a', 'text-anchor': 'middle', 'letter-spacing': -1 });
    }
    // índice del carrito (borde delantero de la bandera): plaquita de metacrilato con raya roja
    const ri = E.c.r + FRENTE;
    if (Math.abs(ri - v0) * z < R + 40) {
        const x = X(ri), yb = -K.RIEL - 6, ytop = Y(yb - 7), ybot = Y(-5 + 1);
        if (Y(yb) > -R) {
            el('rect', { x: X(E.c.r), y: -R, width: LARGO_C * z, height: Y(yb) + R, fill: 'url(#gChasis)' }, c);
            [25, LARGO_C - 25].forEach(m => el('circle', { cx: X(E.c.r + m), cy: Y(-K.RIEL - 12 * S), r: 12 * z, fill: 'url(#gNeum)' }, c));
        }
        el('rect', { x: x - 5.5 / S * z, y: ytop, width: 8 / S * z, height: ybot - ytop, rx: 6, fill: 'url(#gAcril)', stroke: '#8fb2c4', 'stroke-width': 1.5 }, c);
        el('line', { x1: x, y1: Y(yb + 1), x2: x, y2: ybot - 3, stroke: '#d0261b', 'stroke-width': 2.4 }, c);
    }
    // índice de la fotopuerta (el haz): ventanita bajo el carro de sujeción
    if (Math.abs(E.gate - v0) * z < R + 60) {
        const x = X(E.gate), w = K.FOTO_W, cy1 = Es.r1[1] + .8;
        el('rect', { x: x - (w / 2 + 5) / S * z, y: -R, width: (w + 10) / S * z, height: Y(cy1) + R, fill: 'url(#gNegro)' }, c);
        el('rect', { x: x - 6.5 / S * z, y: Y(cy1 - .5), width: 13 / S * z, height: Y(Es.bot + .2) - Y(cy1 - .5), rx: 4, fill: 'url(#gAcril)', stroke: '#86a9bb', 'stroke-width': 1.5 }, c);
        el('line', { x1: x, y1: Y(cy1), x2: x, y2: Y(Es.bot + .2), stroke: '#d0261b', 'stroke-width': 2.4 }, c);
    }
}
function renderVista() {
    vaciar(capa.vista);
    window.LAB.lupaHooke(capa.vista, { x: LUPA.x, y: LUPA.y, radio: LUPA.r, flecha: false,
        titulo: i18n.t('VISTA AMPLIADA ×6'), contenido: vistaCinta });
}

function renderContador() {
    K.contadorPantalla(capa.contG, E.cont.t, E.cont.dt);
    const o = document.getElementById('cont-movil');
    if (o) o.innerHTML = '<span><i>t</i> ' + K.tiempoTexto(E.cont.t, 4) + ' s</span><span>Δ<i>t</i> ' + K.tiempoTexto(E.cont.dt, 4) + ' s</span>';
}

// Halo que marca, en el nivel guiado, qué objeto toca manejar
function renderPulso(q) {
    vaciar(capa.pulso);
    if (!q) return;
    K.el('circle', { cx: q.x, cy: q.y, r: q.r || 22, fill: 'none', stroke: '#0078aa', 'stroke-width': 3 }, capa.pulso);
}

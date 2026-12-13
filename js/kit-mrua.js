'use strict';
// ============================================================
//  MRUA con fotopuertas · material de laboratorio (SVG)
//  Mismo lenguaje que la biblioteca de SimulaCiencia (vista
//  frontal, luz arriba a la izquierda, sombra en la pared y de
//  contacto), pero a 0,75 px = 1 mm para que quepa un carril de
//  más de un metro. La lupa y el cartel salen de la biblioteca
//  (js/lab/); el carril, el carrito, la fotopuerta, el
//  electroimán y el contador son material nuevo.
// ============================================================
(function () {
    const NS = 'http://www.w3.org/2000/svg';
    const FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
    const K = window.KIT = {};

    K.el = function (t, a, p) {
        const e = document.createElementNS(NS, t);
        for (const k in a) e.setAttribute(k, a[k]);
        if (p) p.appendChild(e);
        return e;
    };
    const el = K.el;
    K.g = (p, a) => el('g', a || {}, p);
    K.txt = function (p, x, y, s, a) { const t = el('text', Object.assign({ x, y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; };
    const txt = K.txt;
    K.vaciar = g => { while (g.firstChild) g.removeChild(g.firstChild); };

    K.W = 946; K.H = 692; K.APOYO = 620; K.S = 0.75;   // px por mm
    const W = K.W, H = K.H, APOYO = K.APOYO, CANTO = APOYO + 12;

    // ── Degradados y filtros ───────────────────────────────────
    function grad(id, horizontal, stops) {
        return `<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">` +
            stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('') + '</linearGradient>';
    }
    const CROMO = [[0, '#56626c'], [.07, '#a9b3bb'], [.2, '#eef2f4'], [.3, '#ffffff'], [.4, '#c2cbd2'], [.5, '#87939d'], [.6, '#6b7781'], [.72, '#b4bdc5'], [.86, '#e6ebee'], [.95, '#a3adb6'], [1, '#5c6872']];
    const LATON = [[0, '#63490f'], [.08, '#a8832f'], [.2, '#e9cf80'], [.3, '#fff5c9'], [.4, '#e0bf62'], [.55, '#a9842e'], [.68, '#8f6c1f'], [.8, '#d2b25c'], [.92, '#b8943c'], [1, '#664c12']];
    K.defs = function (svg) {
        const d = el('defs', {}, svg);
        d.innerHTML =
            grad('gPared', false, [[0, '#f6f8f9'], [.6, '#eaeef1'], [1, '#dde4e8']]) +
            '<radialGradient id="gLuz" cx=".3" cy="-.2" r="1.05"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
            '<radialGradient id="gVin" cx=".45" cy=".4" r=".85"><stop offset=".6" stop-color="#16222c" stop-opacity="0"/><stop offset="1" stop-color="#16222c" stop-opacity=".11"/></radialGradient>' +
            grad('gEnc', false, [[0, '#f3f5f6'], [.5, '#dfe4e8'], [1, '#c3cbd2']]) +
            grad('gCanto', false, [[0, '#86939e'], [.12, '#5d6a75'], [.5, '#4a5661'], [.9, '#36414a'], [1, '#262f37']]) +
            grad('gMueble', false, [[0, '#cfd6dc'], [.2, '#d9dfe4'], [1, '#c2cad1']]) +
            grad('gCromo', true, CROMO) + grad('gCromoH', false, CROMO) +
            grad('gAlu', false, [[0, '#eef1f3'], [.1, '#d3d9de'], [.55, '#aab3bb'], [.9, '#838e98'], [1, '#69747e']]) +
            grad('gAluH', true, [[0, '#dfe4e8'], [.5, '#b3bcc4'], [1, '#8a959f']]) +
            grad('gHierro', false, [[0, '#566370'], [.1, '#3a4652'], [.6, '#28313a'], [1, '#151b20']]) +
            grad('gPomo', false, [[0, '#1b2228'], [.2, '#4d5964'], [.35, '#7a8690'], [.5, '#414c56'], [1, '#14191e']]) +
            grad('gLaton', true, LATON) + grad('gLatonV', false, LATON) +
            grad('gRegla', true, [[0, '#cfd1c6'], [.06, '#eaebe2'], [.2, '#f5f5ee'], [.95, '#fcfcf8'], [1, '#ffffff']]) +
            grad('gReglaZ', true, [[0, '#f1f1e8'], [.96, '#fbfbf6'], [1, '#ffffff']]) +
            grad('gMadera', false, [[0, '#ecd0a2'], [.12, '#d9b47e'], [.7, '#c0935a'], [1, '#96693a']]) +
            grad('gCarcasa', false, [[0, '#ffffff'], [.08, '#f4f6f7'], [.7, '#e3e8ec'], [1, '#c5cdd4']]) +
            grad('gCarcasaH', true, [[0, '#9aa5ae', .5], [.06, '#ffffff', 0], [.94, '#ffffff', 0], [1, '#6f7b85', .55]]) +
            grad('gLcd', false, [[0, '#aab7a2'], [.12, '#c4cfbb'], [1, '#d3dcc9']]) +
            grad('gTecla', false, [[0, '#ffffff'], [.6, '#eef2f5'], [1, '#d5dde3']]) +
            grad('gTeclaV', false, [[0, '#2f9a63'], [.55, '#1f7d4c'], [1, '#155f39']]) +
            grad('gPlaca', false, [[0, '#ffffff'], [.5, '#f6f8f9'], [1, '#e2e7eb']]) +
            // esferas: acero pulido, aluminio mate y madera de haya
            '<radialGradient id="gAcero" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".12" stop-color="#f1f4f6"/><stop offset=".38" stop-color="#aeb8c0"/><stop offset=".66" stop-color="#5d6973"/><stop offset=".86" stop-color="#2b343c"/><stop offset=".95" stop-color="#4f5b65"/><stop offset="1" stop-color="#7b8791"/></radialGradient>' +
            '<radialGradient id="gAluminio" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".3" stop-color="#dfe4e8"/><stop offset=".65" stop-color="#b4bcc3"/><stop offset=".9" stop-color="#8b959e"/><stop offset="1" stop-color="#a1aab2"/></radialGradient>' +
            '<radialGradient id="gHaya" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#f7e3bf"/><stop offset=".35" stop-color="#e3c08a"/><stop offset=".7" stop-color="#c2945c"/><stop offset=".93" stop-color="#93653a"/><stop offset="1" stop-color="#a87a4c"/></radialGradient>' +
            '<radialGradient id="gSombraBola" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1c2b38" stop-opacity=".3"/><stop offset=".55" stop-color="#1c2b38" stop-opacity=".16"/><stop offset="1" stop-color="#1c2b38" stop-opacity="0"/></radialGradient>' +
            '<radialGradient id="gCuenta" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ff9c8f"/><stop offset=".4" stop-color="#d53a2c"/><stop offset="1" stop-color="#7c150d"/></radialGradient>' +
            '<filter id="fS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>' +
            '<filter id="fS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
            `<filter id="fMuro" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${APOYO}"><feDropShadow dx="7" dy="9" stdDeviation="5" flood-color="#1c2b38" flood-opacity=".2"/></filter>` +
            `<filter id="fPegado" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${APOYO}"><feDropShadow dx="2" dy="3" stdDeviation="2" flood-color="#1c2b38" flood-opacity=".22"/></filter>` +
            '<filter id="fHoja" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#1b2f40" flood-opacity=".22"/></filter>' +
            '<clipPath id="cBola"><circle cx="0" cy="0" r="15"/></clipPath>';
        return d;
    };

    // Sombra de contacto sobre la encimera
    K.sombra = function (p, cx, w, op) {
        op = op == null ? .3 : op;
        el('ellipse', { cx: cx + 4, cy: APOYO + 5, rx: w / 2 + 5, ry: 5, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, p);
        el('ellipse', { cx: cx + 1, cy: APOYO + 1.2, rx: w / 2 * .96, ry: 1.7, fill: '#141d25', opacity: op * 1.5, filter: 'url(#fS2)' }, p);
    };

    // Placa grabada atornillada al mueble
    K.placa = function (p, cx, s) {
        const w = s.length * 8.4 + 28, y = CANTO + 24;
        el('rect', { x: cx - w / 2 + 1, y: y + 2, width: w, height: 26, rx: 3, fill: '#1d2a35', opacity: .22, filter: 'url(#fS2)' }, p);
        el('rect', { x: cx - w / 2, y, width: w, height: 26, rx: 3, fill: 'url(#gPlaca)', stroke: '#8f9ca7' }, p);
        [cx - w / 2 + 8, cx + w / 2 - 8].forEach(x => {
            el('circle', { cx: x, cy: y + 13, r: 2.4, fill: 'url(#gAlu)', stroke: '#6f7c87', 'stroke-width': .6 }, p);
            el('line', { x1: x - 1.5, y1: y + 13.9, x2: x + 1.5, y2: y + 12.1, stroke: '#4d5963', 'stroke-width': .8 }, p);
        });
        txt(p, cx, y + 18.5, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: '#1e2b36' });
    };

    // ── Banco: alicatado blanco de 15 cm, copete, encimera y mueble (a 1 px/mm) ──
    K.fondo = function (svg, o) {
        const g = K.g(svg);
        el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gPared)' }, g);
        el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gLuz)' }, g);
        const yc = APOYO - 22;
        for (let jx = 98; jx < W; jx += 150) {
            el('line', { x1: jx, y1: 0, x2: jx, y2: yc, stroke: '#b9c4cc', 'stroke-width': 1.3, opacity: .5 }, g);
            el('line', { x1: jx + 1.2, y1: 0, x2: jx + 1.2, y2: yc, stroke: '#fff', 'stroke-width': 1, opacity: .8 }, g);
        }
        for (let jy = yc - 150; jy > 0; jy -= 150) {
            el('line', { x1: 0, y1: jy, x2: W, y2: jy, stroke: '#b9c4cc', 'stroke-width': 1.3, opacity: .5 }, g);
            el('line', { x1: 0, y1: jy + 1.2, x2: W, y2: jy + 1.2, stroke: '#fff', 'stroke-width': 1, opacity: .8 }, g);
        }
        el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gVin)' }, g);
        // copete contra la pared, encimera de resina y canto
        el('rect', { x: 0, y: yc, width: W, height: 22, fill: 'url(#gEnc)' }, g);
        el('rect', { x: 0, y: yc, width: W, height: 22, fill: '#aeb9c2', opacity: .22 }, g);
        el('line', { x1: 0, y1: yc + .8, x2: W, y2: yc + .8, stroke: '#fff', 'stroke-width': 1.5, opacity: .9 }, g);
        el('rect', { x: 0, y: yc - 5, width: W, height: 5, fill: '#1d2a35', opacity: .05 }, g);
        el('rect', { x: 0, y: APOYO - 4, width: W, height: 4, fill: '#1d2a35', opacity: .08 }, g);
        el('rect', { x: 0, y: APOYO, width: W, height: 12, fill: 'url(#gEnc)' }, g);
        el('rect', { x: 0, y: CANTO, width: W, height: 14, fill: 'url(#gCanto)' }, g);
        el('line', { x1: 0, y1: CANTO + .5, x2: W, y2: CANTO + .5, stroke: '#9aa6b0' }, g);
        el('rect', { x: 0, y: CANTO + 14, width: W, height: H - CANTO - 14, fill: 'url(#gMueble)' }, g);
        el('rect', { x: 0, y: CANTO + 14, width: W, height: 5, fill: '#1d2a35', opacity: .12 }, g);
        [222, 418, 786].forEach(x => { el('line', { x1: x, y1: CANTO + 19, x2: x, y2: H, stroke: '#aab4bd' }, g); el('line', { x1: x + 1, y1: CANTO + 19, x2: x + 1, y2: H, stroke: '#e6ebee' }, g); });
        // barra de escala: 10 cm
        const ex = 240, ey = H - 20, d10 = 100 * K.S;
        el('path', { d: `M${ex} ${ey - 6} L${ex} ${ey} L${ex + d10} ${ey} L${ex + d10} ${ey - 6}`, fill: 'none', stroke: '#5b6873', 'stroke-width': 1.5 }, g);
        txt(g, ex + d10 + 8, ey + 4, '10 cm', { 'font-size': 15, fill: '#4a5863' });
        (o && o.placas || []).forEach(q => K.placa(g, q.x, q.texto));
        return g;
    };

    // ── Degradados del material nuevo ──────────────────────────
    const defsBase = K.defs;
    K.defs = function (svg) {
        const d = defsBase(svg);
        d.innerHTML +=
            // perfil de aluminio anodizado (natural), cara frontal y canto superior
            grad('gPerfil', false, [[0, '#f4f6f8'], [.08, '#dfe4e8'], [.18, '#c9d0d6'], [.5, '#b7bfc6'], [.82, '#a1aab2'], [.93, '#8b959e'], [1, '#6c7680']]) +
            grad('gCinta', false, [[0, '#fff7c9'], [.5, '#fde98a'], [1, '#f2d556']]) +
            // carrito: aluminio anodizado azul
            grad('gAzul', false, [[0, '#7fb6e6'], [.1, '#4f95d2'], [.45, '#2c74b8'], [.85, '#1c5590'], [1, '#143f6c']]) +
            grad('gAzulH', true, [[0, '#ffffff', .25], [.05, '#ffffff', 0], [.95, '#000000', 0], [1, '#000000', .25]]) +
            grad('gBandera', true, [[0, '#2a3036'], [.3, '#4a535b'], [.55, '#22282d'], [1, '#101417']]) +
            '<radialGradient id="gRueda" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#4b545c"/><stop offset=".7" stop-color="#1c2126"/><stop offset="1" stop-color="#0b0e11"/></radialGradient>' +
            '<radialGradient id="gBuje" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b9c2ca"/><stop offset="1" stop-color="#5f6b75"/></radialGradient>' +
            // fotopuerta: plástico gris antracita
            grad('gFoto', true, [[0, '#59636d'], [.12, '#7b8691'], [.3, '#4d5761'], [.75, '#343c44'], [1, '#22282e']]) +
            grad('gFotoV', false, [[0, '#7d8893'], [.2, '#545e68'], [1, '#2c333a']]) +
            '<radialGradient id="gLedOn" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2ec"/><stop offset=".35" stop-color="#ff4a2e"/><stop offset="1" stop-color="#ff4a2e" stop-opacity="0"/></radialGradient>' +
            // electroimán: bobina de cobre
            grad('gCobre', false, [[0, '#6b2f12'], [.15, '#b8622c'], [.3, '#f0a66a'], [.42, '#d9813f'], [.7, '#9a4b1c'], [1, '#5a260d']]) +
            grad('gNucleo', false, [[0, '#8a949d'], [.3, '#e7ecef'], [.6, '#7c8791'], [1, '#3c454d']]) +
            // pesas ranuradas de latón y repisa
            grad('gLatonD', false, [[0, '#fff1b8'], [.15, '#e3c063'], [.5, '#b48a2c'], [.85, '#7d5d17'], [1, '#5e450f']]) +
            grad('gRepisa', false, [[0, '#fbfbf9'], [.3, '#eceae4'], [1, '#c9c5bb']]) +
            grad('gGoma', false, [[0, '#4a4f55'], [.4, '#2a2e33'], [1, '#131619']]);
        return d;
    };

    // ── Carril de aluminio de 115 cm con cinta métrica ─────────
    // Coordenadas propias del carril (px): x = lectura de la cinta en mm · S;
    // y = 0 en la cara de abajo del perfil, negativo hacia arriba.
    // El banco lo gira el ángulo de la rampa.
    const S = K.S;
    K.PERFIL = 44 * S;            // alto del perfil
    K.RIEL = K.PERFIL + 3;        // donde apoyan las ruedas
    K.carril = function (p, r0, r1, cinta0, cinta1) {
        const g = K.g(p), x0 = r0 * S, x1 = r1 * S, h = K.PERFIL;
        // sombra propia del perfil sobre la pared
        el('rect', { x: x0 + 6, y: -h + 9, width: x1 - x0, height: h, rx: 2, fill: '#1c2b38', opacity: .14, filter: 'url(#fS2)' }, g);
        // labios del riel por donde ruedan las ruedas
        el('rect', { x: x0 + 2, y: -h - 3, width: x1 - x0 - 4, height: 3.4, rx: 1, fill: 'url(#gAluH)', stroke: '#7c8791', 'stroke-width': .5 }, g);
        el('line', { x1: x0 + 3, y1: -h - 2.6, x2: x1 - 3, y2: -h - 2.6, stroke: '#fff', 'stroke-width': .8, opacity: .9 }, g);
        // cara frontal
        el('rect', { x: x0, y: -h, width: x1 - x0, height: h, rx: 1.5, fill: 'url(#gPerfil)', stroke: '#6f7a84', 'stroke-width': .7 }, g);
        el('line', { x1: x0 + 2, y1: -h + .8, x2: x1 - 2, y2: -h + .8, stroke: '#fff', 'stroke-width': 1 }, g);
        el('line', { x1: x0 + 2, y1: -2.2, x2: x1 - 2, y2: -2.2, stroke: '#5d6872', 'stroke-width': .8, opacity: .7 }, g);
        // cinta métrica adhesiva
        const ct = -h + 3.2, cb = -3.4, xc0 = cinta0 * S - 6, xc1 = cinta1 * S + 6;
        el('rect', { x: xc0, y: ct, width: xc1 - xc0, height: cb - ct, fill: 'url(#gCinta)', stroke: '#c9a93a', 'stroke-width': .5 }, g);
        el('line', { x1: xc0, y1: ct + .6, x2: xc1, y2: ct + .6, stroke: '#fff', 'stroke-width': .8, opacity: .8 }, g);
        for (let v = cinta0; v <= cinta1; v += 5) {
            const x = v * S, len = v % 100 === 0 ? 10 : v % 50 === 0 ? 7.5 : v % 10 === 0 ? 5.5 : 3.2;
            el('line', { x1: x, y1: ct, x2: x, y2: ct + len, stroke: '#1a1d1f', 'stroke-width': v % 100 === 0 ? 1.1 : v % 10 === 0 ? .7 : .45 }, g);
            if (v % 100 === 0) txt(g, x + (v === 0 ? 1 : 0), cb - 1.5, String(v / 10), { 'font-size': 15, 'font-weight': 700, fill: v === 0 ? '#b3261e' : '#1a1d1f', 'text-anchor': v === 0 ? 'start' : 'middle', 'letter-spacing': -.4 });
        }
        // tapones de los extremos
        [[x0 - 4, x0 + 2], [x1 - 2, x1 + 4]].forEach(q => {
            el('rect', { x: q[0], y: -h - 4, width: q[1] - q[0], height: h + 5, rx: 1.6, fill: 'url(#gGoma)', stroke: '#0c0f11', 'stroke-width': .6 }, g);
        });
        return g;
    };

    // ── Pata niveladora (no gira con el carril): (x, y) donde toca el perfil; alto en px ──
    K.pata = function (p, x, y, alto) {
        const g = K.g(p);
        el('rect', { x: x - 9, y: y, width: 18, height: 5, rx: 1, fill: 'url(#gAluH)', stroke: '#5f6b75', 'stroke-width': .6 }, g);
        el('rect', { x: x - 2.2, y: y + 5, width: 4.4, height: alto - 11, fill: 'url(#gCromo)', stroke: '#5f6b75', 'stroke-width': .5 }, g);
        for (let k = y + 7; k < y + alto - 7; k += 2.2) el('line', { x1: x - 2.2, y1: k, x2: x + 2.2, y2: k + 1, stroke: '#56626c', 'stroke-width': .5, opacity: .7 }, g);
        el('path', { d: `M${x - 10} ${y + alto} L${x - 8} ${y + alto - 6} H${x + 8} L${x + 10} ${y + alto} Z`, fill: 'url(#gGoma)', stroke: '#0c0f11', 'stroke-width': .6 }, g);
        el('rect', { x: x - 6, y: y + alto - 11, width: 12, height: 5, rx: 1.5, fill: 'url(#gPomo)' }, g);
        return g;
    };

    // ── Taco de madera con su altura rotulada ──────────────────
    K.taco = function (p, cx, alto, rotulo, sub) {
        const g = K.g(p, { filter: 'url(#fMuro)' }), w = 92, x = cx - w / 2, y = APOYO - alto;
        el('rect', { x, y, width: w, height: alto, rx: 2, fill: 'url(#gMadera)', stroke: '#7d5730', 'stroke-width': .8 }, g);
        for (let k = 0; k < 5; k++) el('path', { d: `M${x + 2} ${y + 5 + k * alto / 5.3} q${w / 3} ${-2 + k % 2 * 3} ${w / 1.6} 1 t${w / 2.8} -1`, fill: 'none', stroke: '#9b6d3c', 'stroke-width': .7, opacity: .45 }, g);
        el('line', { x1: x + 2, y1: y + 1, x2: x + w - 2, y2: y + 1, stroke: '#fff3dc', 'stroke-width': 1.2, opacity: .8 }, g);
        // etiqueta pegada
        const ew = Math.max(30, rotulo.length * 10 + 14), ex = cx - ew / 2, ey = y + alto / 2 - 12;
        el('rect', { x: ex, y: ey, width: ew, height: 24, rx: 2, fill: '#fffdf6', stroke: '#c9bda1', 'stroke-width': .7 }, g);
        txt(g, cx, ey + 18, rotulo, { 'font-size': 17, 'font-weight': 800, fill: '#14202b', 'text-anchor': 'middle' });
        return g;
    };

    // ── Carrito de aluminio azul con bandera de 10 mm ──────────
    // (0, 0): trasera del carrito, a la altura del riel. Largo 160 mm.
    K.CARRO = { largo: 160 * S, bandera: [80 * S, 90 * S], alto: 40 * S };
    K.carrito = function (p, o) {
        o = o || {};
        const g = K.g(p), L = K.CARRO.largo, yb = -12 * S - 4, yt = -K.CARRO.alto - 14;
        // sombra sobre la pared
        el('rect', { x: 8, y: yt + 9, width: L, height: yb - yt, rx: 6, fill: '#1c2b38', opacity: .16, filter: 'url(#fS2)' }, g);
        // pesas ranuradas en sus vástagos
        const pesas = o.pesas || 0;
        [24, L - 24].forEach((px, i) => {
            el('rect', { x: px - 1.6, y: yt - 20, width: 3.2, height: 20, fill: 'url(#gCromo)', stroke: '#5f6b75', 'stroke-width': .4 }, g);
            if (pesas > i) K.pesa(g, px, yt);
        });
        // bandera
        const b0 = K.CARRO.bandera[0], b1 = K.CARRO.bandera[1], hb = 36 * S;
        el('rect', { x: b0 - 3, y: yt - 3, width: b1 - b0 + 6, height: 4, rx: 1, fill: 'url(#gAluH)', stroke: '#55616b', 'stroke-width': .4 }, g);
        el('rect', { x: b0, y: yt - hb, width: b1 - b0, height: hb, fill: 'url(#gBandera)', stroke: '#0b0d0f', 'stroke-width': .5 }, g);
        el('line', { x1: b0 + 1, y1: yt - hb + 1, x2: b0 + 1, y2: yt - 1, stroke: '#9aa4ad', 'stroke-width': .6 }, g);
        // cuerpo
        el('path', { d: `M4 ${yb} Q0 ${yb} 0 ${yb - 4} V${yt + 5} Q0 ${yt} 5 ${yt} H${L - 9} Q${L - 2} ${yt} ${L} ${yt + 7} V${yb - 4} Q${L} ${yb} ${L - 4} ${yb} Z`, fill: 'url(#gAzul)', stroke: '#0e2f52', 'stroke-width': .8 }, g);
        el('path', { d: `M4 ${yb} Q0 ${yb} 0 ${yb - 4} V${yt + 5} Q0 ${yt} 5 ${yt} H${L - 9} Q${L - 2} ${yt} ${L} ${yt + 7} V${yb - 4} Q${L} ${yb} ${L - 4} ${yb} Z`, fill: 'url(#gAzulH)' }, g);
        el('path', { d: `M5 ${yt + 1.2} H${L - 9}`, stroke: '#cfe6fb', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g);
        // ranura y tornillos del costado
        el('rect', { x: 10, y: (yt + yb) / 2 - 1.5, width: L - 20, height: 3, rx: 1.5, fill: '#123e69', opacity: .55 }, g);
        [12, L - 12].forEach(x => { el('circle', { cx: x, cy: yt + 6, r: 1.6, fill: 'url(#gBuje)', stroke: '#183a5e', 'stroke-width': .4 }, g); });
        if (o.rotulo) txt(g, L / 2 + 22, yb - 5, o.rotulo, { 'font-size': 9, 'font-weight': 700, fill: '#e6f1fb', 'text-anchor': 'middle', 'letter-spacing': .4 });
        // placa de hierro trasera (la sujeta el electroimán)
        el('rect', { x: -2.6, y: yt + 4, width: 3.2, height: yb - yt - 8, rx: .6, fill: 'url(#gNucleo)', stroke: '#3c454d', 'stroke-width': .5 }, g);
        // índice rojo: baja desde el borde delantero de la bandera hasta la cinta
        const yi = K.RIEL - 5;
        el('rect', { x: b1 - 4.5, y: yb - 2, width: 6, height: yi - yb + 3 + K.RIEL - K.RIEL, fill: '#ffffff', opacity: .38, stroke: '#9fb4c4', 'stroke-width': .4 }, g);
        el('line', { x1: b1, y1: yb - 1, x2: b1, y2: K.RIEL - 2 - 3 + 2, stroke: '#d0261b', 'stroke-width': 1.1 }, g);
        // ruedas
        [18.75, L - 18.75].forEach(x => {
            const r = 12 * S;
            el('circle', { cx: x, cy: -r, r, fill: 'url(#gRueda)', stroke: '#06080a', 'stroke-width': .5 }, g);
            el('circle', { cx: x, cy: -r, r: r * .45, fill: 'url(#gBuje)', stroke: '#47525c', 'stroke-width': .4 }, g);
        });
        g._indiceY = yi;
        return g;
    };

    // ── Pesa ranurada de 100 g (latón), vista de canto ─────────
    K.pesa = function (p, cx, ybase) {
        const g = K.g(p), w = 30, h = 8.5, y = ybase - h;
        el('rect', { x: cx - w / 2, y, width: w, height: h, rx: 1.6, fill: 'url(#gLatonD)', stroke: '#5e450f', 'stroke-width': .6 }, g);
        el('line', { x1: cx - w / 2 + 2, y1: y + 1, x2: cx + w / 2 - 2, y2: y + 1, stroke: '#fff7d6', 'stroke-width': .8 }, g);
        el('rect', { x: cx - 1.8, y: y - .2, width: 3.6, height: h + .4, fill: '#5e450f', opacity: .55 }, g);
        txt(g, cx + 8, y + h - 1.6, '100 g', { 'font-size': 5.6, 'font-weight': 700, fill: '#4a370b', 'text-anchor': 'middle' });
        return g;
    };

    // ── Electroimán de salida, atornillado al extremo alto del carril ──
    // (x, 0): cara del núcleo, donde toca la placa del carrito; yc: altura del eje
    K.electroiman = function (p, x, yc) {
        const g = K.g(p), r = 11;
        // escuadra de aluminio que lo une al perfil
        el('path', { d: `M${x - 30} ${-K.PERFIL + 2} V${yc + r + 2} H${x - 6} V${yc + r + 6} H${x - 34} V${-K.PERFIL + 2} Z`, fill: 'url(#gAlu)', stroke: '#5f6b75', 'stroke-width': .6 }, g);
        el('circle', { cx: x - 32, cy: -K.PERFIL / 2, r: 2.4, fill: 'url(#gPomo)' }, g);
        // carrete con la bobina
        el('rect', { x: x - 30, y: yc - r - 2, width: 4, height: 2 * r + 4, rx: 1, fill: '#1f2428' }, g);
        el('rect', { x: x - 8, y: yc - r - 2, width: 4, height: 2 * r + 4, rx: 1, fill: '#1f2428' }, g);
        el('rect', { x: x - 26, y: yc - r, width: 18, height: 2 * r, fill: 'url(#gCobre)' }, g);
        for (let k = x - 25.4; k < x - 8.5; k += 1.4) el('line', { x1: k, y1: yc - r, x2: k + .6, y2: yc + r, stroke: '#5a260d', 'stroke-width': .45, opacity: .55 }, g);
        // núcleo de hierro dulce
        el('rect', { x: x - 4, y: yc - 5.5, width: 4, height: 11, rx: .8, fill: 'url(#gNucleo)', stroke: '#3c454d', 'stroke-width': .5 }, g);
        // cable
        g._cable = { x: x - 17, y: yc - r - 1 };
        return g;
    };

    // ── Tope de goma del extremo bajo ──────────────────────────
    K.tope = function (p, x) {
        const g = K.g(p), y0 = -K.RIEL;
        el('rect', { x: x + 4, y: y0 - 30, width: 6, height: 30 + K.PERFIL - 4, rx: 1, fill: 'url(#gAlu)', stroke: '#5f6b75', 'stroke-width': .6 }, g);
        el('rect', { x, y: y0 - 26, width: 5, height: 16, rx: 2.2, fill: 'url(#gGoma)', stroke: '#0c0f11', 'stroke-width': .5 }, g);
        el('circle', { cx: x + 7, cy: -K.PERFIL / 2, r: 2.4, fill: 'url(#gPomo)' }, g);
        return g;
    };

    // ── Fotopuerta en horquilla: (0, 0) = el haz sobre la cara de abajo del perfil ──
    // yHaz: altura del haz (negativa). Se ve el brazo delantero; el carrito pasa por detrás.
    K.fotopuerta = function (p, yHaz) {
        const g = K.g(p), w = 34 * S, top = yHaz - 52, bot = -K.RIEL - 3;
        // sombra sobre la pared
        el('rect', { x: -w / 2 + 7, y: top + 9, width: w + 4, height: bot - top + 30, rx: 4, fill: '#1c2b38', opacity: .17, filter: 'url(#fS2)' }, g);
        // brazo de atrás: asoma por encima y por los lados del delantero
        el('rect', { x: -w / 2 - 2, y: top - 7, width: w + 4, height: 14, rx: 4, fill: '#23292f', stroke: '#101316', 'stroke-width': .6 }, g);
        // escuadra de sujeción: baja por delante de la cinta (metacrilato con el índice del haz) hasta el pomo de abajo
        el('rect', { x: -7, y: bot - 2, width: 14, height: K.PERFIL + 8, rx: 1.6, fill: '#d9ecf5', opacity: .32, stroke: '#7fa3b8', 'stroke-width': .6 }, g);
        el('line', { x1: -5.5, y1: bot - 1, x2: -5.5, y2: 4, stroke: '#fff', 'stroke-width': .8, opacity: .8 }, g);
        el('line', { x1: 0, y1: bot, x2: 0, y2: 3, stroke: '#d0261b', 'stroke-width': 1 }, g);
        el('rect', { x: -8, y: 3, width: 16, height: 4, rx: 1, fill: 'url(#gAluH)', stroke: '#5f6b75', 'stroke-width': .5 }, g);
        el('rect', { x: -6, y: 7, width: 12, height: 8, rx: 2.5, fill: 'url(#gPomo)' }, g);
        for (let k = -4; k <= 4; k += 2) el('line', { x1: k, y1: 8, x2: k, y2: 14, stroke: '#0b0e11', 'stroke-width': .6, opacity: .6 }, g);
        // brazo delantero de la horquilla
        const cuerpo = `M${-w / 2} ${bot} V${top + 6} Q${-w / 2} ${top} ${-w / 2 + 6} ${top} H${w / 2 - 6} Q${w / 2} ${top} ${w / 2} ${top + 6} V${bot} Q${w / 2} ${bot + 3} ${w / 2 - 3} ${bot + 3} H${-w / 2 + 3} Q${-w / 2} ${bot + 3} ${-w / 2} ${bot} Z`;
        el('path', { d: cuerpo, fill: 'url(#gFoto)', stroke: '#14181c', 'stroke-width': .7 }, g);
        el('path', { d: `M${-w / 2 + 4} ${top + 1.3} H${w / 2 - 4}`, stroke: '#a7b2bb', 'stroke-width': 1.1, 'stroke-linecap': 'round' }, g);
        el('path', { d: `M${-w / 2 + 1.4} ${top + 7} V${bot - 2}`, stroke: '#8d99a3', 'stroke-width': .9, opacity: .8 }, g);
        // etiqueta y ranuras
        el('rect', { x: -w / 2 + 3.5, y: top + 20, width: w - 7, height: 20, rx: 1.5, fill: '#e9eef1', stroke: '#9aa6b0', 'stroke-width': .5 }, g);
        txt(g, 0, top + 34, 'IR', { 'font-size': 10, 'font-weight': 800, fill: '#22303b', 'text-anchor': 'middle', 'letter-spacing': .5 });
        for (let k = 0; k < 3; k++) el('rect', { x: -w / 2 + 5, y: bot - 14 + k * 4, width: w - 10, height: 1.6, rx: .8, fill: '#15191d', opacity: .7 }, g);
        // ventana del emisor infrarrojo, a la altura del haz
        el('rect', { x: -6, y: yHaz - 6, width: 12, height: 12, rx: 2.4, fill: '#1a0f12', stroke: '#06080a', 'stroke-width': .6 }, g);
        el('circle', { cx: 0, cy: yHaz, r: 3, fill: '#5b1a22' }, g);
        el('circle', { cx: -1, cy: yHaz - 1, r: 1, fill: '#d98a93', opacity: .7 }, g);
        // piloto: se enciende cuando algo corta el haz
        el('circle', { cx: 0, cy: top + 11, r: 3.4, fill: '#3a0d0a', stroke: '#14181c', 'stroke-width': .5 }, g);
        g._led = el('circle', { cx: 0, cy: top + 11, r: 8, fill: 'url(#gLedOn)', opacity: 0 }, g);
        g._cable = { x: 0, y: top - 7 };
        return g;
    };
    K.fotoLuz = function (g, cortado) { g._led.setAttribute('opacity', cortado ? 1 : 0); };

    // ── Repisa de pared con escuadras ──────────────────────────
    K.repisa = function (p, x0, x1, y) {
        const g = K.g(p, { filter: 'url(#fMuro)' });
        [x0 + 30, x1 - 30].forEach(x => el('path', { d: `M${x - 4} ${y + 14} V${y + 70} L${x + 4} ${y + 70} L${x + 4} ${y + 52} L${x + 40 - 4} ${y + 14} Z`, fill: 'url(#gAlu)', stroke: '#5f6b75', 'stroke-width': .6 }, g));
        el('rect', { x: x0, y, width: x1 - x0, height: 14, rx: 1.5, fill: 'url(#gRepisa)', stroke: '#a39e92', 'stroke-width': .7 }, g);
        el('line', { x1: x0 + 2, y1: y + 1, x2: x1 - 2, y2: y + 1, stroke: '#fff', 'stroke-width': 1.2 }, g);
        return g;
    };

    // ── Contador digital con dos pantallas: t (desde la salida) y Δt (bandera) ──
    K.CONT = { w: 262, h: 150 };
    K.contador = function (p, cx, ybase) {
        const g = K.g(p), w = K.CONT.w, h = K.CONT.h, x = cx - w / 2, y = ybase - h;
        const c = K.g(g, { filter: 'url(#fMuro)' });
        el('rect', { x, y, width: w, height: h, rx: 8, fill: 'url(#gCarcasa)', stroke: '#8f9ca7' }, c);
        el('rect', { x, y, width: w, height: h, rx: 8, fill: 'url(#gCarcasaH)' }, g);
        el('path', { d: `M${x + 9} ${y + 1.6} H${x + w - 9}`, stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g);
        [x + 6, x + w - 22].forEach(q => el('rect', { x: q, y: ybase - 2.4, width: 16, height: 2.4, rx: 1, fill: '#0c1013' }, g));
        txt(g, x + 12, y + 16, i18n.t('CONTADOR DIGITAL'), { 'font-size': 10, 'font-weight': 700, fill: '#3a4855', 'letter-spacing': 1 });
        txt(g, x + w - 12, y + 16, '0,1 ms', { 'font-size': 10, 'font-weight': 700, fill: '#3a4855', 'text-anchor': 'end' });
        // pantalla: a la izquierda, qué mide cada línea
        el('rect', { x: x + 9, y: y + 22, width: w - 18, height: 84, rx: 5, fill: '#1e2a33', stroke: '#0f171d' }, g);
        el('rect', { x: x + 14, y: y + 27, width: w - 28, height: 74, rx: 2.5, fill: 'url(#gLcd)', stroke: '#6f7c70', 'stroke-width': .8 }, g);
        el('rect', { x: x + 14, y: y + 27, width: w - 28, height: 5, rx: 2, fill: '#1a2420', opacity: .12 }, g);
        el('line', { x1: x + 20, y1: y + 70, x2: x + w - 20, y2: y + 70, stroke: '#1a2420', 'stroke-width': .6, opacity: .25 }, g);
        txt(g, x + 20, y + 50, 't', { 'font-size': 19, 'font-style': 'italic', 'font-weight': 700, fill: '#1a2420' });
        txt(g, x + 20, y + 64, i18n.t('salida'), { 'font-size': 11, 'font-weight': 600, fill: '#1a2420', opacity: .85 });
        txt(g, x + 20, y + 87, 'Δt', { 'font-size': 15, 'font-style': 'italic', 'font-weight': 700, fill: '#1a2420' });
        txt(g, x + 20, y + 98, i18n.t('bandera'), { 'font-size': 11, 'font-weight': 600, fill: '#1a2420', opacity: .85 });
        txt(g, x + w - 20, y + 60, 's', { 'font-size': 14, 'font-weight': 700, fill: '#1a2420', 'text-anchor': 'end' });
        txt(g, x + w - 20, y + 95, 's', { 'font-size': 13, 'font-weight': 700, fill: '#1a2420', 'text-anchor': 'end' });
        g._t = K.g(g); g._dt = K.g(g);
        g._tp = { x: x + 74, y: y + 35, w: 16, h: 26 }; g._dtp = { x: x + 122, y: y + 77, w: 12, h: 18 };
        // teclas
        const tecla = (tx, tw, rot, verde) => {
            const t = K.g(g, { class: 'tecla' }), ty = y + 114;
            el('rect', { x: tx, y: ty + 2, width: tw, height: 28, rx: 5, fill: '#1e2a33', opacity: .28 }, t);
            const cara = K.g(t, { class: 'cara' });
            el('rect', { x: tx, y: ty, width: tw, height: 28, rx: 5, fill: verde ? 'url(#gTeclaV)' : 'url(#gTecla)', stroke: verde ? '#0f4428' : '#005a80', 'stroke-width': 1.4 }, cara);
            el('path', { d: `M${tx + 5} ${ty + 2} H${tx + tw - 5}`, stroke: '#fff', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: verde ? .45 : .9 }, cara);
            txt(cara, tx + tw / 2, ty + 19.5, rot, { 'font-size': 15, 'font-weight': 700, fill: verde ? '#fff' : '#14202b', 'text-anchor': 'middle', 'letter-spacing': .2 });
            return t;
        };
        g._soltar = tecla(x + 9, 160, i18n.t('SOLTAR'), true);
        g._cero = tecla(x + 176, 77, i18n.t('CERO'), false);
        // clavijas de los cables (en el costado izquierdo)
        g._clavijas = [{ x: x - 2, y: y + 44 }, { x: x - 2, y: y + 74 }];
        g._clavijas.forEach(q => el('rect', { x: q.x - 5, y: q.y - 5, width: 8, height: 10, rx: 2, fill: '#1f2428' }, g));
        K.contadorPantalla(g, 0, 0);
        return g;
    };
    // Número de siete segmentos con coma: cifras = enteros + decimales
    function numero(p, q, v, ent, dec) {
        K.vaciar(p);
        const c = Math.min(Math.pow(10, ent + dec) - 1, Math.floor(v * Math.pow(10, dec) + 1e-6));
        const str = String(c).padStart(dec + 1, '0').padStart(ent + dec, ' ');
        let x = q.x;
        for (let i = 0; i < ent + dec; i++) {
            digito(p, x, q.y, q.w, q.h, str[i], q.w > 12 ? 3.4 : 2.4);
            x += q.w * 1.3;
            if (i === ent - 1) { const r = q.w > 12 ? 3.4 : 2.6; el('rect', { x: x - r * .5, y: q.y + q.h - r, width: r, height: r, rx: .7, fill: '#1a2420', opacity: .93 }, p); el('path', { d: `M${x + r * .5} ${q.y + q.h} l${-r * .75} ${r * 1.5}`, stroke: '#1a2420', 'stroke-width': r * .6, 'stroke-linecap': 'round', opacity: .93 }, p); x += r * 1.6; }
        }
    }
    K.contadorPantalla = function (g, t, dt) { numero(g._t, g._tp, t, 2, 4); numero(g._dt, g._dtp, dt, 1, 4); };
    K.tiempoTexto = (v, dec) => i18n.num(Math.floor(v * Math.pow(10, dec) + 1e-6) / Math.pow(10, dec), dec);

    const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd', ' ': '' };
    function digito(p, x, y, w, h, ch, t) {
        const m = h / 2, on = SEG[ch] || '';
        const seg = { a: [x + t, y, w - 2 * t, t], g: [x + t, y + m - t / 2, w - 2 * t, t], d: [x + t, y + h - t, w - 2 * t, t],
            f: [x, y + t * .7, t, m - t], b: [x + w - t, y + t * .7, t, m - t], e: [x, y + m + t * .3, t, m - t], c: [x + w - t, y + m + t * .3, t, m - t] };
        for (const k in seg) { const q = seg[k]; el('rect', { x: q[0], y: q[1], width: q[2], height: q[3], rx: 1, fill: '#1a2420', opacity: on.includes(k) ? .93 : .055 }, p); }
    }

    // ── Lupa de mano que se desliza sobre la cinta ─────────────
    K.lupaMano = function (p) {
        const g = K.g(p), r = 13;
        el('path', { d: `M${r * .7} ${r * .7} L${r + 20} ${r + 26}`, stroke: '#1c2b38', 'stroke-width': 8, opacity: .15, 'stroke-linecap': 'round', transform: 'translate(4 5)' }, g);
        el('path', { d: `M${r * .7} ${r * .7} L${r + 20} ${r + 26}`, stroke: '#2d3842', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
        el('path', { d: `M${r * .7 + 1} ${r * .7} L${r + 19} ${r + 24}`, stroke: '#6b7a87', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
        el('circle', { cx: 0, cy: 0, r: r + 3, fill: 'none', stroke: 'url(#gCromo)', 'stroke-width': 5 }, g);
        el('circle', { cx: 0, cy: 0, r, fill: '#dff1fb', opacity: .28, stroke: '#46525c', 'stroke-width': .8 }, g);
        el('path', { d: `M${-r * .7} ${-r * .2} A${r * .8} ${r * .8} 0 0 1 ${-r * .1} ${-r * .75}`, fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: .9 }, g);
        return g;
    };

    // ── Cable flexible entre dos puntos ────────────────────────
    K.cable = function (p, color) {
        const g = K.g(p);
        g._s = el('path', { fill: 'none', stroke: '#1c2b38', 'stroke-width': 4, opacity: .1, transform: 'translate(4 5)' }, g);
        g._a = el('path', { fill: 'none', stroke: color || '#24292e', 'stroke-width': 3.2, 'stroke-linecap': 'round' }, g);
        g._b = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': .8, 'stroke-linecap': 'round', opacity: .25, transform: 'translate(-.8 -.8)' }, g);
        return g;
    };
    K.ponCable = function (g, d) { [g._s, g._a, g._b].forEach(q => q.setAttribute('d', d)); };
})();

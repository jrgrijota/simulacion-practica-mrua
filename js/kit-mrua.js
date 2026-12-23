'use strict';
// ============================================================
//  MRUA con fotopuertas · material de laboratorio (SVG)
//  Mismo lenguaje que la biblioteca de SimulaCiencia (vista
//  frontal, luz arriba a la izquierda, sombra en la pared y de
//  contacto), pero a 0,75 px = 1 mm para que quepa un carril de
//  más de un metro. La lupa y el cartel salen de la biblioteca
//  (almacén común: laboratorio/material/); el carril, el carrito, la fotopuerta, el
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
            // ── material realista (2.ª versión) ──
            '<radialGradient id="gTornillo" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#c9d0d6"/><stop offset=".8" stop-color="#6d7882"/><stop offset="1" stop-color="#4a545d"/></radialGradient>' +
            grad('gNegro', false, [[0, '#5b636a'], [.08, '#3a4148'], [.35, '#262c31'], [.8, '#181c20'], [1, '#0d1013']]) +
            grad('gNegroH', true, [[0, '#2a3036'], [.1, '#4a535b'], [.22, '#353c43'], [.7, '#22282d'], [.92, '#1a1f23'], [1, '#2c3238']]) +
            grad('gAnod', false, [[0, '#9fb6cc'], [.12, '#6f8eae'], [.4, '#4b6c90'], [.75, '#36577b'], [1, '#26425f']]) +
            grad('gChasis', false, [[0, '#4a5158'], [.1, '#30363c'], [.5, '#22272c'], [.9, '#15191c'], [1, '#0c0e10']]) +
            '<radialGradient id="gLlanta" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#f4f6f7"/><stop offset=".55" stop-color="#bcc4cb"/><stop offset="1" stop-color="#7a858f"/></radialGradient>' +
            '<radialGradient id="gNeum" cx=".42" cy=".36" r=".64"><stop offset="0" stop-color="#2a2f34"/><stop offset=".72" stop-color="#1a1e22"/><stop offset=".9" stop-color="#30363b"/><stop offset="1" stop-color="#0a0c0e"/></radialGradient>' +
            grad('gEscala', false, [[0, '#f2f4f4'], [.5, '#e9ecec'], [1, '#dadfe0']]) +
            grad('gRanura', false, [[0, '#2b3238'], [.5, '#454e56'], [1, '#7d8790']]) +
            grad('gHaya2', false, [[0, '#f1d6ab'], [.06, '#e5c08a'], [.5, '#d6aa70'], [.94, '#c39459'], [1, '#9e7140']]) +
            grad('gHayaL', true, [[0, '#7a5328', .35], [.05, '#7a5328', 0], [.95, '#7a5328', 0], [1, '#5c3c1a', .4]]) +
            grad('gAcril', true, [[0, '#ffffff', .55], [.18, '#d9edf6', .18], [.8, '#cfe6f1', .14], [1, '#ffffff', .45]]) +
            grad('gGomaV', false, [[0, '#3f454b'], [.25, '#24292e'], [1, '#0e1114']]) +
            '<pattern id="pCepillo" width="47" height="2.3" patternUnits="userSpaceOnUse"><path d="M0 .4 H19 M24 .4 H47 M6 1.5 H33" stroke="#ffffff" stroke-width=".3" opacity=".4"/><path d="M11 1.1 H40 M0 1.9 H8" stroke="#56616b" stroke-width=".25" opacity=".22"/></pattern>' +
            '<pattern id="pMoleteado" width="1.5" height="6" patternUnits="userSpaceOnUse"><rect width=".65" height="6" fill="#000" opacity=".5"/><rect x=".65" width=".35" height="6" fill="#fff" opacity=".18"/></pattern>' +
            '<pattern id="pRosca" width="6" height="1.25" patternUnits="userSpaceOnUse"><path d="M0 .2 L6 .75" stroke="#38424b" stroke-width=".55" opacity=".75"/><path d="M0 .75 L6 1.25" stroke="#ffffff" stroke-width=".3" opacity=".5"/></pattern>' +
            grad('gGoma', false, [[0, '#4a4f55'], [.4, '#2a2e33'], [1, '#131619']]);
        return d;
    };

    // ── Piezas pequeñas comunes ────────────────────────────────
    // Tornillo visto de frente: 'allen' (hexágono) o 'cruz'
    K.tornillo = function (p, x, y, r, tipo) {
        el('circle', { cx: x + .35, cy: y + .5, r: r + .25, fill: '#0b0e11', opacity: .3 }, p);
        el('circle', { cx: x, cy: y, r, fill: 'url(#gTornillo)', stroke: '#3d464e', 'stroke-width': .3 }, p);
        if (tipo === 'allen') {
            const q = r * .48, pts = [];
            for (let k = 0; k < 6; k++) pts.push((x + q * Math.cos(k * Math.PI / 3)).toFixed(2) + ' ' + (y + q * Math.sin(k * Math.PI / 3)).toFixed(2));
            el('path', { d: 'M' + pts.join(' L') + 'Z', fill: '#1f252a' }, p);
        } else {
            el('path', { d: `M${x - r * .55} ${y} H${x + r * .55} M${x} ${y - r * .55} V${y + r * .55}`, stroke: '#2b3137', 'stroke-width': Math.max(.35, r * .26), 'stroke-linecap': 'round' }, p);
        }
    };
    // Pomo moleteado visto de frente (circular)
    K.pomoFrente = function (p, x, y, r) {
        el('circle', { cx: x + .6, cy: y + .9, r: r + .3, fill: '#0b0e11', opacity: .35 }, p);
        el('circle', { cx: x, cy: y, r, fill: '#1d2227', stroke: '#0a0c0e', 'stroke-width': .4 }, p);
        el('circle', { cx: x, cy: y, r: r - .7, fill: 'none', stroke: '#59636c', 'stroke-width': 1.1, 'stroke-dasharray': '.55 .65' }, p);
        el('circle', { cx: x, cy: y, r: r * .55, fill: 'url(#gTornillo)', stroke: '#2e353b', 'stroke-width': .3 }, p);
        el('path', { d: `M${x - r * .7} ${y - r * .45} A${r * .85} ${r * .85} 0 0 1 ${x + r * .2} ${y - r * .82}`, fill: 'none', stroke: '#fff', 'stroke-width': .5, opacity: .35 }, p);
    };

    // ── Carril de aluminio de 115 cm con escala grabada ─────────
    // Coordenadas propias del carril (px): x = lectura de la escala en mm · S;
    // y = 0 en la cara de abajo del perfil, negativo hacia arriba.
    // El banco lo gira el ángulo de la rampa.
    const S = K.S;
    K.PERFIL = 44 * S;            // alto del perfil (33 px)
    K.RIEL = K.PERFIL + 3;        // donde apoyan las ruedas
    // franjas de la cara delantera (px desde la cara de abajo)
    K.ESC = { top: -K.PERFIL + 7.4, bot: -6.6, r1: [-K.PERFIL + 3.2, -K.PERFIL + 6], r2: [-5.6, -2.8] };
    K.carril = function (p, r0, r1, cinta0, cinta1) {
        const g = K.g(p), x0 = r0 * S, x1 = r1 * S, h = K.PERFIL, E = K.ESC, w = x1 - x0;
        // sombra propia del perfil sobre la pared
        el('rect', { x: x0 + 6, y: -h + 9, width: w, height: h, rx: 2, fill: '#1c2b38', opacity: .15, filter: 'url(#fS2)' }, g);
        // canto de arriba: las dos pistas por donde ruedan las ruedas
        el('rect', { x: x0 + 1, y: -h - 3, width: w - 2, height: 3.6, rx: 1.2, fill: 'url(#gAluH)', stroke: '#76818b', 'stroke-width': .45 }, g);
        el('line', { x1: x0 + 2, y1: -h - 2.5, x2: x1 - 2, y2: -h - 2.5, stroke: '#ffffff', 'stroke-width': .7, opacity: .95 }, g);
        el('line', { x1: x0 + 2, y1: -h - .9, x2: x1 - 2, y2: -h - .9, stroke: '#8a949d', 'stroke-width': .5, opacity: .8 }, g);
        // cara delantera, aluminio anodizado satinado con su cepillado
        el('rect', { x: x0, y: -h, width: w, height: h, rx: 1.4, fill: 'url(#gPerfil)', stroke: '#6b7680', 'stroke-width': .6 }, g);
        el('rect', { x: x0, y: -h, width: w, height: h, rx: 1.4, fill: 'url(#pCepillo)' }, g);
        el('line', { x1: x0 + 1.5, y1: -h + .7, x2: x1 - 1.5, y2: -h + .7, stroke: '#ffffff', 'stroke-width': .9 }, g);
        // ranuras en T de arriba y de abajo (para sujetar accesorios)
        [E.r1, E.r2].forEach(q => {
            el('rect', { x: x0 + 1, y: q[0], width: w - 2, height: q[1] - q[0], fill: 'url(#gRanura)' }, g);
            el('line', { x1: x0 + 1, y1: q[0] + .25, x2: x1 - 1, y2: q[0] + .25, stroke: '#14191d', 'stroke-width': .5, opacity: .8 }, g);
            el('line', { x1: x0 + 1, y1: q[1] + .3, x2: x1 - 1, y2: q[1] + .3, stroke: '#ffffff', 'stroke-width': .55, opacity: .85 }, g);
        });
        el('line', { x1: x0 + 1.5, y1: -.9, x2: x1 - 1.5, y2: -.9, stroke: '#56616b', 'stroke-width': .7, opacity: .75 }, g);
        // escala impresa: lámina mate pegada entre las dos ranuras
        const xc0 = cinta0 * S - 5, xc1 = cinta1 * S + 5, et = E.top - .6, eb = E.bot + .4;
        el('rect', { x: xc0, y: et, width: xc1 - xc0, height: eb - et, fill: 'url(#gEscala)', stroke: '#b5bcc1', 'stroke-width': .35 }, g);
        el('line', { x1: xc0, y1: eb - .2, x2: xc1, y2: eb - .2, stroke: '#9aa3aa', 'stroke-width': .35, opacity: .8 }, g);
        const trazos = [[], [], [], []];   // mm, 5 mm, cm, 5 y 10 cm
        for (let v = cinta0; v <= cinta1; v++) {
            const x = (v * S).toFixed(2);
            if (v % 50 === 0) trazos[3].push(`M${x} ${E.top}v${v % 100 === 0 ? 9.5 : 7.2}`);
            else if (v % 10 === 0) trazos[2].push(`M${x} ${E.top}v5.2`);
            else if (v % 5 === 0) trazos[1].push(`M${x} ${E.top}v3.6`);
            else trazos[0].push(`M${x} ${E.top}v2.4`);
        }
        el('path', { d: trazos[0].join(''), stroke: '#2a2f33', 'stroke-width': .22, opacity: .55 }, g);
        el('path', { d: trazos[1].join(''), stroke: '#1d2125', 'stroke-width': .38 }, g);
        el('path', { d: trazos[2].join(''), stroke: '#15181b', 'stroke-width': .55 }, g);
        el('path', { d: trazos[3].join(''), stroke: '#111417', 'stroke-width': .85 }, g);
        el('line', { x1: cinta0 * S, y1: E.top, x2: cinta1 * S, y2: E.top, stroke: '#1d2125', 'stroke-width': .35 }, g);
        for (let v = 0; v <= cinta1; v += 100) {
            txt(g, v * S + (v === 0 ? 1.2 : 0), E.bot - 1.2, String(v / 10), { 'font-size': 15, 'font-weight': 600, fill: '#14171a', 'text-anchor': v === 0 ? 'start' : 'middle', 'letter-spacing': -.5 });
        }
        txt(g, 14, E.bot - 1.6, 'cm', { 'font-size': 8.5, 'font-weight': 600, fill: '#2a2f33' });
        // tapas de los extremos (plástico negro atornillado)
        [[x0 - 4.5, -1], [x1 + 4.5, 1]].forEach(([xe, s]) => {
            const xa = Math.min(xe, xe - s * 6);
            el('rect', { x: xa, y: -h - 4, width: 6, height: h + 5, rx: 1.8, fill: 'url(#gNegroH)', stroke: '#0a0c0e', 'stroke-width': .5 }, g);
            el('line', { x1: xa + 1.2, y1: -h - 3, x2: xa + 1.2, y2: 0, stroke: '#7d8790', 'stroke-width': .5, opacity: .6 }, g);
            K.tornillo(g, xa + 3, -h / 2, 1.5, 'cruz');
        });
        return g;
    };

    // ── Pata niveladora (no gira con el carril): (x, y) donde toca el perfil; alto en px ──
    K.pata = function (p, x, y, alto) {
        const g = K.g(p), yf = y + alto;
        // sombra de contacto en lo que pisa
        el('ellipse', { cx: x + 1.5, cy: yf, rx: 13, ry: 2.2, fill: '#1c2b38', opacity: .3, filter: 'url(#fS2)' }, g);
        // varilla roscada M6 con su rosca
        const yr0 = y + 6, yr1 = yf - 7;
        el('rect', { x: x - 2.4, y: yr0, width: 4.8, height: Math.max(1, yr1 - yr0), fill: 'url(#gCromo)', stroke: '#5c6770', 'stroke-width': .4 }, g);
        el('rect', { x: x - 2.4, y: yr0, width: 4.8, height: Math.max(1, yr1 - yr0), fill: 'url(#pRosca)' }, g);
        // escuadra de aluminio negro anodizado, atornillada a la ranura de abajo
        el('path', { d: `M${x - 13} ${y - 9} H${x + 13} V${y + 4.5} Q${x + 13} ${y + 6.5} ${x + 11} ${y + 6.5} H${x - 11} Q${x - 13} ${y + 6.5} ${x - 13} ${y + 4.5} Z`, fill: 'url(#gNegro)', stroke: '#090b0d', 'stroke-width': .5 }, g);
        el('line', { x1: x - 12, y1: y - 8.3, x2: x + 12, y2: y - 8.3, stroke: '#8a949c', 'stroke-width': .5, opacity: .7 }, g);
        K.tornillo(g, x - 8, y - 3.5, 1.7, 'allen');
        K.tornillo(g, x + 8, y - 3.5, 1.7, 'allen');
        // tuerca de bloqueo moleteada
        const yt = y + 7.5;
        el('rect', { x: x - 6.5, y: yt, width: 13, height: 4.6, rx: 1.2, fill: 'url(#gPomo)', stroke: '#0a0c0e', 'stroke-width': .4 }, g);
        el('rect', { x: x - 6.5, y: yt, width: 13, height: 4.6, rx: 1.2, fill: 'url(#pMoleteado)' }, g);
        // rótula y taco de goma
        el('ellipse', { cx: x, cy: yf - 6.2, rx: 3.4, ry: 2.2, fill: 'url(#gTornillo)', stroke: '#47515a', 'stroke-width': .35 }, g);
        el('path', { d: `M${x - 10} ${yf} Q${x - 10} ${yf - 4.6} ${x - 6} ${yf - 5} H${x + 6} Q${x + 10} ${yf - 4.6} ${x + 10} ${yf} Z`, fill: 'url(#gGomaV)', stroke: '#06080a', 'stroke-width': .45 }, g);
        el('path', { d: `M${x - 7} ${yf - 4.2} H${x + 5}`, stroke: '#6c757d', 'stroke-width': .6, opacity: .7, 'stroke-linecap': 'round' }, g);
        return g;
    };

    // ── Taco de madera de haya con su etiqueta ─────────────────
    K.taco = function (p, cx, alto, rotulo) {
        const g = K.g(p), w = 96, x = cx - w / 2, y = APOYO - alto;
        // sombra de contacto y sombra sobre la pared
        el('rect', { x: x + 6, y: y + 7, width: w, height: alto - 4, rx: 2, fill: '#1c2b38', opacity: .16, filter: 'url(#fS2)' }, g);
        el('ellipse', { cx, cy: APOYO, rx: w / 2 + 4, ry: 2.2, fill: '#1c2b38', opacity: .35, filter: 'url(#fS2)' }, g);
        el('rect', { x, y, width: w, height: alto, rx: 1.6, fill: 'url(#gHaya2)', stroke: '#8a5f33', 'stroke-width': .6 }, g);
        // veta: líneas largas onduladas y radios cortos de la haya (siempre iguales)
        let sem = 7;
        const azar = () => (sem = (sem * 9301 + 49297) % 233280) / 233280;
        const nV = Math.max(4, Math.round(alto / 3.2));
        for (let k = 0; k < nV; k++) {
            const yy = y + 2.2 + (k + .3 + azar() * .5) * (alto - 4) / nV, a1 = (azar() - .5) * 3, a2 = (azar() - .5) * 3;
            el('path', { d: `M${x + .8} ${yy.toFixed(1)} C${x + w * .3} ${(yy + a1).toFixed(1)} ${x + w * .62} ${(yy + a2).toFixed(1)} ${x + w - .8} ${(yy + a1 * .4).toFixed(1)}`, fill: 'none', stroke: azar() < .3 ? '#8f5e2c' : '#b07c44', 'stroke-width': (.35 + azar() * .55).toFixed(2), opacity: (.22 + azar() * .3).toFixed(2) }, g);
        }
        for (let k = 0; k < Math.round(w * alto / 160); k++) {
            const xx = x + 3 + azar() * (w - 6), yy = y + 2 + azar() * (alto - 4);
            el('line', { x1: xx.toFixed(1), y1: yy.toFixed(1), x2: (xx + 1.2 + azar() * 1.5).toFixed(1), y2: (yy + .2).toFixed(1), stroke: '#8a5427', 'stroke-width': .6, opacity: .35 }, g);
        }
        el('rect', { x, y, width: w, height: alto, rx: 1.6, fill: 'url(#gHayaL)' }, g);
        // chaflán de arriba con la luz
        el('line', { x1: x + 1.5, y1: y + .8, x2: x + w - 1.5, y2: y + .8, stroke: '#fff4de', 'stroke-width': 1.2 }, g);
        el('line', { x1: x + 1.5, y1: y + 2, x2: x + w - 1.5, y2: y + 2, stroke: '#a7763f', 'stroke-width': .5, opacity: .45 }, g);
        // etiqueta adhesiva, algo torcida
        const eh = Math.min(22, alto - 6), fs = eh >= 18 ? 16 : 13;
        if (eh >= 12) {
            const ew = Math.max(26, rotulo.length * 10 + 12), ey = y + (alto - eh) / 2;
            const e = K.g(g, { transform: `rotate(-2.2 ${cx} ${ey + eh / 2})` });
            el('rect', { x: cx - ew / 2 + .8, y: ey + 1.1, width: ew, height: eh, rx: 2, fill: '#3b2a14', opacity: .22 }, e);
            el('rect', { x: cx - ew / 2, y: ey, width: ew, height: eh, rx: 2, fill: '#fbf9f2', stroke: '#d8cfba', 'stroke-width': .5 }, e);
            el('path', { d: `M${cx + ew / 2 - 5} ${ey} L${cx + ew / 2} ${ey + 5} V${ey + 2} Q${cx + ew / 2} ${ey} ${cx + ew / 2 - 2} ${ey} Z`, fill: '#e4dcc7' }, e);
            txt(e, cx, ey + eh / 2 + fs * .36, rotulo, { 'font-size': fs, 'font-weight': 800, fill: '#18222c', 'text-anchor': 'middle' });
        }
        return g;
    };

    // ── Carrito de dinámica con bandera de 10 mm ───────────────
    // (0, 0): trasera del carrito, a la altura del riel. Largo 160 mm.
    // Chasis de plástico negro con las ruedas en sus pasos, tapa de aluminio
    // anodizado, portabanderas con tornillo de apriete e índice de metacrilato.
    K.CARRO = { largo: 160 * S, bandera: [80 * S, 90 * S], alto: 40 * S };
    K.carrito = function (p, o) {
        o = o || {};
        const g = K.g(p), L = K.CARRO.largo, yt = -K.CARRO.alto - 14, yc = -30, yb = -6, R = 12 * S;
        const ruedas = [25 * S, L - 25 * S];
        // sombra sobre la pared y sombra de contacto en el riel
        el('rect', { x: 7, y: yt + 9, width: L, height: -yt - 4, rx: 6, fill: '#1c2b38', opacity: .17, filter: 'url(#fS2)' }, g);
        ruedas.forEach(x => el('ellipse', { cx: x + 1, cy: .2, rx: 6, ry: 1.1, fill: '#0b0e11', opacity: .45 }, g));
        // vástagos y pesas ranuradas
        const pesas = o.pesas || 0;
        [24, L - 24].forEach((px, i) => {
            el('rect', { x: px - 1.5, y: yt - 20, width: 3, height: 20, fill: 'url(#gCromo)', stroke: '#5f6b75', 'stroke-width': .35 }, g);
            el('ellipse', { cx: px, cy: yt - 20, rx: 1.5, ry: .8, fill: '#eef2f4', stroke: '#6b7680', 'stroke-width': .3 }, g);
            if (pesas > i) K.pesa(g, px, yt);
            el('rect', { x: px - 3.2, y: yt - 2.2, width: 6.4, height: 2.4, rx: .5, fill: 'url(#gAluH)', stroke: '#56616b', 'stroke-width': .3 }, g);
        });
        // bandera: chapa negra mate metida en su portabanderas
        const b0 = K.CARRO.bandera[0], b1 = K.CARRO.bandera[1], hb = 36 * S;
        el('rect', { x: b0, y: yt - hb, width: b1 - b0, height: hb - 4, fill: 'url(#gBandera)', stroke: '#06080a', 'stroke-width': .4 }, g);
        el('line', { x1: b0 + .5, y1: yt - hb + .5, x2: b0 + .5, y2: yt - 5, stroke: '#7d8891', 'stroke-width': .45 }, g);
        el('line', { x1: b1 - .4, y1: yt - hb + .5, x2: b1 - .4, y2: yt - 5, stroke: '#a9b3bb', 'stroke-width': .45 }, g);
        el('line', { x1: b0 + .5, y1: yt - hb + .3, x2: b1 - .5, y2: yt - hb + .3, stroke: '#8c979f', 'stroke-width': .4 }, g);
        el('path', { d: `M${b0 - 6} ${yt} V${yt - 5.5} Q${b0 - 6} ${yt - 7} ${b0 - 4.5} ${yt - 7} H${b1 + 4.5} Q${b1 + 6} ${yt - 7} ${b1 + 6} ${yt - 5.5} V${yt} Z`, fill: 'url(#gAlu)', stroke: '#56616b', 'stroke-width': .45 }, g);
        el('rect', { x: b0 - 6, y: yt - 7, width: b1 - b0 + 12, height: 7, fill: 'url(#pCepillo)' }, g);
        el('rect', { x: b0 - .4, y: yt - 7.3, width: b1 - b0 + .8, height: 1.4, fill: '#20262b' }, g);
        el('rect', { x: b1 + 6, y: yt - 5.6, width: 4.2, height: 4, rx: 1.2, fill: 'url(#gPomo)', stroke: '#0a0c0e', 'stroke-width': .35 }, g);
        el('rect', { x: b1 + 6, y: yt - 5.6, width: 4.2, height: 4, rx: 1.2, fill: 'url(#pMoleteado)' }, g);
        // fondo oscuro de los pasos de rueda
        ruedas.forEach(x => el('path', { d: `M${x - R - 2.4} ${yb} A${R + 2.4} ${R + 2.4} 0 0 1 ${x + R + 2.4} ${yb} Z`, fill: '#07090b' }, g));
        // ruedas: neumático de goma, llanta de plástico gris y eje
        ruedas.forEach(x => {
            el('circle', { cx: x, cy: -R, r: R, fill: 'url(#gNeum)', stroke: '#050607', 'stroke-width': .45 }, g);
            el('circle', { cx: x, cy: -R, r: R - 1.6, fill: 'none', stroke: '#3c4349', 'stroke-width': .5 }, g);
            el('circle', { cx: x, cy: -R, r: R * .62, fill: 'url(#gLlanta)', stroke: '#59646e', 'stroke-width': .4 }, g);
            for (let k = 0; k < 5; k++) {
                const a = k * 2 * Math.PI / 5 - .3;
                el('circle', { cx: (x + Math.cos(a) * R * .4).toFixed(2), cy: (-R + Math.sin(a) * R * .4).toFixed(2), r: .9, fill: '#6f7a84', opacity: .8 }, g);
            }
            el('circle', { cx: x, cy: -R, r: 1.7, fill: 'url(#gTornillo)', stroke: '#3d464e', 'stroke-width': .3 }, g);
            el('path', { d: `M${x - R * .7} ${-R - R * .55} A${R * .9} ${R * .9} 0 0 1 ${x + R * .1} ${-R - R * .9}`, fill: 'none', stroke: '#fff', 'stroke-width': .6, opacity: .22 }, g);
        });
        // chasis de plástico negro con los pasos de rueda
        const [w1, w2] = ruedas, ra = R + 2.4;
        const chasis = `M5 ${yb} Q0 ${yb} 0 ${yb - 5} V${yc + 3} Q0 ${yc} 3 ${yc} H${L - 3} Q${L} ${yc} ${L} ${yc + 3} V${yb - 5} Q${L} ${yb} ${L - 5} ${yb}` +
            ` H${w2 + ra} A${ra} ${ra} 0 0 0 ${w2 - ra} ${yb} H${w1 + ra} A${ra} ${ra} 0 0 0 ${w1 - ra} ${yb} Z`;
        el('path', { d: chasis, fill: 'url(#gChasis)', stroke: '#050607', 'stroke-width': .6 }, g);
        el('path', { d: chasis, fill: 'url(#gAzulH)', opacity: .6 }, g);
        el('line', { x1: 3, y1: yc + 1.2, x2: L - 3, y2: yc + 1.2, stroke: '#6e7880', 'stroke-width': .6, opacity: .8 }, g);
        // panel rebajado con la etiqueta de la masa
        const px0 = w1 + ra + 6, px1 = w2 - ra - 6;
        el('rect', { x: px0, y: yc + 4.5, width: px1 - px0, height: yb - yc - 9, rx: 1.6, fill: '#121518', stroke: '#3a4147', 'stroke-width': .45 }, g);
        el('line', { x1: px0 + 1.5, y1: yb - 4.2, x2: px1 - 1.5, y2: yb - 4.2, stroke: '#4c555c', 'stroke-width': .45 }, g);
        if (o.rotulo) {
            const ew = 34, ex = (px0 + px1) / 2 + 6 - ew / 2, ey = yc + 6.2;
            el('rect', { x: ex, y: ey, width: ew, height: 10, rx: 1, fill: '#eef1f2', stroke: '#9aa3aa', 'stroke-width': .35 }, g);
            txt(g, ex + ew / 2, ey + 8, o.rotulo, { 'font-size': 8.5, 'font-weight': 700, fill: '#1b2229', 'text-anchor': 'middle' });
        }
        [[6.5, yc + 6], [L - 6.5, yc + 6]].forEach(([x, y]) => K.tornillo(g, x, y, 1.5, 'cruz'));
        // tapa de aluminio anodizado
        const tapa = `M2 ${yc} V${yt + 3.5} Q2 ${yt} 5.5 ${yt} H${L - 5.5} Q${L - 2} ${yt} ${L - 2} ${yt + 3.5} V${yc} Z`;
        el('path', { d: tapa, fill: 'url(#gAnod)', stroke: '#1a2f45', 'stroke-width': .55 }, g);
        el('path', { d: tapa, fill: 'url(#pCepillo)' }, g);
        el('path', { d: `M5 ${yt + .7} H${L - 5}`, stroke: '#dbe7f2', 'stroke-width': .9, 'stroke-linecap': 'round', opacity: .9 }, g);
        el('line', { x1: 2.5, y1: yc - .6, x2: L - 2.5, y2: yc - .6, stroke: '#162638', 'stroke-width': .6, opacity: .8 }, g);
        [[10, (yt + yc) / 2], [L - 10, (yt + yc) / 2]].forEach(([x, y]) => K.tornillo(g, x, y, 1.6, 'allen'));
        // placa de hierro trasera (la sujeta el electroimán) y parachoques de goma delantero
        el('rect', { x: -2.8, y: yt + 5, width: 3.6, height: yb - yt - 12, rx: .8, fill: 'url(#gNucleo)', stroke: '#3c454d', 'stroke-width': .45 }, g);
        el('circle', { cx: -1, cy: (yt + yb) / 2 - 3, r: .9, fill: '#3c454d' }, g);
        el('path', { d: `M${L - .5} ${yc - 6} H${L + 2} Q${L + 4.2} ${yc - 6} ${L + 4.2} ${yc - 3.5} V${yb - 9} Q${L + 4.2} ${yb - 6.5} ${L + 2} ${yb - 6.5} H${L - .5} Z`, fill: 'url(#gGomaV)', stroke: '#050607', 'stroke-width': .45 }, g);
        // índice: plaquita de metacrilato atornillada al chasis con una raya roja grabada
        const yi = K.RIEL - 5, ip0 = b1 - 5.5, ip1 = b1 + 2.5;
        el('path', { d: `M${ip0} ${yb - 7} H${ip1} V${yi + 1} Q${ip1} ${yi + 2.5} ${ip1 - 1.5} ${yi + 2.5} H${ip0 + 1.5} Q${ip0} ${yi + 2.5} ${ip0} ${yi + 1} Z`, fill: 'url(#gAcril)', stroke: '#8fb2c4', 'stroke-width': .45 }, g);
        el('line', { x1: ip0 + .6, y1: yb - 6, x2: ip0 + .6, y2: yi + 1, stroke: '#ffffff', 'stroke-width': .6, opacity: .85 }, g);
        el('line', { x1: b1, y1: yb + 1, x2: b1, y2: yi + 1.6, stroke: '#d0261b', 'stroke-width': .9 }, g);
        K.tornillo(g, b1 - 1.6, yb - 3.6, 1.3, 'cruz');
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

    // ── Tope del extremo bajo: escuadra de aluminio con amortiguador de goma ──
    K.tope = function (p, x) {
        const g = K.g(p), y0 = -K.RIEL;
        el('rect', { x: x + 9, y: y0 - 28, width: 4, height: 28 + K.PERFIL, rx: 1, fill: '#1c2b38', opacity: .15, filter: 'url(#fS2)' }, g);
        el('path', { d: `M${x + 4} ${y0 - 30} Q${x + 4} ${y0 - 32} ${x + 6} ${y0 - 32} H${x + 9} Q${x + 11} ${y0 - 32} ${x + 11} ${y0 - 30} V${-2} H${x + 4} Z`, fill: 'url(#gAlu)', stroke: '#5f6b75', 'stroke-width': .5 }, g);
        el('rect', { x: x + 4, y: y0 - 32, width: 7, height: 30 + K.RIEL, fill: 'url(#pCepillo)' }, g);
        el('line', { x1: x + 4.7, y1: y0 - 30, x2: x + 4.7, y2: -3, stroke: '#fff', 'stroke-width': .5, opacity: .8 }, g);
        // amortiguador: cilindro de goma con su tornillo
        el('rect', { x: x + .5, y: y0 - 25, width: 4, height: 14, rx: 1.2, fill: 'url(#gGomaV)', stroke: '#050607', 'stroke-width': .45 }, g);
        el('rect', { x: x - 1.8, y: y0 - 23.5, width: 3.2, height: 11, rx: 1.6, fill: 'url(#gGomaV)', stroke: '#050607', 'stroke-width': .45 }, g);
        el('line', { x1: x - 1, y1: y0 - 22, x2: x - 1, y2: y0 - 14, stroke: '#6a737a', 'stroke-width': .45, opacity: .7 }, g);
        K.tornillo(g, x + 7.5, -K.PERFIL / 2 + 1, 1.6, 'allen');
        K.tornillo(g, x + 7.5, y0 - 8, 1.4, 'allen');
        return g;
    };

    // ── Fotopuerta de horquilla: (0, 0) = el haz sobre la cara de abajo del perfil ──
    // Horquilla de plástico negro en U invertida: el carrito pasa entre los dos brazos.
    // Se ve el brazo delantero, sujeto a un carro que se aprieta en la ranura de arriba
    // del perfil; la ventanita de metacrilato con la raya roja marca dónde está el haz.
    K.FOTO_W = 30;
    K.fotopuerta = function (p, yHaz) {
        const g = K.g(p), w = K.FOTO_W, top = yHaz - 52, bot = -K.RIEL - 5, E = K.ESC;
        // sombra sobre la pared
        el('rect', { x: -w / 2 + 7, y: top + 9, width: w + 2, height: -top - 8, rx: 5, fill: '#1c2b38', opacity: .18, filter: 'url(#fS2)' }, g);
        // funda del cable (manguito de goma) arriba
        el('path', { d: `M-3.6 ${top} L-2.3 ${top - 7} H2.3 L3.6 ${top} Z`, fill: 'url(#gGomaV)', stroke: '#050607', 'stroke-width': .4 }, g);
        for (let k = 1; k < 4; k++) el('line', { x1: -3.3 + k * .3, y1: top - k * 1.7, x2: 3.3 - k * .3, y2: top - k * 1.7, stroke: '#4b535a', 'stroke-width': .4 }, g);
        // brazo delantero: plástico negro mate con el canto redondeado
        const cuerpo = `M${-w / 2} ${bot} V${top + 6} Q${-w / 2} ${top} ${-w / 2 + 6} ${top} H${w / 2 - 6} Q${w / 2} ${top} ${w / 2} ${top + 6} V${bot} Z`;
        el('path', { d: cuerpo, fill: 'url(#gNegroH)', stroke: '#07090b', 'stroke-width': .6 }, g);
        el('path', { d: `M${-w / 2 + 5} ${top + .8} H${w / 2 - 5}`, stroke: '#8f99a2', 'stroke-width': .8, 'stroke-linecap': 'round', opacity: .9 }, g);
        // reborde del moldeado
        el('rect', { x: -w / 2 + 2.4, y: top + 2.4, width: w - 4.8, height: bot - top - 4, rx: 4, fill: 'none', stroke: '#0b0e10', 'stroke-width': .6, opacity: .8 }, g);
        el('rect', { x: -w / 2 + 2.9, y: top + 2.9, width: w - 4.8, height: bot - top - 4, rx: 4, fill: 'none', stroke: '#5c656d', 'stroke-width': .35, opacity: .55 }, g);
        // piloto en su aro cromado: se enciende cuando algo corta el haz
        const yl = top + 9;
        el('circle', { cx: 0, cy: yl, r: 3.6, fill: 'url(#gTornillo)', stroke: '#2e353b', 'stroke-width': .35 }, g);
        el('circle', { cx: 0, cy: yl, r: 2.4, fill: '#4a0f0b', stroke: '#1b0705', 'stroke-width': .3 }, g);
        el('circle', { cx: -.7, cy: yl - .8, r: .8, fill: '#ff9d8f', opacity: .55 }, g);
        g._led = el('circle', { cx: 0, cy: yl, r: 8, fill: 'url(#gLedOn)', opacity: 0 }, g);
        // etiqueta plateada con el pictograma del haz
        const ey = top + 17, eh = 15;
        el('rect', { x: -w / 2 + 4.5, y: ey, width: w - 9, height: eh, rx: 1.2, fill: 'url(#gAlu)', stroke: '#6d7882', 'stroke-width': .35 }, g);
        el('rect', { x: -w / 2 + 4.5, y: ey, width: w - 9, height: eh, rx: 1.2, fill: 'url(#pCepillo)' }, g);
        el('rect', { x: -w / 2 + 6, y: ey + 2, width: 3.6, height: 5.4, rx: .5, fill: '#1c2227' }, g);
        el('path', { d: `M${-w / 2 + 10.4} ${ey + 4.7} H${w / 2 - 10.4}`, stroke: '#c9261b', 'stroke-width': .9, 'stroke-dasharray': '1.4 1' }, g);
        el('rect', { x: w / 2 - 9.6, y: ey + 2, width: 3.6, height: 5.4, rx: .5, fill: '#1c2227' }, g);
        el('path', { d: `M${-w / 2 + 6} ${ey + 10} H${w / 2 - 6} M${-w / 2 + 6} ${ey + 12.2} H${w / 2 - 12}`, stroke: '#2f373e', 'stroke-width': .7, opacity: .7 }, g);
        // marcas de la altura del haz en los dos cantos
        el('path', { d: `M${-w / 2} ${yHaz - 2.2} L${-w / 2 + 3.2} ${yHaz} L${-w / 2} ${yHaz + 2.2} Z M${w / 2} ${yHaz - 2.2} L${w / 2 - 3.2} ${yHaz} L${w / 2} ${yHaz + 2.2} Z`, fill: '#e9edf0' }, g);
        el('line', { x1: -w / 2 + 4, y1: yHaz, x2: w / 2 - 4, y2: yHaz, stroke: '#aab4bc', 'stroke-width': .45, opacity: .55 }, g);
        // tornillos de la carcasa
        [[-w / 2 + 5, bot - 8], [w / 2 - 5, bot - 8]].forEach(([x, y]) => K.tornillo(g, x, y, 1.4, 'cruz'));
        // carro de sujeción: bloque de aluminio negro que abraza el canto del perfil
        const cy0 = -K.RIEL - 6, cy1 = E.r1[1] + .8;
        el('path', { d: `M${-w / 2 - 5} ${cy1} V${cy0 + 2} Q${-w / 2 - 5} ${cy0} ${-w / 2 - 3} ${cy0} H${w / 2 + 3} Q${w / 2 + 5} ${cy0} ${w / 2 + 5} ${cy0 + 2} V${cy1} Z`, fill: 'url(#gNegro)', stroke: '#07090b', 'stroke-width': .5 }, g);
        el('line', { x1: -w / 2 - 4, y1: cy0 + .6, x2: w / 2 + 4, y2: cy0 + .6, stroke: '#9aa4ac', 'stroke-width': .5, opacity: .8 }, g);
        // ventanita de metacrilato con la raya roja del haz, sobre la escala
        const vb = E.bot + .2;
        el('rect', { x: -6.5, y: cy1 - .5, width: 13, height: vb - cy1 + .5, rx: 1, fill: 'url(#gAcril)', stroke: '#86a9bb', 'stroke-width': .45 }, g);
        el('line', { x1: -5.8, y1: cy1, x2: -5.8, y2: vb - .6, stroke: '#ffffff', 'stroke-width': .6, opacity: .85 }, g);
        el('line', { x1: 0, y1: cy1, x2: 0, y2: vb, stroke: '#d0261b', 'stroke-width': .9 }, g);
        // pomo de apriete, de frente
        K.pomoFrente(g, w / 2 + 9.5, (cy0 + cy1) / 2 + 1.5, 5.2);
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
        txt(g, x + w - 12, y + 16, i18n.num(0.1, 1) + ' ms', { 'font-size': 10, 'font-weight': 700, fill: '#3a4855', 'text-anchor': 'end' });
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
    // Número de siete segmentos con coma (punto en inglés): cifras = enteros + decimales
    function numero(p, q, v, ent, dec) {
        K.vaciar(p);
        const c = Math.min(Math.pow(10, ent + dec) - 1, Math.floor(v * Math.pow(10, dec) + 1e-6));
        const str = String(c).padStart(dec + 1, '0').padStart(ent + dec, ' ');
        let x = q.x;
        for (let i = 0; i < ent + dec; i++) {
            digito(p, x, q.y, q.w, q.h, str[i], q.w > 12 ? 3.4 : 2.4);
            x += q.w * 1.3;
            if (i === ent - 1) { const r = q.w > 12 ? 3.4 : 2.6; el('rect', { x: x - r * .5, y: q.y + q.h - r, width: r, height: r, rx: .7, fill: '#1a2420', opacity: .93 }, p); if (i18n.lang !== 'en') el('path', { d: `M${x + r * .5} ${q.y + q.h} l${-r * .75} ${r * 1.5}`, stroke: '#1a2420', 'stroke-width': r * .6, 'stroke-linecap': 'round', opacity: .93 }, p); x += r * 1.6; }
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

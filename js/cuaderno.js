'use strict';
// ============================================================
//  Guion de la práctica y cuaderno de laboratorio (nivel guiado)
//  El alumno escribe cada valor y la práctica lo comprueba como
//  lo haría un técnico que ha estado mirando: dónde estaba la
//  fotopuerta, si el tiempo es el de la salida o el de la
//  bandera, cuántas pesas llevaba el carrito y qué marcó el
//  contador en cada bajada.
// ============================================================

const PASOS = [
    ['Ver dónde sale el carrito', 'Todas las distancias se cuentan desde aquí. Lleva la lupa sobre el índice rojo del carrito, sujeto por el electroimán, y lee la escala en la vista ampliada.'],
    ['Fotopuerta a unos 20 cm: soltar tres veces', 'Arrastra la fotopuerta para que su haz quede entre 15 y 25 cm más abajo de la salida. Lee con la lupa dónde está su índice y apunta x, lo que recorre el carrito. Pulsa SOLTAR y apunta t; toca el carrito para subirlo y repite dos veces.'],
    ['Velocidad al pasar por la fotopuerta', 'Copia el Δt de la última bajada: lo que tarda la bandera (10,0 mm) en cruzar el haz. Con él, v = 0,0100 m / Δt.'],
    ['Cuatro posiciones más', 'Hasta 90 cm de la salida, bien repartidas. En cada una: x, t y Δt. La velocidad la calcula el cuaderno.'],
    ['¿Baja más deprisa con más masa?', 'Sin mover la fotopuerta de tu última fila, lleva las dos pesas de 100 g al carrito y suéltalo.'],
    ['Representar x frente a t² y trazar la recta', 'Abre la gráfica: mira primero x frente a t y pasa después a x frente a t².'],
    ['Calcular la aceleración', 'x = ½ · a · t², así que la pendiente de la recta es a / 2.'],
    ['La velocidad frente al tiempo', 'Abre la gráfica v frente a t y enciende las fotos cada 0,1 s (botón del mueble) para ver la última bajada.'],
    ['Reto: que tarde 1,500 s', 'Calcula con tu a qué x hace falta, pon ahí la fotopuerta y compruébalo. Quita antes las pesas.'],
];
const N_PASOS = PASOS.length;
const FILAS = ['r1', 'r2', 'r3', 'r4', 'r5'];

let CU = { tocado: {} };
function cuadernoNuevo() {
    CU = { txt: {}, uni: {}, val: {}, ok: {}, tec: null, fila: {}, resp: { media: null, masa: null, cero: null }, respOk: {},
        recta: { k: .2 }, rectaOk: false, vistoVT: false, tecGraf: null, modo: 'xt', terminado: false, guionAbierto: false, tocado: {}, huella: null };
    cerrarGrafica();
}

function pasoActual() {
    if (E.nivel !== 'guiada') return 0;
    const o = CU.ok;
    if (!o.x0) return 1;
    if (!(o.x_r1 && o.u1 && o.u2 && o.u3)) return 2;
    if (!(o.dt_r1 && o.v_r1 && CU.respOk.media)) return 3;
    if (!['r2', 'r3', 'r4', 'r5'].every(r => o['x_' + r] && o['t_' + r] && o['dt_' + r])) return 4;
    if (!(o.t_m && CU.respOk.masa)) return 5;
    if (!CU.rectaOk) return 6;
    if (!o.a) return 7;
    if (!(CU.vistoVT && CU.respOk.cero)) return 8;
    if (!(o.xr && o.t_reto)) return 9;
    return 10;
}

// ── Guion ──────────────────────────────────────────────────
function renderGuion() {
    if (E.nivel !== 'guiada') return;
    const a = pasoActual() - 1, completo = a >= N_PASOS;
    const sub = i => i === 5 && E.curso === 'bach' ? 'Abre la gráfica, pasa a x frente a t² y ajusta la recta por mínimos cuadrados.' : PASOS[i][1];
    const li = i => `<li class="ahora" aria-current="step"><i>${i + 1}</i><div><b>${i18n.t(PASOS[i][0])}</b><span>${i18n.t(sub(i))}</span></div></li>`;
    document.getElementById('lista-pasos').innerHTML = PASOS.map((p, i) => i < a
        ? `<li class="hecho"><i aria-hidden="true">✓</i><span class="sr-only">${i18n.t('Hecho:')} </span>${i18n.t(p[0])}</li>`
        : i === a ? li(i) : `<li><i>${i + 1}</i>${i18n.t(p[0])}</li>`).join('');
    const nota = document.getElementById('guion-paso');
    nota.textContent = completo ? '✓ ' + i18n.t('{n} de {n}', { n: N_PASOS }) : i18n.t('Paso {a} de {n}', { a: a + 1, n: N_PASOS });
    nota.classList.toggle('completo', completo);
    document.getElementById('guion-cab').setAttribute('aria-expanded', String(CU.guionAbierto));
    document.getElementById('guion-cuerpo').hidden = !CU.guionAbierto;
    const plegado = document.getElementById('guion-plegado');
    plegado.hidden = CU.guionAbierto || completo;
    plegado.innerHTML = completo ? '' : li(a);
}

// ── Leer lo que escribe el alumno ──────────────────────────
function leerNumero(texto) {
    const m = /^(-?\d+(?:[.,]\d+)?)$/.exec(String(texto || '').trim().replace('−', '-').replace(/['’´]/g, ',').replace(/\s+/g, ''));
    if (!m) return null;
    const num = m[1].replace(',', '.');
    return { x: parseFloat(num), dec: num.includes('.') ? num.split('.')[1].length : 0 };
}
function unidad(texto) {
    return String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s·*.×()]/g, '').replace(/[−⁻]/g, '-').replace(/²/g, '2').replace(/¹/g, '1').replace('^', '')
        .replace(/centimet(?:ro|re|er)s?|cms/g, 'cm').replace(/mill?imet(?:ro|re|er)s?|mms/g, 'mm').replace(/met(?:ro|re|er)s?|mts?/g, 'm').replace(/segundos?|segons?|seconds?|segs?|secs?|sg/g, 's').replace(/^m\/seg$/, 'm/s');
}
// «10,0 cm» escrito entero en la casilla del número: se separa (si la unidad es la de la columna, o la casilla de la unidad está vacía)
function separarUnidad(id, conUnidad) {
    const t = String(CU.txt[id] || '').trim(), m = /^(-?[\d.,'’´]+)\s*([a-zA-Zµ/²·⁻¹\-^ 0-9]*[a-zA-Z²][a-zA-Z/²·⁻¹\-^ 0-9]*)$/.exec(t);
    if (!m || !leerNumero(m[1])) return;
    const u = unidad(m[2]);
    if (conUnidad) { if (!String(CU.uni[id] || '').trim() || unidad(CU.uni[id]) === u) { CU.txt[id] = m[1]; CU.uni[id] = m[2].trim(); } }
    else if (u === (id.startsWith('x_') || id === 'xr' ? 'cm' : 's')) CU.txt[id] = m[1];
}
const U_A = ['m/s2', 'ms-2', 'm/s/s'];
const n1 = v => i18n.num(v, 1), n2 = v => i18n.num(v, 2), n3 = v => i18n.num(v, 3), n4 = v => i18n.num(v, 4);
const ms = v => i18n.num(v * 1000, 1);
// Lo que vale cada fila (x en m, t y Δt en s, v en m/s)
function datoFila(r) {
    const o = CU.ok, v = CU.val;
    if (r === 'r1') { if (!(o.x_r1 && o.u1 && o.u2 && o.u3)) return null; return { x: v.x_r1 / 1000, t: (v.u1 + v.u2 + v.u3) / 3, dt: o.dt_r1 ? v.dt_r1 : null, r }; }
    if (!(o['x_' + r] && o['t_' + r])) return null;
    return { x: v['x_' + r] / 1000, t: v['t_' + r], dt: o['dt_' + r] ? v['dt_' + r] : null, r };
}
const vDe = d => d && d.dt ? (BANDERA / 1000) / d.dt : null;

// Comprueba x (mm) contra la fotopuerta montada
function revisarX(mm, dec) {
    const T = (s, v) => i18n.t(s, v), real = E.gate - X_SALIDA;
    if (enMarcha()) return T('Espera a que el carrito se pare.');
    if (Math.abs(mm - E.gate) <= 1) return T('Has apuntado dónde está la fotopuerta ({g} cm). x es lo que recorre el carrito: desde la salida (10,0 cm) hasta el haz.', { g: n1(E.gate / 10) });
    if (Math.abs(mm - (E.gate - R_SALIDA)) <= 1) return T('Restas 1,0 cm, que es donde está la trasera del carrito. La salida la marca el índice rojo, el borde de la bandera: 10,0 cm.');
    if (Math.abs(mm - real) > 0.8) return T('No coincide con donde está la fotopuerta. Lleva la lupa a su índice rojo, lee la escala y réstale la salida.');
    if (dec === 0) return T('Faltan cifras: la escala da milímetros. Escribe también la décima de centímetro.');
    if (dec > 1) return T('Sobran cifras: con esta escala no se aprecia menos de un milímetro.');
    return '';
}
// Busca en lo que ha medido el contador la medida que el alumno apunta (campo: 'vt' o 'vdt')
function buscarMedida(x, campo) {
    for (let i = E.medidas.length - 1; i >= 0; i--) { const m = E.medidas[i]; if (!m[campo === 'vt' ? 'usado' : 'usadoDt'] && Math.abs(m[campo] - x) < 0.00005) return m; }
    return null;
}
function revisarTiempo(m, x, e, campo, o) {
    const T = (s, v) => i18n.t(s, v), ult = E.medidas[E.medidas.length - 1];
    if (!m) {
        if (E.cont.marcha) return T('El carrito todavía no ha llegado a la fotopuerta.');
        if (!ult) return T('Ese tiempo no ha salido del contador. Pulsa SOLTAR y apunta lo que marca.');
        const otro = campo === 'vt' ? 'vdt' : 'vt', igual = v => Math.abs(v - x) < 0.00005;
        if (E.medidas.some(q => q[campo === 'vt' ? 'usado' : 'usadoDt'] && igual(q[campo]))) return T('Ese tiempo ya lo tienes apuntado. Cada casilla es una bajada nueva: sube el carrito al electroimán y suéltalo otra vez.');
        if (E.medidas.some(q => Math.abs(q[campo] * 1000 - x) < 0.05)) return T('Eso son milisegundos, y la tabla va en segundos: escribe {v}.', { v: n4(x / 1000) });
        if (E.medidas.some(q => Math.abs(q[otro] - x) < 0.00005)) return T(campo === 'vt' ? 'Ese es Δt, lo que tarda la bandera en cruzar el haz. Aquí va t, el tiempo desde la salida.' : 'Ese es t, el tiempo desde la salida. Aquí va Δt, lo que tarda la bandera en cruzar el haz.');
        if (Math.abs(ult[campo] - x) < 0.01 || e.dec !== 4) return T('Copia el tiempo del contador con sus cuatro decimales: marca {v} s.', { v: n4(ult[campo]) });
        return T('Ese tiempo no es el de tu última bajada: el contador marca {v} s.', { v: n4(ult[campo]) });
    }
    if (Math.abs(m.gate - o.gate) > 0.6) return T('Esa bajada se midió con la fotopuerta en otro sitio. Vuelve a ponerla donde apuntaste x ({g} cm en la escala) o apunta otra x.', { g: n1(o.gate / 10) });
    if (m.pesas !== o.pesas) return T(o.pesas ? 'En esa bajada el carrito no llevaba las dos pesas.' : 'En esa bajada el carrito llevaba pesas. En esta parte va sin ellas.');
    return '';
}

let pintando = false;
function comprobar(id) {
    const texto = (CU.txt[id] || '').trim();
    if (pintando || !texto || CU.ok[id]) return;
    const T = (s, v) => i18n.t(s, v);
    const bien = msg => { CU.ok[id] = true; CU.tec = { tipo: 'bien', msg }; };
    const revisa = msg => { CU.ok[id] = false; CU.tec = { tipo: 'revisa', msg }; };
    const hecho = () => { renderGuion(); renderCuaderno(true); if (CU.tec) anunciar((CU.tec.tipo === 'bien' ? '' : T('Revisa:') + ' ') + CU.tec.msg); };
    const conUnidad = ['x0', 'v_r1', 'a', 'xr'].includes(id);
    separarUnidad(id, conUnidad);
    const e = leerNumero(CU.txt[id]), u = unidad(CU.uni[id]);
    CU.huella = null;
    if (!e) { revisa(T(conUnidad ? 'En la primera casilla escribe solo el número, por ejemplo {ej}. La unidad va en la casilla de al lado.' : 'Escribe solo el número, por ejemplo {ej}. La unidad ya está en la cabecera de la tabla.', { ej: n1(21.5) })); return hecho(); }
    if (conUnidad && !u) { revisa(T('Falta la unidad: un número sin unidad no dice qué has medido. Escríbela en la casilla de al lado.')); return hecho(); }
    const x = e.x;

    if (id === 'x0') {
        const f = { cm: 10, mm: 1, m: 1000 }[u];
        if (!f) { revisa(T('Mira la unidad: una posición en la escala se mide en centímetros (cm), milímetros (mm) o metros (m).')); return hecho(); }
        const mm = x * f, dec = e.dec - (f === 1 ? -1 : f === 1000 ? 2 : 0);
        if (E.c.est !== 'iman') revisa(T('Para ver dónde sale, el carrito tiene que estar sujeto por el electroimán: tócalo para subirlo.'));
        else if (Math.abs(mm - R_SALIDA) <= 1) revisa(T('Esa es la trasera del carrito. La salida la marca el índice rojo, que baja desde el borde delantero de la bandera: ese borde es el que corta el haz.'));
        else if (Math.abs(mm - X_SALIDA) > 0.8 && ['cm', 'mm', 'm'].some(k => k !== u && Math.abs(x * { cm: 10, mm: 1, m: 1000 }[k] - X_SALIDA) <= 0.8)) revisa(T('El número está bien leído, pero no en esa unidad: {x} {u} no es donde sale el carrito. Mira en qué unidad está numerada la escala.', { x: texto, u: CU.uni[id].trim() }));
        else if (Math.abs(mm - X_SALIDA) > 0.8) revisa(T('No coincide. Lleva la lupa hasta el índice rojo del carrito y lee la escala en la vista ampliada.'));
        else if (dec === 0) revisa(T('Faltan cifras: la escala da milímetros. Escribe también la décima de centímetro.'));
        else if (dec > 1) revisa(T('Sobran cifras: con esta escala no se aprecia menos de un milímetro.'));
        else bien(T('Bien: la bandera sale de 10,0 cm. A partir de aquí, x es lo que recorre desde ese punto.'));
    } else if (id.startsWith('x_r')) {
        const r = id.slice(2), mm = x * 10, pega = revisarX(mm, e.dec), real = E.gate - X_SALIDA;
        const otras = FILAS.filter(q => q !== r && CU.ok['x_' + q]).map(q => CU.val['x_' + q]);
        if (pega) revisa(pega);
        else if (r === 'r1' && (real < 150 || real > 250)) revisa(T('Bien leído, pero para empezar deja la fotopuerta a unos 20 cm de la salida: entre 15 y 25 cm.'));
        else if (real > 900) revisa(T('Bien leído, pero tan abajo el carrito choca con el tope antes de que la bandera salga del haz. Déjala a menos de 90 cm de la salida.'));
        else if (otras.some(q => Math.abs(q - real) < 100)) revisa(T('Bien leído, pero se parece mucho a una x que ya tienes. Sepárala al menos 10 cm.'));
        else if (otras.length === 4 && Math.max(real, ...otras) - Math.min(real, ...otras) < 550) revisa(T('Bien leído, pero tus posiciones están muy juntas. Para que la gráfica diga algo, esta tiene que ir mucho más lejos.'));
        else { CU.val[id] = real; CU.val['gate_' + r] = E.gate; bien(T(r === 'r1' ? 'x apuntada. Ahora pulsa SOLTAR y apunta t.' : 'x apuntada. Ahora suelta el carrito y apunta t y Δt.')); }
    } else if (['u1', 'u2', 'u3'].includes(id) || id.startsWith('t_r') || id === 't_m' || id === 't_reto') {
        const fila = id === 't_m' ? 'r5' : id === 't_reto' ? 'reto' : id.startsWith('t_r') ? id.slice(2) : 'r1';
        const o = { gate: id === 't_reto' ? E.gate : CU.val['gate_' + fila], pesas: id === 't_m' ? 2 : 0 };
        const m = buscarMedida(x, 'vt'), pega = revisarTiempo(m, x, e, 'vt', o);
        if (m && !pega) CU.huella = { m };
        if (pega) revisa(pega);
        else if (id === 't_reto') {
            const quiere = X_SALIDA + CU.val.xr * 1000;
            if (Math.abs(m.gate - quiere) > 1.5) revisa(T('Para comprobar tu cálculo, el haz tiene que estar en {g} cm de la escala: tu x más los 10,0 cm de la salida.', { g: n1(quiere / 10) }));
            else {
                m.usado = true; CU.val.t_reto = m.vt; CU.clavado = Math.abs(m.vt - T_RETO) < 0.015;
                bien(T(CU.clavado ? '¡Clavado! Tardó {t} s: has predicho dónde estará el carrito a 1,500 s solo con tu a.' : 'Tardó {t} s, {d} s {q} de lo previsto. Repasa tu a o lo bien que has colocado la fotopuerta.', { t: n4(m.vt), d: n3(Math.abs(m.vt - T_RETO)), q: T(m.vt > T_RETO ? 'más' : 'menos') }));
            }
        } else {
            m.usado = true; CU.val[id] = m.vt; CU.fila[id] = m;
            if (['u1', 'u2', 'u3'].includes(id)) {
                const v = ['u1', 'u2', 'u3'].filter(k => CU.ok[k] || k === id).map(k => CU.val[k]);
                if (v.length < 3) bien(T('Apuntado. Toca el carrito para subirlo al electroimán y suéltalo otra vez sin mover la fotopuerta.'));
                else { const lo = Math.min(...v), hi = Math.max(...v); bien(T('Tus tres tiempos van de {a} a {b} s: se llevan {d} ms. La fotopuerta no tiene dedo; lo que baila es lo que tarda el electroimán en soltar el carrito. El cuaderno usa la media.', { a: n4(lo), b: n4(hi), d: ms(hi - lo) })); }
            } else if (id === 't_m') {
                const d = m.vt - CU.val.t_r5;
                bien(T('Apuntado: {t} s con 450 g, frente a {s} s con 250 g.', { t: n4(m.vt), s: n4(CU.val.t_r5) }) + (Math.abs(d) < 0.0002 ? '' : ' ' + T('{d} ms de diferencia.', { d: ms(Math.abs(d)) })));
            } else bien(T('Apuntado. Ahora copia Δt.'));
        }
    } else if (id.startsWith('dt_r')) {
        const r = id.slice(3);
        const m = buscarMedida(x, 'vdt'), pega = revisarTiempo(m, x, e, 'vdt', { gate: CU.val['gate_' + r], pesas: 0 });
        if (m && !pega) CU.huella = { m };
        if (pega) revisa(pega);
        else if (r === 'r1' && !['u1', 'u2', 'u3'].some(k => CU.fila[k] === m)) revisa(T('Copia el Δt de una de tus tres bajadas: la última que hiciste marca {v} s.', { v: n4(CU.fila.u3.vdt) }));
        else if (r !== 'r1' && CU.fila['t_' + r] && CU.fila['t_' + r] !== m) revisa(T('Ese Δt es de otra bajada. Copia el de la misma bajada que t: {v} s.', { v: n4(CU.fila['t_' + r].vdt) }));
        else {
            m.usadoDt = true; CU.val[id] = m.vdt;
            bien(r === 'r1' ? T('Δt = {d} s: la bandera tardó {m} milésimas en cruzar el haz. Calcula v.', { d: n4(m.vdt), m: ms(m.vdt) })
                : T('Apuntado: v = {v} m/s.', { v: n3((BANDERA / 1000) / m.vdt) }));
        }
    } else if (id === 'v_r1') {
        const f = { 'm/s': 1, 'cm/s': .01, 'ms-1': 1 }[u], dt = CU.val.dt_r1, v0 = (BANDERA / 1000) / dt, d = datoFila('r1');
        if (!f) revisa(T(u === 'km/h' ? 'Aquí la velocidad va en metros por segundo (m/s): la bandera se mide en metros y Δt en segundos.' : 'Mira la unidad: una velocidad se mide en m/s.'));
        else {
            const v = x * f;
            if (Math.abs(x - BANDERA / dt) / (BANDERA / dt) < .01) revisa(T('Pasa la bandera a metros: 10,0 mm = 0,0100 m.'));
            else if (Math.abs(v - d.x / d.t) / (d.x / d.t) < .02) revisa(T('Eso es x / t. La velocidad al pasar por la fotopuerta sale de la bandera: v = 0,0100 m / Δt.'));
            else if (e.dec < Math.max(0, 2 - Math.floor(Math.log10(v0 / f))) && Math.abs(v - v0) / v0 < .13) revisa(T('Faltan cifras: escribe la velocidad con tres cifras, como {v} m/s.', { v: n3(v0) }));
            else if (Math.abs(v - v0) / v0 > .006) revisa(T('Repasa la cuenta: v = 0,0100 m / {d} s.', { d: n4(dt) }));
            else if (e.dec < (f === 1 ? 2 : 0)) revisa(T('Faltan cifras: escribe la velocidad con tres cifras, como {v} m/s.', { v: n3(v0) }));
            else { CU.val.v_r1 = v0; bien(T('v = {v} m/s al pasar por la fotopuerta.', { v: n3(v0) })); }
        }
    } else if (id === 'a') {
        const k = CU.val.k, a0 = 2 * k;
        if (!U_A.includes(u)) revisa(T(u === 'm/s' ? 'Eso son unidades de velocidad. La aceleración se mide en m/s².' : 'Mira la unidad: la aceleración se mide en m/s².'));
        else if (Math.abs(x - k) / k < .015) revisa(T('Esa es la pendiente. Como x = ½ · a · t², la pendiente es a / 2: a = 2 · pendiente.'));
        else if (Math.abs(x - k / 2) / k < .015) revisa(T('Al revés: la pendiente es a / 2, así que a = 2 · pendiente.'));
        else if (Math.abs(x - a0) / a0 > .012) revisa(T('Repasa la cuenta: a = 2 · {k} m/s².', { k: n3(k) }));
        else if (e.dec < 2) revisa(T('Faltan cifras: tu pendiente tiene tres. Escribe a con tres cifras.'));
        else if (e.dec > 4) revisa(T('Sobran cifras: tu pendiente solo tiene tres o cuatro cifras fiables.'));
        else { CU.val.a = x; bien(T('a = {a} m/s²: cada segundo, el carrito va {a} m/s más deprisa.', { a: i18n.num(x, e.dec) })); }
    } else if (id === 'xr') {
        const f = { cm: .01, m: 1, mm: .001 }[u], esp = .5 * CU.val.a * T_RETO * T_RETO;
        if (!f) revisa(T('Mira la unidad: una distancia se mide en metros (m) o centímetros (cm).'));
        else {
            const m = x * f;
            if (Math.abs(m - CU.val.a * T_RETO * T_RETO) / esp < .01) revisa(T('Te sobra el doble: x = ½ · a · t².'));
            else if (Math.abs(m - esp) / esp > .006) revisa(T('Repasa la cuenta: x = ½ · {a} · 1,500².', { a: i18n.num(CU.val.a, 3) }));
            else if (esp * 1000 > 900) revisa(T('Con tu a, el carrito llegaría al tope antes de 1,500 s.'));
            else { CU.val.xr = esp; bien(T('x = {x} cm. Ahora pon el haz de la fotopuerta en {g} cm de la escala (tu x más la salida), sube el carrito sin pesas y suéltalo.', { x: n1(esp * 100), g: n1(esp * 100 + 10) })); }
        }
    }
    return hecho();
}

// ── Preguntas de conclusión ────────────────────────────────
function opcionesMedia() {
    const T = (s, v) => i18n.t(s, v), d = datoFila('r1'), v = CU.val.v_r1, m = d.x / d.t;
    const datos = T('Al pasar por la fotopuerta iba a {v} m/s; x / t = {m} m/s.', { v: n3(v), m: n3(m) });
    return [
        { txt: T('La fotopuerta mide mal: tendrían que salir iguales.'), exp: datos + ' ' + T('Las dos cuentas están bien. x / t es la velocidad media de todo el viaje; la fotopuerta da la que lleva en ese punto, que es otra cosa.') },
        { txt: T('x / t es la media desde la salida; como salió de 0 y fue acelerando, en la fotopuerta ya va más deprisa.'), ok: true, exp: datos + ' ' + T('Una es {q} veces la otra. En un MRUA que sale del reposo, la velocidad media es la mitad de la final: x / t = v / 2.', { q: n2(v / m) }) },
        { txt: T('El carrito frena al llegar a la fotopuerta.'), exp: datos + ' ' + T('Nada lo frena: la fotopuerta es un haz de luz. Si frenara, v saldría menor que x / t, y sale mayor.') },
    ];
}
function opcionesMasa() {
    const T = (s, v) => i18n.t(s, v), a = CU.val.t_r5, b = CU.val.t_m, d = Math.abs(b - a);
    const datos = T('Con 250 g tardó {a} s y con 450 g, {b} s: {d} ms de diferencia, un {p} %.', { a: n4(a), b: n4(b), d: ms(d), p: i18n.num(d / a * 100, 2) });
    return [
        { txt: T('Sí: pesa casi el doble, así que baja bastante más deprisa.'), exp: datos + ' ' + T('Con casi el doble de masa, el tiempo cambia en milésimas.') },
        { txt: T('No, al revés: con más masa tarda más, porque cuesta más moverlo.'), exp: datos + ' ' + T('Cuesta más moverlo, sí, pero la Tierra también tira más de él.') },
        { txt: T('Tarda prácticamente lo mismo: la diferencia es de milésimas.'), ok: true, exp: datos + ' ' + T('La Tierra tira más del carrito con pesas, pero también cuesta más ponerlo en marcha: las dos cosas se compensan. Lo poco que queda es de las ruedas, que también tienen que girar.') },
    ];
}
function opcionesCero() {
    const T = (s, v) => i18n.t(s, v), a = CU.val.a;
    return [
        { txt: T('Cero: si no se mueve, no acelera.'), exp: T('Si a fuera 0 en ese instante, el carrito seguiría quieto. Mira las fotos: los primeros huecos son diminutos, pero cada uno ya es mayor que el anterior.') },
        { txt: T('La misma que en todo el viaje: {a} m/s².', { a: i18n.num(a, 3) }), ok: true, exp: T('La recta v–t tiene la misma pendiente desde t = 0. v = 0 dice cuánta velocidad tiene, no cómo cambia. En las fotos, cada hueco crece lo mismo desde la primera décima.') },
        { txt: T('La máxima, porque al principio es cuando arranca.'), exp: T('La recta v–t no se curva: tiene la misma pendiente al principio y al final. En un MRUA la aceleración no cambia.') },
    ];
}
function elegirRespuesta(cual, k) {
    if (CU.respOk[cual]) return;
    CU.resp[cual] = k;
    const o = ({ media: opcionesMedia, masa: opcionesMasa, cero: opcionesCero })[cual]()[k];
    if (o.ok) CU.respOk[cual] = true;
    CU.tec = null; CU.huella = null;
    renderGuion(); renderCuaderno(true);
    anunciar(o.exp);
}

// ── Gráficas ───────────────────────────────────────────────
function puntos() { return FILAS.map(datoFila).filter(Boolean); }
function pendienteOrigen(ps, fx, fy) { let a = 0, b = 0; ps.forEach(p => { a += fx(p) * fy(p); b += fx(p) * fx(p); }); return a / b; }
function minimosCuadrados(ps, fx, fy) {
    const n = ps.length, X = ps.map(fx), Y = ps.map(fy), sx = X.reduce((s, v) => s + v, 0), sy = Y.reduce((s, v) => s + v, 0);
    const sxx = X.reduce((s, v) => s + v * v, 0), sxy = X.reduce((s, v, i) => s + v * Y[i], 0), d = n * sxx - sx * sx;
    const a = (n * sxy - sx * sy) / d, b = (sy - a * sx) / n;
    const s2 = X.reduce((s, v, i) => s + Math.pow(Y[i] - a * v - b, 2), 0) / Math.max(1, n - 2);
    return { a, b, ua: Math.sqrt(s2 * n / d), ub: Math.sqrt(s2 * sxx / d) };
}
const T2 = p => p.t * p.t, XX = p => p.x;
const tV = p => E.curso === 'bach' ? p.t + p.dt / 2 : p.t;
function dudaA() {
    const ps = puntos();
    if (E.curso === 'bach') { const m = minimosCuadrados(ps, T2, XX); return Math.max(m.ua / m.a, 0.002); }
    const k = CU.val.k, s = Math.sqrt(ps.reduce((q, p) => q + Math.pow(p.x - k * T2(p), 2), 0) / (ps.length - 1) / ps.reduce((q, p) => q + T2(p) * T2(p), 0));
    return Math.max(s / k, 0.003);
}
const GR = { w: 796, h: 446, x0: 70, x1: 770, y0: 392, y1: 26 };
const EJES = {
    xt: { xmax: 2.5, xpaso: .5, xdec: 1, xrot: 't (s)', ymax: 1, ypaso: .2, ydec: 1, yrot: 'x (m)' },
    xt2: { xmax: 6, xpaso: 1, xdec: 0, xrot: 't² (s²)', ymax: 1, ypaso: .2, ydec: 1, yrot: 'x (m)' },
    vt: { xmax: 2.5, xpaso: .5, xdec: 1, xrot: 't (s)', ymax: 1.4, ypaso: .2, ydec: 1, yrot: 'v (m/s)' },
};
function dibujarEjes(s, R, eje, grande) {
    const el = K.el, X = v => R.x0 + (R.x1 - R.x0) * v / eje.xmax, Y = v => R.y0 - (R.y0 - R.y1) * v / eje.ymax;
    el('rect', { x: R.x0, y: R.y1, width: R.x1 - R.x0, height: R.y0 - R.y1, fill: '#fffdf8', stroke: '#b9a58f' }, s);
    if (grande) {   // papel milimetrado
        const nx = Math.round(eje.xmax / eje.xpaso) * 5, ny = Math.round(eje.ymax / eje.ypaso) * 5;
        for (let i = 1; i < nx; i++) if (i % 5) el('line', { x1: X(i * eje.xpaso / 5), y1: R.y1, x2: X(i * eje.xpaso / 5), y2: R.y0, stroke: '#e9d8c6', 'stroke-width': .6 }, s);
        for (let j = 1; j < ny; j++) if (j % 5) el('line', { x1: R.x0, y1: Y(j * eje.ypaso / 5), x2: R.x1, y2: Y(j * eje.ypaso / 5), stroke: '#e9d8c6', 'stroke-width': .6 }, s);
    }
    const f = grande ? 15 : 13;
    for (let v = 0; v <= eje.xmax + 1e-9; v += eje.xpaso) {
        const x = X(v);
        el('line', { x1: x, y1: R.y1, x2: x, y2: R.y0, stroke: '#d3bca3', 'stroke-width': 1 }, s);
        K.txt(s, x, R.y0 + f + 4, i18n.num(v, eje.xdec), { 'font-size': f, 'text-anchor': 'middle', fill: '#14202b' });
    }
    for (let v = 0; v <= eje.ymax + 1e-9; v += eje.ypaso) {
        const y = Y(v);
        el('line', { x1: R.x0, y1: y, x2: R.x1, y2: y, stroke: '#d3bca3', 'stroke-width': 1 }, s);
        K.txt(s, R.x0 - 7, y + 5, i18n.num(v, eje.ydec), { 'font-size': f, 'text-anchor': 'end', fill: '#14202b' });
    }
    if (grande) {
        K.txt(s, (R.x0 + R.x1) / 2, R.h - 6, eje.xrot, { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 650, fill: '#14202b' });
        K.txt(s, 18, (R.y0 + R.y1) / 2, eje.yrot, { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 650, fill: '#14202b', transform: `rotate(-90 18 ${(R.y0 + R.y1) / 2})` });
    }
    return { X, Y };
}
function cruz(s, x, y, r, color) { K.el('path', { d: `M${x - r} ${y - r} L${x + r} ${y + r} M${x - r} ${y + r} L${x + r} ${y - r}`, stroke: color || '#14305c', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, s); }
function dibujarMini(s) {
    K.vaciar(s);
    const R = { w: 360, h: 118, x0: 34, x1: 344, y0: 96, y1: 6 }, eje = EJES.xt2, A = dibujarEjes(s, R, eje, false);
    if (CU.rectaOk) { const b = E.curso === 'bach' ? minimosCuadrados(puntos(), T2, XX).b : 0, xm = Math.min(eje.xmax, (eje.ymax - b) / CU.val.k); K.el('line', { x1: A.X(0), y1: A.Y(b), x2: A.X(xm), y2: A.Y(b + CU.val.k * xm), stroke: '#005a80', 'stroke-width': 2 }, s); }
    puntos().forEach(p => cruz(s, A.X(T2(p)), A.Y(p.x), 4));
    s.setAttribute('aria-label', i18n.t('Gráfica de x frente a t² con {n} puntos', { n: puntos().length }));
}
let grafG = null;
function abrirGrafica(modo) {
    if (E.nivel !== 'guiada') return;
    E.bloqueado = true;
    document.getElementById('velo').hidden = false; document.getElementById('sobre').hidden = false;
    CU.modo = modo || (CU.rectaOk ? (pasoActual() >= 8 ? 'vt' : 'xt2') : 'xt');
    dibujarGrafica();
    document.getElementById('sobre-cerrar').focus();
}
function cerrarGrafica() {
    const s = document.getElementById('sobre'); if (!s || s.hidden) { E.bloqueado = false; return; }
    s.hidden = true; document.getElementById('velo').hidden = true; E.bloqueado = false; previo = performance.now();
    renderGuion(); renderCuaderno();
}
function dibujarGrafica() {
    const s = document.getElementById('graf'), T = (t, v) => i18n.t(t, v), ps = puntos(), bach = E.curso === 'bach', modo = CU.modo;
    K.vaciar(s);
    const botones = document.querySelectorAll('#graf-modo button');
    botones.forEach(b => { b.setAttribute('aria-pressed', b.dataset.modo === modo); b.hidden = b.dataset.modo === 'vt' && !CU.ok.a; });
    const eje = EJES[modo], A = dibujarEjes(s, GR, eje, true);
    grafG = { A, eje };
    const fijar = document.getElementById('graf-fijar'), pie = document.getElementById('graf-texto');
    let texto = '';
    fijar.hidden = true;
    if (modo === 'xt') {
        const u = ps.reduce((a, b) => b.x > a.x ? b : a, ps[0]), c = ps.reduce((a, b) => b.x < a.x ? b : a, ps[0]);
        K.el('line', { x1: A.X(0), y1: A.Y(0), x2: A.X(u.t), y2: A.Y(u.x), stroke: '#8796a3', 'stroke-width': 1.6, 'stroke-dasharray': '7 6' }, s);
        // la curva que siguen los puntos
        const k0 = pendienteOrigen(ps, T2, XX); let d = '';
        for (let t = 0; t <= Math.min(eje.xmax, Math.sqrt(eje.ymax / k0)); t += .02) d += (d ? 'L' : 'M') + A.X(t).toFixed(1) + ' ' + A.Y(k0 * t * t).toFixed(1);
        K.el('path', { d, fill: 'none', stroke: '#c8b59c', 'stroke-width': 1.4 }, s);
        ps.forEach(p => cruz(s, A.X(p.t), A.Y(p.x), 6));
        texto = T('La línea de puntos une el origen con tu punto más lejano: los demás quedan por debajo. Con {r} veces más camino ({a} cm frente a {b} cm), tardó solo {q} veces más. <b>x no es proporcional a t.</b> Y el carril es recto, pero la gráfica no: una gráfica no es un dibujo del camino. Prueba con t².', { r: n1(u.x / c.x), a: n1(u.x * 100), b: n1(c.x * 100), q: n2(u.t / c.t) });
    } else if (modo === 'xt2') {
        const mc = minimosCuadrados(ps, T2, XX), k = CU.rectaOk ? CU.val.k : bach ? null : CU.recta.k, b = CU.rectaOk && bach ? mc.b : 0;
        if (k != null) {
            const xf = Math.min(eje.xmax * .98, (eje.ymax * .98 - b) / k);
            K.el('line', { x1: A.X(0), y1: A.Y(b), x2: A.X(xf), y2: A.Y(b + k * xf), stroke: '#005a80', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, s);
            if (!CU.rectaOk) {   // asa para girar la regla alrededor del origen
                const g = K.g(s, { class: 'coger', tabindex: 0, role: 'slider', 'aria-label': T('Regla: girarla alrededor del origen. Flechas arriba y abajo.'), 'aria-valuetext': T('Pendiente {k} m/s²', { k: n3(k) }) });
                const hx = A.X(xf), hy = A.Y(k * xf);
                K.el('circle', { cx: hx, cy: hy, r: 22, fill: '#fff', opacity: 0 }, g);
                K.el('circle', { cx: hx, cy: hy, r: 11, fill: '#fff', stroke: '#005a80', 'stroke-width': 3 }, g);
                K.el('path', { d: `M${hx - 4} ${hy - 16} l4 -5 l4 5 M${hx - 4} ${hy + 16} l4 5 l4 -5`, fill: 'none', stroke: '#005a80', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
                K.el('circle', { class: 'foco', cx: hx, cy: hy, r: 17, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '5 3' }, g);
                grafG.asa = g;
                g.addEventListener('keydown', ev => { if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return; CU.recta.k = clamp(CU.recta.k + (ev.key === 'ArrowUp' ? 1 : -1) * (ev.shiftKey ? .01 : .001), .05, .8); CU.tecGraf = null; dibujarGrafica(); grafG.asa.focus(); ev.preventDefault(); });
            }
        }
        ps.forEach(p => cruz(s, A.X(T2(p)), A.Y(p.x), 6));
        if (CU.rectaOk) texto = bach ? T('Mínimos cuadrados: pendiente = <b>{k} ± {u} m/s²</b>; ordenada en el origen = {b} ± {ub} m.', { k: n3(mc.a), u: n3(mc.ua), b: n3(mc.b), ub: n3(mc.ub) })
            : T('Recta fijada: pendiente = <b>{k} m/s²</b>. Como x = ½ · a · t², la pendiente es a / 2.', { k: n3(CU.val.k) });
        else {
            texto = CU.tecGraf ? `<span class="pega">${CU.tecGraf}</span>` : bach ? T('Ahora los puntos sí se alinean. Ajusta la recta que mejor pasa por ellos.')
                : T('Ahora los puntos sí se alinean. Gira la regla desde el círculo hasta que pase por el origen y lo más cerca posible de todos. Pendiente: <b>{k} m/s²</b>.', { k: n3(CU.recta.k) });
            fijar.hidden = false; fijar.textContent = T(bach ? 'Ajustar por mínimos cuadrados' : 'Fijar la recta'); fijar.className = 'bot bot-lleno';
        }
    } else {
        CU.vistoVT = true;
        const a = CU.val.a, tf = Math.min(eje.xmax * .98, eje.ymax * .98 / a);
        K.el('line', { x1: A.X(0), y1: A.Y(0), x2: A.X(tf), y2: A.Y(a * tf), stroke: '#005a80', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, s);
        K.el('line', { x1: A.X(0), y1: A.Y(0), x2: A.X(eje.xmax * .98), y2: A.Y(a / 2 * eje.xmax * .98), stroke: '#a3541a', 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }, s);
        ps.forEach(p => { K.el('circle', { cx: A.X(p.t), cy: A.Y(p.x / p.t), r: 6, fill: '#fff', stroke: '#a3541a', 'stroke-width': 2.2 }, s); });
        ps.filter(p => p.dt).forEach(p => cruz(s, A.X(tV(p)), A.Y(vDe(p)), 6));
        K.txt(s, A.X(tf) - 8, A.Y(a * tf) + 26, 'v', { 'font-size': 17, 'font-style': 'italic', 'font-weight': 700, fill: '#005a80', 'text-anchor': 'end' });
        K.txt(s, A.X(eje.xmax * .98) - 4, A.Y(a / 2 * eje.xmax * .98) + 26, 'x / t', { 'font-size': 16, 'font-style': 'italic', 'font-weight': 700, fill: '#a3541a', 'text-anchor': 'end' });
        texto = T('Las cruces (v de la bandera) caen sobre la recta v = a · t, con tu a = <b>{a} m/s²</b>: una recta que sale del origen. Los círculos son x / t: siguen una recta con la mitad de pendiente.', { a: i18n.num(a, 3) })
            + (bach ? ' ' + T('Cada v es la media mientras la bandera tapa el haz; en un MRUA coincide con la velocidad del instante central, por eso va en t + Δt / 2.') : '');
    }
    pie.innerHTML = texto;
}
function fijarRecta() {
    const ps = puntos(), bach = E.curso === 'bach';
    if (CU.rectaOk) return;
    if (bach) { const m = minimosCuadrados(ps, T2, XX); CU.val.k = Math.round(m.a * 10000) / 10000; CU.rectaOk = true; }
    else {
        const k0 = pendienteOrigen(ps, T2, XX), k = CU.recta.k;
        if (Math.abs(k - k0) / k0 > 0.02) { CU.tecGraf = i18n.t(k > k0 ? 'La regla deja casi todos los puntos por debajo: inclínala un poco menos.' : 'La regla deja casi todos los puntos por encima: inclínala un poco más.'); dibujarGrafica(); anunciar(CU.tecGraf); return; }
        CU.val.k = Math.round(k * 1000) / 1000; CU.rectaOk = true;
    }
    CU.tecGraf = null; CU.tec = { tipo: 'bien', msg: i18n.t('Recta trazada: pendiente = {k} m/s². Cierra la gráfica y calcula a.', { k: n3(CU.val.k) }) }; CU.huella = null;
    dibujarGrafica(); anunciar(CU.tec.msg);
}
function prepararGrafica() {
    const s = document.getElementById('graf');
    let coge = false;
    const mover = e => {
        const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * GR.w, y = (e.clientY - r.top) / r.height * GR.h;
        const t2 = (x - GR.x0) / (GR.x1 - GR.x0) * grafG.eje.xmax, v = (GR.y0 - y) / (GR.y0 - GR.y1) * grafG.eje.ymax;
        if (t2 > .3) { CU.recta.k = clamp(Math.round(v / t2 * 1000) / 1000, .05, .8); CU.tecGraf = null; dibujarGrafica(); }
    };
    s.addEventListener('pointerdown', e => { if (grafG && grafG.asa && grafG.asa.contains(e.target)) { coge = true; try { s.setPointerCapture(e.pointerId); } catch (err) { /* */ } e.preventDefault(); } });
    s.addEventListener('pointermove', e => { if (coge) mover(e); });
    const fin = () => { coge = false; };
    s.addEventListener('pointerup', fin); s.addEventListener('pointercancel', fin);
    s.addEventListener('touchstart', e => { if (e.target.closest && e.target.closest('.coger')) e.preventDefault(); }, { passive: false });
    s.addEventListener('touchmove', e => { if (coge) e.preventDefault(); }, { passive: false });
    document.getElementById('sobre-cerrar').addEventListener('click', cerrarGrafica);
    document.getElementById('velo').addEventListener('click', cerrarGrafica);
    document.getElementById('graf-fijar').addEventListener('click', fijarRecta);
    document.querySelectorAll('#graf-modo button').forEach(b => b.addEventListener('click', () => { CU.modo = b.dataset.modo; dibujarGrafica(); }));
}

// ── Lo que vio el técnico: la bajada sobre una tira de tiempo ──
function htmlTira(m) {
    const w = 332, tmax = Math.max(m.t + m.dt, .5) * 1.06, x = v => 12 + (w - 24) * v / tmax;
    let s = `<svg class="tira" viewBox="0 0 ${w} 52" role="img" aria-label="${esc(i18n.t('Tira del contador: t = {t} s hasta que la bandera corta el haz y Δt = {d} s mientras lo tapa', { t: n4(m.vt), d: n4(m.vdt) }))}">`;
    s += `<rect x="1" y="14" width="${w - 2}" height="16" rx="3" fill="#fffdf4" stroke="#cfc4a4"/>`;
    for (let k = 0; k <= tmax; k += .5) s += `<line x1="${x(k)}" y1="16" x2="${x(k)}" y2="28" stroke="#14202b" stroke-width="${k % 1 ? 1 : 1.6}"/><text x="${x(k)}" y="44" font-size="12" text-anchor="middle" fill="#3a4855">${i18n.num(k, 1)}</text>`;
    s += `<rect x="${x(0)}" y="18" width="${x(m.t) - x(0)}" height="8" fill="#005a80" opacity=".25"/>`;
    s += `<rect x="${x(m.t)}" y="14" width="${Math.max(3, x(m.t + m.dt) - x(m.t))}" height="16" fill="#b3261e"/>`;
    s += `<text x="${x(m.t / 2)}" y="11" font-size="12" text-anchor="middle" fill="#005a80">t = ${n4(m.vt)} s</text>`;
    s += `<text x="${Math.min(w - 40, x(m.t) + 4)}" y="11" font-size="12" fill="#b3261e">Δt</text>`;
    return s + '</svg>';
}

// ── Lo que diría el técnico al final ───────────────────────
function informe() {
    const T = (s, v) => i18n.t(s, v), out = [], v = ['u1', 'u2', 'u3'].map(k => CU.val[k]), sp = Math.max(...v) - Math.min(...v), d1 = datoFila('r1');
    out.push(T('El contador mide al 0,1 ms, y tus tres bajadas iguales se llevaron {d} ms: lo que tarda el electroimán en soltar. Es un {p} % del tiempo, muy poco.', { d: ms(sp), p: i18n.num(sp / d1.t * 100, 2) }));
    const ps = puntos().filter(p => p.dt), mv = minimosCuadrados(ps, tV, p => vDe(p)), dif = (mv.a - CU.val.a) / CU.val.a * 100;
    out.push(T('Con la recta v–t sale a = {b} m/s²; con x–t², {a} m/s². Se diferencian un {p} %: dos caminos distintos llevan a la misma aceleración.', { b: n3(mv.a), a: n3(CU.val.a), p: n1(Math.abs(dif)) }));
    if (E.curso === 'bach') {
        const ag = G * E.rampa.h / 1000;
        out.push(T('Sin rozamiento, la rampa daría g · h / L = 9,80 · {h} / 100,0 = {g} m/s². Tu a es un {p} % menor: el rozamiento de las ruedas y su giro se llevan parte.', { h: n1(E.rampa.h / 10), g: n3(ag), p: n1((ag - CU.val.a) / ag * 100) }));
    }
    return out;
}

// ── Cuaderno ───────────────────────────────────────────────
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function abierto(id, paso) {
    if (CU.ok[id]) return false;
    const o = CU.ok;
    if (id === 'x0') return paso === 1;
    if (id === 'x_r1') return paso === 2;
    if (id === 'u1') return paso === 2 && !!o.x_r1;
    if (id === 'u2') return paso === 2 && !!o.u1;
    if (id === 'u3') return paso === 2 && !!o.u2;
    if (id === 'dt_r1') return paso === 3;
    if (id === 'v_r1') return paso === 3 && !!o.dt_r1;
    const m = /^(x|t|dt)_r([2-5])$/.exec(id);
    if (m) {
        if (paso !== 4) return false;
        const i = +m[2], r = 'r' + i, antes = i === 2 || (o['x_r' + (i - 1)] && o['t_r' + (i - 1)] && o['dt_r' + (i - 1)]);
        if (!antes) return false;
        return m[1] === 'x' ? true : m[1] === 't' ? !!o['x_' + r] : !!o['t_' + r];
    }
    if (id === 't_m') return paso === 5;
    if (id === 'a') return paso === 7;
    if (id === 'xr') return paso === 9;
    if (id === 't_reto') return paso === 9 && !!o.xr;
    return false;
}
function renderCuaderno(mantenerFoco) {
    if (E.nivel !== 'guiada' || pintando) return;
    pintando = true;
    try { pintarCuaderno(mantenerFoco); } finally { pintando = false; }
}
function pintarCuaderno(mantenerFoco) {
    const cuerpo = document.getElementById('cuaderno-cuerpo'), pie = document.getElementById('cuaderno-pie');
    const activo = document.activeElement, idFoco = activo && cuerpo.contains(activo) ? activo.id : null;
    const paso = pasoActual(), bach = E.curso === 'bach', T = (s, v) => i18n.t(s, v);
    let primera = true;
    const caja = (id, rot, clase) => {
        const ok = !!CU.ok[id], ab = abierto(id, paso), act = ab && primera;
        if (ab) primera = false;
        return `<input id="dato-${id}" class="caja${clase ? ' ' + clase : ''}${ok ? ' hecha' : act ? ' activa' : ''}" type="text" inputmode="decimal" autocomplete="off" aria-label="${esc(T(rot))}" value="${esc(CU.txt[id] || '')}" ${ok ? 'readonly' : ab ? '' : 'disabled'}>`;
    };
    const cajaUni = (id, rot) => {
        const ok = !!CU.ok[id], ab = abierto(id, paso);
        return `<input id="uni-${id}" class="caja uni${ok ? ' hecha' : ''}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(T(rot))}: ${T('unidad')}" placeholder="${ab ? esc(T('unidad')) : ''}" value="${esc(CU.uni[id] || '')}" ${ok ? 'readonly' : ab ? '' : 'disabled'}>`;
    };
    const tecHtml = () => (CU.tec ? `<p class="tecnico${CU.tec.tipo === 'revisa' ? ' revisa' : ''}" id="tecnico">${CU.tec.tipo === 'revisa' ? '<span class="sr-only">' + T('Revisa:') + ' </span>' : ''}${esc(CU.tec.msg)}</p>`
        : paso === 1 ? `<p class="tecnico pista" id="tecnico">${T('Escribe el número en la primera casilla y la unidad en la segunda, y pulsa Intro. El técnico te dice si vale.')}</p>` : '')
        + (CU.huella ? `<div class="huella"><span>${T('Lo que vio el técnico: el tiempo hasta que la bandera corta el haz (t) y mientras lo tapa (Δt)')}</span>${htmlTira(CU.huella.m)}</div>` : '');

    // 1-2 · salida, primera posición y tres bajadas iguales
    let html = `<table class="t3 cal"><tbody><tr${abierto('x0', paso) ? ' class="act"' : ''}><th scope="row">${T('Salida de la bandera')}</th><td>${caja('x0', 'Salida de la bandera: valor')}${cajaUni('x0', 'Salida de la bandera')}</td></tr>`;
    if (paso >= 2) {
        const d1 = datoFila('r1');
        html += `<tr${abierto('x_r1', paso) ? ' class="act"' : ''}><th scope="row">${T('Recorrido hasta el haz')}, <i>x</i> (cm)</th><td>${caja('x_r1', 'Recorrido hasta el haz, en centímetros')}</td></tr>`
            + `<tr${paso === 2 && CU.ok.x_r1 ? ' class="act"' : ''}><th scope="row">${T('Tres bajadas')}, <i>t</i> (s)${d1 ? `<small>${T('media')}: ${n4(d1.t)} s</small>` : ''}</th><td class="tres">${caja('u1', 'Primera bajada: t en segundos', 'corta')}${caja('u2', 'Segunda bajada: t en segundos', 'corta')}${caja('u3', 'Tercera bajada: t en segundos', 'corta')}</td></tr>`;
    }
    html += '</tbody></table>';
    if (paso <= 2) html += tecHtml();

    // 3-4 · tabla de bajadas
    if (paso >= 3) {
        html += `<table class="t3 med"><thead><tr><th scope="col"><i>x</i> (cm)</th><th scope="col"><i>t</i> (s)</th><th scope="col">Δ<i>t</i> (s)</th><th scope="col"><i>v</i> (m/s)</th></tr></thead><tbody>`;
        const d1 = datoFila('r1');
        html += `<tr${paso === 3 ? ' class="act"' : ''}><td><span class="auto">${n1(d1.x * 100)}</span></td><td><span class="auto">${n4(d1.t)}</span></td><td>${caja('dt_r1', 'Δt de la primera fila, en segundos')}</td><td><span class="auto">${CU.ok.v_r1 ? n3(CU.val.v_r1) : ''}</span></td></tr>`;
        if (paso >= 4) ['r2', 'r3', 'r4', 'r5'].forEach(r => {
            const act = abierto('x_' + r, paso) || abierto('t_' + r, paso) || abierto('dt_' + r, paso), d = datoFila(r);
            html += `<tr${act ? ' class="act"' : ''}><td>${caja('x_' + r, 'x en centímetros')}</td><td>${caja('t_' + r, 't en segundos')}</td><td>${caja('dt_' + r, 'Δt en segundos')}</td><td><span class="auto">${d && d.dt ? n3(vDe(d)) : ''}</span></td></tr>`;
        });
        html += '</tbody></table>';
        if (bach && paso <= 4) html += `<p class="nota-tabla">${T('Cinta: ± 1 mm. Contador: ± 0,1 ms. El electroimán suelta con 1 o 2 ms de retraso.')}</p>`;
        if (paso === 3) html += `<table class="t3 cal calc"><tbody><tr${abierto('v_r1', paso) ? ' class="act"' : ''}><th scope="row">${T('Velocidad al pasar')}, <i>v</i><small>0,0100 m / Δt</small></th><td>${caja('v_r1', 'Velocidad al pasar por la fotopuerta: valor')}${cajaUni('v_r1', 'Velocidad al pasar por la fotopuerta')}</td></tr></tbody></table>`;
        if (paso >= 3 && paso <= 4) html += tecHtml();
    }
    // preguntas de conclusión
    const pregunta = (cual, titulo, ops) => {
        const r = CU.resp[cual];
        let h = `<div class="bloque"><h3>${titulo}</h3><div class="opciones" role="group" aria-label="${esc(titulo)}">` + ops.map((o, k) =>
            `<button type="button" class="opcion${r === k ? (o.ok ? ' acierto' : ' fallo') : ''}" data-resp="${cual}:${k}" ${CU.respOk[cual] ? 'disabled' : ''}>${esc(o.txt)}</button>`).join('') + '</div>';
        if (r !== null) h += `<p class="tecnico${ops[r].ok ? '' : ' revisa'}" id="tec-${cual}">${esc(ops[r].exp)}</p>`;
        return h + '</div>';
    };
    if (paso === 3 && CU.ok.v_r1) { const d = datoFila('r1'); html += pregunta('media', T('Al pasar por la fotopuerta iba a {v} m/s, pero x / t = {m} m/s. ¿Por qué no coinciden?', { v: n3(CU.val.v_r1), m: n3(d.x / d.t) }), opcionesMedia()); }

    // 5 · masa
    if (paso >= 5) {
        html += `<table class="t3 cal"><tbody><tr${abierto('t_m', paso) ? ' class="act"' : ''}><th scope="row">${T('Con 450 g')}, <i>t</i> (s)<small>${T('x = {x} cm', { x: n1(CU.val.x_r5 / 10) })}</small></th><td>${caja('t_m', 'Tiempo con las dos pesas, en segundos')}</td></tr></tbody></table>`;
        if (paso === 5) html += tecHtml();
        if (paso === 5 && CU.ok.t_m) html += pregunta('masa', T('Con 200 g más, ¿baja más deprisa?'), opcionesMasa());
    }
    // 6 · gráfica
    if (paso >= 6) {
        html += `<div class="mini"><div class="mini-cab"><span>${T('<i>x</i> (m) frente a <i>t</i>² (s²)')}</span><button type="button" class="bot${CU.rectaOk && paso !== 8 ? '' : ' bot-lleno'}" id="btn-grafica">⤢ ${T(paso === 8 ? 'Abrir v frente a t' : CU.rectaOk ? 'Ampliar' : 'Abrir la gráfica')}</button></div><svg id="mini-svg" viewBox="0 0 360 118" role="img"></svg></div>`;
        if (paso === 6) html += tecHtml();
    }
    // 7 · a
    if (paso >= 7) {
        html += `<table class="t3 cal calc"><tbody><tr${abierto('a', paso) ? ' class="act"' : ''}><th scope="row">${T('Aceleración')}, <i>a</i><small>2 · ${n3(CU.val.k)}</small></th><td>${caja('a', 'Aceleración: valor')}${cajaUni('a', 'Aceleración')}</td></tr></tbody></table>`;
        if (paso === 7) html += tecHtml();
    }
    // 8 · v–t
    if (paso === 8 && CU.tec && CU.resp.cero === null) html += tecHtml();
    if (paso === 8 && CU.vistoVT) html += pregunta('cero', T('Justo al soltarlo, el carrito tiene v = 0. ¿Cuánto vale entonces su aceleración?'), opcionesCero());
    if (paso === 8 && !CU.vistoVT) html += `<p class="tecnico pista">${T('Abre la gráfica v frente a t con el botón de arriba.')}</p>`;
    if (paso >= 9) {
        const a = CU.val.a, d = dudaA();
        html += `<div class="res"><b>a = ${i18n.num(a, 3)} m/s²</b> ± ${i18n.num(Math.max(d * 100, .3), 1)} %</div>
            <div class="fia"><b>${T('¿Cuánto te fías?')}</b> ${informe().map(esc).join(' ')}</div>`;
        // 9 · reto
        html += `<table class="t3 cal calc reto"><tbody><tr${abierto('xr', paso) ? ' class="act"' : ''}><th scope="row">${T('x para tardar 1,500 s')}<small>½ · ${i18n.num(a, 3)} · 1,500²</small></th><td>${caja('xr', 'x para tardar 1,500 s: valor')}${cajaUni('xr', 'x para tardar 1,500 s')}</td></tr>` +
            `<tr${abierto('t_reto', paso) ? ' class="act"' : ''}><th scope="row">${T('Lo que tarda')}, <i>t</i> (s)</th><td>${caja('t_reto', 'Tiempo del reto, en segundos')}</td></tr></tbody></table>`;
        if (paso >= 9) html += tecHtml();
        if (CU.ok.t_reto) html += `<div class="otro">${CU.clavado ? `<span class="clavado" aria-hidden="true">${T('¡Clavado!')}</span>` : ''}<p class="nota">${T('Práctica terminada. Prueba con otra rampa: más taco, más aceleración.')}</p></div>`;
    }
    cuerpo.innerHTML = html;
    pie.innerHTML = `<span class="nota">${T('SOLTAR: barra espaciadora')}</span><button type="button" class="bot" id="btn-csv">⤓ ${T('Exportar CSV')}</button>`;

    cuerpo.querySelectorAll('input.caja').forEach(inp => {
        const uni = inp.id.startsWith('uni-'), id = inp.id.slice(uni ? 4 : 5), conUni = !!document.getElementById('uni-' + id);
        inp.addEventListener('input', () => { if (uni) CU.uni[id] = inp.value; else CU.txt[id] = inp.value; });
        const probar = () => {
            if (pintando) return;
            if (!(CU.txt[id] || '').trim()) { if (uni) document.getElementById('dato-' + id).focus(); return; }
            if (conUni && !uni && !(CU.uni[id] || '').trim()) { const u = document.getElementById('uni-' + id); if (document.activeElement === inp) u.focus(); return; }
            comprobar(id);
        };
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); probar(); } });
        if (uni || !conUni) inp.addEventListener('change', probar);
    });
    cuerpo.querySelectorAll('[data-resp]').forEach(b => b.addEventListener('click', () => { const q = b.dataset.resp.split(':'); elegirRespuesta(q[0], +q[1]); }));
    const msv = document.getElementById('mini-svg');
    if (msv) { dibujarMini(msv); document.getElementById('btn-grafica').addEventListener('click', () => abrirGrafica(paso === 8 ? 'vt' : null)); }
    document.getElementById('btn-csv').addEventListener('click', exportarCSV);

    // se ve lo último que hay que mirar, y el foco sigue en el cuaderno
    const ultimo = cuerpo.querySelector('.otro') || cuerpo.querySelector('#tec-cero') || cuerpo.querySelector('#tec-masa') || cuerpo.querySelector('#tec-media') || cuerpo.querySelector('.huella') || cuerpo.querySelector('#tecnico') || cuerpo.querySelector('.caja.activa');
    if (ultimo && ultimo.scrollIntoView && cuerpo.scrollHeight > cuerpo.clientHeight) ultimo.scrollIntoView({ block: 'nearest' });
    if (idFoco || mantenerFoco) {
        let destino = idFoco && document.getElementById(idFoco);
        if (!destino || destino.readOnly || destino.disabled) destino = cuerpo.querySelector('.caja.activa');
        if (destino && activo !== document.body) destino.focus({ preventScroll: true });
    }
}

// ── CSV para corregir ──────────────────────────────────────
function exportarCSV() {
    const sep = i18n.lang === 'en' ? ',' : ';', T = s => i18n.t(s);
    const filas = [[T('Rampa'), E.rampa.id, T('Curso'), E.curso === 'bach' ? T('Bachillerato') : 'ESO'], []];
    if (CU.ok.x0) filas.push([T('Salida de la bandera'), String(CU.txt.x0), String(CU.uni.x0)]);
    filas.push([T('Tres bajadas iguales') + ' t (s)'].concat(['u1', 'u2', 'u3'].map(k => CU.ok[k] ? n4(CU.val[k]) : '')));
    filas.push([]); filas.push(['x (cm)', 't (s)', 'Δt (s)', 'v (m/s)', 't² (s²)', 'x / t (m/s)']);
    puntos().forEach(p => filas.push([n1(p.x * 100), n4(p.t), p.dt ? n4(p.dt) : '', p.dt ? n3(vDe(p)) : '', n3(p.t * p.t), n3(p.x / p.t)]));
    filas.push([]);
    if (CU.ok.t_m) filas.push([T('Con 450 g') + ' t (s)', n4(CU.val.t_m)]);
    if (CU.rectaOk) filas.push([T('Pendiente') + ' (m/s²)', n3(CU.val.k)]);
    if (CU.ok.a) filas.push(['a (m/s²)', String(CU.txt.a)]);
    if (CU.ok.xr) filas.push([T('Reto') + ': x', String(CU.txt.xr), String(CU.uni.xr)]);
    if (CU.ok.t_reto) filas.push([T('Reto') + ': t (s)', n4(CU.val.t_reto)]);
    const texto = '﻿' + filas.map(f => f.map(c => `"${String(c).replace(/"/g, '""')}"`).join(sep)).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
    a.download = `mrua-rampa-${E.rampa.id}-${E.curso}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function prepararCuaderno() {
    document.getElementById('guion-cab').addEventListener('click', () => { CU.guionAbierto = !CU.guionAbierto; renderGuion(); });
    prepararGrafica();
}

'use strict';
// ============================================================
//  Rampas: altura del taco (mm) y rozamiento de rodadura.
//  Guiada: A, B y C. Libre: 30 rampas numeradas, una por alumno.
//  CLAVE PARA EL DOCENTE (nivel libre): la aceleración que debe
//  salir con cada rampa sin pesas, a = g·(h/L − μ)·m/(m + m_rot),
//  con L = 1000 mm entre apoyos, m = 250 g y m_rot = 1,5 g.
// ============================================================
const G = 9.80;
const RAMPAS_GUIADA = [
    { id: 'A', h: 50, mu: 0.0025, guiada: true },
    { id: 'B', h: 70, mu: 0.0025, guiada: true },
    { id: 'C', h: 40, mu: 0.0025, guiada: true },
];
const RAMPAS_LIBRE = [];
for (let i = 1; i <= 30; i++) {
    // alturas de 3,0 a 8,8 cm en pasos de 2 mm; rozamiento algo distinto en cada carril
    const h = 30 + (((i * 7) % 30)) * 2;
    RAMPAS_LIBRE.push({ id: i, h, mu: 0.0020 + ((i * 11) % 7) * 0.0002 });
}
// Clave: aceleración de cada rampa libre, sin pesas (el alumno debe acercarse a ± 1 %)
//   1: h 4,4 cm · a = 0,401 m/s²
//   2: h 5,8 cm · a = 0,544 m/s²
//   3: h 7,2 cm · a = 0,672 m/s²
//   4: h 8,6 cm · a = 0,814 m/s²
//   5: h 4,0 cm · a = 0,359 m/s²
//   6: h 5,4 cm · a = 0,501 m/s²
//   7: h 6,8 cm · a = 0,643 m/s²
//   8: h 8,2 cm · a = 0,772 m/s²
//   9: h 3,6 cm · a = 0,329 m/s²
//  10: h 5,0 cm · a = 0,458 m/s²
//  11: h 6,4 cm · a = 0,600 m/s²
//  12: h 7,8 cm · a = 0,729 m/s²
//  13: h 3,2 cm · a = 0,286 m/s²
//  14: h 4,6 cm · a = 0,429 m/s²
//  15: h 6,0 cm · a = 0,557 m/s²
//  16: h 7,4 cm · a = 0,700 m/s²
//  17: h 8,8 cm · a = 0,828 m/s²
//  18: h 4,2 cm · a = 0,386 m/s²
//  19: h 5,6 cm · a = 0,514 m/s²
//  20: h 7,0 cm · a = 0,657 m/s²
//  21: h 8,4 cm · a = 0,799 m/s²
//  22: h 3,8 cm · a = 0,343 m/s²
//  23: h 5,2 cm · a = 0,485 m/s²
//  24: h 6,6 cm · a = 0,614 m/s²
//  25: h 8,0 cm · a = 0,756 m/s²
//  26: h 3,4 cm · a = 0,300 m/s²
//  27: h 4,8 cm · a = 0,442 m/s²
//  28: h 6,2 cm · a = 0,585 m/s²
//  29: h 7,6 cm · a = 0,713 m/s²
//  30: h 3,0 cm · a = 0,271 m/s²

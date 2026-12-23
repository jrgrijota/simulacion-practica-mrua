# MRUA con fotopuertas — Simulación Interactiva

Práctica de laboratorio simulada para **Física y Química de 4.º de ESO y 1.º de Bachillerato**: un carrito baja por
un carril inclinado, lo suelta un electroimán y una **fotopuerta** con contador digital mide cuánto tarda en llegar
(*t*) y cuánto tarda su bandera de 10,0 mm en cruzar el haz (Δ*t*). Con las gráficas *x*–*t*, *x*–*t*² y *v*–*t*
el alumno calcula la aceleración y comprueba que el movimiento es uniformemente acelerado.

Forma parte de la gama **Prácticas de laboratorio** de [simulaciencia.es](https://simulaciencia.es). Está en español,
inglés (`?lang=en`), catalán (`?lang=ca`), euskera (`?lang=eu`) y gallego (`?lang=gl`): los textos están en
`js/i18n-{en,ca,eu,gl}.js`, con el texto español como clave (el motor `i18n.js` está en el almacén común).

## Lo que deja ver y en la pizarra no se ve

- **Fotos cada 0,1 s** de la última bajada (como una foto estroboscópica): en cada décima recorre más que en la
  anterior, y siempre un poco más.
- La **vista ampliada ×6** de la escala: el borde de la bandera a milímetros del haz.
- El **piloto** de la fotopuerta, que se enciende mientras la bandera tapa el haz infrarrojo.
- La **tira del contador**: *t* hasta que la bandera corta el haz y Δ*t* mientras lo tapa.

## Qué ideas erróneas trabaja

- **«x / t es la velocidad»:** al pasar por la fotopuerta va casi al doble de *x* / *t*; en la gráfica *v*–*t*, los
  puntos *x* / *t* siguen una recta con la mitad de pendiente.
- **«Doble tiempo, doble camino»:** la gráfica *x*–*t* no es una recta; la de *x*–*t*², sí.
- **«La gráfica es un dibujo del camino»:** el carril es recto, la gráfica *x*–*t* es curva.
- **«Con más masa baja más deprisa»:** con 200 g más el tiempo cambia en milésimas.
- **«Si v = 0, a = 0»:** la recta *v*–*t* tiene la misma pendiente desde el principio.
- **Medir mal x:** apuntar dónde está la fotopuerta en vez de lo que recorre desde la salida (10,0 cm).

## Niveles

- **Guiada:** nueve pasos y un cuaderno en pantalla; un técnico revisa cada valor. Rampas A, B y C (tacos de 5,0,
  7,0 y 4,0 cm). Reto final: colocar la fotopuerta para que el carrito tarde 1,500 s.
- **Libre (con guion en papel):** la práctica no comprueba nada. 30 rampas numeradas, una por alumno; la clave está en
  `js/rampas.js`.
- **ESO / Bachillerato:** en la ESO la recta se traza a ojo por el origen; en Bachillerato, por mínimos cuadrados con
  su incertidumbre, *v* se representa en *t* + Δ*t*/2 y se compara *a* con *g* · *h* / *L*.

## Física

*a* = *g* · (sen θ − μ · cos θ) · *m* / (*m* + *m*rot), con sen θ = *h* / 100,0 cm, μ ≈ 0,0025 y *m*rot = 1,5 g (las
ruedas). El electroimán suelta con 0,6–2,4 ms de retraso: es lo único que hace bailar los tiempos.

## Enlace para clase

Parámetros: `nivel=guiada|libre`, `curso=eso|bach`, `rampa=A|B|C|1…30`, `fijo=1` (no deja cambiar la rampa),
`tema=claro|oscuro|contraste`.

## Licencia

Código bajo la licencia de `LICENSE`; contenidos según `LICENSE-CONTENT.md`.

## Piezas comunes (almacén)

Estas piezas no tienen copia en este repo: se cargan del almacén común [simulacion-comun](https://github.com/jrgrijota/simulacion-comun), así un arreglo se hace una sola vez para todas las prácticas.

- `laboratorio/laboratorio.css`: hoja común de las prácticas. Después va `css/practica.css` (los añadidos de esta práctica) y, la última, `laboratorio/laboratorio-horizontal.css` (móvil girado).
- `laboratorio/kit.js`: material común dibujado en SVG (degradados, lupa, manómetros, jeringa, llaves, placa, termómetro, gráfica…), cuando la práctica lo usa.
- `laboratorio/material/*.js`: piezas de la biblioteca de material de laboratorio, cuando la práctica las usa.
- `i18n.js` (motor de idiomas) y `estadisticas.js`.

Todas en `https://simulaciencia.es/simulacion-comun/v1/`.

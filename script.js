const pista = document.querySelector('#pista');
const ventana = document.querySelector('.ventana');
const puntosContenedor = document.querySelector('#puntos');
const btnAnterior = document.querySelector('.flecha-izq');
const btnSiguiente = document.querySelector('.flecha-der');
const slides = [...document.querySelectorAll('.slide')];

// Agrega o reemplaza aquí las rutas de las fotos y videos locales.
const mediosRecuerdo = [
    'fotos/WhatsApp Image 2026-12-30 at 10.01.55 PM.jpeg',
    'fotos/WhatsApp Image 2026-12-30 at 10.01.55 PM (1).jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 10.46.29 PM.jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 10.46.29 PM (1).jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 10.46.29 PM (2).jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 10.46.29 PM (3).jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 10.46.30 PM.jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 10.46.30 PM (1).jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 10.46.30 PM (2).jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 10.46.30 PM (3).jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 10.46.30 PM (4).jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 11.10.02 PM (1).jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 11.12.52 PM.jpeg',
    'fotos/WhatsApp Image 2026-12-29 at 11.12.52 PM (1).jpeg',
    'fotos/WhatsApp Video 2026-12-29 at 10.46.29 PM.mp4',
];
const capaRecuerdos = document.querySelector('.recuerdos');

const DURACION_SOLAPA = 650;
const DURACION_CARTA = 650;
const DURACION_LAYOUT = 550;
const DURACION_CARRUSEL = 700;
const DURACION_FADE_RECUERDO = 5000;
const CANTIDAD_RECUERDOS = 7;

let indice = 0;
let posicion = 1;
let carruselOcupado = false;
let arrastrando = false;
let inicioToqueX = 0;
let desplazamientoToque = 0;

function iniciarRecuerdos() {
    if (mediosRecuerdo.length === 0 || !capaRecuerdos) return;

    const ordenMedios = [...mediosRecuerdo];
    const recuerdos = Array.from({ length: CANTIDAD_RECUERDOS }, () => {
        const marco = document.createElement('div');
        marco.className = 'recuerdo-flotante';
        capaRecuerdos.appendChild(marco);
        return { marco };
    });
    let indiceImagen = 0;
    let ultimaImagen = '';

    function mezclarImagenes() {
        for (let i = ordenMedios.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [ordenMedios[i], ordenMedios[j]] = [ordenMedios[j], ordenMedios[i]];
        }
        if (ordenMedios.length > 1 && ordenMedios[0] === ultimaImagen) {
            [ordenMedios[0], ordenMedios[1]] = [ordenMedios[1], ordenMedios[0]];
        }
        indiceImagen = 0;
    }

    function buscarPosicion(ancho, alto, marcoActual) {
        const protegidos = [
            ...document.querySelectorAll(
                '.slide.activa h1, .slide.activa .sorpresa, .slide.activa .contenedor, ' +
                '.slide.activa .mensaje, .slide.activa .botones, .slide.activa .bx, .flecha, .puntos'
            ),
            ...recuerdos
                .map(({ marco }) => marco)
                .filter((marco) => (
                    marco !== marcoActual &&
                    window.getComputedStyle(marco).visibility !== 'hidden'
                )),
        ].map((elemento) => elemento.getBoundingClientRect());
        const margen = 12;
        const maxX = Math.max(margen, window.innerWidth - ancho - margen);
        const maxY = Math.max(margen, window.innerHeight - alto - margen);

        for (let intento = 0; intento < 90; intento += 1) {
            const x = margen + Math.random() * (maxX - margen);
            const y = margen + Math.random() * (maxY - margen);
            const candidato = {
                left: x - 8,
                right: x + ancho + 8,
                top: y - 8,
                bottom: y + alto + 8,
            };
            const chocaConContenido = protegidos.some((rect) => (
                candidato.left < rect.right &&
                candidato.right > rect.left &&
                candidato.top < rect.bottom &&
                candidato.bottom > rect.top
            ));

            if (!chocaConContenido) return { x, y };
        }

        return null;
    }

    function mostrarEnPosicion(recuerdo, ruta, medio) {
        const { marco } = recuerdo;
        const anchoBase = window.innerWidth <= 560
            ? 96 + Math.random() * 16
            : 132 + Math.random() * 28;
        const ancho = Math.min(anchoBase, Math.max(64, window.innerWidth - 24));
        const alto = ancho * 1.28;
        const posicion = buscarPosicion(ancho, alto, marco);

        if (!posicion) {
            setTimeout(() => mostrarEnPosicion(recuerdo, ruta, medio), 800);
            return;
        }

        marco.style.width = `${ancho}px`;
        marco.style.height = `${alto}px`;
        marco.style.left = `${posicion.x}px`;
        marco.style.top = `${posicion.y}px`;
        marco.style.setProperty('--giro', `${Math.random() * 18 - 9}deg`);
        marco.classList.add('visible');

        if (medio instanceof HTMLVideoElement) {
            medio.currentTime = 0;
            medio.play().catch((error) => {
                console.error(`No se pudo reproducir el video de recuerdo: ${ruta}`, error);
            });
        }

        const tiempoVisible = 4000 + Math.random() * 3000;
        const pausa = 300 + Math.random() * 600;
        setTimeout(() => {
            marco.classList.remove('visible');
            if (medio instanceof HTMLVideoElement) {
                setTimeout(() => medio.pause(), DURACION_FADE_RECUERDO);
            }
            setTimeout(() => prepararSiguiente(recuerdo), DURACION_FADE_RECUERDO + pausa);
        }, DURACION_FADE_RECUERDO + tiempoVisible);
    }

    function prepararSiguiente(recuerdo) {
        if (indiceImagen >= ordenMedios.length) mezclarImagenes();

        const ruta = ordenMedios[indiceImagen];
        indiceImagen += 1;
        ultimaImagen = ruta;

        const esVideo = ruta.toLowerCase().endsWith('.mp4');
        const medio = document.createElement(esVideo ? 'video' : 'img');
        medio.className = 'recuerdo-foto';
        if (esVideo) {
            medio.muted = true;
            medio.loop = true;
            medio.playsInline = true;
            medio.preload = 'auto';
            medio.onloadeddata = () => mostrarEnPosicion(recuerdo, ruta, medio);
        } else {
            medio.alt = '';
            medio.onload = () => mostrarEnPosicion(recuerdo, ruta, medio);
        }
        medio.onerror = () => {
            console.error(`No se pudo cargar el recuerdo: ${ruta}`);
            setTimeout(() => prepararSiguiente(recuerdo), 500);
        };
        recuerdo.marco.replaceChildren(medio);
        medio.src = ruta;
        if (esVideo) medio.load();
    }

    mezclarImagenes();
    recuerdos.forEach((recuerdo, indiceRecuerdo) => {
        setTimeout(() => prepararSiguiente(recuerdo), indiceRecuerdo * 650);
    });
}

function esperar(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function duracionAnimacion(ms) {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms;
}

async function animarTransform(elemento, desde, hasta, ms) {
    const animacion = elemento.animate(
        [{ transform: desde }, { transform: hasta }],
        {
            duration: duracionAnimacion(ms),
            easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
            fill: 'forwards',
        }
    );

    await animacion.finished;
    elemento.style.transform = hasta;
    animacion.cancel();
}

function crearPuntos() {
    slides.forEach((_, i) => {
        const punto = document.createElement('button');
        punto.className = 'punto';
        punto.type = 'button';
        punto.setAttribute('aria-label', `Ir a la carta ${i + 1}`);
        punto.addEventListener('click', () => irA(i));
        puntosContenedor.appendChild(punto);
    });
}

function slidesVisuales() {
    return [...pista.children];
}

function actualizarPuntos() {
    [...puntosContenedor.children].forEach((punto, i) => {
        punto.classList.toggle('activo', i === indice);
    });
}

function marcarSlideActiva() {
    slidesVisuales().forEach((slide, i) => {
        slide.classList.toggle('activa', i === posicion);
    });
}

function colocarPista(nuevaPosicion) {
    posicion = nuevaPosicion;
    pista.classList.add('sin-transicion');
    pista.style.transform = `translateX(-${posicion * 100}%)`;
    marcarSlideActiva();
    actualizarPuntos();
    requestAnimationFrame(() => {
        pista.classList.remove('sin-transicion');
    });
}

function prepararCarruselInfinito() {
    const primera = slides[0].cloneNode(true);
    const ultima = slides[slides.length - 1].cloneNode(true);
    primera.classList.add('clon');
    ultima.classList.add('clon');
    primera.setAttribute('aria-hidden', 'true');
    ultima.setAttribute('aria-hidden', 'true');
    primera.setAttribute('inert', '');
    ultima.setAttribute('inert', '');
    pista.insertBefore(ultima, slides[0]);
    pista.appendChild(primera);
}

async function animarPista(desde, hasta) {
    posicion = hasta;
    marcarSlideActiva();
    actualizarPuntos();
    await animarTransform(
        pista,
        `translateX(-${desde * 100}%)`,
        `translateX(-${hasta * 100}%)`,
        DURACION_CARRUSEL
    );
}

function normalizarSiEsClon() {
    if (posicion === 0) {
        colocarPista(slides.length);
        indice = slides.length - 1;
    } else if (posicion === slides.length + 1) {
        colocarPista(1);
        indice = 0;
    } else {
        indice = posicion - 1;
    }
    actualizarPuntos();
    marcarSlideActiva();
}

function bloquearCarrusel(bloquear) {
    carruselOcupado = bloquear;
    btnAnterior.disabled = bloquear;
    btnSiguiente.disabled = bloquear;
    [...puntosContenedor.children].forEach((punto) => {
        punto.disabled = bloquear;
    });
}

function actualizarAltoCarta(slide) {
    const mensaje = slide.querySelector('.mensaje');
    const minimoPrevio = mensaje.style.minHeight;
    mensaje.style.minHeight = '0px';
    const alto = Math.max(mensaje.scrollHeight, 180);
    mensaje.style.minHeight = minimoPrevio;
    slide.style.setProperty('--alto-carta', `${alto}px`);
}

function prepararCarta(slide) {
    const btnAbrir = slide.querySelector('.btn-abrir');
    const btnCerrar = slide.querySelector('.btn-cerrar');
    const superior = slide.querySelector('.superior');
    const mensaje = slide.querySelector('.mensaje');
    const corazon = slide.querySelector('.bx');

    const estado = {
        abierta: false,
        animando: false,
    };

    function bloquearBotones(bloquear) {
        btnAbrir.disabled = bloquear;
        btnCerrar.disabled = bloquear;
    }

    async function abrirCarta() {
        if (estado.animando || estado.abierta || carruselOcupado) return;

        estado.animando = true;
        bloquearBotones(true);
        bloquearCarrusel(true);
        actualizarAltoCarta(slide);

        slide.classList.add('carta-abierta');
        corazon.classList.add('bx-abierto');
        await animarTransform(superior, 'rotateX(0deg)', 'rotateX(180deg)', DURACION_SOLAPA);
        superior.classList.add('abrir-superior');

        const altoCarta = parseFloat(slide.style.getPropertyValue('--alto-carta')) || 200;
        const salida = `translateY(-${altoCarta + 12}px)`;
        superior.style.zIndex = '0';
        await animarTransform(mensaje, 'translateY(0px)', salida, DURACION_CARTA);
        mensaje.classList.add('abrir-mensaje');

        estado.abierta = true;
        estado.animando = false;
        bloquearBotones(false);
        bloquearCarrusel(false);
    }

    async function cerrarCarta({ mantenerCarrusel = false } = {}) {
        if (estado.animando || !estado.abierta) return;

        estado.animando = true;
        bloquearBotones(true);
        bloquearCarrusel(true);

        const entrada = mensaje.style.transform || 'translateY(-212px)';
        mensaje.classList.remove('abrir-mensaje');
        await animarTransform(mensaje, entrada, 'translateY(0px)', DURACION_CARTA);

        superior.style.zIndex = '';
        superior.classList.remove('abrir-superior');
        corazon.classList.remove('bx-abierto');
        await animarTransform(superior, 'rotateX(180deg)', 'rotateX(0deg)', DURACION_SOLAPA);

        slide.classList.remove('carta-abierta');
        await esperar(DURACION_LAYOUT);

        estado.abierta = false;
        estado.animando = false;
        bloquearBotones(false);
        if (!mantenerCarrusel) bloquearCarrusel(false);
    }

    btnAbrir.addEventListener('click', abrirCarta);
    btnCerrar.addEventListener('click', cerrarCarta);

    slide.carta = {
        estado,
        abrirCarta,
        cerrarCarta,
    };

    actualizarAltoCarta(slide);
}

async function moverCarrusel(nuevaPosicion, nuevoIndice) {
    if (carruselOcupado || nuevaPosicion === posicion) return;

    const cartaActual = slides[indice].carta;
    bloquearCarrusel(true);

    if (cartaActual && cartaActual.estado.abierta) {
        await cartaActual.cerrarCarta({ mantenerCarrusel: true });
    }

    const origen = posicion;
    indice = nuevoIndice;
    await animarPista(origen, nuevaPosicion);
    normalizarSiEsClon();
    bloquearCarrusel(false);
}

async function irA(nuevoIndice) {
    if (nuevoIndice < 0 || nuevoIndice >= slides.length) return;
    await moverCarrusel(nuevoIndice + 1, nuevoIndice);
}

function irSiguiente() {
    const nuevoIndice = indice === slides.length - 1 ? 0 : indice + 1;
    moverCarrusel(posicion + 1, nuevoIndice);
}

function irAnterior() {
    const nuevoIndice = indice === 0 ? slides.length - 1 : indice - 1;
    moverCarrusel(posicion - 1, nuevoIndice);
}

crearPuntos();
prepararCarruselInfinito();
slides.forEach(prepararCarta);
colocarPista(1);
iniciarRecuerdos();

btnAnterior.addEventListener('click', irAnterior);
btnSiguiente.addEventListener('click', irSiguiente);

document.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowLeft') btnAnterior.click();
    if (evento.key === 'ArrowRight') btnSiguiente.click();
    if (evento.key === 'Escape' && slides[indice].carta.estado.abierta) {
        slides[indice].carta.cerrarCarta();
    }
});

function iniciarArrastre(clienteX) {
    if (carruselOcupado) return;
    arrastrando = true;
    inicioToqueX = clienteX;
    desplazamientoToque = 0;
}

function moverArrastre(clienteX) {
    if (!arrastrando) return;
    desplazamientoToque = clienteX - inicioToqueX;
    const ancho = ventana.clientWidth || 1;
    const porcentaje = (desplazamientoToque / ancho) * 100;
    pista.style.transform = `translateX(calc(-${posicion * 100}% + ${porcentaje}%))`;
}

async function terminarArrastre() {
    if (!arrastrando) return;
    arrastrando = false;

    if (Math.abs(desplazamientoToque) < 50) {
        const ancho = ventana.clientWidth || 1;
        const porcentaje = (desplazamientoToque / ancho) * 100;
        await animarTransform(
            pista,
            `translateX(calc(-${posicion * 100}% + ${porcentaje}%))`,
            `translateX(-${posicion * 100}%)`,
            320
        );
        return;
    }

    if (desplazamientoToque < 0) irSiguiente();
    else irAnterior();
}

ventana.addEventListener('touchstart', (evento) => {
    iniciarArrastre(evento.changedTouches[0].clientX);
}, { passive: true });

ventana.addEventListener('touchmove', (evento) => {
    moverArrastre(evento.changedTouches[0].clientX);
}, { passive: true });

ventana.addEventListener('touchend', () => {
    terminarArrastre();
}, { passive: true });

ventana.addEventListener('mousedown', (evento) => {
    if (evento.target.closest('button')) return;
    iniciarArrastre(evento.clientX);
});

window.addEventListener('mousemove', (evento) => {
    moverArrastre(evento.clientX);
});

window.addEventListener('mouseup', () => {
    terminarArrastre();
});

window.addEventListener('resize', () => {
    slides.forEach(actualizarAltoCarta);
});

if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => slides.forEach(actualizarAltoCarta));
}

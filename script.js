const pista = document.querySelector('#pista');
const ventana = document.querySelector('.ventana');
const puntosContenedor = document.querySelector('#puntos');
const btnAnterior = document.querySelector('.flecha-izq');
const btnSiguiente = document.querySelector('.flecha-der');
const slides = [...document.querySelectorAll('.slide')];

const DURACION_SOLAPA = 650;
const DURACION_CARTA = 650;
const DURACION_LAYOUT = 550;
const DURACION_CARRUSEL = 700;

let indice = 0;
let posicion = 1;
let carruselOcupado = false;
let arrastrando = false;
let inicioToqueX = 0;
let desplazamientoToque = 0;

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

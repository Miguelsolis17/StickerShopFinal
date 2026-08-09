/* ======================================
   VISTA PREVIA (preview.html)
   Carga la ficha de emergencia desde
   Firestore, muestra el QR y permite
   imprimir o descargar el sticker.
====================================== */

function obtenerUrlImagen(imagen) {
    if (!imagen) return '';

    const ruta = String(imagen).trim();
    if (!ruta) return '';

    if (/^(https?:)?\/\//i.test(ruta) || ruta.startsWith('data:')) {
        return ruta;
    }

    return new URL(ruta, window.location.href).href;
}

function obtenerStickerSeleccionado() {
    try {
        const guardado = localStorage.getItem('ultimoStickerSeleccionado');
        if (guardado) {
            const sticker = JSON.parse(guardado);
            if (sticker && (sticker.nombre || sticker.imagen)) {
                return sticker;
            }
        }
    } catch (error) {
        console.warn('⚠️ No se pudo leer el último sticker guardado:', error);
    }

    try {
        const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
        if (carrito.length > 0) {
            return carrito[carrito.length - 1];
        }
    } catch (error) {
        console.warn('⚠️ No se pudo leer el carrito para la vista previa:', error);
    }

    return null;
}

function normalizarQrStyle(style) {
    const valor = String(style || '').trim().toLowerCase();
    if (valor.includes('blanco') || valor === 'white') return 'blanco';
    if (valor.includes('arco') || valor.includes('rainbow') || valor.includes('holo') || valor.includes('iris')) return 'arcoiris';
    return 'negro';
}

function aplicarEstiloQR(contenedorQR, estilo) {
    const clase = normalizarQrStyle(estilo);
    contenedorQR.classList.remove('negro', 'blanco', 'arcoiris');
    contenedorQR.classList.add(clase);
    return clase;
}

function hslToRgb(h, s, l) {
    const hue = ((h % 360) + 360) % 360;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((hue / 60) % 2 - 1));
    const m = l - c / 2;

    let r = 0, g = 0, b = 0;

    if (hue < 60) {
        r = c; g = x; b = 0;
    } else if (hue < 120) {
        r = x; g = c; b = 0;
    } else if (hue < 180) {
        r = 0; g = c; b = x;
    } else if (hue < 240) {
        r = 0; g = x; b = c;
    } else if (hue < 300) {
        r = x; g = 0; b = c;
    } else {
        r = c; g = 0; b = x;
    }

    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function recolorearQRArcoiris(contenedorQR) {
    const canvas = contenedorQR.querySelector('canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const datos = imageData.data;

    for (let i = 0; i < datos.length; i += 4) {
        const r = datos[i];
        const g = datos[i + 1];
        const b = datos[i + 2];
        const a = datos[i + 3];

        if (a === 0) continue;

        const esPixelNegro = r < 200 || g < 200 || b < 200;
        if (!esPixelNegro) continue;

        const x = (i / 4) % canvas.width;
        const y = Math.floor((i / 4) / canvas.width);
        const hue = (x * 360 / canvas.width + y * 22) % 360;
        const [nr, ng, nb] = hslToRgb(hue, 0.8, 0.55);

        datos[i] = nr;
        datos[i + 1] = ng;
        datos[i + 2] = nb;
        datos[i + 3] = 255;
    }

    ctx.putImageData(imageData, 0, 0);
}

document.addEventListener('DOMContentLoaded', async function () {

    // Inicializar Firebase (definida en firebase-config.js)
    if (typeof initializeFirebase === 'function') {
        initializeFirebase();
    }

    // ====== DEBUG: Verificar que Firebase se inicializó ======
    console.log('🔍 Firebase apps activas:', firebase.apps ? firebase.apps.length : 0);
    // Debe mostrar "1". Si muestra "0", Firebase no se inicializó.

    // Obtener el id de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');

    const contenedorDatos = document.getElementById('ficha-datos');
    const contenedorQR = document.getElementById('qrcode');
    const contenedorImagen = document.getElementById('sticker-image-container');

    if (!contenedorDatos || !contenedorQR) return;

    // Si no hay id, mostrar error
    if (!id) {
        contenedorDatos.innerHTML = '<p style="color:#e74c3c;">❌ No se encontró la ficha de emergencia.</p>';
        return;
    }

    try {
        const db = firebase.firestore();

        // Consultar la ficha por su id
        const doc = await db.collection('perfilesEmergencia').doc(id).get();

        // ====== DEBUG: Verificar que el documento existe ======
        console.log('🔍 ID del documento:', doc.id);
        console.log('🔍 ¿El documento existe?', doc.exists);
        console.log('🔍 Datos del documento:', doc.data());

        if (!doc.exists) {
            contenedorDatos.innerHTML = '<p style="color:#e74c3c;">❌ La ficha de emergencia no existe en Firestore. Verifica que se guardó correctamente.</p>';
            return;
        }

        const datos = doc.data();

        // Mostrar los datos de la ficha
        contenedorDatos.innerHTML = `
            <div class="data-row">
                <span class="label">Nombre</span>
                <span>${datos.nombre || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Edad</span>
                <span>${datos.edad || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Tipo de sangre</span>
                <span>${datos.sangre || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Enfermedades</span>
                <span>${datos.enfermedad || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Medicamentos</span>
                <span>${datos.medicamentos || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Contacto</span>
                <span>${datos.contacto || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Teléfono</span>
                <span>${datos.telefono || '—'}</span>
            </div>
        `;

        const sticker = obtenerStickerSeleccionado();
        const qrStyleInicial = sticker && sticker.qrStyle ? sticker.qrStyle : 'negro';
        if (contenedorImagen) {
            if (sticker && sticker.imagen) {
                const urlImagen = obtenerUrlImagen(sticker.imagen);
                contenedorImagen.innerHTML = `<img src="${urlImagen}" alt="${sticker.nombre || 'Sticker'}">`;
            } else {
                contenedorImagen.innerHTML = '';
            }
        }

        const qrStyleSelector = document.querySelector('.qr-style-selector');
        if (qrStyleSelector) {
            qrStyleSelector.style.display = 'none';
        }

        // ====== GENERAR QR ======
        // Siempre apunta al dominio de producción para que funcione
        // desde cualquier dispositivo al escanear el QR.
        const dominioProduccion = 'https://proyecto-vacac.web.app';
        const textoQR = dominioProduccion + '/verEmergencia.html?id=' + id;

        // ====== DEBUG: Verificar la URL del QR ======
        console.log('🔍 URL dentro del QR:', textoQR);
        console.log('🔍 ID de la ficha:', id);
        console.log('🔍 Dominio usado:', dominioProduccion);

        // ====== VALIDAR librería QRCode ======
        if (!window.QRCode) {
            console.error('❌ La librería QRCode no está cargada. Verifica el CDN en preview.html');
            contenedorQR.innerHTML = '<p style="color:#e74c3c;">❌ La librería QR no se cargó. Verifica tu conexión a Internet.</p>';
            return;
        }

        // ====== VERIFICAR que la URL sea válida ======
        if (!textoQR || textoQR.includes('undefined') || textoQR.includes('null')) {
            console.warn('⚠️ La URL del QR contiene un valor no válido. Revisa el id y el dominio.');
            contenedorQR.innerHTML = '<p style="color:#e67e22;">⚠️ La URL del QR no es válida. Revisa la consola.</p>';
            return;
        }

        function generarQR(texto, estilo = qrStyleInicial) {
            const estiloNormalizado = aplicarEstiloQR(contenedorQR, estilo);
            contenedorQR.innerHTML = '';

            new QRCode(contenedorQR, {
                text: texto,
                width: 200,
                height: 200,
                colorDark: estiloNormalizado === 'blanco' ? '#ffffff' : '#000000',
                colorLight: estiloNormalizado === 'blanco' ? '#121826' : '#ffffff',
                correctLevel: QRCode.CorrectLevel.H
            });

            if (estiloNormalizado === 'arcoiris') {
                recolorearQRArcoiris(contenedorQR);
            }

            console.log('✅ QR generado correctamente con la URL:', texto, 'Estilo:', estiloNormalizado);
        }

        generarQR(textoQR, qrStyleInicial);

    } catch (error) {
        console.error('❌ Error al cargar la ficha:', error);
        contenedorDatos.innerHTML = '<p style="color:#e74c3c;">❌ Error al cargar la ficha. Verifica tu conexión.</p>';
    }

    // Botón volver
    const botonVolver = document.getElementById('volver');
    if (botonVolver) {
        botonVolver.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
    }

    // Botón imprimir
    const botonImprimir = document.getElementById('imprimir');
    if (botonImprimir) {
        botonImprimir.addEventListener('click', () => {
            window.print();
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        });
    }

    // Botón descargar PDF
    const botonDescargar = document.getElementById('descargar');
    if (botonDescargar) {
        botonDescargar.addEventListener('click', () => {
            window.print();
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        });
    }

});


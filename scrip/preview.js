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
        if (contenedorImagen) {
            if (sticker && sticker.imagen) {
                const urlImagen = obtenerUrlImagen(sticker.imagen);
                contenedorImagen.innerHTML = `<img src="${urlImagen}" alt="${sticker.nombre || 'Sticker'}">`;
            } else {
                contenedorImagen.innerHTML = '';
            }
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

        // Limpiar el contenedor antes de generar un nuevo QR
        contenedorQR.innerHTML = '';

        // Generar el QR con nivel de corrección H (máxima resistencia)
        new QRCode(contenedorQR, {
            text: textoQR,
            width: 200,
            height: 200,
            correctLevel: QRCode.CorrectLevel.H
        });

        console.log('✅ QR generado correctamente con la URL:', textoQR);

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


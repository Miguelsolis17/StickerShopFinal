/* ======================================
   VISTA PREVIA (preview.html)
   Carga la ficha de emergencia desde
   MySQL, muestra el QR y permite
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

    const sticker = document.getElementById('emergency-sticker');
    if (sticker) {
        sticker.classList.remove('rainbow-theme');
        if (clase === 'arcoiris') {
            sticker.classList.add('rainbow-theme');
        }
    }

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

function mostrarDatosPerfil(datos) {
    const campos = document.getElementById('profile-fields');
    const foto = document.getElementById('profile-photo');
    const marcadorFoto = document.getElementById('profile-photo-placeholder');

    if (!campos || !foto || !marcadorFoto) return;

    const fotoGuardada = String(datos.foto_rostro || '');
    if (/^fotos\/[a-f0-9]{32}\.(jpg|png|webp)$/i.test(fotoGuardada)) {
        const rutaCodificada = fotoGuardada.split('/').map(encodeURIComponent).join('/');
        foto.src = new URL('../backend/uploads/' + rutaCodificada, window.location.href).href;
        foto.hidden = false;
        marcadorFoto.hidden = true;
        foto.addEventListener('error', () => {
            foto.hidden = true;
            marcadorFoto.hidden = false;
        }, { once: true });
    }

    const datosFicha = [
        ['Nombre', datos.nombre],
        ['Edad', datos.edad],
        ['Tipo de sangre', datos.sangre],
        ['Alergias', datos.alergias, true],
        ['Enfermedades', datos.enfermedad, true],
        ['Medicamentos', datos.medicamentos, true],
        ['Contacto de emergencia', datos.contacto, true],
        ['Teléfono', datos.telefono]
    ];

    campos.replaceChildren();

    datosFicha.forEach(([etiqueta, valor, anchoCompleto]) => {
        const contenedor = document.createElement('div');
        contenedor.className = 'profile-field' + (anchoCompleto ? ' profile-field--wide' : '');

        const titulo = document.createElement('dt');
        titulo.textContent = etiqueta;

        const contenido = document.createElement('dd');
        contenido.textContent = valor === null || valor === undefined || valor === ''
            ? '—'
            : String(valor);

        contenedor.append(titulo, contenido);
        campos.appendChild(contenedor);
    });
}

document.addEventListener('DOMContentLoaded', async function () {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token') || urlParams.get('id') || localStorage.getItem('perfilDocId');

    const contenedorQR = document.getElementById('qrcode');

    if (!contenedorQR) return;

    // Si no hay id, mostrar error
    if (!token) {
        contenedorQR.innerHTML = '<p style="color:#e74c3c; font-size: 14px;">❌ No se encontró la ficha.</p>';
        return;
    }

    try {
        const respuesta = await fetch(
            '../backend/api/consultar-perfil.php?token=' + encodeURIComponent(token),
            { headers: { 'Accept': 'application/json' } }
        );
        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(resultado.message || 'La ficha no existe.');
        }

        const datos = resultado.perfil;
        mostrarDatosPerfil(datos);

        const sticker = obtenerStickerSeleccionado();
        const qrStyleInicial = sticker && sticker.qrStyle ? sticker.qrStyle : 'negro';

        const qrStyleSelector = document.querySelector('.qr-style-selector');
        if (qrStyleSelector) {
            qrStyleSelector.style.display = 'none';
        }

        // Apunta a la página pública conservando el mismo dominio y carpeta
        const urlEmergencia = new URL('verEmergencia.html', window.location.href);
        urlEmergencia.searchParams.set('token', token);
        const textoQR = urlEmergencia.href;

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
        contenedorQR.innerHTML = '<p style="color:#e74c3c; font-size: 14px;">❌ Error al cargar la ficha.</p>';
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
        });
    }

    // Botón descargar PDF
    const botonDescargar = document.getElementById('descargar');
    if (botonDescargar) {
        botonDescargar.addEventListener('click', () => {
            window.print();
        });
    }

});


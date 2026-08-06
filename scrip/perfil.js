/* ==========================================
   PERFIL DE EMERGENCIA (FIREBASE FIRESTORE)
   Usa el SDK compat cargado en perfil.html
========================================== */

document.addEventListener('DOMContentLoaded', function () {

    // Inicializar Firebase (definida en firebase-config.js)
    if (typeof initializeFirebase === 'function') {
        initializeFirebase();
    }

    const urlParams = new URLSearchParams(window.location.search);
    const pedidoId = urlParams.get('pedido');
    const mensaje = document.createElement('p');
    mensaje.id = 'pedido-msg';
    mensaje.style.marginBottom = '15px';
    mensaje.style.color = '#6c5ce7';
    mensaje.style.fontWeight = '600';

    if (pedidoId) {
        mensaje.textContent = 'Tu pedido quedó registrado. Completa tu ficha de emergencia para continuar.';
        const contenedor = document.querySelector('.perfil-container');
        if (contenedor && !document.getElementById('pedido-msg')) {
            contenedor.insertBefore(mensaje, contenedor.firstChild.nextSibling);
        }
    }

    const formulario = document.getElementById('perfilForm') || document.querySelector('form');
    if (!formulario) return;

    formulario.addEventListener('submit', async (e) => {

        e.preventDefault();

        const datos = {
            nombre: document.getElementById('nombre').value.trim(),
            edad: document.getElementById('edad').value,
            sangre: document.getElementById('sangre').value,
            enfermedad: document.getElementById('enfermedad').value.trim(),
            medicamentos: document.getElementById('medicamentos').value.trim(),
            contacto: document.getElementById('contacto').value.trim(),
            telefono: document.getElementById('telefono').value.trim(),
            fechaRegistro: new Date()
        };

        // Validación mínima
        if (!datos.nombre) {
            alert('❌ Por favor ingresa tu nombre completo.');
            return;
        }

        const boton = formulario.querySelector('button[type="submit"]');
        boton.disabled = true;
        boton.textContent = 'Guardando...';

        try {

// Usar Firestore del SDK compat (global `firebase`)
            const db = firebase.firestore();

// Guarda el documento y recibe su ID único (equivale a addDoc)
            // docRef = Document Reference (referencia al documento recién creado)
            const docRef = await db.collection('perfilesEmergencia').add(datos);

// docRef.id es el ID único del documento (ej: cCOuUcldhw4DpCSZJCVog)
            console.log('ID del documento creado:', docRef.id);

// Guardar el ID del documento para usarlo luego en el QR
            localStorage.setItem('perfilDocId', docRef.id);

            if (pedidoId) {
                localStorage.setItem('ultimoPedidoResumen', JSON.stringify({
                    id: pedidoId,
                    perfilId: docRef.id
                }));
            }

            alert('✅ Ficha de emergencia guardada correctamente. Generando vista previa...');

            // Redirigir a la vista previa del sticker con la ficha
            window.location.href = 'preview.html?id=' + docRef.id;

        } catch (error) {

            console.error(error);

            alert('❌ Error al guardar la información. Verifica tu conexión.');

            boton.disabled = false;
            boton.textContent = 'Guardar información';

        }

    });

});


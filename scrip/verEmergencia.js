/* ======================================
   VER EMERGENCIA (verEmergencia.html)
   Página pública que lee el id de la URL,
   consulta Firestore y muestra la ficha
   de emergencia.
====================================== */

document.addEventListener('DOMContentLoaded', async function () {

    // Inicializar Firebase (definida en firebase-config.js)
    if (typeof initializeFirebase === 'function') {
        initializeFirebase();
    }

    // Obtener el id de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');

    const contenedor = document.getElementById('ficha');
    const cargando = document.getElementById('cargando');

    if (!contenedor) return;

    // Si no hay id
    if (!id) {
        contenedor.innerHTML = `
            <div class="alert-banner">
                ❌ No se encontró el código de la ficha.
                <br>Escanea el código QR de nuevo.
            </div>
        `;
        return;
    }

    try {
        const db = firebase.firestore();

        // Consultar la ficha por su id
        const doc = await db.collection('perfilesEmergencia').doc(id).get();

        if (!doc.exists) {
            cargando.style.display = 'none';
            contenedor.innerHTML = `
                <div class="alert-banner">
                    ❌ La ficha de emergencia no existe o fue eliminada.
                </div>
            `;
            return;
        }

        const datos = doc.data();

        // Mostrar la ficha
        cargando.style.display = 'none';
        contenedor.innerHTML = `
            <div class="data-row">
                <span class="label">Nombre</span>
                <span class="value">${datos.nombre || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Edad</span>
                <span class="value">${datos.edad || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Tipo de sangre</span>
                <span class="value">${datos.sangre || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Enfermedades</span>
                <span class="value">${datos.enfermedad || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Medicamentos</span>
                <span class="value">${datos.medicamentos || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Contacto de emergencia</span>
                <span class="value">${datos.contacto || '—'}</span>
            </div>
            <div class="data-row">
                <span class="label">Teléfono</span>
                <span class="value">${datos.telefono || '—'}</span>
            </div>
            <div class="alert-banner">
                ⚠️ Si esta persona está en peligro, contacta a los servicios de emergencia.
            </div>
        `;

    } catch (error) {
        console.error('Error al cargar la ficha:', error);
        cargando.style.display = 'none';
        contenedor.innerHTML = `
            <div class="alert-banner">
                ❌ Error al cargar la información. Verifica tu conexión.
            </div>
        `;
    }

});

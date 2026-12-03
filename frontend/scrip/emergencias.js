/* ==========================================
   REGISTRO DE EMERGENCIAS (FIREBASE FIRESTORE)
   Usa el SDK compat cargado vía CDN.
   Requiere que el HTML incluya:
   - firebase-app-compat.js
   - firebase-firestore-compat.js
   - firebase/firebase-config.js
========================================== */

document.addEventListener('DOMContentLoaded', function () {

    // Inicializar Firebase (definida en firebase-config.js)
    if (typeof initializeFirebase === 'function') {
        initializeFirebase();
    }

    const formulario = document.getElementById('emergenciaForm');
    if (!formulario) return;

    formulario.addEventListener('submit', async (e) => {

        e.preventDefault();

        const nombre = document.getElementById('nombre').value.trim();
        const telefono = document.getElementById('telefono').value.trim();
        const tipoMoto = document.getElementById('tipoMoto').value;
        const placa = document.getElementById('placa').value.trim();
        const ubicacion = document.getElementById('ubicacion').value.trim();

        if (!nombre || !telefono) {
            alert('❌ Por favor completa al menos nombre y teléfono.');
            return;
        }

        try {

            const db = firebase.firestore();
            const user = firebaseAuth && firebaseAuth.currentUser
                ? firebaseAuth.currentUser
                : null;

            if (!user) {
                alert('Debes iniciar sesion para registrar una emergencia.');
                window.location.href = 'login.html';
                return;
            }

            await db.collection('emergencias').add({
                usuarioUid: user.uid,
                nombre,
                telefono,
                tipoMoto,
                placa,
                ubicacion,
                fecha: new Date()
            });

            alert('✅ Emergencia registrada correctamente');

            formulario.reset();

        } catch (error) {

            console.error(error);

            alert('❌ Error al guardar la información. Verifica tu conexión.');

        }

    });

});


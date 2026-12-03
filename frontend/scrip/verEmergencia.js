/* ======================================
   VER EMERGENCIA (verEmergencia.html)
   Consulta el perfil desde MySQL usando
   el token incluido en el codigo QR.
====================================== */

document.addEventListener('DOMContentLoaded', async function () {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token') || urlParams.get('id');

    const contenedor = document.getElementById('ficha');
    const cargando = document.getElementById('cargando');

    if (!contenedor) return;

    if (!token) {
        contenedor.innerHTML = `
            <div class="alert-banner">
                ❌ No se encontró el código de la ficha.
                <br>Escanea el código QR de nuevo.
            </div>
        `;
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
        const escapar = (value) => {
            const div = document.createElement('div');
            div.textContent = value == null || value === '' ? '—' : String(value);
            return div.innerHTML;
        };

        // Mostrar la ficha
        cargando.style.display = 'none';
        contenedor.innerHTML = `
            <div class="data-row">
                <span class="label">Nombre</span>
                <span class="value">${escapar(datos.nombre)}</span>
            </div>
            <div class="data-row">
                <span class="label">Edad</span>
                <span class="value">${escapar(datos.edad)}</span>
            </div>
            <div class="data-row">
                <span class="label">Tipo de sangre</span>
                <span class="value">${escapar(datos.sangre)}</span>
            </div>
            <div class="data-row">
                <span class="label">Enfermedades</span>
                <span class="value">${escapar(datos.enfermedad)}</span>
            </div>
            <div class="data-row">
                <span class="label">Medicamentos</span>
                <span class="value">${escapar(datos.medicamentos)}</span>
            </div>
            <div class="data-row">
                <span class="label">Contacto de emergencia</span>
                <span class="value">${escapar(datos.contacto)}</span>
            </div>
            <div class="data-row">
                <span class="label">Teléfono</span>
                <span class="value">${escapar(datos.telefono)}</span>
            </div>
            <div class="call-contact" id="call-contact" hidden>
                <p>¿Quieres llamar a su contacto de emergencias?</p>
                <a class="call-button" id="call-emergency-contact"></a>
            </div>
            <div class="alert-banner">
                ⚠️ Si esta persona está en peligro, contacta a los servicios de emergencia.
            </div>
        `;

        const telefonoLlamada = String(datos.telefono || '').replace(/[^\d+]/g, '');
        if (/^\+?\d{7,15}$/.test(telefonoLlamada)) {
            const llamada = document.getElementById('call-emergency-contact');
            const bloqueLlamada = document.getElementById('call-contact');
            llamada.href = 'tel:' + telefonoLlamada;
            llamada.textContent = datos.contacto
                ? 'Llamar a ' + datos.contacto
                : 'Llamar al contacto de emergencia';
            llamada.setAttribute('aria-label', llamada.textContent);
            bloqueLlamada.hidden = false;
        }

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


document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("perfilForm");

    if (!formulario) return;

    formulario.addEventListener("submit", async function (e) {

        e.preventDefault();

        const boton = formulario.querySelector('button[type="submit"]');

        const foto = document.getElementById("foto");

        if (!foto || !foto.files.length) {
            alert("Selecciona una fotografía de tu rostro.");
            return;
        }

        const datos = new FormData();

        datos.append("nombre", document.getElementById("nombre").value.trim());
        datos.append("edad", document.getElementById("edad").value);
        datos.append("sangre", document.getElementById("sangre").value);

        datos.append(
            "alergias",
            document.getElementById("alergias")?.value.trim() || ""
        );

        datos.append(
            "enfermedad",
            document.getElementById("enfermedad").value.trim()
        );

        datos.append(
            "medicamentos",
            document.getElementById("medicamentos").value.trim()
        );

        datos.append("contacto", document.getElementById("contacto").value.trim());
        datos.append("telefono", document.getElementById("telefono").value.trim());
        datos.append("foto", foto.files[0]);

        boton.disabled = true;
        boton.textContent = "Guardando...";

        try {

            const respuesta = await fetch(
                "../backend/api/guardar-perfil.php",
                {
                    method: "POST",
                    body: datos
                }
            );

            const cuerpo = await respuesta.text();
            let resultado;

            try {
                resultado = JSON.parse(cuerpo);
            } catch (error) {
                console.error("Respuesta no válida del servidor:", cuerpo);
                throw new Error("El servidor devolvió una respuesta inválida. Revisa el registro de errores PHP.");
            }

            if (!respuesta.ok || !resultado.success) {
                throw new Error(resultado.message || "Error al guardar.");
            }

            localStorage.setItem(
                "perfilDocId",
                resultado.token
            );

            localStorage.setItem(
                "perfilId",
                resultado.id_perfil
            );

            alert("Perfil guardado correctamente en MySQL.");
            window.location.href = "preview.html?token=" + encodeURIComponent(resultado.token);

        } catch (error) {

            console.error(error);

            alert(error.message);

            boton.disabled = false;
            boton.textContent = "Guardar información";
        }

    });

});
# Plan de Implementación - Flujo de Ficha de Emergencia

## Flujo deseado
Inicio → Registro → Login → Catálogo → Carrito → Checkout → Ficha médica (perfil.html) → Guardar en Firebase → Generar QR → Vista previa (preview.html) → Descargar/Imprimir → Pegar sticker → Escanear QR → Página pública (verEmergencia.html)

## Pasos a completar:

- [x] 1. Crear `checkout.html` (pantalla de pago con resumen del carrito)
- [x] 2. Crear `scrip/checkout.js` (mostrar resumen, total, botón continuar)
- [x] 3. Modificar `carrito.html` (botón "Crear QR" → "Checkout")
- [x] 4. Modificar `scrip/carrito.js` (redirigir a `checkout.html`)
- [x] 5. Modificar `scrip/perfil.js` (redirigir a `preview.html` tras guardar y generar QR)
- [x] 6. Crear `preview.html` (vista previa del sticker con ficha + QR + imprimir/descargar)
- [x] 7. Crear `scrip/preview.js` (cargar ficha, mostrar QR, imprimir/descargar PDF)
- [x] 8. Crear `verEmergencia.html` (página pública que lee el id y muestra la ficha)
- [x] 9. Crear `scrip/verEmergencia.js` (consulta a Firestore y renderizado)
- [x] 10. Actualizar `index.html` (enlaces de navegación si es necesario)
- [x] 11. Eliminar `crearQR.html`, `scrip/crearQR.html` y `scrip/crearQR.js` (ya no se usan)

## Nuevas correcciones (feedback del usuario)

- [x] 12. Corregir `scrip/preview.js` (dominio fijo del QR, limpiar contenedor, validar librería, correctLevel H, logs)
- [x] 13. Eliminar bloque de carrito duplicado en `scrip/script.js` (causa del doble añadido)
- [x] 14. Agregar verificación de autenticación al botón "Comprar" en `scrip/carrito.js`
- [x] 15. Agregar verificación de autenticación en `carrito.html` (redirigir a login si no hay sesión)
- [x] 16. Agregar Firebase SDK + verificación de autenticación en `checkout.html` / `scrip/checkout.js`
- [x] 17. Actualizar `index.html` con Firebase SDK y enlace "Iniciar sesión"

/* ======================================
   CHECKOUT (checkout.html)
   Muestra el resumen del carrito y
   permite continuar a la ficha médica.
====================================== */

document.addEventListener('DOMContentLoaded', function () {
    const contenedor = document.getElementById('checkout-items');
    const totalElemento = document.getElementById('checkout-total');
    const botonVolver = document.getElementById('volver-carrito');
    const botonContinuar = document.getElementById('continuar-ficha');

    function cargarResumen() {
        const carrito = (() => {
            try {
                return JSON.parse(localStorage.getItem('carrito')) || [];
            } catch (e) {
                return [];
            }
        })();

        if (!contenedor || !totalElemento) return;

        if (carrito.length === 0) {
            contenedor.innerHTML = `
            <tr>
                <td colspan="2" class="empty-cart">
                    El carrito está vacío
                </td>
            </tr>`;
            totalElemento.textContent = '$0.00';
            return;
        }

        contenedor.innerHTML = '';
        let total = 0;

        carrito.forEach((producto) => {
            const fila = document.createElement('tr');
            const nombreNormalizado = String(producto.nombre || '').trim() || 'Sticker';
            const urlImagen = producto.imagen ? producto.imagen : '';
            fila.innerHTML = `
                <td class="product-cell">
                    ${urlImagen ? `<img src="${urlImagen}" alt="${nombreNormalizado}" class="cart-product-image">` : ''}
                    <div class="cart-product-name">${nombreNormalizado}</div>
                </td>
                <td class="price-cell">$${Number(producto.precio).toFixed(2)}</td>
            `;
            contenedor.appendChild(fila);
            total += Number(producto.precio) || 0;
        });

        totalElemento.textContent = '$' + total.toFixed(2);
    }

    if (botonVolver) {
        botonVolver.addEventListener('click', () => {
            window.location.href = 'carrito.html';
        });
    }

    if (botonContinuar) {
        botonContinuar.addEventListener('click', async () => {
            const carrito = (() => {
                try {
                    return JSON.parse(localStorage.getItem('carrito')) || [];
                } catch (e) {
                    return [];
                }
            })();

            if (carrito.length === 0) {
                alert('❌ Tu carrito está vacío. Agrega stickers primero.');
                return;
            }

            if (typeof initializeFirebase === 'function') {
                initializeFirebase();
            }

            const auth = window.firebaseAuth || firebaseAuth;
            const user = auth && auth.currentUser ? auth.currentUser : null;

            if (!user) {
                window.location.href = 'registro.html';
                return;
            }

            botonContinuar.disabled = true;
            botonContinuar.textContent = 'Guardando pedido...';

            try {
                const db = firebase.firestore();
                const total = carrito.reduce((sum, producto) => sum + (Number(producto.precio) || 0), 0);
                const pedido = {
                    usuarioUid: user.uid,
                    usuarioEmail: user.email || '',
                    usuarioNombre: user.displayName || 'Usuario',
                    productos: carrito,
                    total: Number(total.toFixed(2)),
                    estado: 'pendiente',
                    metodoPago: 'efectivo',
                    estadoPago: 'pendiente',
                    fecha: new Date()
                };

                const docRef = await db.collection('pedidos').add(pedido);
                localStorage.removeItem('carrito');
                localStorage.setItem('ultimoPedidoResumen', JSON.stringify({
                    id: docRef.id,
                    total: pedido.total,
                    productos: carrito,
                    email: pedido.usuarioEmail,
                    metodoPago: pedido.metodoPago,
                    estadoPago: pedido.estadoPago
                }));

                localStorage.setItem('pedidoRecienteId', docRef.id);
                window.location.href = 'perfil.html?pedido=' + docRef.id;
            } catch (error) {
                console.error('❌ Error al guardar el pedido:', error);
                alert('❌ No se pudo guardar el pedido. Intenta de nuevo.');
                botonContinuar.disabled = false;
                botonContinuar.textContent = 'Confirmar pedido en efectivo';
            }
        });
    }

    cargarResumen();
});

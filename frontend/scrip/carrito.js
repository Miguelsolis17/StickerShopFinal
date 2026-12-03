/* ======================================
   SISTEMA DE CARRITO
====================================== */

function normalizarNombreSticker(nombre) {
    const valor = String(nombre || '').trim();

    const equivalencias = {
        'sticker transparente': 'Sticker Transparente',
        'transparente': 'Sticker Transparente',
        'blanco y negro': 'Blanco y Negro',
        'sticker blanco y negro': 'Blanco y Negro',
        'sticker arcoiris': 'Sticker arcoiris',
        'arcoiris': 'Sticker arcoiris',
        'sticker holográfico': 'Sticker arcoiris',
        'holográfico': 'Sticker arcoiris'
    };

    const clave = valor.toLowerCase();
    return equivalencias[clave] || valor;
}

function obtenerCarrito() {
    try {
        const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
        return carrito.map((producto) => ({
            ...producto,
            nombre: normalizarNombreSticker(producto.nombre)
        }));
    } catch (e) {
        return [];
    }
}

function guardarCarrito(carrito) {
    const carritoNormalizado = (carrito || []).map((producto) => ({
        ...producto,
        nombre: normalizarNombreSticker(producto.nombre)
    }));
    localStorage.setItem('carrito', JSON.stringify(carritoNormalizado));
}

// Actualizar contador del carrito en el navbar
function actualizarContadorCarrito() {
    const contador = document.getElementById('cart-count');
    if (!contador) return;
    contador.textContent = obtenerCarrito().length;
}

function usuarioAutenticado() {
    try {
        const auth = window.firebaseAuth || firebaseAuth;
        if (auth && typeof auth.currentUser !== 'undefined') {
            return !!auth.currentUser;
        }

        if (window.firebase && window.firebase.auth) {
            const authFallback = window.firebase.auth();
            if (authFallback && typeof authFallback.currentUser !== 'undefined') {
                return !!authFallback.currentUser;
            }
        }
    } catch (error) {
        console.warn('No se pudo leer el estado de autenticación:', error);
    }

    return false;
}

function esperarAutenticacion(callback) {
    if (usuarioAutenticado()) {
        callback(true);
        return;
    }

    const auth = window.firebaseAuth || firebaseAuth;
    if (!auth) {
        callback(false);
        return;
    }

    let resuelto = false;

    const unsubscribe = auth.onAuthStateChanged(function (user) {
        if (resuelto) return;
        resuelto = true;
        unsubscribe();
        callback(!!user);
    });

    setTimeout(function () {
        if (!resuelto) {
            resuelto = true;
            unsubscribe();
            callback(usuarioAutenticado());
        }
    }, 1500);
}

// Mostrar notificación
function showNotification(message, isError = false) {
    const notif = document.getElementById('notification');
    if (!notif) {
        alert(message);
        return;
    }
    notif.textContent = message;
    notif.style.background = isError ? '#e74c3c' : '#6c5ce7';
    notif.classList.add('show');
    setTimeout(() => notif.classList.remove('show'), 3000);
}

function obtenerUrlImagen(imagen) {
    if (!imagen) return '';

    const ruta = String(imagen).trim();
    if (!ruta) return '';

    if (/^(https?:)?\/\//i.test(ruta) || ruta.startsWith('data:')) {
        return ruta;
    }

    return new URL(ruta, window.location.href).href;
}

/* =====================================
   BOTONES "COMPRAR" (index.html)
   Requiere iniciar sesión / registrarse
   antes de agregar al carrito.
===================================== */
document.querySelectorAll('.buy-btn').forEach(boton => {

    boton.addEventListener('click', function () {

        esperarAutenticacion((autenticado) => {
            if (!autenticado) {
                localStorage.removeItem('carrito');
                actualizarContadorCarrito();
                showNotification('🔒 Debes iniciar sesión o registrarte para comprar.', true);
                setTimeout(() => {
                    window.location.href = 'registro.html';
                }, 1500);
                return;
            }

            const producto = {
                nombre: normalizarNombreSticker(this.dataset.name || 'Sticker'),
                precio: Number(this.dataset.price),
                imagen: this.dataset.image || '',
                qrStyle: this.dataset.qrStyle || 'negro'
            };

            if (!producto.nombre || isNaN(producto.precio)) {
                showNotification('❌ Error al agregar el producto.', true);
                return;
            }

            const carrito = obtenerCarrito();
            carrito.push(producto);
            guardarCarrito(carrito);
            localStorage.setItem('ultimoStickerSeleccionado', JSON.stringify(producto));
            actualizarContadorCarrito();

            showNotification('🛒 ' + producto.nombre + ' agregado al carrito');
        });
    });

});

// Al cargar la página, sincronizar el contador
document.addEventListener('DOMContentLoaded', function () {
    actualizarContadorCarrito();

    if (typeof initializeFirebase === 'function') {
        initializeFirebase();
    }

    if (typeof onAuthStateChanged === 'function') {
        onAuthStateChanged(function () {
            actualizarContadorCarrito();
        });
    }
});

/* =====================================
   PÁGINA DEL CARRITO (carrito.html)
===================================== */
document.addEventListener('DOMContentLoaded', function () {
    const contenedor = document.getElementById('cart-items');

    if (!contenedor) return;

    esperarAutenticacion((autenticado) => {
        if (!autenticado) {
            localStorage.removeItem('carrito');
            actualizarContadorCarrito();
            showNotification('🔒 Debes iniciar sesión o registrarte para ver tu carrito.', true);
            setTimeout(() => {
                window.location.href = 'registro.html';
            }, 1500);
            return;
        }

        mostrarCarrito();
    });
});

function mostrarCarrito() {

    const contenedor = document.getElementById('cart-items');
    const totalElemento = document.getElementById('total');

    if (!contenedor || !totalElemento) return;

    if (!usuarioAutenticado()) {
        localStorage.removeItem('carrito');
        actualizarContadorCarrito();
        return;
    }

    const carrito = obtenerCarrito();
    let total = 0;

    // Si no hay productos
    if (carrito.length === 0) {
        contenedor.innerHTML = `
        <tr>
            <td colspan="2" class="empty-cart">
                El carrito está vacío
            </td>
        </tr>
        `;
        totalElemento.textContent = '$0.00';
        return;
    }

    // Mostrar productos
    contenedor.innerHTML = '';

    carrito.forEach((producto, index) => {

        const fila = document.createElement('tr');

        const urlImagen = obtenerUrlImagen(producto.imagen);

        fila.innerHTML = `
            <td class="product-cell">
                ${urlImagen ? `<img src="${urlImagen}" alt="${producto.nombre}" class="cart-product-image">` : ''}
                <div class="cart-product-name">${producto.nombre}</div>
            </td>
            <td class="price-cell">
                $${Number(producto.precio).toFixed(2)}
                <button
                    class="btn-remove"
                    data-index="${index}"
                    title="Quitar producto"
                >✕</button>
            </td>
        `;

        contenedor.appendChild(fila);

        total += Number(producto.precio) || 0;

    });

    totalElemento.textContent = '$' + total.toFixed(2);

    // Botones para eliminar productos individuales
    contenedor.querySelectorAll('.btn-remove').forEach(boton => {
        boton.addEventListener('click', function () {
            const index = Number(this.dataset.index);
            const carritoActual = obtenerCarrito();
            carritoActual.splice(index, 1);
            guardarCarrito(carritoActual);
            mostrarCarrito();
            actualizarContadorCarrito();
        });
    });
}

/* =====================================
   BOTÓN VACIAR CARRITO
===================================== */
const botonVaciar = document.getElementById('clear-cart');

if (botonVaciar) {

    botonVaciar.addEventListener('click', function () {

        const carrito = obtenerCarrito();

        if (carrito.length === 0) {
            showNotification('El carrito ya está vacío.');
            return;
        }

        // Eliminamos productos guardados
        localStorage.removeItem('carrito');

        mostrarCarrito();
        actualizarContadorCarrito();

        showNotification('🗑️ Carrito vaciado');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 700);
    });

}

/* =====================================
   BOTÓN CHECKOUT
===================================== */
const botonCheckout = document.getElementById('checkout-btn');

if (botonCheckout) {

    botonCheckout.addEventListener('click', () => {

        const carrito = obtenerCarrito();

        if (carrito.length === 0) {
            showNotification('❌ Tu carrito está vacío. Agrega stickers primero.', true);
            return;
        }

        // Redirige a la página de checkout (pago)
        window.location.href = 'checkout.html';

    });

}


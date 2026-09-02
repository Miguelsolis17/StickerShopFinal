/* ======= NOTIFICATION ======= */
function showNotification(message, isError = false) {
  const notif = document.getElementById('notification');
  if (!notif) return;
  notif.textContent = message;
  notif.style.background = isError ? '#e74c3c' : '#6c5ce7';
  notif.classList.add('show');
  setTimeout(() => notif.classList.remove('show'), 3000);
}

/* ======= MOBILE MENU ======= */
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');

if (menuToggle && navMenu) {
  menuToggle.addEventListener('click', function () {
    navMenu.classList.toggle('open');
  });

  // Close menu when a link is clicked
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
    });
  });
}

/* ======= FAQ ACCORDION ======= */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', function () {
    const item = this.parentElement;
    item.classList.toggle('active');
  });
});

/* ======= CONTACT FORM ======= */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const nombre = this.querySelector('input[name="nombre"]').value.trim();
    const email = this.querySelector('input[name="email"]').value.trim();
    const mensaje = this.querySelector('textarea[name="mensaje"]').value.trim();

    if (!nombre || !email || !mensaje) {
      showNotification('Por favor completa todos los campos.', true);
      return;
    }

    const submitButton = this.querySelector('button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Enviando...';
    }

    try {
      const response = await fetch('https://formsubmit.co/ajax/jmiguelsolis17@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          name: nombre,
          email: email,
          message: mensaje,
          _subject: 'Mensaje desde StickerShop',
          _captcha: 'false'
        }).toString()
      });

      if (!response.ok) {
        throw new Error('No se pudo enviar el mensaje');
      }

      showNotification('✅ Mensaje enviado correctamente.');
      contactForm.reset();
    } catch (error) {
      console.error('Error al enviar el mensaje:', error);
      const asunto = encodeURIComponent('Mensaje desde StickerShop');
      const cuerpo = encodeURIComponent(`Nombre: ${nombre}\nCorreo: ${email}\n\nMensaje:\n${mensaje}`);
      const mailtoLink = `mailto:jmiguelsolis17@gmail.com?subject=${asunto}&body=${cuerpo}`;
      window.location.href = mailtoLink;
      showNotification('📧 Se abrió tu cliente de correo para terminar de enviar el mensaje.');
      contactForm.reset();
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = 'Enviar mensaje';
      }
    }
  });
}



// ==========================================
// INICIALIZAR FIREBASE AL CARGAR
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
  if (typeof initializeFirebase === 'function') {
    initializeFirebase();
  }

  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('theme');

  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    if (themeToggle) themeToggle.checked = true;
  } else {
    if (themeToggle) themeToggle.checked = false;
  }

  if (themeToggle) {
    themeToggle.addEventListener('change', function () {
      const isDark = themeToggle.checked;
      document.body.classList.toggle('dark-theme', isDark);
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  const recommendationResult = document.getElementById('helmetRecommendation');
  const recommendationButtons = document.querySelectorAll('.recommendation-option');
  const recommendationToggle = document.querySelector('.recommendation-toggle');
  const recommendationPalette = document.getElementById('helmetColorPalette');

  if (recommendationToggle && recommendationPalette) {
    recommendationToggle.addEventListener('click', () => {
      const isHidden = recommendationPalette.hasAttribute('hidden');
      recommendationPalette.toggleAttribute('hidden');
      recommendationToggle.setAttribute('aria-expanded', String(!isHidden));
    });
  }

  if (recommendationResult && recommendationButtons.length > 0) {
    const recommendations = {
      negro: {
        name: 'Negro',
        sticker: 'blanco',
        text: 'Tu casco es negro. Te recomendamos un sticker blanco para mayor contraste.'
      },
      blanco: {
        name: 'Blanco',
        sticker: 'negro',
        text: 'Tu casco es blanco. Te recomendamos un sticker negro para mayor contraste.'
      },
      azul: {
        name: 'Azul',
        sticker: 'blanco',
        text: 'Tu casco es azul. Te recomendamos un sticker blanco para que resalte mejor.'
      },
      rojo: {
        name: 'Rojo',
        sticker: 'blanco',
        text: 'Tu casco es rojo. Te recomendamos un sticker blanco para lograr mejor visibilidad.'
      },
      verde: {
        name: 'Verde',
        sticker: 'blanco',
        text: 'Tu casco es verde. Te recomendamos un sticker blanco para mayor contraste.'
      },
      amarillo: {
        name: 'Amarillo',
        sticker: 'negro',
        text: 'Tu casco es amarillo. Te recomendamos un sticker negro para asegurar mejor legibilidad.'
      },
      naranja: {
        name: 'Naranja',
        sticker: 'negro',
        text: 'Tu casco es naranja. Te recomendamos un sticker negro para un mejor contraste.'
      },
      rosado: {
        name: 'Rosado',
        sticker: 'negro',
        text: 'Tu casco es rosado. Te recomendamos un sticker negro para que destaque mejor.'
      },
      morado: {
        name: 'Morado',
        sticker: 'blanco',
        text: 'Tu casco es morado. Te recomendamos un sticker blanco para un mejor contraste.'
      },
      gris: {
        name: 'Gris',
        sticker: 'negro',
        text: 'Tu casco es gris. Te recomendamos un sticker negro para mayor legibilidad.'
      },
      multicolor: {
        name: 'Multicolor',
        sticker: 'negro',
        text: 'Tu casco es multicolor. Te recomendamos un sticker negro para una mejor legibilidad.'
      }
    };

    recommendationButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const color = button.dataset.color;
        const recommendation = recommendations[color] || {
          name: 'Este color',
          sticker: 'blanco',
          text: 'Te recomendamos un sticker blanco para mayor visibilidad.'
        };

        recommendationResult.textContent = recommendation.text;
        recommendationPalette.setAttribute('hidden', 'hidden');
        recommendationToggle.setAttribute('aria-expanded', 'false');

        recommendationButtons.forEach((item) => {
          item.classList.toggle('active', item === button);
        });
      });
    });
  }
});

/* ======= REGISTRATION FORM (FIREBASE) ======= */
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  const nombre = document.getElementById('nombre');
  const apellidos = document.getElementById('apellidos');
  const correo = document.getElementById('correo');
  const password = document.getElementById('password');
  const registerBtn = document.getElementById('registerBtn');
  const registerMessage = document.getElementById('registerMessage');

  const nombreError = document.getElementById('nombreError');
  const apellidosError = document.getElementById('apellidosError');
  const correoError = document.getElementById('correoError');
  const passwordError = document.getElementById('passwordError');

  function setError(input, errorEl, message) {
    errorEl.textContent = message;
    errorEl.classList.add('visible');
    input.style.borderColor = '#e74c3c';
  }

  function clearError(input, errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
    input.style.borderColor = '#ddd';
  }

  function showMessage(el, msg, isError = false) {
    el.textContent = msg;
    el.style.display = 'block';
    el.style.background = isError ? '#fef2f2' : '#f0fdf4';
    el.style.color = isError ? '#dc2626' : '#16a34a';
    el.style.padding = '12px 16px';
    el.style.borderRadius = '10px';
    el.style.marginBottom = '20px';
    el.style.border = isError ? '1px solid #fecaca' : '1px solid #bbf7d0';
    el.style.fontSize = '14px';
  }

  // Real-time validation clearing
  [nombre, apellidos, correo, password].forEach((input, i) => {
    const errors = [nombreError, apellidosError, correoError, passwordError];
    input.addEventListener('input', () => clearError(input, errors[i]));
  });

  registerForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    let valid = true;

    // Validate nombre
    if (nombre.value.trim().length < 2) {
      setError(nombre, nombreError, 'El nombre debe tener al menos 2 caracteres.');
      valid = false;
    } else {
      clearError(nombre, nombreError);
    }

    // Validate apellidos
    if (apellidos.value.trim().length < 2) {
      setError(apellidos, apellidosError, 'Los apellidos deben tener al menos 2 caracteres.');
      valid = false;
    } else {
      clearError(apellidos, apellidosError);
    }

    // Validate correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo.value.trim())) {
      setError(correo, correoError, 'Ingresa un correo electrónico válido.');
      valid = false;
    } else {
      clearError(correo, correoError);
    }

    // Validate password
    if (password.value.length < 6) {
      setError(password, passwordError, 'La contraseña debe tener al menos 6 caracteres.');
      valid = false;
    } else {
      clearError(password, passwordError);
    }

    if (!valid) return;

    // Deshabilitar botón mientras se procesa
    registerBtn.disabled = true;
    registerBtn.textContent = 'Registrando...';

    // Construir nombre completo
    const nombreCompleto = `${nombre.value.trim()} ${apellidos.value.trim()}`;

    // Registrar con Firebase
    const result = await registerWithFirebase(correo.value.trim(), password.value, nombreCompleto);

   if (result.success) {

    showMessage(
        registerMessage,
        '✅ Cuenta creada con éxito. Ya puedes comprar en la tienda.'
    );


    const userData = {

        nombre: nombre.value.trim(),

        apellidos: apellidos.value.trim(),

        correo: correo.value.trim()

    };


    localStorage.setItem(
        'stickerUser_' + userData.correo,
        JSON.stringify(userData)
    );



setTimeout(() => {

        window.location.href = "index.html";

    }, 2000);



} else {


    showMessage(
        registerMessage,
        '❌ ' + result.error,
        true
    );


    registerBtn.disabled = false;

    registerBtn.textContent = 'Crear cuenta';


}
  });
}

/* ======= LOGIN FORM (FIREBASE) ======= */
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  const loginCorreo = document.getElementById('loginCorreo');
  const loginPassword = document.getElementById('loginPassword');
  const loginCorreoError = document.getElementById('loginCorreoError');
  const loginPasswordError = document.getElementById('loginPasswordError');
  const loginBtn = document.getElementById('loginBtn');
  const loginMessage = document.getElementById('loginMessage');

  function setLoginError(input, errorEl, message) {
    errorEl.textContent = message;
    errorEl.classList.add('visible');
    input.style.borderColor = '#e74c3c';
  }

  function clearLoginError(input, errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
    input.style.borderColor = '#ddd';
  }

  function showMessage(el, msg, isError = false) {
    el.textContent = msg;
    el.style.display = 'block';
    el.style.background = isError ? '#fef2f2' : '#f0fdf4';
    el.style.color = isError ? '#dc2626' : '#16a34a';
    el.style.padding = '12px 16px';
    el.style.borderRadius = '10px';
    el.style.marginBottom = '20px';
    el.style.border = isError ? '1px solid #fecaca' : '1px solid #bbf7d0';
    el.style.fontSize = '14px';
  }

  [loginCorreo, loginPassword].forEach((input, i) => {
    const errors = [loginCorreoError, loginPasswordError];
    input.addEventListener('input', () => clearLoginError(input, errors[i]));
  });

  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    let valid = true;

    if (!loginCorreo.value.trim()) {
      setLoginError(loginCorreo, loginCorreoError, 'Ingresa tu correo electrónico.');
      valid = false;
    } else {
      clearLoginError(loginCorreo, loginCorreoError);
    }

    if (!loginPassword.value) {
      setLoginError(loginPassword, loginPasswordError, 'Ingresa tu contraseña.');
      valid = false;
    } else {
      clearLoginError(loginPassword, loginPasswordError);
    }

    if (!valid) return;

    // Deshabilitar botón mientras se procesa
    loginBtn.disabled = true;
    loginBtn.textContent = 'Iniciando sesión...';

    // Iniciar sesión con Firebase
    const result = await loginWithFirebase(loginCorreo.value.trim(), loginPassword.value);

    if (result.success) {
      showMessage(loginMessage, '✅ Inicio de sesión exitoso. Redirigiendo...');
      // Redirigir al inicio después de 1 segundo
      setTimeout(() => {
        window.location.href = 'index.html?login=exitoso';
      }, 1000);
    } else {
      showMessage(loginMessage, '❌ ' + result.error, true);
      loginBtn.disabled = false;
      loginBtn.textContent = 'Iniciar sesión';
    }
  });
}

// Mostrar mensaje de éxito de registro en login.html si viene desde registro
document.addEventListener('DOMContentLoaded', function() {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('registro') === 'exitoso') {
    const loginMessage = document.getElementById('loginMessage');
    if (loginMessage) {
      showMessage(loginMessage, '✅ Cuenta creada con éxito. Ahora puedes iniciar sesión.');
    }
  }
});
/* =====================================================
   SISTEMA DE CARRITO
   NOTA: Las funciones del carrito (obtenerCarrito,
   guardarCarrito, actualizarContadorCarrito y el manejador
   de .buy-btn) viven en scrip/carrito.js.
   Este bloque se eliminó para evitar que el producto se
   agregue 2 veces al carrito (doble listener .buy-btn).
===================================================== */

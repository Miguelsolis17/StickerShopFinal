// ==========================================
// AUTENTICACIÓN CON FIREBASE
// ==========================================
// Dependencias: firebase-config.js (debe cargarse antes que este script)
// También requiere: Firebase SDK (cargado vía CDN en el HTML)

// ==========================================
// REGISTRO DE USUARIO
// ==========================================
async function registerWithFirebase(email, password, nombre) {
    try {
        // Validaciones básicas
        if (!email || !password || !nombre) {
            return { success: false, error: "Todos los campos son obligatorios." };
        }

        if (password.length < 6) {
            return { success: false, error: "La contraseña debe tener al menos 6 caracteres." };
        }

        // Crear usuario con correo y contraseña
        const userCredential = await firebaseAuth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Actualizar el perfil con el nombre del usuario
        await user.updateProfile({
            displayName: nombre
        });

        console.log("✅ Usuario registrado con éxito:", user.email);
        return { success: true, user: user };
    } catch (error) {
        console.error("❌ Error en registro:", error.code, error.message);
        let errorMessage = traducirErrorFirebase(error.code);
        return { success: false, error: errorMessage };
    }
}

// ==========================================
// INICIO DE SESIÓN
// ==========================================
async function loginWithFirebase(email, password) {
    try {
        // Validaciones básicas
        if (!email || !password) {
            return { success: false, error: "Todos los campos son obligatorios." };
        }

        // Iniciar sesión con correo y contraseña
        const userCredential = await firebaseAuth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;

        console.log("✅ Inicio de sesión exitoso:", user.email);
        return { success: true, user: user };
    } catch (error) {
        console.error("❌ Error en inicio de sesión:", error.code, error.message);
        let errorMessage = traducirErrorFirebase(error.code);
        return { success: false, error: errorMessage };
    }
}

// ==========================================
// CERRAR SESIÓN
// ==========================================
async function logoutFirebase() {
    try {
        await firebaseAuth.signOut();
        console.log("✅ Sesión cerrada correctamente");
        return { success: true };
    } catch (error) {
        console.error("❌ Error al cerrar sesión:", error);
        return { success: false, error: error.message };
    }
}

// ==========================================
// VERIFICAR ESTADO DE SESIÓN
// ==========================================
function getCurrentUser() {
    return firebaseAuth.currentUser;
}

// Escuchar cambios en el estado de autenticación
function onAuthStateChanged(callback) {
    firebaseAuth.onAuthStateChanged((user) => {
        if (user) {
            console.log("👤 Usuario autenticado:", user.email);
        } else {
            console.log("🚪 Usuario no autenticado");
        }
        if (callback) callback(user);
    });
}

// ==========================================
// TRADUCTOR DE ERRORES DE FIREBASE
// ==========================================
function traducirErrorFirebase(errorCode) {
    const errores = {
        // Errores de registro
        "auth/email-already-in-use": "Este correo electrónico ya está registrado.",
        "auth/invalid-email": "El correo electrónico no es válido.",
        "auth/operation-not-allowed": "El inicio de sesión con correo/contraseña no está habilitado en Firebase Console.",
        "auth/weak-password": "La contraseña es muy débil. Debe tener al menos 6 caracteres.",

        // Errores de login
        "auth/user-disabled": "Esta cuenta ha sido deshabilitada.",
        "auth/user-not-found": "No existe una cuenta con este correo electrónico.",
        "auth/wrong-password": "Contraseña incorrecta.",
        "auth/invalid-credential": "Correo electrónico o contraseña incorrectos.",

        // Errores generales
        "auth/too-many-requests": "Demasiados intentos fallidos. Intenta de nuevo más tarde.",
        "auth/network-request-failed": "Error de conexión. Verifica tu internet.",
        "auth/internal-error": "Error interno del servidor. Intenta de nuevo.",
    };

    return errores[errorCode] || `Error desconocido: ${errorCode}. Intenta de nuevo.`;
}


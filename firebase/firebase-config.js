// ==========================================
// CONFIGURACIÓN DE FIREBASE
// ==========================================
// ⚠️ IMPORTANTE: Reemplaza estos valores con los de tu proyecto Firebase.
// Para obtenerlos:
// 1. Ve a https://console.firebase.google.com
// 2. Crea o selecciona tu proyecto
// 3. Ve a "Configuración del proyecto" > "General"
// 4. En "Tus aplicaciones", selecciona "Web" (</>)
// 5. Copia el objeto "firebaseConfig"

const firebaseConfig = {
   apiKey: "AIzaSyA0sLqPprLagJIcEhzddT1G6MONPMiS3aY",
  authDomain: "proyecto-vacac.firebaseapp.com",
  projectId: "proyecto-vacac",
  storageBucket: "proyecto-vacac.firebasestorage.app",
  messagingSenderId: "121066876055",
  appId: "1:121066876055:web:50799262a7ecc10d3dcdd2"
};
// ==========================================
// INICIALIZAR FIREBASE
// ==========================================
// Esto se ejecutará cuando cargue el script firebase-auth.js
// No modificar nada aquí a menos que sepas lo que haces.

let firebaseApp = null;
let firebaseAuth = null;

function initializeFirebase() {
    try {
        // Inicializar Firebase si no está ya inicializado
        if (!firebase.apps || !firebase.apps.length) {
            firebaseApp = firebase.initializeApp(firebaseConfig);
        } else {
            firebaseApp = firebase.app();
        }
        firebaseAuth = firebaseApp.auth();
        window.firebaseApp = firebaseApp;
        window.firebaseAuth = firebaseAuth;
        window.firebase = firebase;
        console.log("✅ Firebase inicializado correctamente");
        return true;
    } catch (error) {
        console.error("❌ Error al inicializar Firebase:", error);
        return false;
    }
}


// Configuración de Firebase para que todos veáis la misma liga.
// Consola de Firebase › Configuración del proyecto › Tus apps › Configuración del SDK (CDN).
// Mientras valga null, cada dispositivo guarda sus propios resultados.
window.FIFA_FIREBASE = {
  apiKey: "AIzaSyAhu80sJ-xAPvsoU5-T2Q_VUr6f0iqalN8",
  authDomain: "apudes-league.firebaseapp.com",
  projectId: "apudes-league",
  storageBucket: "apudes-league.firebasestorage.app",
  messagingSenderId: "1029465555756",
  appId: "1:1029465555756:web:21aa0d37148a8b3758a289"
};

// Servidor de Render que lee con IA la foto de la pantalla de estadísticas de un partido (carpeta server/ del repositorio).
// Si vale '', las estadísticas solo se apuntan a mano.
window.FIFA_LECTOR = 'https://apudes-league-100o.onrender.com';

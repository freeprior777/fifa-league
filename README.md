# FIFA LEAGUE

Liga privada de EA FC entre seis amigos: Jorge, Galera, Pablo, Mario, Nico y Jaime.

**Web y app:** https://freeprior777.github.io/fifa-league/ (también en Render: https://apudes-league.onrender.com/). Las dos direcciones comparten la misma liga.

- Fase regular de 10 jornadas a doble vuelta (3 partidos por jornada, todos contra todos en casa y fuera).
- Clasificación automática: victoria 3, empate 1, derrota 0. Desempates: diferencia de goles, goles a favor y enfrentamiento directo.
- Resultados, cruce de ida y vuelta, estadísticas individuales y evolución de puntos.
- Playoff con los 4 primeros (1º-4º y 2º-3º), final a partido único con prórroga y penaltis, y sección del campeón.
- **Mi perfil** (privado): cada uno entra con Google, ve sus monedas, sus movimientos y su ficha personal. Los demás no pueden verlos.
- **Monedas de la liga** (sin dinero real): 20.000 al empezar, +5.000 por victoria, +3.000 por empate, +1.000 por derrota, +7.500 por ganar una semifinal y +15.000 por ganar la final. El organizador puede cambiar las cantidades y dar o quitar monedas.

## Instalarla como app

- **Android (Chrome):** abre la web y pulsa **Instalar la app** (o menú ⋮ › Instalar aplicación).
- **iPhone (Safari):** botón Compartir › **Añadir a pantalla de inicio**.
- **Ordenador (Chrome o Edge):** icono de instalar en la barra de direcciones.

Se abre a pantalla completa, con su propio icono, y funciona sin conexión.

## Resultados compartidos (Firebase)

Sin configurar nada, cada dispositivo guarda sus propios resultados (con copia de seguridad para pasarlos de uno a otro). Para que todos veáis la misma liga en tiempo real:

1. Entra en <https://console.firebase.google.com> y crea un proyecto (Google Analytics no hace falta).
2. **Firestore Database** › Crear base de datos › modo producción › ubicación en Europa.
3. **Firestore Database › Reglas:** pega el contenido de [`firestore.rules`](firestore.rules), cambia `TU_CORREO@gmail.com` por el correo de Google del organizador y pulsa **Publicar**.
4. **Authentication** › Comenzar › proveedor **Google** › Habilitar.
5. **Authentication › Configuración › Dominios autorizados** › añade `freeprior777.github.io` y `apudes-league.onrender.com`.
6. **Configuración del proyecto** › Tus apps › icono web `</>` › registra la app y copia el objeto `firebaseConfig` en [`firebase-config.js`](firebase-config.js).

Todo el mundo puede ver la liga. Para apuntar resultados y ver su perfil, cada amigo pulsa **Entrar**, va a **Mi perfil** y elige qué jugador es; el organizador lo confirma en el **Panel del organizador** (en su propio Mi perfil). Desde entonces solo esa cuenta ve el perfil de ese jugador.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `index.html` | La web completa (diseño, lógica y datos) |
| `firebase-config.js` | Conexión con Firebase (vacía = guardado en cada dispositivo) |
| `firestore.rules` | Plantilla de reglas de seguridad de Firestore |
| `manifest.json`, `sw.js`, `icons/` | Lo que la convierte en app instalable y offline |

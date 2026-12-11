# FIFA LEAGUE

Liga privada de EA FC entre seis amigos: Jorge, Galera, Pablo, Mario, Nico y Jaime.

**Web y app:** https://freeprior777.github.io/fifa-league/ (también en Render: https://apudes-league.onrender.com/). Las dos direcciones comparten la misma liga.

- Fase regular de 10 jornadas a doble vuelta (3 partidos por jornada, todos contra todos en casa y fuera).
- Clasificación automática: victoria 3, empate 1, derrota 0. Desempates: diferencia de goles, goles a favor y enfrentamiento directo.
- Resultados, cruce de ida y vuelta, estadísticas individuales y evolución de puntos.
- Playoff con los 4 primeros (1º-4º y 2º-3º), final a partido único con prórroga y penaltis, y sección del campeón.
- **Mi perfil** (privado): cada uno entra con Google, ve sus monedas, sus movimientos y su ficha personal. Los demás no pueden verlos.
- **Monedas de la liga** (sin dinero real): 20.000 al empezar, +5.000 por victoria, +3.000 por empate, +1.000 por derrota, +7.500 por ganar una semifinal y +15.000 por ganar la final. El organizador puede cambiar las cantidades y dar o quitar monedas.
- **Fichajes:** las 19.789 cartas de EA SPORTS FC 27 (valoraciones oficiales de EA, solo cartas base) con buscador por nombre, posición, país, liga, club, tipo y media. Cada uno ficha con sus monedas para su plantilla privada. Precio según la media (de 300 a 20.000) y reglas configurables: hasta 23 jugadores, 2 oros de media 81 como máximo al empezar, un oro más cada 3 victorias y límite salarial de 40.000.
- **Apuestas:** cada uno apuesta sus monedas a los partidos (quién gana, goles, si marcan los dos, resultado exacto y, en el playoff, quién pasa). Las cuotas se calculan solas con un modelo estadístico: goles que marca y encaja cada jugador, su forma reciente y los cara a cara. Se cobran al apuntar el resultado. Las apuestas son privadas; se cierran al apuntar el resultado o cuando alguien pulsa «Cerrar apuestas» antes de jugar. Por defecto, hasta 5.000 monedas por partido y, en tu propio partido, solo a que ganas tú.
- **Estadísticas de cada partido:** al apuntar un resultado se pueden añadir 14 datos del partido (posesión, tiros, tiros a puerta, goles esperados (xG), pases, precisión de pases, entradas, intercepciones, paradas, faltas, fueras de juego, córners y tarjetas). Se apuntan a mano o, con **Leer foto de las estadísticas**, la IA los lee de una captura o foto de la pantalla de estadísticas del final del partido; siempre se revisan antes de guardar. Solo los dos jugadores del partido y el organizador pueden leer fotos. La pestaña **Estadísticas** enseña quién es el más peligroso, quién define mejor, quién tiene más el balón… y la comparación partido a partido; cada uno ve sus medias en **Mi perfil**.
- **Apuestas de estadísticas:** en la liga también se apuesta a los tiros a puerta, córners y tarjetas entre los dos (más o menos de una línea) y a quién tendrá más posesión. Si un partido se juega sin estadísticas, el organizador lo marca y esas apuestas se devuelven. Con estadísticas, las cuotas de goles tienen en cuenta también los goles esperados (xG).

## Lector de fotos con IA (Render)

La carpeta [`server/`](server) es un pequeño servidor que recibe la foto, se la pasa a Claude (de Anthropic) y devuelve los números. Solo atiende a cuentas confirmadas de la liga y tiene un límite diario (20 fotos por cuenta y 120 en total). Cuesta unos 3 céntimos por foto.

1. Crea una cuenta en <https://console.anthropic.com>, añade crédito y crea una clave de API.
2. En Render: **New › Web Service** › repositorio `freeprior777/fifa-league` › nombre `apudes-league-ia` › **Root Directory** `server` › **Build Command** `npm install` › **Start Command** `npm start` › plan **Free**.
3. En **Environment** añade `ANTHROPIC_API_KEY` con tu clave. Nunca la pongas en el repositorio.
4. Si la dirección que te da Render no es `https://apudes-league-ia.onrender.com`, cámbiala en [`firebase-config.js`](firebase-config.js) (`FIFA_LECTOR`).

Variables opcionales: `LIMITE_JUGADOR`, `LIMITE_DIA`, `ORIGENES` (webs que pueden usarlo) y `FIREBASE_PROJECT`. El plan gratis de Render se duerme si nadie lo usa; la web lo despierta al abrir un resultado, y la primera lectura puede tardar un minuto.

## Cartas de EA FC

Las cartas están copiadas en [`data/cards.json`](data/cards.json) desde la web de valoraciones de EA (la web de EA no deja leer sus datos desde otras páginas). Una GitHub Action ([`.github/workflows/cartas.yml`](.github/workflows/cartas.yml)) las vuelve a descargar cada lunes y guarda los cambios si EA ha actualizado medias. También se puede lanzar a mano desde la pestaña **Actions** del repositorio o con `node tools/update-cards.mjs`.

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

Cada vez que cambie [`firestore.rules`](firestore.rules) (por ejemplo, al añadir las estadísticas de los partidos), hay que volver a pegarla en **Firestore Database › Reglas** con el correo del organizador y pulsar **Publicar**.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `index.html` | La web completa (diseño, lógica y datos) |
| `firebase-config.js` | Conexión con Firebase (vacía = guardado en cada dispositivo) |
| `firestore.rules` | Plantilla de reglas de seguridad de Firestore |
| `manifest.json`, `sw.js`, `icons/` | Lo que la convierte en app instalable y offline |
| `data/cards.json` | Cartas de EA SPORTS FC 27 |
| `tools/update-cards.mjs` | Script que descarga las cartas |
| `server/` | Lector de fotos de estadísticas con IA (se publica aparte en Render) |

# FIFA LEAGUE

Liga privada de EA FC entre seis amigos: Jorge, Galera, Pablo, Mario, Nico y Jaime.

**Web y app:** https://freeprior777.github.io/fifa-league/ (también en Render: https://apudes-league.onrender.com/). Las dos direcciones comparten la misma liga.

- Fase regular de 10 jornadas a doble vuelta (3 partidos por jornada, todos contra todos en casa y fuera).
- Clasificación automática: victoria 3, empate 1, derrota 0. Desempates: diferencia de goles, goles a favor y enfrentamiento directo.
- Resultados, cruce de ida y vuelta, estadísticas individuales y evolución de puntos.
- Playoff con los 4 primeros (1º-4º y 2º-3º), final a partido único con prórroga y penaltis, y sección del campeón.
- **Cuentas propias:** cada jugador crea su cuenta en **Entrar › Crear cuenta** con nombre de usuario, correo, contraseña, el código de la liga y su jugador. Queda lista al momento, sin que nadie la confirme, y cada jugador solo puede tener una cuenta. También: recordar la sesión, recuperar la contraseña por correo, cambiar la contraseña y el nombre de usuario, y entrar con Google.
- **Mi perfil** (privado): sus monedas, sus movimientos, sus logros, su ficha y los datos de su cuenta. Desde ahí se personaliza el perfil público: **foto** (se recorta y se reduce sola), **equipo favorito** (cualquier club de FC 27) y **formación principal**.
- **Jugadores** (perfiles públicos): toca un nombre en la clasificación para ver su foto, su equipo favorito, su formación, sus **logros**, su plantilla con la alineación y la química, sus últimos fichajes y su ficha. Las monedas y las apuestas no salen. El organizador puede quitar una foto desde su panel.
- **Logros:** primera victoria, 10 partidos, racha de 5 victorias, campeón de liga, campeón del playoff y máximo goleador. Se calculan solos con los resultados y enseñan cuánto falta.
- **Panel del organizador** (página aparte, desde Mi perfil): el código de la liga, qué cuenta tiene cada jugador (y liberarlo si hace falta), las recompensas y las reglas de la plantilla, y dar o quitar monedas.
- **Monedas de la liga** (sin dinero real): 20.000 al empezar, +5.000 por victoria, +3.000 por empate, +1.000 por derrota, +7.500 por ganar una semifinal y +15.000 por ganar la final. El organizador puede cambiar las cantidades y dar o quitar monedas.
- **Fichajes:** las 19.789 cartas de EA SPORTS FC 27 (valoraciones oficiales de EA, solo cartas base) con buscador por nombre, posición, país, liga, club, tipo y media. Cada uno ficha con sus monedas para su plantilla privada. Precio según la media (de 300 a 20.000) y reglas configurables: hasta 23 jugadores, 2 oros de media 81 como máximo al empezar, un oro más cada 3 victorias y límite salarial de 40.000.
- **Alineación:** las 29 formaciones de EA SPORTS FC 27, un campo con los 11 titulares y un banquillo de 7. Se alinea a mano (tocando cada hueco) o con **Alinear automáticamente**, que pone a los mejores en su posición. Marca a quien juega fuera de su posición y enseña la media, el valor y la **química** del once (parecida a la de EA SPORTS FC: de 0 a 3 por titular según club, liga y país; 33 como máximo).
- **Mercado:** historial de compras y ventas, **cartas favoritas** (con cuenta se guardan en la nube) y **comparador** de hasta 3 cartas con el mejor valor de cada estadística marcado. La plantilla de cada uno es pública.
- **Apuestas:** cada uno apuesta sus monedas a los partidos (quién gana, goles, si marcan los dos, resultado exacto y, en el playoff, quién pasa). Las cuotas se calculan solas con un modelo estadístico: goles que marca y encaja cada jugador, su forma reciente y los cara a cara. Se cobran al apuntar el resultado. Las apuestas son privadas; se cierran al apuntar el resultado o cuando alguien pulsa «Cerrar apuestas» antes de jugar. Por defecto, hasta 5.000 monedas por partido y, en tu propio partido, solo a que ganas tú.
- **Estadísticas de cada partido:** al apuntar un resultado se pueden añadir 14 datos del partido (posesión, tiros, tiros a puerta, goles esperados (xG), pases, precisión de pases, entradas, intercepciones, paradas, faltas, fueras de juego, córners y tarjetas). Se apuntan a mano o, con **Leer foto de las estadísticas**, la IA los lee de una captura o foto de la pantalla de estadísticas del final del partido; siempre se revisan antes de guardar. Solo los dos jugadores del partido y el organizador pueden leer fotos. La pestaña **Estadísticas** enseña quién es el más peligroso, quién define mejor, quién tiene más el balón… y la comparación partido a partido; cada uno ve sus medias en **Mi perfil**.
- **Apuestas de estadísticas:** en la liga también se apuesta a los tiros a puerta, córners y tarjetas entre los dos (más o menos de una línea) y a quién tendrá más posesión. Si un partido se juega sin estadísticas, el organizador lo marca y esas apuestas se devuelven. Con estadísticas, las cuotas de goles tienen en cuenta también los goles esperados (xG).

## Activar el Centro de liga

El simulador, los premios, los duelos y el inicio personalizado están en la web. Las operaciones compartidas necesitan el servicio de Render y las reglas de Firestore en el mismo proyecto. Hasta el cambio de reglas, los resultados se guardan directamente como antes. La interfaz limita las ediciones, pero solo las reglas publicadas protegen la base de datos.

1. Conserva una copia de los resultados y de las reglas actuales. Despliega primero la carpeta `server` en el servicio de Render indicado por `FIFA_LECTOR`, con Node 22, `npm ci` y `npm start`. La clave de IA solo hace falta para leer fotos.
2. Configura una sola identidad de servidor en Render. Para la vía de Firebase Authentication, usa una cuenta técnica exclusiva con contraseña aleatoria y sin plaza de jugador. Guarda en la variable secreta `LEAGUE_ACCOUNT` un objeto JSON con `uid`, `email`, `password` y la clave web `key`. La cuenta necesita el proveedor de correo y contraseña. Como alternativa para instalaciones con Google Cloud, el servidor admite `GOOGLE_APPLICATION_CREDENTIALS` o `FIREBASE_SERVICE_ACCOUNT`. Nunca subas estas credenciales al repositorio, navegador o chat. Verifica el proyecto y los orígenes permitidos en `FIREBASE_PROJECT` y `ORIGENES`.
3. Comprueba en `/salud` que `ligaConfigurada` y, para la identidad de Authentication, `cuenta` sean verdaderos. Conserva el correo verificado del organizador en `organizador()` de [firestore.rules](firestore.rules). Para la cuenta técnica sustituye `UID_TECNICO_PENDIENTE` por su UID exacto en `servidor()`. Publica en Firestore Database › Reglas. Comprueba tras un minuto que `firestore` sea verdadero y recarga cada dispositivo. La lectura permitida de `config/version` activa la API, aunque no exista ese documento. Para revocar el acceso elimina primero la autorización del UID en las reglas y deshabilita después la cuenta en Authentication.
4. En Mi perfil › Panel del organizador crea una copia integral y comprueba su fecha. Si falla, revisa Render antes de jugar. Prueba una propuesta entre dos cuentas. Solo el rival puede aceptarla. El rechazo mantiene cerradas las apuestas hasta que el organizador las reabra. El organizador puede registrar partidos ajenos y corregir resultados.
5. En Inicio › Centro de liga aparecen las negociaciones, propuestas y avisos. Las notificaciones del navegador son opcionales y requieren la web abierta. El precio pactado cuenta para el límite de plantilla y se devuelve al vender la carta. Una multa descuenta el importe del saldo aunque quede en negativo. Una sanción de cero monedas sirve como aviso.

### Datos y recuperación

La copia JSON del pie incluye resultados, estadísticas y reglas económicas. Al importarla se reemplazan esos datos y se descartan cierres y propuestas pendientes. Las copias integrales las guarda el servidor en Firestore, con acceso restringido. Incluyen la actividad privada de los jugadores para restaurar el conjunto y excluyen cuentas, credenciales, vinculaciones y código de acceso. El límite es 950.000 bytes comprimidos por copia. Si se supera, se cancela la operación. Las copias integrales permanecen en la base de datos hasta que se retiren manualmente.

Cerrar temporada exige una final jugada y archiva los resultados y la clasificación. El reinicio y el cierre guardan una copia previa y limpian también apuestas, movimientos, plantillas, traspasos y sanciones. Conservan perfiles, favoritos, configuración, cuentas e histórico. Restaurar una copia integral recupera el histórico de esa fecha.

### Pruebas

Ejecuta `npm ci` y `node --test league.test.mjs` en `server`. Para la integración usa un emulador local desechable de Firestore con el proyecto `demo-league` y define `FIRESTORE_EMULATOR_HOST=127.0.0.1:8899`. La prueba vacía solo ese proyecto del emulador. Sin emulador se omite la integración.

## Lector de fotos con IA (Render)

La carpeta [`server/`](server) es un pequeño servidor que recibe la foto, se la pasa a Claude (de Anthropic) y devuelve los números. Solo atiende a los jugadores con cuenta y al organizador, y tiene un límite diario (20 fotos por cuenta y 120 en total). Cuesta unos 3 céntimos por foto.

1. Crea una cuenta en <https://console.anthropic.com>, añade crédito y crea una clave de API.
2. En Render abre el servicio existente `apudes-league` de tipo **Web Service** del repositorio `freeprior777/fifa-league` › **Root Directory** `server` › **Build Command** `npm install` › **Start Command** `npm start` › plan **Free**.
3. En **Environment** añade `ANTHROPIC_API_KEY` con tu clave. Nunca la pongas en el repositorio.
4. Si la dirección que te da Render no es `https://apudes-league-100o.onrender.com`, cámbiala en [`firebase-config.js`](firebase-config.js) (`FIFA_LECTOR`).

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
4. **Authentication › Método de inicio de sesión:** habilita **Correo electrónico/contraseña** y **Google**.
5. **Authentication › Configuración › Dominios autorizados** › añade `freeprior777.github.io` y `apudes-league.onrender.com`.
6. **Configuración del proyecto** › Tus apps › icono web `</>` › registra la app y copia el objeto `firebaseConfig` en [`firebase-config.js`](firebase-config.js).

Todo el mundo puede ver la liga. Para apuntar resultados y ver su perfil, cada jugador necesita su cuenta:

1. El organizador entra con su Google, va a **Mi perfil › Panel del organizador**, escribe un **código de la liga** y pulsa **Guardar código**. Se lo pasa solo a los jugadores.
2. Cada jugador pulsa **Entrar › Crear cuenta** y pone su nombre de usuario, su correo (solo para recuperar la contraseña; nadie más lo ve), una contraseña, el código y qué jugador es. La cuenta queda lista al momento y entra en su perfil.
3. Quien ya entraba con Google sigue entrando igual; la primera vez le pedirá elegir un nombre de usuario.

Cada jugador solo puede tener una cuenta. Si alguien eligió mal su jugador o perdió el acceso, el organizador lo **libera** en su panel y esa persona vuelve a crearla; las monedas, los fichajes y las apuestas se quedan con el jugador.

Cada vez que cambie [`firestore.rules`](firestore.rules) (por ejemplo, al añadir las estadísticas de los partidos, las cuentas propias o los perfiles públicos de la fase 6), hay que volver a pegarla en **Firestore Database › Reglas** con el correo del organizador y el UID de la cuenta técnica cuando corresponda, y pulsar **Publicar**.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `index.html` | Estructura de la web |
| `styles.css`, `club.css` | Diseño y adaptación móvil |
| `app.js`, `club.js` | Aplicación y Centro de liga |
| `server/domain.js` | Cálculos compartidos por navegador y servidor |
| `firebase-config.js` | Conexión con Firebase (vacía = guardado en cada dispositivo) |
| `firestore.rules` | Plantilla de reglas de seguridad de Firestore |
| `manifest.json`, `sw.js`, `icons/` | Lo que la convierte en app instalable y offline |
| `data/cards.json` | Cartas de EA SPORTS FC 27 |
| `tools/update-cards.mjs` | Script que descarga las cartas |
| `server/` | API de liga y lector de estadísticas en Render |

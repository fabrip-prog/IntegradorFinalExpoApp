# Publicar FiestaApp en Google Play y App Store

Informe de auditoría (8 de diciembre de 2026) y guía paso a paso. Arriba está lo que ya quedó resuelto en el código; abajo, lo que solo podés hacer vos.

## 1. Qué faltaba y cómo quedó

| Requisito de las tiendas | Antes | Ahora |
|---|---|---|
| Identificador de la app (`android.package`, `ios.bundleIdentifier`) | No existía: sin esto no se puede compilar para las tiendas | `ar.fiestaapp.app` en los dos (cambialo antes de la primera subida si querés otro, después no se puede) |
| Versión y número de build | Solo `version` | `version` 1.0.0 y builds autoincrementales en EAS (`appVersionSource: remote`) |
| Ícono, ícono adaptativo, splash | Los de Expo por defecto (motivo de rechazo y poco profesional) | Ícono propio (entrada lavanda con destellos menta), adaptativo y monocromo para Android 13+, splash azul noche, ícono de notificación blanco |
| Textos de permisos (iOS) | Genéricos | Explican para qué se usa cada permiso (Apple rechaza textos vagos) |
| Permisos de Android | Los que agregan las librerías | Lista mínima; bloqueados micrófono, ubicación en segundo plano, almacenamiento y superposición |
| Privacy manifest de iOS | Faltaba | Declarado el uso de UserDefaults (AsyncStorage) |
| Cifrado de exportación (iOS) | Sin declarar: App Store Connect pregunta en cada build | `usesNonExemptEncryption: false` |
| Google Maps en Android | Funciona en Expo Go pero en la app publicada el mapa queda gris | `app.config.js` lee `GOOGLE_MAPS_ANDROID_API_KEY` |
| Borrado de cuenta dentro de la app | No había (rechazo seguro en las dos tiendas) | Perfil > Eliminar cuenta: pide contraseña y borra perfil, fiestas, "Voy", recordatorios y la cuenta de Auth |
| Borrado de cuenta desde la web | No había (Google Play lo pide) | `docs/eliminar-cuenta.html` |
| Política de privacidad y términos | No había | En la app (Perfil y Registro) y en `docs/` para publicar con una URL |
| Aceptación de términos y edad | No había | Casilla "Soy mayor de 18 años y acepto…" en el registro |
| Contenido generado por usuarios (Apple 1.2) | Había reportes y moderación | Además: bloquear productor, lista de bloqueados en el Perfil, términos con tolerancia cero y contacto visible |
| Recuperar contraseña | No había | "¿Olvidaste tu contraseña?" en el ingreso |
| Contraseña mínima | 6 caracteres | 8 caracteres |
| Soporte / contacto | No había | Perfil > Escribinos (mail) |
| Errores inesperados | Pantalla roja o cierre | `ErrorBoundary` con "Reintentar"; aviso claro si faltan las variables de Firebase |
| Logs en producción | `console.warn` siempre | Solo en desarrollo |
| Recordatorios al cerrar sesión | Quedaban programados para la próxima cuenta | Se cancelan al salir y al borrar la cuenta |
| Tocar un recordatorio | Abría la app en el inicio | Abre el detalle de esa fiesta |
| Accesibilidad | Parcial | Roles y estados en botones, casillas y campos; etiquetas en íconos; letra grande del sistema respetada con tope 1.35; "Reducir movimiento" respetado en las animaciones; botón para ver la contraseña |
| Reglas de Firestore | Sin borrado de cuenta | Permiten borrar el propio perfil y los "Voy" de tus fiestas; límite de 200 bloqueados |

## 2. Lo estético (sutil, sin neón)

- **Marca propia**: el ícono de la entrada se usa también en el login y el registro, con el nombre "Fiesta**App**" en lavanda.
- **Login y registro**: velo de color muy suave arriba (lavanda en el ingreso, menta en el registro) y entrada animada.
- **Calendario**: saludo "Hola, {nombre}" con tu zona, sin la barra de título repetida.
- **Tarjetas de fiesta**: degradé del color de la fiesta en las que no tienen flyer, degradé oscuro sobre el flyer para que la hora se lea bien, borde fino y un "resorte" leve al tocarlas. Aparecen escalonadas.
- **Botones**: se achican apenas al tocarlos y vibran suave; nuevas variantes `suave` y `peligroLleno`, y soporte de ícono.
- **Campos de texto**: borde lavanda al enfocar y ojo para ver la contraseña.
- **Perfil**: avatar con anillo lavanda→menta, chips (rol, antigüedad, cantidad de fiestas) y secciones tipo ajustes del celular.
- **Pop ups**: íconos de Ionicons en lugar de letras y vibración de éxito o aviso.
- **Navegación**: Figtree también en los encabezados y transición lateral.

## 3. Lo que tenés que hacer vos

### 3.1 Instalar las dependencias nuevas (una vez)

```bash
npx expo install expo-splash-screen expo-haptics expo-linear-gradient expo-constants
npx expo-doctor
```

Sin esto la app no arranca (faltan esos módulos).

### 3.2 Firebase

1. Publicá las reglas nuevas: Firebase Console > Firestore > Reglas, pegá `firestore.rules` y publicá (o `firebase deploy --only firestore:rules,firestore:indexes`).
2. Authentication > Templates: poné el mail de "Restablecer contraseña" en español y con el nombre FiestaApp.
3. Recomendado más adelante: App Check, para que nadie use tu Firebase desde fuera de la app.

### 3.3 Datos de contacto y legales

1. En `.env` completá `EXPO_PUBLIC_SUPPORT_EMAIL` (un mail que leas) y revisá `CONTACTO` en `src/legal/textos.js`. **Ahora dice `soporte@fiestaapp.ar`, que es un ejemplo.**
2. `npm run legales` regenera `docs/privacidad.html`, `docs/terminos.html` y `docs/eliminar-cuenta.html`.
3. Publicá la carpeta `docs/` con GitHub Pages (Settings > Pages > rama main, carpeta /docs). Las URLs quedan como `https://<usuario>.github.io/<repo>/privacidad.html`. Poné esa URL en `EXPO_PUBLIC_PRIVACY_URL`.

### 3.4 Cuentas (pagos)

| Cuenta | Costo | Notas |
|---|---|---|
| Expo (EAS) | Gratis | El plan gratis alcanza para compilar en la nube (con cola). |
| Google Play Console | USD 25, pago único | Verificación de identidad. Con cuenta **personal** nueva, Google exige una prueba cerrada con **12 testers durante 14 días** antes de poder publicar en producción. |
| Apple Developer Program | USD 99 por año | Hace falta para TestFlight y la App Store. Las builds se hacen con EAS en la nube, no necesitás Mac. |

### 3.5 Compilar y subir

```bash
npm install -g eas-cli
eas login
eas init                      # crea el proyecto en Expo; copiá el projectId en app.json > expo.extra.eas.projectId
eas env:create --environment production --name EXPO_PUBLIC_FIREBASE_API_KEY --value "..." --visibility plaintext
# repetí para cada EXPO_PUBLIC_* del .env (el .env no se sube a EAS)
eas env:create --environment production --name GOOGLE_MAPS_ANDROID_API_KEY --value "..." --visibility secret

npm run build:preview         # APK para probar en tu celular
npm run build:android         # .aab para Play
npm run build:ios             # .ipa para App Store
npm run submit:android        # sube a la pista interna de Play
npm run submit:ios            # sube a TestFlight
```

Google Maps (Android): en Google Cloud habilitá "Maps SDK for Android", creá una API key y restringila al paquete `ar.fiestaapp.app` con la huella SHA-1 que muestra `eas credentials` (y la de "App signing" de Play Console).

### 3.6 Fichas de las tiendas

- **Gráficos listos** en `tienda/`: ícono 512×512 y gráfico destacado 1024×500 para Play.
- **Capturas** (las tenés que sacar vos): Play pide mínimo 2 de teléfono; App Store pide las de iPhone de 6,9" (1320×2868). Sugerencia: Calendario, Detalle con flyer, Mapa, Mis planes y Perfil.
- **Nombre**: FiestaApp. **Descripción corta (Play, 80 caracteres)**: "Las fiestas de tu zona: fechas, preventas, mapa, clima y recordatorios."
- **Categoría**: Eventos (Play) / Estilo de vida o Entretenimiento (Apple).
- **Clasificación por edad**: respondé que hay contenido generado por usuarios con moderación y referencias a fiestas; elegí 18+ (Apple) para que coincida con los términos.
- **Seguridad de los datos (Play) y Etiquetas de privacidad (Apple)**: se recopilan email, nombre, ubicación aproximada y precisa (solo con la app abierta, para funciones de la app), fotos (flyer, solo productores) e interacciones (Voy, reportes). No se comparten con terceros para publicidad, no hay seguimiento, los datos viajan cifrados y el usuario puede borrarlos.
- **Notas para la revisión de Apple**: creá dos cuentas de prueba (una asistente y una productor) y pasá email y contraseña en "App Review Information". Explicá que los reportes los revisa un admin en 24 h y que se puede bloquear a un productor desde el detalle de la fiesta.

## 4. Quedó para más adelante

- **Flyers en Firebase Storage**: hoy van en base64 dentro de cada fiesta (límite de 1 MB por documento). Requiere el plan Blaze.
- **Push "nueva fiesta en tu zona"**: necesita un servidor (Cloud Functions) y una development build.
- **Reporte de fallos** (Sentry o Crashlytics): necesita una development build.
- **iPad**: desactivado (`supportsTablet: false`) para no tener que hacer capturas de iPad; se puede activar después.

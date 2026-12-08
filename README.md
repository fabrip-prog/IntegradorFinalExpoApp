# FiestaApp

Aplicación móvil para productores de fiestas. Es la versión móvil de [FiestaWeb](https://github.com/fabrip-prog/FiestaWeb), desarrollada como Trabajo Práctico Integrador Final de la materia **Desarrollo de aplicativos móviles**.

> **Publicación en tiendas:** ver [PUBLICAR.md](PUBLICAR.md) (auditoría, pasos con EAS, cuentas y fichas).

## Objetivo

Muchos productores de fiestas organizan todo por Instagram y WhatsApp: la fecha, las preventas, los vendedores (RRPP) y dónde es el evento quedan repartidos en mensajes y publicaciones. FiestaApp junta todo en un solo lugar: cada productor se registra, carga sus fiestas y tiene a mano la información que necesita para venderlas.

## Funcionalidades

- **Roles de usuario:** todos se registran como **asistentes** y pueden ver las fiestas publicadas por los productores. Desde el Perfil un asistente puede pedir ser **productor**, y el **administrador** aprueba o quita ese permiso desde la pestaña Admin. Solo los productores crean, editan y publican fiestas.
- **Calendario de fiestas:** grilla del mes con un punto del color de cada fiesta. Al tocar un día se listan sus fiestas. Se filtra por la zona del usuario o se ven todas.
- **Zonas:** cada usuario elige su provincia en el Perfil (o la detecta con el GPS). Cada fiesta guarda su zona, que se completa sola al marcar la ubicación.
- **Borradores:** una fiesta no publicada solo la ve su productor.
- **"Voy" y Mis planes:** el asistente marca las fiestas a las que va, las ve en la pestaña Mis planes y recibe un recordatorio local (expo-notifications) el día anterior a las 20:00.
- **Buscador y filtros:** en el calendario se busca por nombre, temática o productor, con filtros rápidos (Este finde, Destacadas, Con preventa). Las fiestas publicadas desde la última visita se marcan como "Nueva".
- **Compartir:** cualquier fiesta se comparte por WhatsApp, Instagram, etc. con el menú nativo del celular.
- **Para productores:** selector nativo de fecha y hora, estadísticas de vistas y de cuántos van, y "Duplicar para otra fecha".
- **Para el admin:** contador en vivo de solicitudes y reportes, buscador y filtro por rol, y moderación: los usuarios reportan fiestas y el admin las despublica sin borrarlas.
- **Experiencia:** diálogos propios en lugar de los Alert del sistema, pantallas vacías con una acción clara, skeletons de carga y una bienvenida que pide la zona la primera vez.

- **Cuenta de productor:** registro, inicio y cierre de sesión con Firebase Authentication. Las pantallas privadas solo se ven con la sesión iniciada.
- **Fiestas (CRUD completo en Cloud Firestore):** crear, listar, ver, editar y eliminar fiestas con nombre, temática, fecha y hora, descripción, color y marca de destacada.
- **Flyer (funcionalidad complementaria A):** se elige una imagen de la galería o se saca una foto con expo-image-picker. Se achica con expo-image-manipulator (480 px, JPEG) y se guarda en base64 dentro de la fiesta, así la ven todos los usuarios. Se ve de fondo en el detalle y como miniatura en las tarjetas.
- **Cuenta regresiva** hasta la fecha de cada fiesta.
- **Preventas:** fases de venta con precio y fechas de inicio y fin; las vencidas se marcan.
- **Vendedores RRPP:** nombre, zona y teléfono, con un botón que abre WhatsApp con un mensaje listo para pedir entradas.
- **Ubicación y mapas (funcionalidad complementaria B):** se marca dónde es la fiesta tocando el mapa o con el GPS (expo-location), se muestra la dirección, un mapa en el detalle con botón "Cómo llegar" y una pestaña con todas las fiestas en el mapa (react-native-maps).
- **Clima (funcionalidad complementaria C):** pronóstico para el día de la fiesta en su ubicación, consultado con `fetch()` a la API pública de [Open-Meteo](https://open-meteo.com/), con estados de carga, error y reintento.
- **Inicio:** la próxima fiesta con su cuenta regresiva, las fiestas destacadas y un resumen de próximas y finalizadas.
- **Perfil:** email, fecha de alta, cantidad de fiestas y cierre de sesión.

## Tecnologías utilizadas

- React Native y Expo (SDK 58), con JavaScript
- React Navigation (native-stack y bottom-tabs)
- Firebase Authentication (email y contraseña), con la sesión guardada en AsyncStorage
- Cloud Firestore
- expo-image-picker y expo-image-manipulator
- expo-notifications (recordatorios locales) y @react-native-community/datetimepicker
- expo-location
- react-native-maps
- `fetch()` con la API REST de Open-Meteo

## Estructura del proyecto

```
src/
├── components/   Componentes reutilizables (botones, inputs, tarjetas, mapa, clima)
├── context/      AuthContext: usuario logueado y estado de la sesión
├── firebase/     Inicialización de Firebase (lee la configuración de .env)
├── navigation/   AppNavigator, AuthStack (público) y AppStack (privado)
├── screens/      Login, Registro, Inicio, Mis fiestas, Detalle, Formulario, Mapa, Perfil
├── services/     Lógica de Firebase, GPS, imágenes y API del clima
├── utils/        Funciones auxiliares (fechas, precios, mapas, errores)
└── theme.js      Paleta de colores
```

## Modelo de datos

Colección `usuarios`, un documento por usuario (el id es su `uid`):

```js
{
  nombre: 'Leonardo',
  email: 'leo@mail.com',
  rol: 'asistente' | 'productor' | 'admin',
  zona: 'Córdoba' | null,
  solicitudProductor: false,
  creadoEn: Timestamp
}
```

Colección `asistencias`, un documento `{fiestaId}_{uid}` por cada "Voy": `{ fiestaId, userId, duenioId, fechaFiesta, creadaEn }`. `duenioId` permite que el productor cuente cuántos van.

Colección `reportes`: `{ fiestaId, fiestaNombre, userId, motivo, creadoEn }`. Solo el admin la lee.

Colección `fiestas`, un documento por fiesta:

```js
{
  nombre: 'Wild Fest',
  tematica: 'Jungle & Neon',
  color: '#39FF14',
  fecha: Timestamp,
  descripcion: '...',
  destacada: false,
  imagenUri: 'data:image/jpeg;base64,...' | null,
  publicada: true,
  zona: 'Córdoba',
  productorNombre: 'Leonardo',
  vistas: 12,
  moderada: false,
  ubicacion: { latitud, longitud, direccion } | null,
  preventas: [{ nombre, precio, inicio, fin }],
  rrpp: [{ nombre, zona, telefono }],
  userId: 'UID_DEL_PRODUCTOR',
  creadaEn: Timestamp
}
```

Cada fiesta guarda el `uid` de su dueño en `userId`. Las Security Rules de [`firestore.rules`](firestore.rules) leen el rol del usuario en `usuarios/{uid}`:

- Cualquier usuario logueado lee las fiestas con `publicada: true`. Los borradores solo los lee su dueño.
- Solo un `productor` o `admin` crea fiestas, siempre con su propio `uid`. Solo el dueño las edita; el dueño o el admin las borran.
- Al registrarse el perfil se crea con `rol: 'asistente'`. Nadie puede cambiarse su propio rol: solo el admin.
- Cualquier usuario puede sumar una vista (solo el campo `vistas`, de a uno). El admin solo puede cambiar `publicada` y `moderada` de fiestas ajenas.
- Cada uno crea y borra solo sus propios "Voy"; el productor puede contarlos. Los reportes los crea cualquiera y solo los lee el admin.

## Instalación y ejecución

1. Clonar el repositorio e instalar las dependencias:
   ```
   git clone https://github.com/fabrip-prog/IntegradorFinalExpoApp.git
   cd IntegradorFinalExpoApp
   npm install
   ```
   Si ya lo tenías instalado, después de actualizar volvé a correr `npm install` para bajar las librerías nuevas.
2. En la [consola de Firebase](https://console.firebase.google.com/), crear un proyecto, registrar una app web, activar **Authentication > Correo electrónico/contraseña** y crear una base de **Cloud Firestore**.
3. Copiar `.env.example` como `.env` y completar las 6 variables `EXPO_PUBLIC_FIREBASE_...` con los datos de la app web de Firebase.
4. Publicar las reglas: copiar el contenido de `firestore.rules` en **Firestore > Reglas** y tocar "Publicar".
5. Crear los índices compuestos que usan el calendario y el mapa (están en `firestore.indexes.json`). En **Firestore > Índices > Compuestos** agregar, para la colección `fiestas`:
   - `publicada` ascendente, `zona` ascendente, `fecha` ascendente
   - `publicada` ascendente, `fecha` ascendente

   También se puede abrir la app sin crearlos: la consola de Expo muestra un error con un link que crea el índice con un clic.
6. Crear el primer administrador: registrarse en la app, ir a **Firestore > Datos > usuarios**, abrir el documento propio y cambiar `rol` a `admin`. Desde ahí, los demás roles se manejan desde la pestaña Admin.
7. Iniciar la app:
   ```
   npx expo start
   ```
8. Escanear el código QR con **Expo Go** en el celular (Android o iOS).

## Integrantes

**Fabrizio Pérez**

- Etapa 1: Configuración inicial de Expo, Firebase y navegación
- Etapa 3: Servicio de Firestore, Security Rules y listado de fiestas
- Etapa 5: Preventas y vendedores RRPP con WhatsApp
- Etapa 7: Pronóstico del clima con API REST
- Etapa 10: Flyer de la fiesta con expo-image-picker

**Leonardo Eckerdt**

- Etapa 2: Registro, inicio y cierre de sesión
- Etapa 4: Crear, editar, ver y eliminar fiestas
- Etapa 6: Ubicación con GPS y mapas
- Etapa 8: Pantallas de Inicio y Perfil
- Etapa 9: README y revisión final

## Limitaciones conocidas

- El flyer se guarda achicado dentro del documento de la fiesta (Firestore permite hasta 1 MB por documento). Más adelante conviene pasarlo a Firebase Storage.
- Los recordatorios son locales: se programan en el celular donde se tocó "Voy". Avisar de fiestas nuevas en tu zona con push requiere un servidor (Cloud Functions) y un development build, porque Expo Go ya no soporta push en Android.
- Las fiestas creadas antes de los roles no tienen `publicada` ni `zona`: no aparecen en el calendario hasta que su productor las edite y guarde.
- Los mapas no funcionan en la versión web; la app está pensada para Android y iOS.
- El pronóstico del clima solo está disponible hasta 16 días antes de la fiesta.
- Las fechas de las preventas no se validan; si se escriben en otro formato, no se marcan como vencidas.

## Funciones futuras

- Galería de fotos y álbumes de ediciones pasadas
- Sorteos y sponsors
- Lineup de DJs
- Notificaciones cuando se publica una fiesta en tu zona

// Textos legales de FiestaApp. Se muestran en la app (pantalla Legales) y con
// `npm run legales` se genera docs/privacidad.html y docs/terminos.html para publicarlos
// en una URL pública (la piden Google Play y la App Store).
//
// Antes de publicar, revisá los datos marcados en CONTACTO y la fecha.

export const ACTUALIZADO = '8 de diciembre de 2026';

export const CONTACTO = {
  responsable: 'el equipo de FiestaApp',
  email: process.env.EXPO_PUBLIC_SUPPORT_EMAIL || 'soporte@fiestaapp.ar',
  pais: 'Argentina',
};

export const PRIVACIDAD = {
  titulo: 'Política de privacidad',
  secciones: [
    {
      titulo: 'Quiénes somos',
      parrafos: [
        `FiestaApp es una aplicación para descubrir y publicar fiestas por zona. La administra ${CONTACTO.responsable} (${CONTACTO.pais}). Si tenés dudas sobre tus datos, escribinos a ${CONTACTO.email}.`,
      ],
    },
    {
      titulo: 'Qué datos guardamos',
      parrafos: [
        'Cuenta: tu email, el nombre que elegiste y la fecha de alta. La contraseña la gestiona Firebase Authentication y nosotros no la vemos.',
        'Perfil: tu rol (asistente, productor o administrador), la provincia que elegiste como zona y los productores que bloqueaste.',
        'Actividad: las fiestas a las que marcaste "Voy", los reportes que enviaste y, si sos productor, las fiestas que publicás (nombre, fecha, descripción, ubicación, flyer, preventas y vendedores).',
        'Ubicación: solo se usa mientras tenés la app abierta, para centrar el mapa, detectar tu provincia o marcar dónde es una fiesta. No guardamos tu ubicación personal ni la seguimos en segundo plano.',
        'Fotos y cámara: solo cuando elegís un flyer. La imagen se achica y se guarda dentro de la fiesta, y la ve cualquier usuario cuando la fiesta está publicada.',
        'En tu celular: la sesión, la fecha de tu última visita al calendario y los recordatorios programados.',
      ],
    },
    {
      titulo: 'Para qué los usamos',
      parrafos: [
        'Para que puedas ingresar, ver las fiestas de tu zona, guardar tus planes, recibir recordatorios y, si sos productor, publicar tus fiestas. Los reportes los revisa un administrador para moderar el contenido.',
        'No vendemos tus datos, no mostramos publicidad y no usamos herramientas de seguimiento ni de análisis de terceros.',
      ],
    },
    {
      titulo: 'Con quién se comparten',
      parrafos: [
        'Google Firebase (Authentication y Cloud Firestore) guarda la cuenta y los datos de la app.',
        'Open-Meteo recibe las coordenadas de una fiesta para mostrar el pronóstico del clima. No recibe datos tuyos.',
        'Google Maps (Android) y Apple Maps (iOS) muestran los mapas.',
        'Lo que publica un productor (fiestas, flyer, nombre del productor y teléfonos de vendedores) es visible para todos los usuarios de la app.',
      ],
    },
    {
      titulo: 'Cuánto tiempo los guardamos y cómo borrarlos',
      parrafos: [
        'Guardamos tus datos mientras tengas la cuenta. Podés borrarla cuando quieras desde Perfil > Eliminar cuenta: se borran tu perfil, tus fiestas, tus "Voy" y tu cuenta de acceso de forma definitiva.',
        `Si no podés entrar a la app, pedí el borrado escribiendo a ${CONTACTO.email} desde el email de tu cuenta.`,
      ],
    },
    {
      titulo: 'Tus derechos',
      parrafos: [
        `Podés pedir acceso, corrección o eliminación de tus datos en ${CONTACTO.email}. En Argentina, la Agencia de Acceso a la Información Pública es el órgano de control de la Ley 25.326 de Protección de Datos Personales.`,
      ],
    },
    {
      titulo: 'Menores de edad',
      parrafos: [
        'FiestaApp está pensada para mayores de 18 años. No buscamos reunir datos de menores; si detectamos una cuenta de un menor, la eliminamos.',
      ],
    },
    {
      titulo: 'Cambios',
      parrafos: [
        'Si cambiamos esta política, actualizamos la fecha de esta página y te avisamos en la app cuando el cambio sea importante.',
      ],
    },
  ],
};

export const TERMINOS = {
  titulo: 'Términos y condiciones',
  secciones: [
    {
      titulo: 'Uso de la app',
      parrafos: [
        'Para usar FiestaApp tenés que ser mayor de 18 años y dar datos reales al registrarte. Tu cuenta es personal.',
      ],
    },
    {
      titulo: 'Contenido publicado',
      parrafos: [
        'Cada productor es responsable de las fiestas que publica: fecha, lugar, precios, preventas y vendedores. FiestaApp no organiza las fiestas ni vende entradas.',
        'No se permite publicar contenido falso, ofensivo, discriminatorio, violento, sexual, que promueva actividades ilegales ni que use imágenes de otras personas sin permiso. Tolerancia cero con el contenido abusivo.',
      ],
    },
    {
      titulo: 'Reportes y bloqueos',
      parrafos: [
        'Cualquier usuario puede reportar una fiesta o bloquear a un productor desde el detalle de la fiesta. Un administrador revisa los reportes dentro de las 24 horas y puede despublicar fiestas o quitar el permiso de productor a quien no cumpla estas reglas.',
      ],
    },
    {
      titulo: 'Responsabilidad',
      parrafos: [
        'La app se ofrece tal como está. Hacemos lo posible para que funcione bien, pero no garantizamos que la información cargada por los productores sea exacta ni respondemos por lo que pase en las fiestas.',
      ],
    },
    {
      titulo: 'Contacto',
      parrafos: [`Para cualquier consulta, escribinos a ${CONTACTO.email}.`],
    },
  ],
};

// Página pública para pedir el borrado sin entrar a la app (la pide Google Play)
export const BORRADO = {
  titulo: 'Eliminar tu cuenta de FiestaApp',
  secciones: [
    {
      titulo: 'Desde la app',
      parrafos: [
        'Abrí FiestaApp, andá a Perfil > Eliminar cuenta, escribí tu contraseña y confirmá. El borrado es inmediato.',
      ],
    },
    {
      titulo: 'Sin la app',
      parrafos: [
        `Escribinos a ${CONTACTO.email} desde el email de tu cuenta con el asunto "Eliminar mi cuenta". La borramos dentro de los 7 días y te avisamos por email.`,
      ],
    },
    {
      titulo: 'Qué se borra',
      parrafos: [
        'Tu perfil (nombre, email, zona y rol), las fiestas a las que dijiste "Voy", los productores que bloqueaste y, si sos productor, todas las fiestas que publicaste con sus flyers. No guardamos copias.',
        'Los reportes que enviaste se conservan solo hasta que un administrador los resuelve, y después se borran.',
      ],
    },
  ],
};

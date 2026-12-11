export function personalize(source, extension, clinic) {
  const area = clinic.area + ', CABA';
  const replacements = [
    ['ODONTOLOGÍA CON MIRADA PERSONAL', clinic.area.toLocaleUpperCase('es-AR') + ' · BUENOS AIRES'],
    ['Escuchar, cuidar y encontrar el tratamiento adecuado para vos.', clinic.services],
    ['Alineadores y ortodoncia con evaluación individual y seguimiento profesional.', clinic.services],
    ['ODONTOLOGÍA ESTÉTICA', clinic.area.toLocaleUpperCase('es-AR')],
    ['CLÍNICA DENTAL', clinic.name.toLocaleUpperCase('es-AR')],
    ['Paseo de la Sonrisa 123', clinic.address],
    ['Ciudad de Ejemplo · Dirección ficticia', area],
    ['Ciudad de Ejemplo', area],
    ['Una ubicación ficticia para mostrar esta sección.', 'Datos publicados por el consultorio.'],
    ['Ubicación ficticia para este muestrario.', clinic.phone + ' · ' + clinic.email],
    ['Mapa ilustrativo · Sin dirección real', 'Mapa ilustrativo'],
    ['CONSULTORIO · UBICACIÓN FICTICIA', 'DIRECCIÓN DEL CONSULTORIO'],
    ['Los datos de esta página son ficticios y muestran cómo se presenta el contacto de una clínica.', clinic.services],
    ['+00 000 000 000', clinic.phone],
    ['hola@clinicadental.example', clinic.email],
    ['EMAIL DE EJEMPLO', 'CORREO DEL CONSULTORIO'],
    ['Sitio de demostración. Datos, imágenes y reseñas ilustrativos.', 'Propuesta de Oriavisión. Fotos, reseñas y catálogo ilustrativos.'],
    ['Desde el cuidado cotidiano hasta un tratamiento específico. Conocé las áreas de atención y encontrá por dónde empezar.', clinic.services + ' Las tarjetas muestran cómo presentar los tratamientos.'],
    ['Cada tratamiento empieza con una evaluación. Explorá las áreas de atención y conocé qué se puede conversar en tu consulta.', clinic.services + ' Catálogo ilustrativo para esta propuesta de diseño.'],
    ['Información orientativa.', 'Catálogo de muestra.'],
    ['Conocé nuestras instalaciones', 'Muestra de instalaciones'],
    ['Nuestros pacientes dicen', 'Opiniones de ejemplo'],
    ['WhatsApp · Demo', 'Contacto · Demo'],
    ['Instagram · Demo', clinic.phone],
    ['Una atención que reúne salud bucal, escucha y acompañamiento. Presentación de equipo de demostración.', clinic.services + ' Imagen de equipo ilustrativa.'],
  ];
  let result = source;
  for (const [from, to] of replacements) result = result.replaceAll(from, to);
  if (extension === '.css') {
    result += clinic.logo
      ? '\n.brand-symbol-frame{width:clamp(48px,6.4vw,85px);height:44px;background:url(/demos/'+clinic.slug+'/identidad.webp) center/contain no-repeat!important;filter:none!important}.brand-symbol-frame svg{visibility:hidden}'
      : '\n.brand-symbol-frame{display:none!important}';
    result += '\n@media(max-width:420px){.site-header .brand strong{font-size:clamp(17px,5.3vw,22px)}.site-header .brand{gap:6px}.site-header .brand-symbol-frame{width:44px}}';
  }
  return result;
}

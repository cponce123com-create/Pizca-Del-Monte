export type StorePageSection = {
  heading: string;
  text: string;
  bullets?: string[];
  links?: { label: string; href: string }[];
};

export type StorePageContent = {
  title: string;
  intro: string;
  notice?: string;
  sections: StorePageSection[];
  cta?: { label: string; href: string };
  productCollection?: 'offers' | 'packs';
};

/** Contenido editorial ilustrativo para explorar la tienda antes de cargar datos reales. */
export const demoStorePages: Record<string, StorePageContent> = {
  ofertas: {
    title: 'Ofertas de temporada',
    intro: 'Una pequeña vitrina de temporada para descubrir combinaciones que hacen más fácil llenar la despensa, probar nuevos sabores o preparar un detalle para alguien querido. Cada tarjeta abre una ficha con su contenido, ideas de uso y precio de muestra.',
    notice: 'Tienda demo: precios, descuentos e imágenes referenciales. No son ofertas comerciales vigentes y no se realizan compras reales.',
    productCollection: 'offers',
    sections: [
      { heading: 'Ahorro para descubrir sabores', text: 'La selección incluye ideas para la parrilla, una despensa de sales y una mesa con aceites y vinagres. Cada pack está armado alrededor de un uso cotidiano para que el contenido tenga sentido junto: sazonar, aderezar, compartir o regalar. En las fichas podrás revisar el tamaño referencial de cada pieza y una sugerencia sencilla para empezar a usarla.' },
      { heading: 'Cómo leer el precio de muestra', text: 'Cuando una tarjeta muestra un precio anterior y un precio actual, la diferencia sirve para probar el diseño de una promoción y se calcula sobre montos completamente demostrativos. No representa una oferta vigente, una fecha límite ni un compromiso de disponibilidad. Antes de activar ventas, cada precio tendrá que revisarse junto con el costo, el contenido del pack y la duración real de la campaña.' },
      { heading: 'Una idea para cada mesa', text: 'Para una parrillada puedes combinar ají panca, sal ahumada y chimichurri; para una comida de casa, elegir las sales de Maras y una mezcla criolla; para un regalo, sumar un aceite aromático y un utensilio. Estas sugerencias son una invitación a explorar el catálogo, no una receta cerrada: abre cada ficha y adapta las cantidades a tu gusto.', links: [{ label: 'Ver packs gourmet', href: '/packs' }, { label: 'Explorar todo el catálogo', href: '/tienda' }] },
      { heading: 'Compra de demostración', text: 'El botón de carrito permite revisar el recorrido de una tienda online, pero el pedido no se procesa ni se despacha. Las fotografías son ilustrativas y pueden mostrar ingredientes o presentaciones distintas a las que finalmente se ofrezcan.' },
    ],
    cta: { label: 'Ver todas las promociones', href: '/tienda?onSale=true' },
  },
  packs: {
    title: 'Packs gourmet',
    intro: 'Cada caja cuenta una pequeña historia de cocina: los ajíes para el aderezo, una sal para terminar el plato, un aceite para la mesa y una mezcla para invitar a alguien a comer. Abre cualquier ficha para revisar el contenido propuesto, la ocasión, los tamaños de referencia y una guía de uso.',
    notice: 'Los packs, contenidos, precios e imágenes son referenciales. Las combinaciones no representan inventario ni disponibilidad real.',
    productCollection: 'packs',
    sections: [
      { heading: 'Elige según lo que te gusta cocinar', text: 'La Parrilla Peruana reúne ají panca, una mezcla para sazonar, sal ahumada y dos acompañamientos. Cocina Criolla está pensada para aderezos y guisos; Picante Peruano propone probar distintos niveles de intensidad sirviendo las salsas aparte. Si estás armando una despensa para la semana, Cocina de Todos los Días combina productos que pueden aparecer en varias recetas sin complicar la preparación.' },
      { heading: 'Contenido, tamaños e ideas de uso', text: 'En cada detalle aparece la lista de productos y su tamaño de muestra, junto con una sugerencia de preparación. Por ejemplo, la flor de sal se luce al final, el aceite aromático puede acompañar panes o vegetales, y el ají panca funciona como base de un marinado. Las cantidades sirven para entender la propuesta visual; no son pesos ni etiquetas confirmadas de mercancía real.' },
      { heading: 'Un regalo con cariño', text: 'Regalo Gourmet y Colección Pizca del Monte muestran cómo podría sentirse una caja bien pensada: ingredientes distintos, una pieza útil para servir y una pequeña guía para disfrutarlos. La caja, la tarjeta, el papel, los tamaños, los accesorios y el armado son parte del concepto de muestra; antes de aceptar pedidos se tendría que definir el empaque, proteger los frascos y confirmar el contenido que realmente se puede preparar.', links: [{ label: 'Explorar recetas', href: '/recetas' }, { label: 'Consultar envíos demo', href: '/envios-y-cobertura' }] },
      { heading: 'Arma tu propia combinación', text: 'Si prefieres elegir cada producto, recorre la tienda por categoría y guarda tus favoritos. Los packs funcionan como punto de partida: puedes comparar ingredientes, ver cómo se usan y diseñar una combinación acorde con la comida o la persona a quien quieres sorprender.' },
    ],
    cta: { label: 'Explorar categoría de packs', href: '/tienda/categoria/packs-gourmet' },
  },
  'nuestra-historia': {
    title: 'Nuestra historia',
    intro: 'Pizca del Monte es una propuesta de tienda inspirada en los ingredientes que dan carácter a la cocina peruana: ajíes, sales, hierbas, aceites y mezclas para compartir.',
    notice: 'Relato de marca para la demostración. Puedes adaptarlo a la historia real del negocio, sus fundadores, productores y lugares de origen antes de publicarlo como información institucional.',
    sections: [
      { heading: 'Una despensa con identidad', text: 'La idea nace de una pregunta cotidiana: ¿qué pequeño ingrediente puede transformar un plato? Una pizca de ají, una sal distinta o un aceite aromático puede cambiar el aroma, el color y el recuerdo de una comida.' },
      { heading: 'Del ingrediente a la mesa', text: 'La tienda reúne productos para cocinar a diario y descubrir combinaciones nuevas. El catálogo demo mezcla especias, sales gourmet, aceites, salsas, accesorios y packs pensados para distintas ocasiones.' },
      { heading: 'Cocina que se comparte', text: 'Creemos que cocinar también es conversar, aprender y pasar recetas de una generación a otra. Por eso este espacio conecta productos con preparaciones, consejos y formas sencillas de usarlos.' },
      { heading: 'Lo que queremos construir', text: 'Queremos que explorar sea fácil: conocer cada presentación, entender cómo usarla y encontrar inspiración para llevarla a la mesa. La información de productores, procedencia y prácticas se incorporará cuando esté confirmada.' },
    ],
    cta: { label: 'Conocer el recetario', href: '/recetas' },
  },
  contacto: {
    title: 'Contacto',
    intro: 'Este es el punto de orientación para consultas sobre el catálogo, packs, pedidos, colaboraciones y atención después de la compra.',
    notice: 'La tienda está en modo demostración y todavía no tiene canales reales de atención conectados. Los datos de contacto del negocio se completarán antes de habilitar ventas.',
    sections: [
      { heading: 'Consultas sobre productos', text: 'Para preguntar por ingredientes, tamaños o formas de uso, ten a la mano el nombre del producto y su presentación. La ficha de cada artículo reúne la descripción y el precio referencial.' },
      { heading: 'Ayuda con un pedido', text: 'En una tienda activa, comparte el número de pedido y el correo usado al comprar para que el equipo pueda ubicarlo. No envíes contraseñas ni datos completos de tarjetas por mensajería.' },
      { heading: 'Ventas para negocios y regalos', text: 'Restaurantes, tiendas, empresas y personas que preparan regalos pueden consultar por compras al por mayor, packs personalizados o presentaciones. Los mínimos y condiciones dependen de la operación que se configure.' },
      { heading: 'Canal de prueba', text: 'Correo ilustrativo: contacto@pizcadelmonte.example. Este dominio está reservado para ejemplos y no recibe mensajes. WhatsApp, horarios y redes oficiales se añadirán cuando el negocio los confirme.' },
      { heading: 'Horario de referencia', text: 'Propuesta de atención para la maqueta: lunes a viernes de 9:00 a. m. a 6:00 p. m. y sábados de 9:00 a. m. a 1:00 p. m. Horario ficticio; no hay personal atendiendo este canal demo.' },
    ],
    cta: { label: 'Revisar preguntas frecuentes', href: '/preguntas-frecuentes' },
  },
  sostenibilidad: {
    title: 'Sostenibilidad',
    intro: 'La propuesta de Pizca del Monte busca invitar a comprar con intención, cuidar los ingredientes y aprovechar mejor cada producto en la cocina.',
    notice: 'Principios propuestos para esta demo; no son certificaciones ni afirmaciones auditadas sobre proveedores, envases o impacto ambiental.',
    sections: [
      { heading: 'Elegir con información', text: 'Una ficha clara ayuda a comparar tamaños, usos y contenido, y a escoger solo lo que realmente se va a aprovechar. Por eso el catálogo demo muestra presentaciones y sugerencias de uso.' },
      { heading: 'Aprovechar cada ingrediente', text: 'Las recetas y consejos pueden ayudar a incorporar especias, aceites y mezclas en distintas preparaciones. Guarda los productos secos bien cerrados, lejos de la humedad, el calor y la luz directa.' },
      { heading: 'Envases y reutilización', text: 'La tienda puede priorizar envases fáciles de identificar y, cuando el producto lo permita, explorar formatos de reposición o reutilización. Cualquier programa de retorno debe anunciarse solo después de diseñar su logística.' },
      { heading: 'Trabajo con productores', text: 'La información sobre origen, prácticas agrícolas, comercio justo y proveedores se publicará producto por producto cuando existan datos verificables y autorización para compartirlos.' },
      { heading: 'Metas que se pueden medir', text: 'Una operación responsable necesita objetivos concretos: reducir embalaje innecesario, separar residuos y comunicar avances con datos. Estas metas se definirán con la operación real y se revisarán periódicamente.' },
    ],
    cta: { label: 'Explorar recetas', href: '/recetas' },
  },
  prensa: {
    title: 'Prensa y novedades',
    intro: 'Información de referencia para medios, creadores de contenido, aliados y personas interesadas en la propuesta gastronómica de Pizca del Monte.',
    notice: 'Sala de prensa de demostración. Las cifras, fotografías, vocerías y noticias oficiales se publicarán cuando el negocio las valide.',
    sections: [
      { heading: 'Sobre la marca', text: 'Pizca del Monte presenta una tienda digital de especias, sales, aceites, mezclas, accesorios y packs gourmet inspirados en la cocina peruana.' },
      { heading: 'Temas editoriales', text: 'El recetario, los usos cotidianos de los ingredientes, las despensas regionales y las ideas para regalar pueden servir como punto de partida para contenidos y colaboraciones.' },
      { heading: 'Historias de producto', text: 'Artículo editorial demo: cómo elegir una sal para terminar verduras, papas y carnes. La nota de muestra invita a comparar grano, intensidad y uso antes de sazonar.' },
      { heading: 'Recetario de temporada', text: 'Artículo editorial demo: tres ideas para llevar ajíes, hierbas y aceites a la cocina cotidiana, con enlaces a las recetas ilustrativas del sitio.' },
      { heading: 'Packs para compartir', text: 'Artículo editorial demo: combinaciones de regalo para anfitriones y amantes de la cocina. Los productos, fotos y precios asociados son ficticios.' },
      { heading: 'Material de prensa', text: 'En una versión pública se habilitarán el logotipo descargable, fotografías autorizadas, descripción institucional, datos de vocería y guía de uso de marca.' },
    ],
    cta: { label: 'Ir a contacto', href: '/contacto' },
  },
  'trabaja-con-nosotros': {
    title: 'Trabaja con nosotros',
    intro: 'Nos gustaría construir una experiencia que acerque buenos ingredientes a más cocinas y que atienda con calidez a cada persona.',
    notice: 'Las vacantes siguientes son ejemplos ficticios para mostrar el diseño de la sección. No hay convocatorias activas ni se reciben postulaciones en esta versión.',
    sections: [
      { heading: 'Perfiles que podrían sumar', text: 'La operación de una tienda como esta puede crecer con personas curiosas por la gastronomía, el servicio y el comercio digital.' },
      { heading: 'Ejemplo demo · Asistente de catálogo y contenido', text: 'Perfil de muestra: organizar fichas, revisar presentaciones, preparar ideas de recetas y mantener la información del catálogo clara y actualizada.' },
      { heading: 'Ejemplo demo · Coordinación de operaciones', text: 'Perfil de muestra: apoyar el control de inventario, la preparación de packs, la coordinación de despachos y el seguimiento de incidencias.' },
      { heading: 'Ejemplo demo · Atención digital', text: 'Perfil de muestra: orientar sobre productos y pedidos, responder con amabilidad y documentar consultas frecuentes para mejorar la tienda.' },
      { heading: 'Qué incluiría una convocatoria real', text: 'Cada aviso indicará responsabilidades, modalidad, ubicación, requisitos, rango de compensación si corresponde, fecha de cierre y canal de postulación. Ese canal se configurará antes de recibir datos personales.' },
    ],
    cta: { label: 'Conocer la propuesta', href: '/nuestra-historia' },
  },
  'preguntas-frecuentes': {
    title: 'Preguntas frecuentes',
    intro: 'Respuestas prácticas sobre el catálogo, los productos y la experiencia de compra de Pizca del Monte.',
    notice: 'Las compras, pagos, inventario, despachos y canales de atención permanecen desactivados mientras la tienda está en demo. Precios y existencias son referenciales.',
    sections: [
      { heading: '¿Los productos y precios son reales?', text: 'No. El catálogo sirve para revisar el diseño y las funciones de la tienda. Los nombres, presentaciones, fotografías, precios y existencias son datos de muestra.' },
      { heading: '¿Puedo hacer una compra?', text: 'Puedes explorar y probar el carrito en este navegador, pero no se procesa una compra real ni se cobra dinero. El checkout comercial se habilitará después de configurar y verificar pagos, despacho y datos del negocio.' },
      { heading: '¿Qué información encuentro en cada producto?', text: 'La ficha muestra una descripción, una presentación de ejemplo, precio referencial y sugerencias. Los ingredientes, alérgenos, tabla nutricional, lote y vencimiento deben confirmarse en el etiquetado real de cada artículo.' },
      { heading: '¿Cómo se conservan las especias?', text: 'Como orientación general, mantenlas bien cerradas en un lugar fresco, seco y lejos de la luz directa. Revisa siempre las indicaciones específicas del envase y la fecha de consumo preferente.' },
      { heading: '¿A qué lugares se realizan envíos?', text: 'La cobertura que ves en esta demo es ilustrativa. La cobertura real, el operador, el costo y el plazo se confirmarán para cada dirección antes de activar ventas.' },
      { heading: '¿Qué medios de pago aceptan?', text: 'En esta versión no se acepta ningún pago. Los medios habilitados aparecerán en el checkout real solo cuando estén integrados y probados.' },
      { heading: '¿Cómo funciona una oferta?', text: 'Las ofertas de esta muestra ilustran precios y descuentos. En una campaña real se mostrarán su vigencia, condiciones, productos incluidos y disponibilidad.' },
      { heading: '¿Qué incluye un pack?', text: 'Cada ficha de pack demo describe una combinación sugerida. El contenido final, las presentaciones y cualquier sustitución deben verificarse antes de venderlo.' },
      { heading: '¿Puedo comprar para mi restaurante o negocio?', text: 'La página de contacto explica cómo se atenderían consultas mayoristas. Los precios por volumen, mínimos y tiempos de preparación todavía no están definidos.' },
      { heading: '¿Cómo solicito un cambio o una devolución?', text: 'La demo no recibe solicitudes reales. Antes de operar se publicará una política completa con plazos, excepciones, comprobantes y canales de atención.' },
      { heading: '¿Emitirán boleta o factura?', text: 'La emisión dependerá de la configuración tributaria y de la integración del negocio. En la demo no se generan comprobantes válidos.' },
      { heading: '¿Cómo contacto a la tienda?', text: 'Los datos de correo y WhatsApp se publicarán cuando sean canales oficiales y estén atendidos. Mientras tanto puedes revisar la información de contacto de muestra.' },
    ],
    cta: { label: 'Ver envíos y cobertura demo', href: '/envios-y-cobertura' },
  },
  'envios-y-cobertura': {
    title: 'Envíos y cobertura',
    intro: 'Aquí encontrarás cómo se presentaría la información de entrega antes de confirmar una compra.',
    notice: 'Cobertura, operadores, tarifas y plazos de esta página son una guía de demostración, no una oferta de despacho vigente.',
    sections: [
      { heading: 'Cobertura de referencia', text: 'Una operación nacional puede organizar sus entregas por zonas: ciudad de preparación, Lima Metropolitana, capitales regionales y localidades atendidas por operadores logísticos. La cobertura efectiva se consultará con el distrito y código postal.' },
      { heading: 'Tarifa antes de pagar', text: 'El costo de envío debería aparecer en el checkout después de ingresar la dirección. Puede variar por destino, peso, tamaño del paquete, tipo de entrega y promociones activas.' },
      { heading: 'Plazos de preparación y transporte', text: 'El tiempo total se compone de preparación del pedido más tránsito del operador. En fechas de alta demanda, feriados o destinos alejados puede variar; la tienda activa mostrará una estimación por zona.' },
      { heading: 'Seguimiento del pedido', text: 'Cuando el operador asigne una guía, el cliente podrá consultar el estado desde el correo de confirmación o desde Mis pedidos. El seguimiento se activará al conectar y probar el servicio logístico.' },
      { heading: 'Recepción del paquete', text: 'Revisa el estado del empaque al recibirlo. Si notas daño o falta algún artículo, conserva el embalaje y registra la incidencia por el canal oficial dentro del plazo que publique la política vigente.' },
      { heading: 'Recojo y entregas especiales', text: 'Puntos de recojo, entregas programadas o coordinación para regalos solo se ofrecerán en zonas y horarios que la operación pueda atender de forma confirmada.' },
    ],
    cta: { label: 'Consultar preguntas frecuentes', href: '/preguntas-frecuentes' },
  },
  'cambios-y-devoluciones': {
    title: 'Cambios y devoluciones',
    intro: 'La página explica el recorrido de atención que se configurará para productos dañados, pedidos incompletos o consultas posteriores a la compra.',
    notice: 'La tienda está en demo y no recibe devoluciones. Este texto es orientativo; las condiciones finales requieren revisión del negocio y adecuación a la normativa aplicable.',
    sections: [
      { heading: 'Antes de solicitar atención', text: 'Conserva el número de pedido, comprobante y empaque. Describe el inconveniente y adjunta fotografías del producto y del paquete cuando el canal oficial esté habilitado.' },
      { heading: 'Casos que se revisarán', text: 'El equipo podrá evaluar daños de transporte, productos distintos a los solicitados, faltantes o problemas de calidad, considerando la naturaleza alimentaria y el estado de sellado del producto.' },
      { heading: 'Evaluación y respuesta', text: 'Cada solicitud debería recibir una confirmación, una revisión de evidencias y una respuesta con los siguientes pasos. La solución concreta dependerá del caso y de la política publicada al momento de operar.' },
      { heading: 'Cómo se solicitará', text: 'El formulario de devoluciones se conectará con la cuenta y el pedido para evitar exponer información personal. No envíes datos sensibles por canales no verificados.' },
    ],
  },
  'medios-de-pago': {
    title: 'Medios de pago',
    intro: 'Una guía de las opciones de pago que puede presentar el checkout cuando las integraciones estén configuradas.',
    notice: 'No se reciben pagos en esta demo. No ingreses datos de tarjetas ni credenciales bancarias.',
    sections: [
      { heading: 'Opciones que se podrán evaluar', text: 'La tienda puede integrar tarjetas mediante una pasarela autorizada y, según la configuración comercial, ofrecer billeteras digitales o transferencias. Solo se anunciarán las alternativas efectivamente habilitadas.' },
      { heading: 'Confirmación del pedido', text: 'El checkout real informará si el pago fue aprobado, quedó pendiente o fue rechazado. No vuelvas a pagar si ya tienes una confirmación; consulta primero el estado del pedido.' },
      { heading: 'Seguridad', text: 'Los datos de pago deben procesarse por proveedores especializados. Pizca del Monte no solicitará contraseñas bancarias ni códigos de seguridad por chat o correo.' },
      { heading: 'Comprobantes', text: 'La información de boleta o factura se solicitará durante la compra y se tratará conforme a la política de privacidad y la configuración tributaria real.' },
    ],
  },
  'facturacion-electronica': {
    title: 'Comprobantes de pago',
    intro: 'Información de referencia sobre los comprobantes que acompañarían una compra confirmada.',
    notice: 'La demo no emite comprobantes tributarios. Los datos fiscales y la integración deben ser validados antes de operar.',
    sections: [
      { heading: 'Boleta o factura', text: 'En un checkout activo podrás indicar el tipo de comprobante y completar los datos requeridos. Para solicitar factura se pedirán los datos fiscales necesarios del cliente.' },
      { heading: 'Envío del documento', text: 'El comprobante electrónico se enviará al correo indicado en la compra y quedará asociado al pedido para que puedas consultarlo nuevamente.' },
      { heading: 'Correcciones', text: 'Si detectas un error en los datos, comunícalo al canal de atención indicando el número de pedido. Las correcciones se revisarán de acuerdo con los procedimientos tributarios vigentes.' },
    ],
  },
  'terminos-y-condiciones': {
    title: 'Términos y condiciones',
    intro: 'Resumen de cómo debería operar la tienda y qué información debe revisar una persona antes de realizar un pedido.',
    notice: 'Documento de demostración, no contractual. Antes de vender debe completarse con la razón social, RUC, domicilio, políticas aprobadas y revisión legal del titular.',
    sections: [
      { heading: 'Catálogo y precios', text: 'Las fichas activas deben describir con claridad el producto, su presentación, precio, disponibilidad y condiciones aplicables. La información que ves ahora es referencial.' },
      { heading: 'Pedidos y pagos', text: 'Una solicitud solo se considerará confirmada cuando el sistema real valide el pago y emita una confirmación. En este entorno demo no se aceptan pedidos comerciales.' },
      { heading: 'Entrega y atención', text: 'Cobertura, costo, plazo, cambios y devoluciones deberán estar disponibles antes de la compra y respetar las reglas aplicables al comercio electrónico.' },
      { heading: 'Identificación del proveedor', text: 'Esta página se completará con la identificación legal, RUC, dirección y medios de contacto del proveedor antes de habilitar ventas.' },
    ],
  },
  'politica-de-privacidad': {
    title: 'Política de privacidad',
    intro: 'Explicamos qué información puede necesitar una tienda online para atender una compra y proteger una cuenta.',
    notice: 'Resumen de demostración, no reemplaza la política final ni una revisión legal. Completar responsable, proveedores, plazos, transferencias y canal para ejercer derechos antes de producción.',
    sections: [
      { heading: 'Datos que podría solicitar la tienda', text: 'Para una compra real pueden requerirse nombre, documento para comprobante, correo, teléfono, dirección de entrega y datos del pedido. En el modo demo no se deben ingresar datos personales reales.' },
      { heading: 'Finalidades', text: 'Los datos se utilizarían para gestionar cuentas y pedidos, coordinar pagos y entregas, responder consultas, emitir comprobantes y cumplir obligaciones legales.' },
      { heading: 'Proveedores tecnológicos', text: 'Pasarelas de pago, correo, analítica, alojamiento y logística podrían recibir la información estrictamente necesaria para sus funciones, según las integraciones activas.' },
      { heading: 'Seguridad y conservación', text: 'La tienda deberá aplicar controles de acceso, proteger credenciales y conservar los datos solo durante el tiempo necesario o exigido por ley. Los plazos definitivos se indicarán en la versión final.' },
      { heading: 'Consultas y derechos', text: 'Antes de producción se publicará un correo o formulario válido para consultas sobre datos personales y para ejercer los derechos previstos por la normativa aplicable.' },
    ],
  },
  'politica-de-cookies': {
    title: 'Política de cookies',
    intro: 'Información de referencia sobre el almacenamiento local y las tecnologías que una tienda digital puede usar.',
    notice: 'Contenido demo. La lista final debe ajustarse a las cookies, analítica y proveedores realmente presentes en producción.',
    sections: [
      { heading: 'Funcionamiento básico', text: 'La experiencia puede guardar preferencias necesarias para que la navegación y el carrito funcionen. En esta demo el carrito de prueba se conserva en el almacenamiento local del navegador.' },
      { heading: 'Medición y servicios externos', text: 'Si en el futuro se agregan analítica, publicidad, mapas u otros servicios, se identificarán aquí y se solicitará el consentimiento que corresponda.' },
      { heading: 'Cómo administrarlas', text: 'Puedes revisar o borrar el almacenamiento desde la configuración del navegador. Al borrarlo, algunas preferencias y el carrito demo pueden desaparecer.' },
    ],
  },
  'libro-de-reclamaciones': {
    title: 'Libro de reclamaciones',
    intro: 'El espacio informa dónde se habilitará el canal de reclamaciones y qué datos se solicitarán para atenderlo.',
    notice: 'Este entorno demo no recibe ni registra reclamaciones y no reemplaza un Libro de Reclamaciones virtual operativo. No ingreses aquí información personal real.',
    sections: [
      { heading: 'Formulario y datos del proveedor', text: 'Antes de vender se implementará el formulario correspondiente, junto con la identificación y dirección del proveedor y los datos exigidos por la normativa peruana.' },
      { heading: 'Información que normalmente se solicita', text: 'El formulario definitivo puede requerir identificación y contacto del consumidor, detalle del bien o servicio, monto reclamado, descripción del hecho y pedido de solución.' },
      { heading: 'Reclamo y queja', text: 'La versión operativa explicará la diferencia entre ambas opciones y permitirá registrar la solicitud y entregar una constancia al consumidor.' },
      { heading: 'Atención y seguimiento', text: 'El canal real deberá comunicar un número de registro, conservar el contenido y permitir que el equipo responda dentro del plazo legal aplicable.' },
    ],
  },
  'mi-cuenta': {
    title: 'Mi cuenta',
    intro: 'Un espacio pensado para reunir tu perfil, tus direcciones y el historial de compras en una sola vista.',
    notice: 'El acceso de clientes está desactivado en esta tienda demo. No crees una cuenta con una contraseña real.',
    sections: [
      { heading: 'Tu perfil', text: 'En la versión activa podrás administrar tus datos de contacto y revisar las preferencias asociadas a tu cuenta.' },
      { heading: 'Pedidos y seguimiento', text: 'Las compras confirmadas aparecerán en tu historial con su estado, comprobante y datos de entrega.' },
      { heading: 'Direcciones guardadas', text: 'Podrás guardar y editar direcciones para facilitar futuras compras. Revisa cada dato antes de confirmar un pedido.' },
      { heading: 'Seguridad', text: 'El inicio de sesión y la recuperación de acceso se habilitarán cuando se configure la autenticación de clientes.' },
    ],
    cta: { label: 'Explorar la tienda', href: '/tienda' },
  },
  'mis-pedidos': {
    title: 'Mis pedidos',
    intro: 'Consulta el historial, estado de preparación y seguimiento de tus compras desde tu cuenta.',
    notice: 'La demo no crea pedidos reales y no tiene historial de cliente conectado.',
    sections: [
      { heading: 'Estados de pedido', text: 'Una compra real mostrará si está pendiente de pago, confirmada, en preparación, enviada, entregada o cancelada.' },
      { heading: 'Detalle y comprobantes', text: 'Cada pedido incluirá sus productos, cantidades, importes y el comprobante emitido cuando corresponda.' },
      { heading: 'Seguimiento y ayuda', text: 'Al despacharse, el pedido podrá mostrar la guía del operador. Si necesitas ayuda, el equipo podrá localizarlo con el número de orden.' },
    ],
    cta: { label: 'Ver preguntas frecuentes', href: '/preguntas-frecuentes' },
  },
  'mis-direcciones': {
    title: 'Mis direcciones',
    intro: 'Administra los lugares donde te gustaría recibir tus pedidos y elige una dirección al finalizar la compra.',
    notice: 'La gestión de direcciones requiere una cuenta activa y permanece deshabilitada en demo.',
    sections: [
      { heading: 'Datos para una entrega clara', text: 'Una dirección debería incluir departamento, provincia, distrito, referencia y un teléfono de coordinación si el operador lo necesita.' },
      { heading: 'Cuida tu información', text: 'Guarda solo direcciones que utilices y revisa quién puede acceder a tu cuenta. No ingreses domicilios reales en esta demostración.' },
      { heading: 'Cobertura antes de comprar', text: 'La cobertura y el costo real se confirmarían después de seleccionar una dirección en el checkout.' },
    ],
  },
  'lista-deseos': {
    title: 'Lista de deseos',
    intro: 'Guarda ideas para tu próxima despensa o para un regalo especial.',
    notice: 'En demo, los favoritos se guardan únicamente en este navegador y no se sincronizan entre dispositivos.',
    sections: [
      { heading: 'Organiza tus favoritos', text: 'Marca productos que te gustaría probar y vuelve a consultarlos cuando quieras. La lista demo puede borrarse al limpiar el almacenamiento del navegador.' },
      { heading: 'Descubre combinaciones', text: 'Combina especias, sales y aceites con los packs y recetas para planear una compra o una preparación.' },
    ],
    cta: { label: 'Explorar productos', href: '/tienda' },
  },
};

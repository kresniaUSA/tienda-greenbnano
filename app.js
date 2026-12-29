'use strict';
/* GreenBnano store — front-end logic.
 * Prices shown here are a MIRROR for display; the server re-prices
 * every cart at checkout and the GB Suma engine settles all Soles.
 * A purchase becomes an order ONLY through the Stripe webhook — this
 * page never declares an order on its own. */

const PRODUCTS = window.GBN_PRODUCTS || [];
const BY_SKU = Object.fromEntries(PRODUCTS.map((p) => [p.sku, p]));
const PROTOCOL_ORDER = ['nano-oxigeno', 'epimatrix', 'agedefy', 'serum'];

const T = {
  es: {
    tagline: 'TODO COMIENZA EN TUS CÉLULAS.', navHome: 'Inicio', navAbout: 'Nosotros', navTech: 'Tecnología', navCollection: 'La Colección', navAccount: 'Mi cuenta',
    heroTitle: 'Vive tu ritual de longevidad',
    heroSub: 'Para quienes pueden tenerlo todo — y eligen esto. Nanotecnología epigenética que puede apoyar tu energía, tu piel y tu vitalidad: un ritual diario, sin atajos.',
    heroCta: 'Ver la Trilogía', heroSuma: 'Gana productos gratis',
    gbsumaKicker: 'GB SUMA', gbsumaHomeTitle: 'Tus compras te regalan productos',
    gbsumaExplain: 'Mientras cuidas tu salud, compartes, acumulas recompensas que se traducen en productos gratis — para que sigas cuidando siempre tu salud y la de tus seres queridos.',
    catalog: 'La Colección', catalogSub: 'Cinco productos, un solo ritual. Toca un producto para ver su ficha y su protocolo de uso.',
    slidePhoto: 'Foto del producto', slideProtocol: 'Protocolo de uso', prevSlide: 'Anterior', nextSlide: 'Siguiente',
    dose: 'Dosis', add: 'Agregar', added: 'En tu carrito', details: 'Ver ficha', close: 'Cerrar', benefits: 'Beneficios', consult: 'Consulta a tu profesional de salud.',
    cart: 'Carrito', cartEmpty: 'Tu carrito está vacío.', qty: 'Cantidad', remove: 'Quitar',
    subtotal: 'Subtotal', shipping: 'Envío', shippingNote: 'Envío según tu pedido: 1 producto $9 · 2 productos $11 · 3 o más $15.', total: 'Total',
    checkout: 'Ir a pagar', keepShopping: 'Seguir viendo',
    backLabel: '← Volver', addedToast: 'Agregado a tu carrito',
    checkoutTitle: 'Finaliza tu compra', emptyCheckout: 'Tu carrito está vacío. Vuelve a la tienda y elige tu ritual.',
    yourData: 'Tus datos', name: 'Nombre completo', email: 'Correo electrónico',
    addressLine: 'Dirección', city: 'Ciudad', state: 'Estado', zip: 'Código postal', phone: 'Teléfono (opcional)',
    payTitle: 'Pago', payNote: 'Pago seguro con Stripe: tarjeta, Apple Pay y Google Pay. Tu tarjeta la procesa Stripe; nunca pasa por nuestros servidores.',
    payNow: 'Pagar', processing: 'Procesando…', continueToPay: 'Continuar al pago',
    payLaunchNote: 'El pago en línea se activa el día del lanzamiento de la tienda. Todo lo demás ya está listo: explora la colección y arma tu ritual.',
    gbsumaTitle: 'GB Suma — en esta compra',
    accessCodeLabel: 'Tu código personal GB Suma (está en tu correo de bienvenida)',
    yourBalance: 'Tu saldo GB Suma', pointsWord: 'Soles',
    balanceLine: (pts) => 'Tu saldo: ' + pts + ' Soles',
    pointsReadyNote: 'Ya puedes aplicar tus Soles en esta compra y convertirlos en productos gratis.',
    pointsToGo: (n) => 'Te faltan ' + n + ' Soles para tu próximo producto gratis: sigue sumando con cada compra y conviértelos en productos gratis.',
    applyPoints: 'Aplicar mis Soles en esta compra', pointsDiscount: 'Recompensa GB Suma aplicada',
    pointsBelowNote: 'Tus Soles se activan al llegar a 50,000 Soles: sigue sumando con cada compra y conviértelos en productos gratis.',
    pointsBelowMin: 'Tus Soles se convierten en productos gratis al llegar a 50,000 Soles.',
    recognizedNote: (name) => '¡Hola de nuevo' + (name ? ', ' + name : '') + '! Te reconocimos: tus datos ya están listos. Solo completa lo que falte.',
    youEarn: 'Con esta compra sumas', autoShip: 'Auto-envío mensual — suma más en cada envío',
    autoShipNote: 'Suma más con el autoenvío: tu ritual llega cada mes, el mismo día de tu primera compra, sin que tengas que pedirlo, y sumas más Soles en cada envío para convertirlos en productos gratis. Puedes cancelarlo cuando quieras.',
    youEarnAuto: 'Con auto-envío sumas',
    autoshipPunch: 'En autoenvío, todo se acelera: sumas casi el doble de Soles en cada compra — el doble de recompensas, el doble de productos gratis.',
    autoshipSaveLine: (pts) => 'Con autoenvío sumas ' + pts + ' Soles más en esta compra',
    autoshipSaveOn: (pts) => 'Autoenvío activado: en esta compra sumas ' + pts + ' Soles más',
    autoshipActivate: 'Actívalo aquí',
    orderSummary: 'Resumen de tu orden',
    formError: 'Revisa tu nombre, tu correo y tu dirección.',
    invalidCode: 'Ese código GB Suma no coincide con tu correo. Revísalo en tu correo de bienvenida e inténtalo de nuevo.',
    noPoints: 'No tienes Soles disponibles para aplicar en esta compra.',
    motorDown: 'No pudimos consultar tu saldo GB Suma en este momento. Inténtalo de nuevo en unos minutos.',
    payError: 'El pago no se completó. Revisa los datos de tu tarjeta e inténtalo de nuevo.',
    orderDone: '¡Gracias por tu compra!', orderFolio: 'Folio de tu orden', emailSentTo: 'Te enviamos la confirmación a',
    doneNote: 'Tu pago quedó confirmado con Stripe. En unos momentos recibirás tu correo de confirmación con el detalle de tu orden y tus Soles GB Suma.',
    newBalance: 'Tu nuevo saldo GB Suma', donePointsReady: 'Ya puedes convertir tus Soles en productos gratis en tu próxima compra.', autoShipOn: 'Auto-envío mensual activado: tu próximo ritual llega en un mes y sumaste Soles extra.',
    giftTitle: 'Tu regalo: CIRCLE', giftSlogan: 'Tu centro de salud interactivo. Gratis.',
    giftLine: 'Cientos de temas de salud natural, gratis para ti, para siempre.', giftBtn: 'Abrir mi regalo',
    backToShop: '← Volver a la tienda', rights: 'Todos los derechos reservados.',
    whoTitle: 'Quiénes somos', whoBody: 'Somos GreenBnano, una compañía de tecnología de longevidad. En 2027 cumplimos diez años, y más de un millón de productos vendidos nos respaldan: la marca de quienes pueden tenerlo todo — y eligen esto. Unimos ciencia de vanguardia con lo mejor de la naturaleza para crear fórmulas que pueden apoyar tu bienestar desde la raíz: tus células.',
    whatTitle: 'Qué hacemos', whatBody: 'Creamos gotas, cápsulas y cuidado para la piel con nanotecnología epigenética, pensados para acompañar tu energía, tu enfoque y tu vitalidad todos los días. Y construimos el ecosistema completo alrededor de tu ritual: CIRCLE, tu centro de salud interactivo, va de regalo con tu compra, y GB Suma convierte tus compras en productos gratis. El estándar más alto de los suplementos naturales, sin excepción: ingredientes de la más alta calidad y una presentación a la altura de lo que llevas dentro.',
    whyTitle: 'Por qué lo hacemos', whyBody: 'Porque vivir más no basta: hay que vivir mejor. Te acompañamos con honestidad y con ciencia — sin promesas milagro, con un ritual diario que sí puedes sostener — para que sigas cuidando siempre tu salud y la de tus seres queridos. El lujo de verdad no grita: se sostiene, todos los días.',
    sheetLine: 'Fórmulas exclusivas de GreenBnano — parte del ritual de quienes pueden tenerlo todo.',
    storyKicker: 'NUESTRA HISTORIA', storyTitle: 'Una década cuidando tus células',
    storyPositioning: 'La marca de las élites.',
    storyP1: 'GreenBnano nació con una convicción: todo comienza en tus células. Somos una compañía de tecnología de longevidad que une ciencia de vanguardia con lo mejor de la naturaleza — y en 2027 celebramos nuestro décimo aniversario haciéndolo. Nacimos para un solo tipo de cliente: el que no se conforma.',
    storyP2: 'Nuestra fórmula original, el Nano Oxígeno Celular, abrió el camino. Hoy la colección completa — gotas, cápsulas y cuidado para la piel con nanotecnología epigenética — suma más de un millón de productos vendidos, y cada compra se convierte en recompensas que GB Suma transforma en productos gratis.',
    storyP3: 'Son fórmulas exclusivas de GreenBnano, hechas con ingredientes de la más alta calidad. Durante años han sido parte de los secretos de las élites que las consumen: atletas de alto rendimiento, fuerzas especiales de élite y personas de gran fortuna que han tenido acceso a ellas.',
    stat1Num: '10', stat1Label: 'años — décimo aniversario en 2027',
    stat2Num: '+1,000,000', stat2Label: 'de productos vendidos',
    stat3Num: '5', stat3Label: 'productos, un solo ritual',
    nanoKicker: 'Nanotecnología epigenética',
    nanoTitle: 'La diferencia se mide en nanómetros',
    nanoIntro: 'No es solo la fórmula, ni solo la calidad de los ingredientes: es la tecnología. Cada producto GreenBnano trabaja con partículas a escala nanométrica — miles de veces más pequeñas que el grosor de un cabello — diseñadas para que tu cuerpo pueda aprovechar al máximo cada dosis.',
    nanoP1T: 'Más superficie de contacto', nanoP1B: 'Al reducir el tamaño de partícula, la superficie de contacto se multiplica: los nutrientes se disuelven y se dispersan mejor, la condición clave para una buena absorción.',
    nanoP2T: 'Alta biodisponibilidad', nanoP2B: 'Cada fórmula está diseñada para que una mayor parte de cada dosis quede disponible para tu cuerpo, en lugar de perderse en el camino.',
    nanoP3T: 'Dosis eficiente, menor carga', nanoP3B: 'Cuando el aprovechamiento es mayor, no hace falta saturar la fórmula: dosis precisas, pensadas para buscar el efecto deseado con la menor carga posible para tu organismo.',
    nanoP4T: 'Tecnología de verdad', nanoP4B: 'Reducir partículas a escala nanométrica y mantenerlas estables exige equipo especializado, control de precisión y ciencia. Es ingeniería, no una palabra en la etiqueta.',
    nanoWarn: 'No aceptes imitaciones: si un producto «nano» es baratísimo, no es nanotecnología de verdad. La tecnología nano real cuesta — equipo, ciencia y control de calidad — y eso se nota en el proceso y en el precio.',
    techTitle: 'La ciencia detrás', techHeadline: 'Nanotecnología epigenética',
    techBody: 'La epigenética estudia cómo tu estilo de vida puede influir en la forma en que tus genes se expresan, sin cambiar tu ADN. La nanotecnología trabaja a una escala miles de veces más pequeña que el grosor de un cabello, para que los nutrientes puedan aprovecharse mejor. Juntas, pueden apoyar tu oxigenación celular, tu energía y la regeneración natural de tu cuerpo. Son fórmulas precisas, respaldadas por una amplia investigación.',
    techCaption: 'Lo que estás viendo: el Nano Oxígeno entra por tu boca, sus nanopartículas viajan por tu cuerpo y llegan hasta las mitocondrias — las centrales de energía de tus células — para alimentarlas. Así puede apoyar tu energía desde la raíz, porque todo comienza en tus células.',
    techPoints: ['Partículas a escala nanométrica', 'Inspirada en la ciencia epigenética', 'Hecha para tu ritual de cada día'],
    aboutTitle: 'Sobre GreenBnano', aboutHeadline: 'Somos algo más que suplementos.',
    accountTitle: 'Mi cuenta GB Suma',
    accountExplain: 'Consulta tu saldo con tu correo y tu código personal GB Suma (llegó en tu correo de bienvenida).',
    seeBalance: 'Ver mi saldo', accountBalance: 'Tu saldo de Soles', pointsValue: 'Hacia tu próximo producto gratis', pointsReached: '¡Ya te alcanza!', spinsWord: 'Giros de ruleta',
    accountApplyNote: 'Ya puedes convertir tus Soles en productos gratis en tu próxima compra — alcanzan, por ejemplo, para un Serum completo.',
    accountApplyProgress: 'Al llegar a 50,000 Soles podrás convertirlos en productos gratis en tu próxima compra, aquí mismo en la tienda.',
    accountAutoShip: 'Tu auto-envío mensual',
    accountManageNote: 'Tu auto-envío y el detalle completo de tu cuenta viven en tu página GB Suma:',
    goSuma: 'Ver mis Soles y mi cuenta',
    referralTitle: 'Comparte y suma',
    referralExplain: 'Comparte tu link o tu código con tus seres queridos. Cuando compren en la tienda contigo, tú sumas recompensas en tu cuenta GB Suma.',
    referralLinkLabel: 'Tu link personal', referralCodeLabel: 'Tu código personal', copyCode: 'Copiar', copiedCode: '¡Copiado!',
    pushTitle: 'Avisos en tu teléfono',
    pushExplain: 'Activa las notificaciones para saber cuándo tu pedido va en camino y seguir tus Soles GB Suma.',
    pushIosNote: 'En iPhone: primero instala la tienda en tu pantalla de inicio (Compartir → Agregar a pantalla de inicio) y ábrela desde ahí para poder activar los avisos.',
    pushBtn: 'Activar notificaciones', pushDone: 'Notificaciones activadas. ¡Gracias!',
    installApp: 'Instalar la app de la tienda',
    phoneOpt: 'Celular (opcional)',
    searchTitle: 'Busca y pregunta', searchSub: 'Escribe un producto o tu pregunta: precios, dosis, envíos, GB Suma y más.',
    searchPh: 'Ej.: ¿cuánto cuesta el envío?', searchGo: 'Buscar',
    searchChips: ['Precios', 'Dosis', 'Envíos', '¿Qué es GB Suma?', '¿Cómo pido?'],
    searchProductsH: 'Productos', searchAnswersH: 'Respuestas',
    searchFallbackTitle: 'No encontré eso en la tienda.',
    searchFallbackBody: 'Prueba con una de las preguntas frecuentes, o pregúntanos directo por WhatsApp: te respondemos sobre cualquier producto.',
    waCta: 'Escríbenos por WhatsApp', askWa: 'Preguntar por WhatsApp', circleBtn: 'Visitar CIRCLE gratis',
    bubbleTitle: 'Crea tu cuenta gratis',
    bubbleBody: 'Déjanos tu correo y empieza a sumar Soles desde tu primera compra: tus recompensas se convierten en productos gratis.',
    bubbleBtn: 'Crear mi cuenta', bubbleNote: 'Sin spam. Solo tu cuenta y tus recompensas.',
    bubbleDoneTitle: (name) => '¡Hola, ' + name + '!',
    bubbleDoneBody: 'Tu cuenta quedó creada. Tus Soles vivirán en Mi cuenta y te reconoceremos en tu próxima visita.',
    bubbleDoneBtn: 'Seguir viendo',
    bubbleError: 'Revisa tu nombre y un correo válido, por favor.',
    accountGreeting: (name) => '¡Hola, ' + name + '! Qué bueno verte de nuevo.',
  },
  en: {
    tagline: 'WHERE LONGEVITY BEGINS.', navHome: 'Home', navAbout: 'About us', navTech: 'Technology', navCollection: 'The Collection', navAccount: 'My account',
    heroTitle: 'Live your longevity ritual',
    heroSub: 'For those who can have anything — and choose this. Epigenetic nanotechnology that may support your energy, your skin and your vitality: a daily ritual, no shortcuts.',
    heroCta: 'See the Trilogy', heroSuma: 'Earn free products',
    gbsumaKicker: 'GB SUMA', gbsumaHomeTitle: 'Your orders earn you free products',
    gbsumaExplain: 'While you care for your health, you share, you accumulate rewards that become free products — so you can always keep caring for your health and your loved ones\u2019.',
    catalog: 'The Collection', catalogSub: 'Five products, one ritual. Tap a product to see its details and its how-to-use protocol.',
    slidePhoto: 'Product photo', slideProtocol: 'How-to-use protocol', prevSlide: 'Previous', nextSlide: 'Next',
    dose: 'Dosage', add: 'Add', added: 'In your cart', details: 'View details', close: 'Close', benefits: 'Benefits', consult: 'Consult your health professional.',
    cart: 'Cart', cartEmpty: 'Your cart is empty.', qty: 'Quantity', remove: 'Remove',
    subtotal: 'Subtotal', shipping: 'Shipping', shippingNote: 'Shipping by order size: 1 product $9 · 2 products $11 · 3 or more $15.', total: 'Total',
    checkout: 'Go to checkout', keepShopping: 'Keep browsing',
    backLabel: '← Back', addedToast: 'Added to your cart',
    checkoutTitle: 'Complete your order', emptyCheckout: 'Your cart is empty. Head back to the store and choose your ritual.',
    yourData: 'Your details', name: 'Full name', email: 'Email address',
    addressLine: 'Address', city: 'City', state: 'State', zip: 'ZIP code', phone: 'Phone (optional)',
    payTitle: 'Payment', payNote: 'Secure payment with Stripe: card, Apple Pay and Google Pay. Your card is processed by Stripe; it never touches our servers.',
    payNow: 'Pay', processing: 'Processing…', continueToPay: 'Continue to payment',
    payLaunchNote: 'Online payment goes live on the store\u2019s launch day. Everything else is ready: browse the collection and build your ritual.',
    gbsumaTitle: 'GB Suma — in this order',
    accessCodeLabel: 'Your personal GB Suma code (it is in your welcome email)',
    yourBalance: 'Your GB Suma balance', pointsWord: 'Soles',
    balanceLine: (pts) => 'Your balance: ' + pts + ' Soles',
    pointsReadyNote: 'You can apply your Soles to this order and turn them into free products.',
    pointsToGo: (n) => 'You are ' + n + ' Soles away from your next free product: keep earning with every order and turn them into free products.',
    applyPoints: 'Apply my Soles to this order', pointsDiscount: 'GB Suma reward applied',
    pointsBelowNote: 'Your Soles unlock once you reach 50,000 Soles: keep earning with every order and turn them into free products.',
    pointsBelowMin: 'Your Soles turn into free products once you reach 50,000 Soles.',
    recognizedNote: (name) => 'Welcome back' + (name ? ', ' + name : '') + '! We recognized you: your details are already filled in. Just complete anything that is missing.',
    youEarn: 'With this order you earn', autoShip: 'Monthly auto-ship — earn more with every shipment',
    autoShipNote: 'Earn more with auto-ship: your ritual arrives every month, on the same day as your first purchase, without reordering, and you earn more Soles on every shipment to turn into free products. You can cancel whenever you want.',
    youEarnAuto: 'With auto-ship you earn',
    autoshipPunch: 'With auto-ship, everything speeds up: you earn almost double the Soles on every order — double the rewards, double the free products.',
    autoshipSaveLine: (pts) => 'With auto-ship you earn ' + pts + ' more Soles on this order',
    autoshipSaveOn: (pts) => 'Auto-ship is on: on this order you earn ' + pts + ' more Soles',
    autoshipActivate: 'Turn it on here',
    orderSummary: 'Your order summary',
    formError: 'Please check your name, email and address.',
    invalidCode: 'That GB Suma code does not match your email. Check your welcome email and try again.',
    noPoints: 'You have no Soles available to apply to this order.',
    motorDown: 'We could not check your GB Suma balance right now. Please try again in a few minutes.',
    payError: 'The payment did not go through. Check your card details and try again.',
    orderDone: 'Thank you for your order!', orderFolio: 'Your order number', emailSentTo: 'We sent the confirmation to',
    doneNote: 'Your payment is confirmed with Stripe. Your confirmation email with your order details and your GB Suma Soles will arrive in a few moments.',
    newBalance: 'Your new GB Suma balance', donePointsReady: 'You can turn your Soles into free products on your next order.', autoShipOn: 'Monthly auto-ship is on: your next ritual arrives in a month and you earned extra Soles.',
    giftTitle: 'Your gift: CIRCLE', giftSlogan: 'Your interactive health center. Free.',
    giftLine: 'Hundreds of natural health topics, free for you, forever.', giftBtn: 'Open my gift',
    backToShop: '← Back to the store', rights: 'All rights reserved.',
    whoTitle: 'Who we are', whoBody: 'We are GreenBnano, a longevity technology company. In 2027 we reach ten years, backed by more than a million products sold: the brand of those who can have anything — and choose this. We bring cutting-edge science together with the best of nature to create formulas that may support your wellbeing from the root: your cells.',
    whatTitle: 'What we do', whatBody: 'We create drops, capsules and skin care with epigenetic nanotechnology, made to accompany your energy, your focus and your vitality every day. And we built the whole ecosystem around your ritual: CIRCLE, your interactive health center, comes as a gift with your order, and GB Suma turns your purchases into free products. The highest standard in natural supplements, no exceptions: ingredients of the highest quality and a presentation worthy of what you carry inside.',
    whyTitle: 'Why we do it', whyBody: 'Because living longer is not enough: you have to live better. We walk with you with honesty and science — no miracle promises, just a daily ritual you can actually keep — so you can keep caring for your health and the health of your loved ones. True luxury never shouts: it is kept, every day.',
    sheetLine: 'Exclusive GreenBnano formulas — part of the ritual of those who can have anything.',
    storyKicker: 'OUR STORY', storyTitle: 'A decade caring for your cells',
    storyPositioning: 'The brand of the elite.',
    storyP1: 'GreenBnano was born of one conviction: everything begins in your cells. We are a longevity technology company joining cutting-edge science with the best of nature — and in 2027 we celebrate our tenth anniversary doing it. We were made for one kind of client: the one who settles for nothing less.',
    storyP2: 'Our original formula, Nano Oxígeno Celular, led the way. Today the full collection — drops, capsules and skin care with epigenetic nanotechnology — has passed one million products sold, and every order earns rewards that GB Suma turns into free products.',
    storyP3: 'They are exclusive GreenBnano formulas, made with ingredients of the highest quality. For years they have been among the secrets of the elite who use them: high-performance athletes, elite special forces, and very wealthy people who have had access to them.',
    stat1Num: '10', stat1Label: 'years — tenth anniversary in 2027',
    stat2Num: '+1,000,000', stat2Label: 'products sold',
    stat3Num: '5', stat3Label: 'products, one single ritual',
    nanoKicker: 'Epigenetic nanotechnology',
    nanoTitle: 'The difference is measured in nanometers',
    nanoIntro: 'It is not just the formula, and not just the quality of the ingredients: it is the technology. Every GreenBnano product works with particles at nanometric scale — thousands of times smaller than the thickness of a hair — designed so your body can make the very most of every dose.',
    nanoP1T: 'More contact surface', nanoP1B: 'Shrinking particle size multiplies the contact surface: nutrients dissolve and disperse better — the key condition for good absorption.',
    nanoP2T: 'High bioavailability', nanoP2B: 'Every formula is designed so that more of each dose stays available to your body, instead of being lost along the way.',
    nanoP3T: 'Efficient dose, lighter load', nanoP3B: 'When more of each dose is put to use, there is no need to overload the formula: precise doses, designed to seek the desired effect with the lightest possible load on your body.',
    nanoP4T: 'Real technology', nanoP4B: 'Reducing particles to nanometric scale and keeping them stable takes specialized equipment, precision control and science. It is engineering, not a word on a label.',
    nanoWarn: 'Don\u2019t accept imitations: if a \u201cnano\u201d product is dirt cheap, it isn\u2019t real nanotechnology. Real nano technology costs — equipment, science and quality control — and it shows in the process and in the price.',
    techTitle: 'The science behind it', techHeadline: 'Epigenetic nanotechnology',
    techBody: 'Epigenetics studies how your lifestyle may influence the way your genes are expressed, without changing your DNA. Nanotechnology works at a scale thousands of times smaller than the thickness of a hair, so nutrients can be put to better use. Together, they may support your cellular oxygenation, your energy and your body\u2019s natural regeneration. These are precise formulas, backed by extensive research.',
    techCaption: 'What you’re seeing: Nano Oxygen enters through your mouth, its nanoparticles travel through your body and reach the mitochondria — your cells’ energy plants — to feed them. That is how it can support your energy from the root, because everything begins in your cells.',
    techPoints: ['Nanometric-scale particles', 'Inspired by epigenetic science', 'Made for your everyday ritual'],
    aboutTitle: 'About GreenBnano', aboutHeadline: 'We are more than supplements.',
    accountTitle: 'My GB Suma account',
    accountExplain: 'Check your balance with your email and your personal GB Suma code (it arrived in your welcome email).',
    seeBalance: 'See my balance', accountBalance: 'Your Soles balance', pointsValue: 'Toward your next free product', pointsReached: "You've reached it!", spinsWord: 'Wheel spins',
    accountApplyNote: 'You can now turn your Soles into free products on your next order — enough, for example, for a full Serum.',
    accountApplyProgress: 'Once you reach 50,000 Soles you can turn them into free products on your next order, right here in the store.',
    accountAutoShip: 'Your monthly auto-ship',
    accountManageNote: 'Your auto-ship and the full detail of your account live on your GB Suma page:',
    goSuma: 'See my Soles and my account',
    referralTitle: 'Share and earn',
    referralExplain: 'Share your link or your code with your loved ones. When they buy in the store through you, you earn rewards in your GB Suma account.',
    referralLinkLabel: 'Your personal link', referralCodeLabel: 'Your personal code', copyCode: 'Copy', copiedCode: 'Copied!',
    pushTitle: 'Notifications on your phone',
    pushExplain: 'Turn on notifications to know when your order is on its way and to follow your GB Suma Soles.',
    pushIosNote: 'On iPhone: first install the store on your home screen (Share → Add to Home Screen) and open it from there to turn on notifications.',
    pushBtn: 'Turn on notifications', pushDone: 'Notifications are on. Thank you!',
    installApp: 'Install the store app',
    phoneOpt: 'Cell phone (optional)',
    searchTitle: 'Search and ask', searchSub: 'Type a product or your question: prices, dosage, shipping, GB Suma and more.',
    searchPh: 'E.g.: how much is shipping?', searchGo: 'Search',
    searchChips: ['Prices', 'Dosage', 'Shipping', 'What is GB Suma?', 'How do I order?'],
    searchProductsH: 'Products', searchAnswersH: 'Answers',
    searchFallbackTitle: 'I could not find that in the store.',
    searchFallbackBody: 'Try one of the popular questions, or ask us directly on WhatsApp: we will answer anything about the products.',
    waCta: 'Message us on WhatsApp', askWa: 'Ask on WhatsApp', circleBtn: 'Visit CIRCLE free',
    bubbleTitle: 'Create your free account',
    bubbleBody: 'Leave us your email and start earning Soles from your very first order: your rewards turn into free products.',
    bubbleBtn: 'Create my account', bubbleNote: 'No spam. Just your account and your rewards.',
    bubbleDoneTitle: (name) => 'Hi, ' + name + '!',
    bubbleDoneBody: 'Your account is created. Your Soles will live in My account and we will recognize you on your next visit.',
    bubbleDoneBtn: 'Keep browsing',
    bubbleError: 'Please check your name and a valid email.',
    accountGreeting: (name) => 'Hi, ' + name + '! Good to see you again.',
  },
};

// ---------------- state ----------------
const $ = (id) => document.getElementById(id);
const money = (cents) => '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPts = (n) => Number(n || 0).toLocaleString('en-US');
const state = {
  lang: localStorage.getItem('gbn_lang') || 'es',
  cart: JSON.parse(localStorage.getItem('gbn_cart') || '[]'),
  config: null,
  stripe: null,
  elements: null,
  clientSecret: null,
  intentTotals: null,
  member: JSON.parse(sessionStorage.getItem('gbn_member') || 'null'),
  lastBalance: null,
  capturedFingerprint: null,
  deferredInstall: null,
};
// Coach's rule (2026-12-24): Soles may be APPLIED to a purchase only
// once the balance reaches 50,000 Soles. Below that, the apply
// control stays hidden; the balance and the road ahead show — always
// in Soles and free products, never in dollars (Coach, 2026-12-28:
// the best loyalty programs never print a cash value for their
// currency — and GB Suma's currency is named SOLES, Coach 2026-12-28).
// Mirrors the engine's REDEEM_MIN_POINTS — the server enforces it too.
const REDEEM_MIN_POINTS = 50000;
const t = () => T[state.lang];
if (new URLSearchParams(location.search).get('ref')) {
  localStorage.setItem('gbn_ref', new URLSearchParams(location.search).get('ref').toLowerCase());
}
const refCode = () => localStorage.getItem('gbn_ref') || '';

// ---------------- recognition (Rule 1) ----------------
// A returning customer is RECOGNIZED, never re-asked: after a purchase
// the profile lives on their own device (localStorage), and the server
// can re-issue it on any device once they prove who they are with
// their personal GB Suma code (POST /api/customer-lookup). Prefill
// fills only EMPTY fields — checkout then asks only for what is missing.
function saveProfile(profile) {
  try { localStorage.setItem('gbn_profile', JSON.stringify(profile)); } catch { /* private mode */ }
}
function loadProfile() {
  try { return JSON.parse(localStorage.getItem('gbn_profile') || 'null'); } catch { return null; }
}
function fillCheckoutForm(profile) {
  if (!profile) return 0;
  const a = profile.address || {};
  const pairs = [
    ['f-name', profile.name || a.name], ['f-email', profile.email],
    ['f-line1', a.line1], ['f-city', a.city], ['f-state', a.state],
    ['f-zip', a.postalCode], ['f-phone', a.phone],
  ];
  let filled = 0;
  for (const [id, v] of pairs) {
    const el = $(id);
    if (el && v && !el.value.trim()) { el.value = v; filled++; }
  }
  return filled;
}
function markRecognized(name) {
  const box = $('recognized-note');
  box.textContent = t().recognizedNote(name ? String(name).split(/\s+/)[0] : '');
  box.classList.remove('hidden');
}
async function applyKnownProfile() {
  const local = loadProfile();
  if (local && fillCheckoutForm(local) > 0) markRecognized(local.name);
  // A verified member session refreshes everything from the server:
  // points state (Rule 2) and, with their code, the stored profile.
  if (state.member && state.member.email && state.member.code && state.config) {
    try {
      const bal = await checkBalance(state.member.email, state.member.code);
      if (bal.codeVerified) {
        renderPointsState(bal);
        await lookupAndPrefill(state.member.email, state.member.code);
      }
    } catch { /* checkout still works; the pay step re-validates */ }
  }
}
/* The store's Mi Cuenta identity contract — ONE door for "who is
   this customer": POST /api/customer-lookup (the store function asks
   the GB Suma motor for the balance; a verified personal code also
   releases the stored profile). Mi Cuenta, the checkout recognition
   and the account bubble all speak through this same helper. */
async function customerLookup(email, code) {
  try {
    const res = await fetch('/api/customer-lookup', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(code ? { email, accessCode: code } : { email }),
    });
    const data = await res.json().catch(() => ({}));
    return data && data.ok ? data : null;
  } catch { return null; }
}
async function lookupAndPrefill(email, code) {
  const data = await customerLookup(email, code);
  if (data && data.profile) {
    saveProfile({ ...data.profile, email });
    if (fillCheckoutForm(data.profile) > 0) markRecognized(data.profile.name);
  }
  return data;
}

// ---------------- WhatsApp (Coach's order, 2026-12-28) ----------------
// GreenBnano's published business WhatsApp — the same destination the
// brand already publishes in its own surfaces (the CIRCLE app /
// storefront wa.me bubble: 21 occurrences in GreenBnano's own working
// sources; Kresnia's number is a different business and never appears
// here). The number lives ONLY inside the wa.me link — it is never
// printed as visible text anywhere in the store.
const WHATSAPP_NUMBER = '15625561349';
const WA_GREETING = {
  es: 'Hola GreenBnano, tengo una pregunta sobre sus productos.',
  en: 'Hi GreenBnano, I have a question about your products.',
};
function waLink() {
  return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(WA_GREETING[state.lang]);
}
function refreshWaLinks() {
  const href = waLink();
  const float = $('wa-float');
  if (float) float.href = href;
  const footer = $('wa-footer');
  if (footer) footer.href = href;
}

// ---------------- search + product Q&A (Coach's order, 2026-12-28) ----
// The engine and the curated knowledge base live in search.js
// (window.gbnSearch): instant, on-device, no external calls — an
// answer exists only if it is in the curated base or the product
// data itself. This section is only the panel and its rendering.
function openSearch() {
  showSearchEls();
  Nav.open('search');
  setTimeout(() => { const i = $('search-input'); if (i) i.focus(); }, 60);
}
function closeSearch() { navCloseOverlayUser('search'); }
function renderSearchChips() {
  $('search-chips').innerHTML = t().searchChips.map((c) =>
    '<button class="chip" type="button" data-chip="' + c.replace(/"/g, '&quot;') + '">' + c + '</button>').join('');
  $('search-chips').querySelectorAll('[data-chip]').forEach((b) =>
    b.addEventListener('click', () => { $('search-input').value = b.dataset.chip; runSearch(); }));
}
function runSearch() {
  const q = $('search-input').value.trim();
  const box = $('search-results');
  if (!q || typeof window.gbnSearch !== 'function') { box.innerHTML = ''; return; }
  const r = window.gbnSearch(q, state.lang);
  if (r.fallback) {
    box.innerHTML = '<div class="qa-card"><h4>' + t().searchFallbackTitle + '</h4><p>' + t().searchFallbackBody + '</p>' +
      '<p style="margin-top:12px"><a class="btn wa-btn" href="' + waLink() + '" target="_blank" rel="noopener">' + t().askWa + '</a></p></div>';
    return;
  }
  let html = '';
  if (r.products.length) {
    html += '<h4 class="search-h">' + t().searchProductsH + '</h4>' + r.products.map((p) => {
      const prod = BY_SKU[p.sku];
      return '<div class="result-line"><img src="' + prod.image + '" alt="" loading="lazy" decoding="async">' +
        '<div class="grow"><p><strong>' + p.name + '</strong></p>' +
        '<p class="note">' + t().dose + ': ' + p.dose + '</p></div>' +
        '<p class="result-price">' + money(p.priceCents) + '</p>' +
        '<button class="btn ghost result-btn" type="button" data-result="' + p.sku + '">' + t().details + '</button></div>';
    }).join('');
  }
  if (r.answers.length) {
    html += '<h4 class="search-h">' + t().searchAnswersH + '</h4>' + r.answers.map((a) => {
      let action = '';
      if (a.action === 'whatsapp') action = '<p style="margin-top:12px"><a class="btn wa-btn" href="' + waLink() + '" target="_blank" rel="noopener">' + t().askWa + '</a></p>';
      if (a.action === 'circle') action = '<p style="margin-top:12px"><a class="btn ghost" href="https://circle.greenbnano.com" target="_blank" rel="noopener">' + t().circleBtn + '</a></p>';
      return '<div class="qa-card"><h4>' + a.q + '</h4><p>' + a.a + '</p>' + action + '</div>';
    }).join('');
  }
  box.innerHTML = html;
  box.querySelectorAll('[data-result]').forEach((b) => b.addEventListener('click', () => { navCloseOverlayProg('search'); openProduct(b.dataset.result); }));
}

// ---------------- account bubble (Coach's order, 2026-12-28) ----------
// A bubble invites the visitor to create their GreenBnano account
// (name + email, cell optional). It appears ONCE per visitor — after
// ~12 seconds OR 50% scroll, whichever comes first — never while the
// cart or the checkout is open, and a localStorage flag means it
// never reappears after dismissal or registration. Registered /
// recognized / logged-in visitors never see it. Registration writes
// the visitor into the store's EXISTING recognition system (the same
// Rule-1 profile Mi Cuenta and the checkout use) and checks the
// identity through the same Mi Cuenta contract (customerLookup), so
// the page greets them by name from then on.
const BUBBLE_KEY = 'gbn_bubble'; // 'dismissed' | 'registered'
let bubbleShown = false;
function bubbleSuppressed() {
  try { if (localStorage.getItem(BUBBLE_KEY)) return true; } catch { return true; }
  if (state.member) return true;      // logged in to Mi Cuenta
  if (loadProfile()) return true;     // already recognized on this device
  return false;
}
function bubbleBlockedNow() {
  return !$('cart-drawer').classList.contains('hidden')
    || !$('cart-overlay').classList.contains('hidden')
    || !$('product-overlay').classList.contains('hidden')
    || !$('search-overlay').classList.contains('hidden')
    || !$('view-checkout').classList.contains('hidden');
}
function maybeShowBubble() {
  if (bubbleShown || bubbleSuppressed()) return;
  if (bubbleBlockedNow()) { setTimeout(maybeShowBubble, 4000); return; }
  bubbleShown = true;
  $('bubble').classList.remove('hidden');
}
function armBubble() {
  if (bubbleSuppressed()) return;
  setTimeout(maybeShowBubble, 12000);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > 0 && window.scrollY >= max * 0.5) { window.removeEventListener('scroll', onScroll); maybeShowBubble(); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}
function dismissBubble() {
  try { if (localStorage.getItem(BUBBLE_KEY) !== 'registered') localStorage.setItem(BUBBLE_KEY, 'dismissed'); } catch { /* private mode */ }
  $('bubble').classList.add('hidden');
}
async function submitBubble(e) {
  e.preventDefault();
  const name = $('b-name').value.trim();
  const email = $('b-email').value.trim().toLowerCase();
  const phone = $('b-phone').value.trim();
  const err = $('bubble-error');
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    err.textContent = t().bubbleError;
    err.classList.remove('hidden');
    return;
  }
  err.classList.add('hidden');
  // Into the store's existing recognition system (Rule 1): the same
  // profile the checkout prefills from and greets by name.
  saveProfile({ name, email, address: { phone: phone || null } });
  try { localStorage.setItem(BUBBLE_KEY, 'registered'); } catch { /* private mode */ }
  // Identity check through the Mi Cuenta contract (best effort: on
  // the connected store this is the same door Mi Cuenta uses; the
  // GB Suma member record itself is born with the first purchase,
  // exactly as the GB Suma page states publicly).
  if (state.config) { try { await customerLookup(email); } catch { /* recognition is local-first */ } }
  $('bubble-done-title').textContent = t().bubbleDoneTitle(name.split(/\s+/)[0]);
  $('bubble-form-wrap').classList.add('hidden');
  $('bubble-done').classList.remove('hidden');
}

// ---------------- points state (Rule 2) ----------------
function renderPointsState(bal) {
  state.lastBalance = bal;
  const eligible = bal.pointsBalance >= REDEEM_MIN_POINTS;
  // Soles are ALWAYS shown as Soles + what they become (free
  // products, progress to the next one) — never as a dollar figure.
  $('points-status').textContent = t().balanceLine(fmtPts(bal.pointsBalance)) + (eligible ? ' ' + t().pointsReadyNote : '');
  $('apply-points-row').classList.toggle('hidden', !eligible);
  $('points-progress').classList.toggle('hidden', eligible);
  if (!eligible) {
    $('points-progress').textContent = t().pointsToGo(fmtPts(REDEEM_MIN_POINTS - bal.pointsBalance));
    $('f-apply-points').checked = false;
  }
}

function shippingFor(items) {
  const units = items.reduce((s, i) => s + i.qty, 0);
  if (units === 0) return 0;
  if (items.some((i) => i.sku === 'TRINITY') || units >= 3) return 1500;
  if (units === 2) return 1100;
  return 900;
}
function cartDetailed() {
  return state.cart.filter((l) => BY_SKU[l.sku]).map((l) => ({ ...BY_SKU[l.sku], qty: l.qty }));
}
function cartTotals() {
  const items = cartDetailed();
  const subtotal = items.reduce((s, p) => s + p.priceCents * p.qty, 0);
  const shipping = shippingFor(items.map((p) => ({ sku: p.sku, qty: p.qty })));
  return { items, subtotal, shipping, total: subtotal + shipping };
}
function saveCart() { localStorage.setItem('gbn_cart', JSON.stringify(state.cart)); }

// ---------------- i18n ----------------
function applyLang() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-t]').forEach((el) => {
    const v = t()[el.dataset.t];
    if (typeof v === 'string') el.textContent = v;
  });
  document.querySelectorAll('[data-t-ph]').forEach((el) => {
    const v = t()[el.dataset.tPh];
    if (typeof v === 'string') el.placeholder = v;
  });
  $('lang-es').classList.toggle('active', state.lang === 'es');
  $('lang-en').classList.toggle('active', state.lang === 'en');
  $('tech-points').innerHTML = t().techPoints.map((p) => '<li>' + p + '</li>').join('');
  refreshWaLinks();
  renderSearchChips();
  if (!$('search-overlay').classList.contains('hidden') && $('search-input').value.trim()) runSearch();
  renderProducts();
  renderCart();
  if (state.lastBalance) renderPointsState(state.lastBalance);
  if (!$('view-checkout').classList.contains('hidden')) { renderSummary(); refreshEarnPreview(); }
}

// ---------------- products + carousels ----------------
/* VIDA 4K framing (§F.4): the real product photos are mastered with the
   bottle centred in a wide black canvas — measured content fill of the
   frame (PIL, luminance bbox): oxygen 26% wide × 89% high, agedefy 44% ×
   88%, epimatrix 31% × 83%, serum 27% × 68%, trilogía 91% × 65%. Each
   photo slide gets a measured zoom (--pz) around its content centre
   (--po) so the bottle fills the carousel frame; nothing is cropped
   from the photo file and protocol slides always stay at 1. */
const PHOTO_FRAME = {
  'assets/trilogia_card.jpg': [1.05, '48% 58%'],
  'assets/oxygen_black.jpg': [1.08, '50% 49%'],
  'assets/agedefy_black.jpg': [1.08, '50% 49%'],
  'assets/epimatrix_black.jpg': [1.12, '50% 49%'],
  'assets/serum_black.jpg': [1.3, '50% 51%'],
};
function frameFor(src) { return PHOTO_FRAME[src] || [1, '50% 50%']; }
function slidesFor(p) {
  const slides = [{ src: p.image, label: t().slidePhoto }];
  for (const slug of (p.slug === 'trilogia' ? PROTOCOL_ORDER : p.protocolSlugs)) {
    slides.push({ src: 'assets/protocolo-' + slug + '-' + state.lang + '.jpg', label: t().slideProtocol });
  }
  return slides;
}
function carouselHtml(p, idx) {
  const slides = slidesFor(p);
  const fr = frameFor(slides[0].src);
  return '<div class="carousel" data-carousel="' + p.sku + '">' +
    '<img class="slide" data-slide decoding="async" style="--pz:' + fr[0] + ';--po:' + fr[1] + '" src="' + slides[0].src + '" alt="' + p.name[state.lang] + '">' +
    '<span class="slide-label" data-slide-label>' + slides[0].label + '</span>' +
    (slides.length > 1
      ? '<button class="nav prev" type="button" data-car-prev aria-label="' + t().prevSlide + '">‹</button>' +
        '<button class="nav next" type="button" data-car-next aria-label="' + t().nextSlide + '">›</button>' +
        '<div class="dots" data-dots>' + slides.map((_, i) => '<span class="' + (i === 0 ? 'on' : '') + '"></span>').join('') + '</div>'
      : '') +
    '</div>';
}
const carState = {};
function wireCarousel(root, p) {
  const el = root.querySelector('[data-carousel="' + p.sku + '"]');
  if (!el) return;
  const slides = slidesFor(p);
  carState[p.sku] = 0;
  const show = (i) => {
    carState[p.sku] = (i + slides.length) % slides.length;
    const img = el.querySelector('[data-slide]');
    img.src = slides[carState[p.sku]].src;
    const fr = frameFor(slides[carState[p.sku]].src);
    img.style.setProperty('--pz', fr[0]);
    img.style.setProperty('--po', fr[1]);
    img.classList.remove('fade-in'); void img.offsetWidth; img.classList.add('fade-in');
    const labelEl = el.querySelector('[data-slide-label]');
    labelEl.textContent = slides[carState[p.sku]].label;
    /* Protocol cards carry their own baked-in title; the floating label
       would overlap it, so the label only marks the photo slide. */
    labelEl.style.display = slides[carState[p.sku]].src.includes('protocolo') ? 'none' : '';
    el.querySelectorAll('[data-dots] span').forEach((d, j) => d.classList.toggle('on', j === carState[p.sku]));
  };
  const prev = el.querySelector('[data-car-prev]');
  const next = el.querySelector('[data-car-next]');
  if (prev) prev.addEventListener('click', (e) => { e.stopPropagation(); show(carState[p.sku] - 1); });
  if (next) next.addEventListener('click', (e) => { e.stopPropagation(); show(carState[p.sku] + 1); });
  let touchX = null;
  el.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 34) show(carState[p.sku] + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });
}

function renderProducts() {
  const grid = $('product-grid');
  grid.innerHTML = PRODUCTS.map((p) =>
    '<article class="card">' + carouselHtml(p) +
    '<div class="card-body"><h3>' + p.name[state.lang] + '</h3>' +
    '<p class="hook">' + p.hook[state.lang] + '</p>' +
    '<p class="price">' + money(p.priceCents) + '</p>' +
    '<div class="card-actions">' +
    '<button class="btn" type="button" data-add="' + p.sku + '">' + t().add + '</button>' +
    '<button class="btn ghost" type="button" data-details="' + p.sku + '">' + t().details + '</button>' +
    '</div></div></article>').join('');
  PRODUCTS.forEach((p) => wireCarousel(grid, p));
  wireImgFade(grid);
  grid.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => { addToCart(b.dataset.add); showToast(t().addedToast); b.textContent = t().added; setTimeout(() => { b.textContent = t().add; }, 1200); }));
  grid.querySelectorAll('[data-details]').forEach((b) => b.addEventListener('click', () => openProduct(b.dataset.details)));
}

function openProduct(sku) {
  if (!BY_SKU[sku]) return;
  renderProduct(sku);
  showProductEls();
  Nav.open('product', sku);
}
function renderProduct(sku) {
  const p = BY_SKU[sku];
  if (!p) return;
  $('product-detail').innerHTML =
    carouselHtml(p) +
    '<h3>' + p.name[state.lang] + '</h3>' +
    '<p class="dose">' + t().dose + ': ' + p.dose[state.lang] + ' · ' + money(p.priceCents) + '</p>' +
    '<p class="desc">' + p.desc[state.lang] + '</p>' +
    '<h4>' + t().benefits + '</h4><ul>' + p.benefits[state.lang].map((b) => '<li>' + b + '</li>').join('') + '</ul>' +
    '<p class="consult">' + t().consult + '</p>' +
    '<p class="sheet-positioning">' + t().sheetLine + '</p>' +
    /* §F.11 sticky buy bar (Nike/Sephora pattern): name, price and the
       buy action stay pinned while the sheet's content scrolls. */
    '<div class="sheet-buybar"><div class="buybar-info"><strong>' + p.name[state.lang] + '</strong><span>' + money(p.priceCents) + '</span></div>' +
    '<button class="btn" type="button" id="detail-add">' + t().add + ' · ' + money(p.priceCents) + '</button></div>';
  wireCarousel($('product-detail'), p);
  wireImgFade($('product-detail'));
  $('detail-add').addEventListener('click', () => { addToCart(sku); navCloseOverlayProg('product'); openCart(); });
}
function closeOverlay(id) { navCloseOverlayUser(id.replace('-overlay', '')); }

// ---------------- cart ----------------
function addToCart(sku) {
  const line = state.cart.find((l) => l.sku === sku);
  if (line) line.qty = Math.min(99, line.qty + 1); else state.cart.push({ sku, qty: 1 });
  saveCart(); renderCart();
}
/* §F.11: quiet add-to-cart confirmation (top-app standard) — a toast
   that confirms and, tapped, opens the cart. */
let toastTimer = null;
function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}
/* §F.11: images fade in as they land — nothing pops into the page. */
function wireImgFade(root) {
  (root || document).querySelectorAll('img.hero-img, .card .carousel img.slide, img.wide-img').forEach((img) => {
    if (img.classList.contains('ld')) return;
    if (img.complete && img.naturalWidth > 0) { img.classList.add('ld'); return; }
    img.addEventListener('load', () => img.classList.add('ld'), { once: true });
    img.addEventListener('error', () => img.classList.add('ld'), { once: true });
  });
}
function setQty(sku, qty) {
  state.cart = state.cart.filter((l) => !(l.sku === sku && qty <= 0));
  const line = state.cart.find((l) => l.sku === sku);
  if (line) line.qty = Math.min(99, qty);
  saveCart(); renderCart();
  if (!$('view-checkout').classList.contains('hidden')) { resetIntent(); renderSummary(); refreshEarnPreview(); }
}
function renderCart() {
  const { items, subtotal, shipping, total } = cartTotals();
  const count = items.reduce((s, p) => s + p.qty, 0);
  const badge = $('cart-count');
  /* §F.11: the badge pulses when the count grows — the tap answered. */
  if (renderCart.lastCount != null && count > renderCart.lastCount && count > 0) {
    badge.classList.remove('pulse'); void badge.offsetWidth; badge.classList.add('pulse');
  }
  renderCart.lastCount = count;
  badge.textContent = count;
  badge.classList.toggle('hidden', count === 0);
  $('cart-empty').classList.toggle('hidden', items.length > 0);
  $('cart-totals').classList.toggle('hidden', items.length === 0);
  $('cart-lines').innerHTML = items.map((p) =>
    '<div class="line"><img src="' + p.image + '" alt="" loading="lazy" decoding="async">' +
    '<div class="grow"><p><strong>' + p.name[state.lang] + '</strong></p>' +
    '<p class="note">' + money(p.priceCents) + '</p>' +
    '<span class="qty-ctrl"><button type="button" data-dec="' + p.sku + '">−</button><span>' + p.qty + '</span><button type="button" data-inc="' + p.sku + '">+</button></span> ' +
    '<button class="link-btn" type="button" data-del="' + p.sku + '">' + t().remove + '</button></div>' +
    '<p><strong>' + money(p.priceCents * p.qty) + '</strong></p></div>').join('');
  $('cart-subtotal').textContent = money(subtotal);
  $('cart-shipping').textContent = money(shipping);
  $('cart-total').textContent = money(total);
  $('cart-lines').querySelectorAll('[data-inc]').forEach((b) => b.addEventListener('click', () => setQty(b.dataset.inc, (state.cart.find((l) => l.sku === b.dataset.inc) || {}).qty + 1)));
  $('cart-lines').querySelectorAll('[data-dec]').forEach((b) => b.addEventListener('click', () => setQty(b.dataset.dec, (state.cart.find((l) => l.sku === b.dataset.dec) || {}).qty - 1)));
  $('cart-lines').querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => setQty(b.dataset.del, 0)));
}
function openCart() { showCartEls(); Nav.open('cart'); }
function closeCart() { navCloseOverlayUser('cart'); }

// ---------------- navigation & history (Coach's permanent rule, §F.10) ----
// No dead ends, ever. Every view and sheet is a browser-history entry,
// so the phone's Back button walks the store's own screens — closing a
// sheet, returning to the shop with its scroll where the customer left
// it, cart and form untouched — instead of leaving the site. Closes
// that express a BACK intent (✕, ← Volver, backdrop, Esc) travel
// through history.back() so the stack and the screen never disagree;
// closes inside a FORWARD flow (sheet → cart, cart → checkout) swap
// their entry in place, so Back never reopens a step already passed.
const Nav = {
  seq: 0,
  stack: [],
  scrollMem: {},
  current() { return this.stack[this.stack.length - 1] || { seq: 0, view: 'shop', overlay: null, sku: null }; },
  make(view, overlay, sku) { return { seq: ++this.seq, view, overlay: overlay || null, sku: sku || null }; },
  push(view, overlay, sku) {
    const e = this.make(view, overlay, sku);
    this.stack.push(e);
    try { history.pushState({ gbn: e }, ''); } catch { /* history unavailable */ }
  },
  replace(view, overlay, sku) {
    const e = this.make(view, overlay, sku);
    if (this.stack.length) this.stack[this.stack.length - 1] = e; else this.stack.push(e);
    try { history.replaceState({ gbn: e }, ''); } catch { /* history unavailable */ }
  },
  /* A sheet opened by the customer becomes the top history entry. */
  open(overlay, sku) {
    const cur = this.current();
    if (cur.overlay === overlay && cur.sku === (sku || null)) return;
    if (cur.overlay) this.replace(cur.view, overlay, sku);
    else this.push(cur.view, overlay, sku);
  },
  init() {
    const base = { seq: 0, view: 'shop', overlay: null, sku: null };
    this.stack = [base];
    try { history.replaceState({ gbn: base }, ''); } catch { /* history unavailable */ }
    window.addEventListener('popstate', (ev) => {
      const st = ev.state && ev.state.gbn;
      if (!st) {
        /* Fragment-only hop (hero/nav anchor): the browser restores
           the scroll itself — just make sure the shop is on screen. */
        if (currentViewName() !== 'shop') { this.stack = [base]; setView('shop', true); }
        return;
      }
      let idx = this.stack.findIndex((x) => x.seq === st.seq);
      if (idx === -1) { this.stack = [st]; idx = 0; }
      this.stack.length = idx + 1;
      applyNavEntry(st);
    });
  },
};
function currentViewName() {
  for (const v of ['shop', 'checkout', 'done', 'account']) {
    if (!$('view-' + v).classList.contains('hidden')) return v;
  }
  return 'shop';
}
function showCartEls() { $('cart-overlay').classList.remove('hidden'); $('cart-drawer').classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
function showProductEls() { $('product-overlay').classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
function showSearchEls() { $('search-overlay').classList.remove('hidden'); document.body.style.overflow = 'hidden'; renderSearchChips(); }
function anyOverlayVisible() {
  return !($('cart-drawer').classList.contains('hidden') && $('product-overlay').classList.contains('hidden') && $('search-overlay').classList.contains('hidden'));
}
function hideOverlayEl(name) {
  if (name === 'cart') { $('cart-overlay').classList.add('hidden'); $('cart-drawer').classList.add('hidden'); }
  else $(name + '-overlay').classList.add('hidden');
  if (!anyOverlayVisible()) document.body.style.overflow = '';
}
function hideAllOverlays() {
  $('cart-overlay').classList.add('hidden'); $('cart-drawer').classList.add('hidden');
  $('product-overlay').classList.add('hidden'); $('search-overlay').classList.add('hidden');
  document.body.style.overflow = '';
}
/* Back-intent close: the entry leaves through history.back(); the
   popstate that follows re-applies the screen underneath. */
function navCloseOverlayUser(name) {
  hideOverlayEl(name);
  if (Nav.current().overlay === name) { try { history.back(); } catch { /* history unavailable */ } }
}
/* Forward-flow close: the sheet's entry is swapped for the bare view,
   so Back never resurrects a step the customer already passed. */
function navCloseOverlayProg(name) {
  hideOverlayEl(name);
  const cur = Nav.current();
  if (cur.overlay === name) Nav.replace(cur.view, null);
}
function applyNavEntry(entry) {
  hideAllOverlays();
  if (currentViewName() !== entry.view) setView(entry.view, true);
  if (entry.overlay === 'cart') showCartEls();
  else if (entry.overlay === 'search') showSearchEls();
  else if (entry.overlay === 'product' && entry.sku) { renderProduct(entry.sku); showProductEls(); }
}
/* The ← Volver of the full views: one step back through the store's
   own history; at the root, home with its scroll restored. */
function goBack() {
  if (Nav.stack.length > 1) { try { history.back(); return; } catch { /* fall through */ } }
  setView('shop', true);
}
/* After a purchase the flow starts clean: the confirmation's way back
   lands on a fresh shop entry, not in the middle of the old flow. */
function navResetToShop() {
  hideAllOverlays();
  const base = { seq: 0, view: 'shop', overlay: null, sku: null };
  Nav.stack = [base];
  try { history.replaceState({ gbn: base }, ''); } catch { /* history unavailable */ }
  setView('shop', false);
}

// ---------------- views ----------------
function setView(name, restore) {
  const leaving = currentViewName();
  if (leaving === name) { if (!restore) window.scrollTo({ top: 0 }); return; }
  Nav.scrollMem[leaving] = window.scrollY;
  for (const v of ['shop', 'checkout', 'done', 'account']) {
    $('view-' + v).classList.toggle('hidden', v !== name);
  }
  window.scrollTo(0, restore ? (Nav.scrollMem[name] || 0) : 0);
  if (name === 'checkout') { resetIntent(); renderSummary(); refreshEarnPreview(); maybeCaptureCart(); applyKnownProfile(); }
}
function showView(name, opts = {}) {
  const cur = Nav.current();
  hideAllOverlays();
  if (cur.overlay) Nav.replace(cur.view, null);
  setView(name, !!opts.restore);
  if (opts.replace) Nav.replace(name, null);
  else if (name !== cur.view) Nav.push(name, null);
}

// ---------------- motor helpers ----------------
async function motorGet(pathAndQuery) {
  const cfg = state.config;
  const res = await fetch(cfg.motorBase + pathAndQuery, { headers: { 'x-gbsuma-storefront-key': cfg.storefrontKey } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.reason || ('HTTP ' + res.status)); e.data = data; throw e; }
  return data;
}
async function motorPost(pathname, bodyObj) {
  const cfg = state.config;
  const res = await fetch(cfg.motorBase + pathname, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-gbsuma-storefront-key': cfg.storefrontKey },
    body: JSON.stringify(bodyObj),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.reason || ('HTTP ' + res.status)); e.data = data; throw e; }
  return data;
}
async function checkBalance(email, code) {
  return motorGet('/api/balance?email=' + encodeURIComponent(email) + (code ? '&code=' + encodeURIComponent(code) : ''));
}
function beacon(email) {
  // Referral attribution is AUTOMATIC (Rule 4): it comes from the
  // referrer's own page (?ref=<code> on landing), never from a field
  // the customer has to fill in at checkout.
  const code = refCode();
  if (!email || !code) return;
  motorPost('/api/attribute', { email, code }).catch(() => {});
}
function cartFingerprint(items) {
  return items.map((i) => i.sku + ':' + i.qty).sort().join('|');
}
function maybeCaptureCart() {
  const email = ($('f-email').value || '').trim().toLowerCase();
  const { items, subtotal } = cartTotals();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || items.length === 0) return;
  const fp = email + '|' + cartFingerprint(items.map((p) => ({ sku: p.sku, qty: p.qty })));
  if (state.capturedFingerprint === fp) return;
  state.capturedFingerprint = fp;
  motorPost('/api/cart-capture', {
    email,
    items: items.map((p) => ({ sku: p.sku, name: p.name.en, quantity: p.qty, priceCents: p.priceCents })),
    totalCents: subtotal,
  }).catch(() => { state.capturedFingerprint = null; });
}

// ---------------- checkout ----------------
function resetIntent() {
  state.clientSecret = null; state.intentTotals = null; state.elements = null;
  $('payment-element').classList.add('hidden');
  $('payment-element').innerHTML = '';
  updatePayButton();
}
function updatePayButton() {
  const btn = $('pay-btn');
  if (!state.config) return;
  if (!state.config.paymentsEnabled) {
    btn.disabled = true;
    btn.querySelector('span').textContent = t().payNow;
    $('pay-sep').classList.add('hidden');
    $('pay-amount').textContent = '';
    $('pay-launch-note').textContent = t().payLaunchNote;
    $('pay-launch-note').classList.remove('hidden');
    return;
  }
  $('pay-launch-note').classList.add('hidden');
  btn.disabled = false;
  btn.querySelector('span').textContent = state.clientSecret ? t().payNow : t().continueToPay;
  const totals = state.intentTotals || cartTotals();
  $('pay-amount').textContent = money(totals.totalCents != null ? totals.totalCents : totals.total);
}
function renderSummary() {
  const { items, subtotal, shipping, total } = cartTotals();
  $('checkout-empty').classList.toggle('hidden', items.length > 0);
  $('checkout-main').classList.toggle('hidden', items.length === 0);
  $('summary-lines').innerHTML = items.map((p) =>
    '<div class="line"><img src="' + p.image + '" alt="" loading="lazy" decoding="async"><div class="grow"><p><strong>' + p.name[state.lang] + '</strong> × ' + p.qty + '</p></div><p><strong>' + money(p.priceCents * p.qty) + '</strong></p></div>').join('');
  const discount = state.intentTotals ? state.intentTotals.discountCents : 0;
  $('row-discount').classList.toggle('hidden', !(discount > 0));
  $('sum-discount').textContent = '-' + money(discount);
  $('sum-subtotal').textContent = money(subtotal);
  $('sum-shipping').textContent = money(shipping);
  $('sum-total').textContent = money(state.intentTotals ? state.intentTotals.totalCents : total);
  updatePayButton();
}
async function refreshEarnPreview() {
  const { subtotal } = cartTotals();
  if (subtotal <= 0 || !state.config) return;
  try {
    const offer = await motorGet('/api/offer?subtotalCents=' + subtotal);
    const autoship = $('f-autoship').checked;
    const pts = autoship ? offer.autoship.points : offer.normal.points;
    $('earn-line').textContent = (autoship ? t().youEarnAuto : t().youEarn) + ': ' + fmtPts(pts) + ' ' + t().pointsWord;
    $('earn-preview').textContent = $('earn-line').textContent;
    renderAutoshipSave(offer);
  } catch { /* preview is decorative; the engine settles the real numbers */ }
}
// Rule 5 (Coach, 2026-12-24): the order summary must SHOW what
// auto-ship adds — if they don't SEE it, they won't subscribe.
// HONEST NUMBER: there is NO price discount for auto-ship in the
// system; the real benefit is the extra Soles (engine rate:
// 150 per $1 of product with auto-ship vs 80 without). Since 2026-12-28 (Coach, research-backed: Starbucks,
// Sephora, Delta, Marriott never print a cash value for their
// currency) the extra is shown in SOLES — never converted to dollars.
function renderAutoshipSave(offer) {
  const extraPts = Math.max(0, (offer.autoship.points || 0) - (offer.normal.points || 0));
  const on = $('f-autoship').checked;
  $('autoship-save-text').textContent = on ? t().autoshipSaveOn(fmtPts(extraPts)) : t().autoshipSaveLine(fmtPts(extraPts));
  $('autoship-activate').classList.toggle('hidden', on);
  // Coach (2026-12-24): at the ordering moment the customer must SEE
  // the TOTAL Soles this order earns WITH auto-ship (the youEarnAuto
  // figure), not just the extra. While auto-ship is off, the block
  // shows it; once on, the earn-line above already shows that total.
  $('autoship-total-line').textContent = t().youEarnAuto + ': ' + fmtPts(offer.autoship.points || 0) + ' ' + t().pointsWord;
  $('autoship-total-line').classList.toggle('hidden', on);
  $('autoship-save-line').classList.toggle('hidden', extraPts <= 0);
}
function showCheckoutError(msg) {
  const box = $('checkout-error');
  box.textContent = msg;
  box.classList.remove('hidden');
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function createIntentAndMount() {
  const name = $('f-name').value.trim();
  const email = $('f-email').value.trim().toLowerCase();
  const address = {
    name, line1: $('f-line1').value.trim(), city: $('f-city').value.trim(),
    state: $('f-state').value.trim(), postalCode: $('f-zip').value.trim(),
    country: 'US', phone: $('f-phone').value.trim() || null,
  };
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !address.line1 || !address.city || !address.postalCode) {
    showCheckoutError(t().formError);
    return;
  }
  beacon(email);
  maybeCaptureCart();
  const applyPoints = $('f-apply-points').checked;
  const accessCode = $('f-code').value.trim();
  if (applyPoints && !accessCode) { showCheckoutError(t().invalidCode); return; }
  const btn = $('pay-btn');
  btn.disabled = true; btn.querySelector('span').textContent = t().processing;
  try {
    const res = await fetch('/api/checkout-intent', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email, name, address,
        items: state.cart.map((l) => ({ sku: l.sku, quantity: l.qty })),
        lang: state.lang, applyPoints, accessCode: applyPoints ? accessCode : undefined,
        autoship: $('f-autoship').checked,
        refCode: refCode() || undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      const reason = data.reason || '';
      showCheckoutError(reason === 'invalid_code' ? t().invalidCode : reason === 'no_points_available' ? t().noPoints : reason === 'points_below_minimum' ? t().pointsBelowMin : reason === 'motor_unavailable' ? t().motorDown : t().payError);
      return;
    }
    // Remember this customer on their own device (Rule 1): next time
    // the store recognizes them and prefills — it asks only for what
    // is missing.
    saveProfile({ name, email, address });
    state.clientSecret = data.clientSecret;
    state.intentTotals = data.totals;
    state.pendingOrder = { orderId: data.orderId, email, autoship: $('f-autoship').checked };
    if (!state.stripe) state.stripe = window.Stripe(state.config.publishableKey);
    state.elements = state.stripe.elements({ clientSecret: data.clientSecret, appearance: { theme: 'night', variables: { colorPrimary: '#c9a227' } } });
    const paymentEl = state.elements.create('payment');
    $('payment-element').innerHTML = '';
    paymentEl.mount('#payment-element');
    $('payment-element').classList.remove('hidden');
    renderSummary();
  } catch (e) {
    showCheckoutError(t().payError);
  } finally {
    btn.disabled = false;
    updatePayButton();
  }
}

async function confirmPay() {
  const btn = $('pay-btn');
  btn.disabled = true; btn.querySelector('span').textContent = t().processing;
  try {
    const { error, paymentIntent } = await state.stripe.confirmPayment({
      elements: state.elements,
      redirect: 'if_required',
    });
    if (error) { showCheckoutError(error.message || t().payError); return; }
    if (paymentIntent && paymentIntent.status === 'succeeded') {
      const order = state.pendingOrder || {};
      state.cart = []; saveCart(); renderCart();
      $('done-folio').textContent = order.orderId || '';
      $('done-email').textContent = order.email || '';
      $('done-autoship').classList.toggle('hidden', !order.autoship);
      showView('done', { replace: true });
      setupPushBox(order.email);
      // Best effort: show the new balance once the engine has credited
      // the order through the webhook (usually seconds).
      const code = $('f-code').value.trim();
      if (order.email && code) {
        setTimeout(async () => {
          try {
            const bal = await checkBalance(order.email, code);
            if (bal.codeVerified) {
              $('done-balance').textContent = fmtPts(bal.pointsBalance);
              // Progress framing at the moment of triumph: what the
              // new balance already unlocks, or the road to it — in
              // Soles and free products, never dollars.
              const note = $('done-points-note');
              note.textContent = bal.pointsBalance >= REDEEM_MIN_POINTS
                ? t().donePointsReady
                : t().pointsToGo(fmtPts(REDEEM_MIN_POINTS - bal.pointsBalance));
              note.classList.remove('hidden');
              $('done-points').classList.remove('hidden');
            }
          } catch { /* the confirmation email carries the numbers regardless */ }
        }, 4000);
      }
    } else {
      showCheckoutError(t().payError);
    }
  } catch (e) {
    showCheckoutError(t().payError);
  } finally {
    btn.disabled = false;
    updatePayButton();
  }
}

// ---------------- account ----------------
async function submitAccount(e) {
  e.preventDefault();
  const email = $('a-email').value.trim().toLowerCase();
  const code = $('a-code').value.trim();
  const err = $('account-error');
  err.classList.add('hidden');
  try {
    const bal = await checkBalance(email, code);
    if (!bal.codeVerified) throw new Error('invalid_code');
    state.member = { email, code };
    sessionStorage.setItem('gbn_member', JSON.stringify(state.member));
    $('acc-points').textContent = fmtPts(bal.pointsBalance);
    // Toward the next free product — in Soles, never a dollar value.
    $('acc-value').textContent = bal.pointsBalance >= REDEEM_MIN_POINTS
      ? t().pointsReached
      : fmtPts(REDEEM_MIN_POINTS - bal.pointsBalance) + ' ' + t().pointsWord;
    $('acc-spins').textContent = fmtPts(bal.spins);
    // Rule 2 in Mi cuenta too: applying Soles unlocks at 50,000 Soles.
    $('acc-apply-note').textContent = bal.pointsBalance >= REDEEM_MIN_POINTS ? t().accountApplyNote : t().accountApplyProgress;
    if (bal.referralLink) {
      $('acc-ref-link').textContent = bal.referralLink;
      $('acc-ref-link').href = bal.referralLink;
      // Rule 4: the member's SIMPLE personal code, right next to the link.
      if (bal.referralCode) {
        $('acc-ref-code').textContent = bal.referralCode;
        $('acc-ref-code-row').classList.remove('hidden');
      } else {
        $('acc-ref-code-row').classList.add('hidden');
      }
      $('acc-referral').classList.remove('hidden');
    } else {
      $('acc-referral').classList.add('hidden');
    }
    // Recognition in Mi cuenta (gap fix, 2026-12-28): a verified
    // member is greeted BY NAME — the name comes from the verified
    // customer-lookup profile (released only with their code) or,
    // on their own device, from the Rule-1 local profile.
    let greetName = null;
    const localP = loadProfile();
    if (localP && localP.email === email && localP.name) greetName = localP.name;
    const look = await customerLookup(email, code);
    if (look && look.profile && look.profile.name) greetName = look.profile.name;
    if (greetName) {
      $('acc-greeting').textContent = t().accountGreeting(String(greetName).split(/\s+/)[0]);
      $('acc-greeting').classList.remove('hidden');
    } else {
      $('acc-greeting').classList.add('hidden');
    }
    $('account-panel').classList.remove('hidden');
    beacon(email);
  } catch (ex) {
    err.textContent = t().invalidCode;
    err.classList.remove('hidden');
  }
}

// ---------------- push ----------------
function urlB64ToUint8Array(b64) {
  const padding = '='.repeat((4 - (b64.length % 4)) % 4);
  const base64 = (b64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}
function isIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }
function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
async function setupPushBox(email) {
  const box = $('push-box');
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (!state.config || !state.config.vapidPublicKey) { box.classList.add('hidden'); return; }
  if (!supported) {
    if (isIos() && !isStandalone()) {
      box.classList.remove('hidden');
      $('push-ios-note').classList.remove('hidden');
      $('push-btn').classList.add('hidden');
    } else {
      box.classList.add('hidden');
    }
    return;
  }
  box.classList.remove('hidden');
  if (Notification.permission === 'granted') {
    try {
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      if (existing) { $('push-done').classList.remove('hidden'); $('push-btn').classList.add('hidden'); return; }
    } catch { /* fall through to the button */ }
  }
  $('push-btn').onclick = async () => {
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return;
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlB64ToUint8Array(state.config.vapidPublicKey),
      });
      await fetch('/api/push-subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: sub.toJSON(), email: email || null, userAgent: navigator.userAgent }),
      });
      $('push-done').classList.remove('hidden');
      $('push-btn').classList.add('hidden');
    } catch (e) { /* the customer can retry; nothing else depends on this */ }
  };
}

// ---------------- wiring ----------------
document.addEventListener('DOMContentLoaded', async () => {
  Nav.init();
  wireImgFade(document);
  $('lang-es').addEventListener('click', () => { state.lang = 'es'; localStorage.setItem('gbn_lang', 'es'); applyLang(); });
  $('lang-en').addEventListener('click', () => { state.lang = 'en'; localStorage.setItem('gbn_lang', 'en'); applyLang(); });
  $('cart-open').addEventListener('click', openCart);
  $('cart-close').addEventListener('click', closeCart);
  $('cart-overlay').addEventListener('click', closeCart);
  $('cart-keep').addEventListener('click', closeCart);
  $('cart-checkout').addEventListener('click', () => { navCloseOverlayProg('cart'); showView('checkout'); });
  $('cart-back').addEventListener('click', closeCart);
  $('product-close').addEventListener('click', () => closeOverlay('product-overlay'));
  $('product-back').addEventListener('click', () => closeOverlay('product-overlay'));
  $('product-overlay').addEventListener('click', (e) => { if (e.target === $('product-overlay')) closeOverlay('product-overlay'); });
  $('search-open').addEventListener('click', openSearch);
  $('search-close').addEventListener('click', closeSearch);
  $('search-back').addEventListener('click', closeSearch);
  $('search-overlay').addEventListener('click', (e) => { if (e.target === $('search-overlay')) closeSearch(); });
  $('checkout-back').addEventListener('click', goBack);
  $('account-back').addEventListener('click', goBack);
  $('toast').addEventListener('click', () => { $('toast').classList.remove('show'); openCart(); });
  $('search-form').addEventListener('submit', (e) => { e.preventDefault(); runSearch(); });
  $('search-input').addEventListener('input', runSearch);
  $('bubble-close').addEventListener('click', dismissBubble);
  $('bubble-done-close').addEventListener('click', () => $('bubble').classList.add('hidden'));
  $('bubble-form').addEventListener('submit', submitBubble);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    /* Esc closes only the topmost sheet — a back intent, like ✕. */
    if (!$('product-overlay').classList.contains('hidden')) closeOverlay('product-overlay');
    else if (!$('search-overlay').classList.contains('hidden')) closeSearch();
    else if (!$('cart-drawer').classList.contains('hidden')) closeCart();
  });
  $('brand-home').addEventListener('click', (e) => { e.preventDefault(); showView('shop'); });
  document.querySelectorAll('[data-nav="shop"]').forEach((a) => a.addEventListener('click', () => showView('shop')));
  $('nav-account').addEventListener('click', (e) => { e.preventDefault(); showView('account'); });
  $('done-back').addEventListener('click', navResetToShop);
  $('account-form').addEventListener('submit', submitAccount);
  $('acc-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('acc-ref-link').textContent); $('acc-copied').classList.remove('hidden'); } catch { /* clipboard unavailable */ }
  });
  $('acc-copy-code').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('acc-ref-code').textContent); $('acc-copied-code').classList.remove('hidden'); } catch { /* clipboard unavailable */ }
  });
  $('f-autoship').addEventListener('change', () => { resetIntent(); refreshEarnPreview(); });
  $('autoship-activate').addEventListener('click', () => {
    const box = $('f-autoship');
    if (!box.checked) { box.checked = true; box.dispatchEvent(new Event('change')); }
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('f-apply-points').addEventListener('change', resetIntent);
  $('f-code').addEventListener('blur', async () => {
    const email = $('f-email').value.trim().toLowerCase();
    const code = $('f-code').value.trim();
    if (!email || !code || !state.config) return;
    try {
      const bal = await checkBalance(email, code);
      if (bal.codeVerified) {
        renderPointsState(bal);
        state.member = { email, code };
        sessionStorage.setItem('gbn_member', JSON.stringify(state.member));
        // Recognized (Rule 1): with their identity proven, the store
        // brings back their data and prefills whatever is missing.
        await lookupAndPrefill(email, code);
      }
    } catch { /* the pay step re-validates and reports honestly */ }
  });
  $('f-email').addEventListener('blur', () => { maybeCaptureCart(); beacon($('f-email').value.trim().toLowerCase()); });
  $('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('checkout-error').classList.add('hidden');
    if (!state.clientSecret) await createIntentAndMount();
    else await confirmPay();
  });
  // Prefill from a verified member session. (Referral attribution is
  // automatic from the landing — there is no referral field anymore.)
  if (state.member) { $('f-email').value = state.member.email; $('f-code').value = state.member.code; $('a-email').value = state.member.email; $('a-code').value = state.member.code; }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstall = e;
    $('install-row').classList.remove('hidden');
  });
  $('install-btn').addEventListener('click', async () => {
    if (!state.deferredInstall) return;
    state.deferredInstall.prompt();
    await state.deferredInstall.userChoice;
    state.deferredInstall = null;
    $('install-row').classList.add('hidden');
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  // ---- elevation pass 2026-12-28: quiet motion, nothing structural ----
  // Sections rise softly into view as the customer scrolls; the header
  // earns a shadow once the page moves. The gb-js flag is set first, so
  // if anything below fails, every section simply stays visible.
  document.documentElement.classList.add('gb-js');
  const revealTargets = document.querySelectorAll('#view-shop section, #view-shop .card, footer.site');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    revealTargets.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
    // Printing or saving the page always shows everything.
    window.addEventListener('beforeprint', () => {
      revealTargets.forEach((el) => el.classList.add('in'));
    });
  }
  const siteHeader = document.querySelector('header.site');
  if (siteHeader) {
    const onScroll = () => siteHeader.classList.toggle('scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    /* §F.9: --header-h always equals the REAL sticky header height, so
       every anchor landing clears it at every breakpoint — measured,
       never assumed. */
    const setHeaderH = () => document.documentElement.style.setProperty('--header-h', siteHeader.offsetHeight + 'px');
    setHeaderH();
    window.addEventListener('resize', setHeaderH);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setHeaderH);
  }

  /* §F.9c (2026-12-29): a cold load that arrives WITH a fragment
     (shared link, restored tab) lands wrong: the browser's own jump
     is aimed before the JS-rendered content above the target reaches
     its final height (measured: the section sat 1,232px lower a
     moment later) and while the header is still settling to its real
     height. So after load, keep correcting the landing from LAYOUT
     math (offsetTop, immune to the reveal transform) until the
     geometry is stable: the section's top rests exactly at the real
     header height + 16px of air. Any visitor scroll gesture cancels
     the correction instantly — it never fights the customer. */
  if (location.hash && location.hash.length > 1) {
    window.addEventListener('load', () => {
      let target = null;
      try { target = document.querySelector(location.hash); } catch { target = null; }
      if (!target || !target.matches('section[id]')) return;
      const headerEl = document.querySelector('header.site');
      const absTop = (el) => { let y = 0; let n = el; while (n) { y += n.offsetTop; n = n.offsetParent; } return y; };
      let cancelled = false;
      const cancel = () => { cancelled = true; };
      window.addEventListener('wheel', cancel, { passive: true, once: true });
      window.addEventListener('touchstart', cancel, { passive: true, once: true });
      window.addEventListener('keydown', cancel, { once: true });
      let stable = 0;
      let tries = 0;
      const correct = () => {
        if (cancelled) return;
        const want = Math.max(0, absTop(target) - ((headerEl ? headerEl.offsetHeight : 0) + 16));
        if (Math.abs(window.scrollY - want) > 2) {
          const rootEl = document.documentElement;
          const prevBehavior = rootEl.style.scrollBehavior;
          rootEl.style.scrollBehavior = 'auto';
          window.scrollTo(0, want);
          rootEl.style.scrollBehavior = prevBehavior;
          stable = 0;
        } else {
          stable++;
        }
        tries++;
        if (stable >= 3 || tries > 20) return; // settled, or ~3s cap
        setTimeout(correct, 150);
      };
      setTimeout(correct, 60);
    });
  }

  try {
    const res = await fetch('/api/config');
    state.config = await res.json();
  } catch {
    state.config = { paymentsEnabled: false, paymentsMode: 'off', motorBase: 'https://gb-suma-motor.netlify.app', storefrontKey: '', vapidPublicKey: null, publishableKey: null };
  }
  applyLang();
  updatePayButton();
  armBubble();
});

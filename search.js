'use strict';
/* GreenBnano store — on-device search + curated product Q&A
 * (Coach's order, 2026-12-28: "no tiene una search para que busquen
 * algo en específico o hagan preguntas y se les conteste sobre todo
 * lo que tiene que ver con los productos").
 *
 * Everything runs ON the device: no external calls, no LLM, nothing
 * invented. An answer exists ONLY if it is in the curated base below
 * or in the product data itself (window.GBN_PRODUCTS — the same
 * single source the store sells with: names, prices, doses,
 * benefits). Prices and doses in answers are BUILT from that data,
 * so they can never drift from the catalog.
 *
 * House rules baked into the copy: health answers use qualified
 * language only ("puede apoyar" / "may support") — never a diagnosis
 * or a cure claim — and route deep health questions to CIRCLE with
 * "consulta a tu profesional de salud". Soles are explained as what
 * they become (free products, unlocked at 50,000) — never a dollar
 * equivalence, never a percentage. The Serum is free ONLY with the
 * full Trilogía. USA shipping is $9 / $11 / $15 by order size. */
(function () {
  const PRODUCTS = window.GBN_PRODUCTS || [];
  const money = (cents) => '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const bySku = Object.fromEntries(PRODUCTS.map((p) => [p.sku, p]));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const tokensOf = (s) => norm(s).split(/[^a-z0-9]+/).filter(Boolean);

  const priceList = (lang) => PRODUCTS.map((p) => p.name[lang] + ' ' + money(p.priceCents)).join(' · ');
  const doseList = (lang) => PRODUCTS.map((p) => p.name[lang] + ': ' + p.dose[lang]).join(' · ');
  const doseAnswer = (sku) => ({
    es: bySku[sku].name.es + ' — Dosis: ' + bySku[sku].dose.es + '. ' + bySku[sku].benefits.es[0] + '.',
    en: bySku[sku].name.en + ' — Dosage: ' + bySku[sku].dose.en + '. ' + bySku[sku].benefits.en[0] + '.',
  });

  const QA = [
    {
      id: 'precios',
      keys: {
        es: ['precio', 'precios', 'cuanto cuesta', 'cuanto cuestan', 'cuesta', 'cuestan', 'vale', 'valen', 'costo', 'costos'],
        en: ['price', 'prices', 'how much', 'cost', 'costs', 'how much does it cost'],
      },
      q: { es: '¿Cuánto cuestan los productos?', en: 'How much do the products cost?' },
      a: {
        es: 'Estos son los precios de la tienda: ' + priceList('es') + '.',
        en: 'These are the store prices: ' + priceList('en') + '.',
      },
    },
    {
      id: 'dosis-general',
      keys: {
        es: ['dosis', 'como se toman', 'como se toma', 'cuanto tomar', 'modo de uso', 'instrucciones de uso', 'como se usan'],
        en: ['dosage', 'dose', 'how to take', 'how do i take', 'how to use', 'directions'],
      },
      q: { es: '¿Cómo se toma cada producto?', en: 'How do I take each product?' },
      a: {
        es: 'El ritual diario, producto por producto: ' + doseList('es') + '.',
        en: 'The daily ritual, product by product: ' + doseList('en') + '.',
      },
    },
    {
      id: 'dosis-TRINITY',
      sku: 'TRINITY',
      keys: {
        es: ['trilogia', 'como se toma la trilogia', 'dosis de la trilogia'],
        en: ['trilogy', 'how to take the trilogy', 'trilogy dosage'],
      },
      q: { es: '¿Cómo se toma La Trilogía?', en: 'How do I take The Trilogy?' },
      a: doseAnswer('TRINITY'),
    },
    {
      id: 'dosis-OXYGEN',
      sku: 'OXYGEN',
      keys: {
        es: ['nano oxigeno', 'oxigeno', 'gotas', 'como se toma el nano oxigeno', 'dosis del nano oxigeno', 'cuantas gotas'],
        en: ['nano oxigeno', 'oxygen', 'drops', 'how to take nano oxigeno', 'how many drops'],
      },
      q: { es: '¿Cómo se toma Nano Oxígeno?', en: 'How do I take Nano Oxígeno?' },
      a: doseAnswer('OXYGEN'),
    },
    {
      id: 'dosis-AGEDEFY',
      sku: 'AGEDEFY',
      keys: {
        es: ['agedefy', 'capsulas', 'como se toma agedefy', 'dosis de agedefy', 'cuantas capsulas'],
        en: ['agedefy', 'capsules', 'how to take agedefy', 'how many capsules'],
      },
      q: { es: '¿Cómo se toma AgeDefy?', en: 'How do I take AgeDefy?' },
      a: doseAnswer('AGEDEFY'),
    },
    {
      id: 'dosis-EPIMATRIX',
      sku: 'EPIMATRIX',
      keys: {
        es: ['epimatrix', 'cucharadas', 'cuantas cucharadas', 'como se toma epimatrix', 'dosis de epimatrix', 'colageno'],
        en: ['epimatrix', 'tablespoons', 'how many tablespoons', 'how to take epimatrix', 'take epimatrix', 'collagen'],
      },
      q: { es: '¿Cómo se toma EpiMatrix?', en: 'How do I take EpiMatrix?' },
      a: doseAnswer('EPIMATRIX'),
    },
    {
      id: 'dosis-SERUM',
      sku: 'SERUM',
      keys: {
        es: ['serum', 'como se usa el serum', 'como se aplica el serum'],
        en: ['serum', 'how to use the serum', 'how to apply the serum'],
      },
      q: { es: '¿Cómo se usa el Face & Eye Serum?', en: 'How do I use the Face & Eye Serum?' },
      a: doseAnswer('SERUM'),
    },
    {
      id: 'serum-gratis',
      sku: 'SERUM',
      keys: {
        es: ['serum gratis', 'serum es gratis', 'es gratis', 'serum de regalo', 'de regalo', 'gratis', 'regalo'],
        en: ['free serum', 'serum free', 'as a gift', 'gift', 'free with'],
      },
      q: { es: '¿El Serum es gratis?', en: 'Is the Serum free?' },
      a: {
        es: 'El Face & Eye Serum va DE REGALO únicamente con La Trilogía completa: al pedir la Trilogía, el Serum se incluye sin costo. Solo, el Serum cuesta ' + money(bySku.SERUM.priceCents) + '.',
        en: 'The Face & Eye Serum is a GIFT only with the full Trilogy: when you order the Trilogy, the Serum is included at no cost. On its own, the Serum is ' + money(bySku.SERUM.priceCents) + '.',
      },
    },
    {
      id: 'trilogia',
      keys: {
        es: ['que incluye la trilogia', 'que trae la trilogia', 'los tres productos', 'paquete completo', 'ritual completo'],
        en: ['what does the trilogy include', 'what is in the trilogy', 'the three products', 'complete ritual', 'bundle'],
      },
      q: { es: '¿Qué incluye La Trilogía?', en: 'What does The Trilogy include?' },
      a: {
        es: 'La Trilogía reúne los tres pilares: Nano Oxígeno, EpiMatrix y AgeDefy — y el Face & Eye Serum va de regalo con ella. Precio: ' + money(bySku.TRINITY.priceCents) + '.',
        en: 'The Trilogy brings the three pillars together: Nano Oxígeno, EpiMatrix and AgeDefy — and the Face & Eye Serum comes as a gift with it. Price: ' + money(bySku.TRINITY.priceCents) + '.',
      },
    },
    {
      id: 'envios',
      keys: {
        es: ['envio', 'envios', 'cuanto cuesta el envio', 'entrega', 'cuanto tarda', 'shipping'],
        en: ['shipping', 'delivery', 'how much is shipping', 'ship', 'how long does shipping take'],
      },
      q: { es: '¿Cuánto cuesta el envío?', en: 'How much is shipping?' },
      a: {
        es: 'El envío dentro de Estados Unidos se calcula por el tamaño de tu pedido: 1 producto $9 · 2 productos $11 · 3 o más productos $15. La Trilogía viaja en la tarifa de $15.',
        en: 'Shipping within the United States is by order size: 1 product $9 · 2 products $11 · 3 or more products $15. The Trilogy ships at the $15 tier.',
      },
    },
    {
      id: 'gbsuma',
      keys: {
        es: ['gb suma', 'gbsuma', 'soles', 'que es gb suma', 'que son los soles', 'recompensas', 'productos gratis', 'puntos'],
        en: ['gb suma', 'gbsuma', 'soles', 'what is gb suma', 'what are soles', 'rewards', 'free products', 'points'],
      },
      q: { es: '¿Qué es GB Suma y qué son los Soles?', en: 'What is GB Suma and what are Soles?' },
      a: {
        es: 'GB Suma es el programa de recompensas de GreenBnano: con cada compra sumas Soles, y tus Soles se convierten en productos gratis. Al llegar a 50,000 Soles puedes aplicarlos en tu siguiente compra, aquí mismo en la tienda. Tu saldo vive en Mi cuenta.',
        en: 'GB Suma is GreenBnano\u2019s rewards program: with every order you earn Soles, and your Soles turn into free products. Once you reach 50,000 Soles you can apply them to your next order, right here in the store. Your balance lives in My account.',
      },
    },
    {
      id: 'soles-usar',
      keys: {
        es: ['como uso mis soles', 'como uso los soles', 'canjear', 'convertir soles', 'usar soles', 'aplicar soles', 'aplicar mis soles'],
        en: ['how do i use my soles', 'how to use soles', 'redeem soles', 'use my soles', 'apply my soles', 'spend soles'],
      },
      q: { es: '¿Cómo uso mis Soles?', en: 'How do I use my Soles?' },
      a: {
        es: 'Al llegar a 50,000 Soles, en el checkout marca «Aplicar mis Soles en esta compra» e ingresa tu código personal GB Suma (está en tu correo de bienvenida): tus Soles se convierten en productos gratis en esa compra y lo verás como «Recompensa GB Suma aplicada». Antes de los 50,000, tu saldo sigue creciendo con cada compra.',
        en: 'Once you reach 50,000 Soles, at checkout check \u201cApply my Soles to this order\u201d and enter your personal GB Suma code (it is in your welcome email): your Soles turn into free products on that order and you will see it as \u201cGB Suma reward applied\u201d. Before 50,000, your balance keeps growing with every order.',
      },
    },
    {
      id: 'autoenvio',
      keys: {
        es: ['auto-envio', 'autoenvio', 'auto envio', 'suscripcion', 'cada mes', 'mensual', 'cancelar autoenvio', 'cancelar suscripcion'],
        en: ['auto-ship', 'autoship', 'auto ship', 'subscription', 'monthly', 'cancel auto-ship', 'cancel subscription'],
      },
      q: { es: '¿Qué es el auto-envío mensual?', en: 'What is monthly auto-ship?' },
      a: {
        es: 'Con el auto-envío, tu ritual llega cada mes el mismo día de tu primera compra, sin que tengas que pedirlo de nuevo — y sumas más Soles en cada envío para convertirlos en productos gratis. Puedes cancelarlo cuando quieras desde tu página GB Suma.',
        en: 'With auto-ship, your ritual arrives every month on the same day as your first order, without reordering — and you earn more Soles on every shipment to turn into free products. You can cancel whenever you want from your GB Suma page.',
      },
    },
    {
      id: 'como-pedir',
      keys: {
        es: ['como pido', 'como compro', 'como pedir', 'como comprar', 'ordenar', 'como hago un pedido'],
        en: ['how do i order', 'how to order', 'how do i buy', 'how to buy', 'place an order'],
      },
      q: { es: '¿Cómo hago un pedido?', en: 'How do I place an order?' },
      a: {
        es: 'Elige tus productos y toca «Agregar», abre el carrito y toca «Ir a pagar», completa tus datos y paga de forma segura con Stripe: tarjeta, Apple Pay o Google Pay. Recibes tu confirmación por correo.',
        en: 'Choose your products and tap \u201cAdd\u201d, open the cart and tap \u201cGo to checkout\u201d, complete your details and pay securely with Stripe: card, Apple Pay or Google Pay. Your confirmation arrives by email.',
      },
    },
    {
      id: 'pago',
      keys: {
        es: ['formas de pago', 'metodos de pago', 'pagar con tarjeta', 'tarjeta', 'apple pay', 'google pay', 'pago seguro', 'como pago'],
        en: ['payment methods', 'pay by card', 'card', 'apple pay', 'google pay', 'secure payment', 'how do i pay'],
      },
      q: { es: '¿Cómo puedo pagar?', en: 'How can I pay?' },
      a: {
        es: 'El pago es seguro con Stripe: tarjeta, Apple Pay y Google Pay. Tu tarjeta la procesa Stripe; nunca pasa por nuestros servidores.',
        en: 'Payment is secure with Stripe: card, Apple Pay and Google Pay. Your card is processed by Stripe; it never touches our servers.',
      },
    },
    {
      id: 'whatsapp',
      keys: {
        es: ['whatsapp', 'contacto', 'contactar', 'telefono', 'hablar con una persona', 'ayuda', 'asesoria'],
        en: ['whatsapp', 'contact', 'phone', 'talk to a person', 'help', 'support'],
      },
      q: { es: '¿Cómo contacto a GreenBnano?', en: 'How do I contact GreenBnano?' },
      a: {
        es: 'Toca el botón verde de WhatsApp que ves en la esquina de la tienda (o el enlace de WhatsApp al pie de la página) y te atendemos por ahí: preguntas sobre productos, tu pedido o tus Soles.',
        en: 'Tap the green WhatsApp button in the corner of the store (or the WhatsApp link at the foot of the page) and we will help you there: questions about products, your order or your Soles.',
      },
      action: 'whatsapp',
    },
    {
      id: 'cuenta',
      keys: {
        es: ['mi cuenta', 'ver mi saldo', 'mi saldo', 'codigo personal', 'codigo de acceso', 'mi pagina'],
        en: ['my account', 'check my balance', 'my balance', 'personal code', 'access code', 'my page'],
      },
      q: { es: '¿Dónde veo mi saldo y mi cuenta?', en: 'Where do I see my balance and my account?' },
      a: {
        es: 'En «Mi cuenta» (arriba, en el menú): entra con tu correo y tu código personal GB Suma — llegó en tu correo de bienvenida — y verás tu saldo de Soles, tus giros y tu link personal para compartir.',
        en: 'In \u201cMy account\u201d (top menu): sign in with your email and your personal GB Suma code — it arrived in your welcome email — and you will see your Soles balance, your wheel spins and your personal share link.',
      },
    },
    {
      id: 'nano',
      keys: {
        es: ['nanotecnologia', 'nano', 'epigenetica', 'tecnologia', 'diferencia', 'por que nano'],
        en: ['nanotechnology', 'nano', 'epigenetic', 'technology', 'difference', 'why nano'],
      },
      q: { es: '¿Qué es la nanotecnología epigenética?', en: 'What is epigenetic nanotechnology?' },
      a: {
        es: 'Es la tecnología de GreenBnano: partículas a escala nanométrica — miles de veces más pequeñas que el grosor de un cabello — diseñadas para que tu cuerpo pueda aprovechar al máximo cada dosis, con alta biodisponibilidad. Puede apoyar tu oxigenación celular, tu energía y la regeneración natural de tu cuerpo.',
        en: 'It is GreenBnano\u2019s technology: particles at nanometric scale — thousands of times smaller than the thickness of a hair — designed so your body can make the very most of every dose, with high bioavailability. It may support your cellular oxygenation, your energy and your body\u2019s natural regeneration.',
      },
    },
    {
      id: 'circle',
      keys: {
        es: ['circle', 'preguntas de salud', 'aprender de salud', 'biblioteca de salud'],
        en: ['circle', 'health questions', 'learn about health', 'health library'],
      },
      q: { es: '¿Dónde aprendo más de salud?', en: 'Where can I learn more about health?' },
      a: {
        es: 'En CIRCLE, el centro de salud interactivo de GreenBnano: es 100% gratis, sin tarjeta, y responde tus preguntas de salud con información natural y moderna. Entra en circle.greenbnano.com.',
        en: 'In CIRCLE, GreenBnano\u2019s interactive health center: it is 100% free, no card needed, and it answers your health questions with natural and modern information. Visit circle.greenbnano.com.',
      },
      action: 'circle',
    },
    {
      id: 'salud',
      keys: {
        es: ['diabetes', 'presion alta', 'presion', 'dolor', 'enfermedad', 'rinon', 'rinones', 'higado', 'insomnio', 'dormir', 'duermo', 'ansiedad', 'colesterol', 'artritis', 'embarazo', 'cura', 'curar', 'trata', 'tratamiento', 'sirve para'],
        en: ['diabetes', 'blood pressure', 'pain', 'disease', 'kidney', 'kidneys', 'liver', 'insomnia', 'sleep', 'anxiety', 'cholesterol', 'arthritis', 'pregnancy', 'cure', 'treat', 'treatment', 'good for'],
      },
      q: { es: '¿Los productos sirven para una condición de salud?', en: 'Are the products for a health condition?' },
      a: {
        es: 'Los productos GreenBnano son suplementos: pueden apoyar tu bienestar general — tu energía, tu piel, tu oxigenación celular — pero no diagnostican, tratan ni curan enfermedades. Para preguntas de salud a fondo visita CIRCLE, tu centro de salud interactivo gratis, en circle.greenbnano.com — y consulta a tu profesional de salud.',
        en: 'GreenBnano products are supplements: they may support your general wellbeing — your energy, your skin, your cellular oxygenation — but they do not diagnose, treat or cure any disease. For deeper health questions visit CIRCLE, your free interactive health center, at circle.greenbnano.com — and consult your health professional.',
      },
      action: 'circle',
    },
  ];

  const STOPWORDS = new Set(['que', 'es', 'de', 'la', 'el', 'los', 'las', 'un', 'una', 'para', 'por', 'con', 'en', 'y', 'o', 'al', 'del', 'mi', 'mis', 'tu', 'tus', 'su', 'como', 'cuanto', 'cuanta', 'cuantos', 'cuantas', 'the', 'a', 'an', 'is', 'are', 'do', 'does', 'i', 'my', 'your', 'for', 'of', 'to', 'in', 'on', 'and', 'or', 'what', 'how', 'can']);
  function scoreProduct(p, qTokens, qNorm) {
    const nameT = tokensOf(p.name.es + ' ' + p.name.en);
    const doseT = tokensOf(p.dose.es + ' ' + p.dose.en);
    const hookT = tokensOf(p.hook.es + ' ' + p.hook.en + ' ' + p.benefits.es.join(' ') + ' ' + p.benefits.en.join(' '));
    const descT = tokensOf(p.desc.es + ' ' + p.desc.en);
    let score = 0;
    if (qNorm.length >= 4 && (norm(p.name.es).includes(qNorm) || norm(p.name.en).includes(qNorm))) score += 15;
    for (const tok of qTokens) {
      if (STOPWORDS.has(tok)) continue;
      if (nameT.includes(tok)) score += 10;
      if (tok.length >= 5 && doseT.includes(tok)) score += 3;
      if (tok.length >= 4 && hookT.includes(tok)) score += 2;
      if (tok.length >= 4 && descT.includes(tok)) score += 1;
    }
    return score;
  }

  function scoreEntry(entry, qNorm, lang) {
    let score = 0;
    const sets = [[entry.keys[lang] || [], 1], [entry.keys[lang === 'es' ? 'en' : 'es'] || [], 0.5]];
    for (const [keys, weight] of sets) {
      for (const phrase of keys) {
        const p = norm(phrase);
        if (p && qNorm.includes(p)) score += weight * (p.split(' ').length + (p.includes(' ') ? 1 : 0)) + (qNorm === p ? 3 : 0);
      }
    }
    return score;
  }

  function search(query, lang) {
    const L = lang === 'en' ? 'en' : 'es';
    const qNorm = norm(query).trim();
    const qTokens = tokensOf(query);
    if (!qNorm || qTokens.length === 0) return { products: [], answers: [], fallback: true };
    const scored = PRODUCTS.map((p) => ({ p, score: scoreProduct(p, qTokens, qNorm) }));
    const products = scored
      .filter((r) => r.score >= 3)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((r) => ({ sku: r.p.sku, score: r.score, name: r.p.name[L], priceCents: r.p.priceCents, dose: r.p.dose[L] }));
    const nameHit = Object.fromEntries(scored.filter((r) => r.score >= 10).map((r) => [r.p.sku, r.score]));
    const answers = QA
      .map((e) => {
        let sc = scoreEntry(e, qNorm, L);
        // An answer ABOUT a product the visitor named outranks generic
        // answers — but only when the answer itself matched the words.
        if (e.sku && nameHit[e.sku] && sc >= 2) sc += 5;
        return { id: e.id, score: sc, q: e.q[L], a: e.a[L], action: e.action || null };
      })
      .filter((r) => r.score >= 1)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
    return { products, answers, fallback: products.length === 0 && answers.length === 0 };
  }

  window.GBN_QA = QA;
  window.gbnSearch = search;
})();

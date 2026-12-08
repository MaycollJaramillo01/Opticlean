// DRAFTS for Opticlean to review with counsel. They are marked noindex and carry a "draft" banner until approved:
// set `approved: true` on a document once the owner signs it off.
type Doc = { approved: boolean; updated: string; title: { en: string; es: string }; body: { en: string[]; es: string[] } };

export const legal: Record<"privacy" | "terms" | "shipping" | "returns", Doc> = {
  privacy: {
    approved: false,
    updated: "2026-12-07",
    title: { en: "Privacy Policy", es: "Aviso de privacidad" },
    body: {
      en: [
        "Opticlean LLC (\"Opticlean\", \"we\") runs this website from San Antonio, Texas. This policy explains what information the site handles.",
        "Contact form. When you send the contact form we receive your name, email, optional phone number, the reason and your message. We use it only to answer you. It is delivered to our sales inbox through an email provider and is not used for marketing without your consent.",
        "WhatsApp. Order, price and wholesale buttons open WhatsApp with a message prepared on your device. The website does not store that message or the wholesale form. Once you send it, WhatsApp's own privacy policy applies.",
        "Order cart. Your cart is kept in your browser's local storage so it survives page changes. It never leaves your device until you choose to send it on WhatsApp.",
        "Analytics. If analytics are enabled, nothing is loaded until you allow it. We measure which pages and products are viewed and which buttons are used; we do not send form contents or personal details to analytics tools.",
        "Payments. This site does not take payments and never asks for card or bank details. Payment is agreed directly with Opticlean after your order is confirmed.",
        "Your choices. You can ask us to see, correct or delete the information you sent us by writing to the email on our Contact page.",
      ],
      es: [
        "Opticlean LLC (\"Opticlean\", \"nosotros\") opera este sitio desde San Antonio, Texas. Este aviso explica qué información maneja el sitio.",
        "Formulario de contacto. Cuando envías el formulario recibimos tu nombre, correo, teléfono opcional, el motivo y tu mensaje. Lo usamos solo para responderte. Llega a nuestro correo de ventas por medio de un proveedor de correo y no se usa para publicidad sin tu consentimiento.",
        "WhatsApp. Los botones de pedido, precio y mayoreo abren WhatsApp con un mensaje preparado en tu dispositivo. El sitio no guarda ese mensaje ni el formulario de mayoreo. Cuando lo envías, aplica el aviso de privacidad de WhatsApp.",
        "Carrito de pedido. Tu carrito se guarda en el almacenamiento local de tu navegador para que no se pierda al cambiar de página. No sale de tu dispositivo hasta que decides enviarlo por WhatsApp.",
        "Analítica. Si la analítica está activa, no se carga nada hasta que lo permitas. Medimos qué páginas y productos se ven y qué botones se usan; no enviamos el contenido de los formularios ni datos personales a herramientas de analítica.",
        "Pagos. Este sitio no recibe pagos y nunca pide datos de tarjeta o de banco. El pago se acuerda directamente con Opticlean después de confirmar tu pedido.",
        "Tus opciones. Puedes pedirnos ver, corregir o borrar la información que nos enviaste escribiendo al correo de la página de Contacto.",
      ],
    },
  },
  terms: {
    approved: false,
    updated: "2026-12-07",
    title: { en: "Terms and Conditions", es: "Términos y condiciones" },
    body: {
      en: [
        "This website shows products sold by Opticlean LLC. Sending a message from the site, including an order cart, is a request for information, not a purchase.",
        "A sale exists only when Opticlean confirms availability, price, delivery or shipping, and payment method with you, and payment is received as agreed.",
        "Product photographs show real Opticlean stock. Colours on screen may differ slightly from the bucket you receive.",
        "Prices, when shown, are in US dollars and may change until your order is confirmed. Taxes and shipping are quoted with each order.",
        "Use products only as indicated on their label and Safety Data Sheet. Keep them out of reach of children.",
        "These terms are governed by the laws of the State of Texas.",
      ],
      es: [
        "Este sitio muestra productos que vende Opticlean LLC. Enviar un mensaje desde el sitio, incluido un carrito de pedido, es una solicitud de información, no una compra.",
        "Una venta existe solo cuando Opticlean te confirma disponibilidad, precio, entrega o envío, y forma de pago, y el pago se recibe según lo acordado.",
        "Las fotografías muestran inventario real de Opticlean. Los colores en pantalla pueden variar un poco respecto a la cubeta que recibas.",
        "Los precios, cuando se muestran, están en dólares estadounidenses y pueden cambiar hasta que se confirme tu pedido. Impuestos y envío se cotizan en cada pedido.",
        "Usa los productos solo como indica su etiqueta y su hoja de datos de seguridad. Mantenlos fuera del alcance de los niños.",
        "Estos términos se rigen por las leyes del estado de Texas.",
      ],
    },
  },
  shipping: {
    approved: false,
    updated: "2026-12-07",
    title: { en: "Shipping Information", es: "Información de envíos" },
    body: {
      en: [
        "Opticlean is based in San Antonio, Texas.",
        "Pickup, local delivery and shipping options are confirmed with each order on WhatsApp or by phone.",
        "Shipping to other states, including California, Arizona, New Mexico, Louisiana, Florida and Georgia, is quoted order by order, depending on quantity and destination.",
        "Delivery times and costs are given before you pay. The website does not calculate shipping.",
      ],
      es: [
        "Opticlean está en San Antonio, Texas.",
        "Las opciones de recolección, entrega local y envío se confirman en cada pedido por WhatsApp o por teléfono.",
        "Los envíos a otros estados, como California, Arizona, Nuevo México, Luisiana, Florida y Georgia, se cotizan pedido por pedido, según la cantidad y el destino.",
        "Los tiempos y costos de entrega se informan antes de que pagues. El sitio no calcula envíos.",
      ],
    },
  },
  returns: {
    approved: false,
    updated: "2026-12-07",
    title: { en: "Return and Refund Policy", es: "Política de devoluciones y reembolsos" },
    body: {
      en: [
        "[To be completed by Opticlean] State whether opened buckets can be returned, the time limit to report a damaged or wrong delivery, and how refunds are paid.",
        "Until this policy is approved, please check your order on delivery and contact us the same day if a bucket is damaged or not what you ordered.",
      ],
      es: [
        "[Opticlean debe completar] Indicar si se aceptan devoluciones de cubetas abiertas, el plazo para reportar una entrega dañada o equivocada y cómo se pagan los reembolsos.",
        "Mientras se aprueba esta política, revisa tu pedido al recibirlo y contáctanos el mismo día si una cubeta llega dañada o no es lo que pediste.",
      ],
    },
  },
};
export type LegalKey = keyof typeof legal;

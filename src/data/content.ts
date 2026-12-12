export interface PolicySection { heading: string; body: string[] }

export const FAQS: { category: string; items: { q: string; a: string }[] }[] = [
  {
    category: 'Orders & payment',
    items: [
      { q: 'What payment methods do you accept?', a: 'In production we accept UPI (GPay, PhonePe, Paytm), all major credit and debit cards, net banking from 50+ banks, and cash on delivery for orders up to ₹20,000. This demonstration site runs in demo payment mode — no payment gateway is connected and no money moves.' },
      { q: 'Can I modify or cancel my order?', a: 'Yes, while the order status is Pending, Confirmed or Processing. Open My Account → Orders, select the order and choose Request cancellation. Once an order is marked Shipped it can no longer be cancelled, but you can refuse delivery or return it within 14 days.' },
      { q: 'Do you charge GST?', a: 'All prices shown are inclusive of GST. Apparel is taxed at 5% below ₹1,000 and 12% at or above ₹1,000. Your tax invoice is attached to the order confirmation email.' },
      { q: 'Do you offer cash on delivery?', a: 'Yes, on orders up to ₹20,000 to serviceable PIN codes. A ₹49 handling fee applies to COD orders below ₹999 in production.' },
    ],
  },
  {
    category: 'Shipping & delivery',
    items: [
      { q: 'How long will my order take?', a: 'Standard delivery is 4–6 business days, express is 2–3 business days, and same-day delivery is available in Mumbai, Delhi NCR and Bengaluru on orders placed before 1 pm. Made-to-order and hand-embroidered pieces need 7–10 days to produce before dispatch.' },
      { q: 'Is shipping free?', a: 'Standard shipping is complimentary on all orders above ₹2,499. Below that it is ₹99. Express and same-day are charged at ₹249 and ₹399 respectively.' },
      { q: 'Do you ship internationally?', a: 'Not yet. We currently ship across India only. International shipping to the UAE, Singapore, the UK and the US is planned for 2027 — join the newsletter to hear first.' },
      { q: 'How do I track my order?', a: 'Every dispatched order receives an SMS and email with a courier AWB number. You can also track it any time under My Account → Orders.' },
    ],
  },
  {
    category: 'Sizing & fit',
    items: [
      { q: 'How do your sizes run?', a: 'True to size. Our patterns are drafted on an Indian fit block rather than graded up from a European base, and every style is tested on five body types before production. Refer to the size guide on each product page for body measurements in inches.' },
      { q: 'I am between two sizes — what should I do?', a: 'Size up for structured pieces such as blazers, trench co-ords and tailored trousers. Size down for knits, which have four-way stretch and relax with wear.' },
      { q: 'Do you offer alterations?', a: 'Complimentary hem alterations are available on trousers and gowns at our Mumbai studio. For online orders, message us on WhatsApp within 7 days of delivery and we will arrange a partner tailor in your city.' },
    ],
  },
  {
    category: 'Returns & exchanges',
    items: [
      { q: 'What is your return window?', a: '14 days from delivery, for unworn pieces with original tags attached. Request the return from My Account → Orders and a reverse pickup is scheduled within 48 hours.' },
      { q: 'Which pieces cannot be returned?', a: 'Hand-embroidered and made-to-order pieces (lehengas, Kanjeevaram sarees, the Noor gown) are exchange-only. Accessories and jewellery can be returned only if the seal is unbroken.' },
      { q: 'When will I receive my refund?', a: 'Refunds are processed within 48 hours of the returned piece reaching our warehouse and quality check. Funds reach your original payment method in 5–7 business days. COD orders are refunded by bank transfer.' },
    ],
  },
  {
    category: 'Products & care',
    items: [
      { q: 'Where are your pieces made?', a: 'Designed in Mumbai and produced in small runs across India — knitwear in Tiruppur, tailoring in Mumbai, chikankari in Lucknow, Kanjeevaram silk in Kanchipuram, and zardozi handwork in Jaipur.' },
      { q: 'How should I care for linen and silk?', a: 'Linen softens with every wash — machine wash cold on gentle and iron while slightly damp. Silk should be dry cleaned or hand washed cold with a silk-specific detergent, never wrung, and ironed on the reverse at low heat.' },
      { q: 'Will a piece be restocked?', a: 'Core Atelier Essentials are remade every season. Festive Atelier and Soirée pieces are limited runs and rarely return. The product page shows live stock by size.' },
    ],
  },
];

export const POLICIES: Record<string, { title: string; updated: string; intro: string; sections: PolicySection[] }> = {
  shipping: {
    title: 'Shipping Policy',
    updated: '1 December 2026',
    intro: 'Everything you need to know about how, when and where we deliver.',
    sections: [
      { heading: 'Dispatch timelines', body: ['In-stock pieces are dispatched within 24 hours of order confirmation on business days. Orders placed after 1 pm on Saturday are dispatched on the following Monday.', 'Made-to-order and hand-embroidered pieces — including lehengas, Kanjeevaram sarees and the Noor gown — require 7 to 10 working days of production before dispatch. The expected date is shown on the product page and in your order confirmation.'] },
      { heading: 'Delivery options and charges', body: ['Standard delivery: 4–6 business days. ₹99, complimentary on orders above ₹2,499.', 'Express delivery: 2–3 business days. ₹249 flat.', 'Same-day metro delivery: available in Mumbai, Delhi NCR and Bengaluru for orders placed before 1 pm. ₹399 flat.'] },
      { heading: 'Serviceable areas', body: ['We deliver to more than 24,000 PIN codes across India through BlueDart, Delhivery, Ecom Express and DTDC. If your PIN code is not serviceable you will be notified at checkout before payment.', 'We do not currently ship outside India.'] },
      { heading: 'Tracking your order', body: ['An SMS and email containing your courier name and AWB number is sent as soon as your order is dispatched. You can also track the order at any time under My Account → Orders.', 'If a shipment shows no movement for more than 72 hours, contact us and we will raise a trace with the courier on your behalf.'] },
      { heading: 'Failed deliveries', body: ['Couriers make three delivery attempts. If all three fail, the shipment returns to our warehouse and we refund the order value less the shipping charge.', 'Please ensure the mobile number provided at checkout is reachable — couriers call before delivery.'] },
    ],
  },
  returns: {
    title: 'Returns & Refunds Policy',
    updated: '1 December 2026',
    intro: 'We want you to love what you receive. If something is not right, here is exactly what happens.',
    sections: [
      { heading: 'Return window', body: ['Returns are accepted within 14 days of delivery. The piece must be unworn and unwashed, with all original tags and packaging intact.', 'Request a return from My Account → Orders. A reverse pickup is scheduled within 48 hours of approval, at no cost to you.'] },
      { heading: 'Non-returnable pieces', body: ['Hand-embroidered and made-to-order pieces are eligible for exchange only, not refund. This includes the Rani lehenga, Meher saree and the Noor gown.', 'Jewellery and accessories can be returned only with the original seal unbroken.', 'Pieces bought during a final-sale promotion are not returnable; this is stated clearly at the point of purchase.'] },
      { heading: 'Exchanges', body: ['Size exchanges are free once per order, subject to availability. If your size is unavailable we issue a full refund or store credit valid for 12 months, whichever you prefer.'] },
      { heading: 'Refund timelines', body: ['Once the returned piece reaches our warehouse it passes a quality check within 48 hours. Approved refunds are initiated immediately.', 'Prepaid orders are refunded to the original payment method within 5–7 business days. Cash-on-delivery orders are refunded by NEFT to a bank account you provide.', 'Shipping charges are refunded only when the return is due to a defect or an error on our part.'] },
      { heading: 'Damaged or incorrect items', body: ['Contact us within 48 hours of delivery with photographs of the piece and the packaging. We arrange a replacement at our cost, or a full refund including shipping, at your choice.'] },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: '1 December 2026',
    intro: 'How ÉLAN STUDIO collects, uses and protects your personal information.',
    sections: [
      { heading: 'Information we collect', body: ['Information you give us: name, email address, mobile number, delivery addresses and order history.', 'Information collected automatically: device type, browser, approximate location derived from IP, and pages viewed on this site.', 'We never collect or store full card numbers. In production, payment details are handled entirely by our PCI-DSS compliant payment partner.'] },
      { heading: 'How we use your information', body: ['To process, fulfil and deliver your orders, and to provide customer support.', 'To send order and shipping notifications by email, SMS and WhatsApp.', 'To send marketing communications, but only where you have opted in. Every email carries a one-click unsubscribe link.', 'To understand which pieces and pages perform well, so that we can improve the store.'] },
      { heading: 'Cookies', body: ['Essential cookies keep your bag, wishlist and sign-in session working; these cannot be disabled.', 'Optional analytics cookies help us understand usage patterns. You choose whether to accept these when you first visit, and you can change your mind at any time by clearing site data.'] },
      { heading: 'Sharing your data', body: ['We share the minimum necessary data with our courier partners (name, address, phone) and our payment processor.', 'We never sell your personal information to third parties.'] },
      { heading: 'Your rights', body: ['You may request a copy of the data we hold about you, ask us to correct it, or ask us to delete your account entirely. Write to care@elanstudio.in and we will respond within 30 days.'] },
      { heading: 'Demo mode disclosure', body: ['This demonstration site stores all data — accounts, orders, addresses — in your own browser using localStorage. Nothing is transmitted to a server, and clearing your browser data removes it permanently.'] },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: '1 December 2026',
    intro: 'The terms on which ÉLAN STUDIO sells to you.',
    sections: [
      { heading: 'About these terms', body: ['By placing an order through this site you agree to these terms. We may update them from time to time; the version in force is the one published on the date of your order.'] },
      { heading: 'Products and pricing', body: ['All prices are in Indian Rupees and inclusive of GST. We make every effort to display colours accurately, but screen calibration varies and slight variation is not considered a defect.', 'Handmade and hand-embroidered pieces carry small irregularities. These are a feature of the craft, not a fault.', 'We reserve the right to correct pricing errors and to limit order quantities.'] },
      { heading: 'Orders and acceptance', body: ['Your order is an offer to buy. A contract is formed only when we confirm dispatch. We may decline an order where a piece is unavailable, where we suspect fraud, or where the delivery address is not serviceable.'] },
      { heading: 'Intellectual property', body: ['All designs, prints, photography and written content on this site belong to ÉLAN STUDIO and may not be reproduced without written permission.'] },
      { heading: 'Limitation of liability', body: ['Our liability for any order is limited to the amount you paid for it. We are not liable for indirect or consequential loss.'] },
      { heading: 'Governing law', body: ['These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts of Mumbai, Maharashtra.'] },
    ],
  },
};

// Stripe webhook: on checkout.session.completed, emails the download link(s)
// for whichever guide(s) were purchased — base item plus any cross-sell
// items added at checkout. Needs the raw request body to verify the Stripe
// signature, so body parsing is disabled.
const Stripe = require('stripe');
const getRawBody = require('raw-body');
const { Resend } = require('resend');
const { PRODUCTS, resolveGrantedFiles } = require('../lib/products');

module.exports.config = {
  api: { bodyParser: false },
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method not allowed');
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2025-03-31.basil' });
  const signature = req.headers['stripe-signature'];
  const rawBody = await getRawBody(req);

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const customerEmail = session.customer_details && session.customer_details.email;
    const origin = `https://${req.headers.host}`;

    try {
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 10 });
      const priceIds = lineItems.data.map((item) => item.price && item.price.id).filter(Boolean);
      const fileKeys = resolveGrantedFiles(priceIds);

      const links = fileKeys.map((key) => {
        const url = `${origin}/api/download?session_id=${session.id}&file=${key}`;
        return `<p><strong>${PRODUCTS[key].name}:</strong> <a href="${url}">${url}</a></p>`;
      }).join('');

      const subject = fileKeys.length > 1
        ? 'Le tue guide sono pronte'
        : `La tua ${PRODUCTS[fileKeys[0]] ? PRODUCTS[fileKeys[0]].name : 'guida'} è pronta`;

      if (customerEmail && process.env.RESEND_API_KEY && process.env.EMAIL_FROM && fileKeys.length) {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.EMAIL_FROM,
          to: customerEmail,
          subject,
          html: `
            <p>Grazie per il tuo acquisto!</p>
            <p>Puoi scaricare la tua copia da qui:</p>
            ${links}
            <p>— AI For Life And Work</p>
          `,
        });
      }
    } catch (err) {
      console.error('webhook processing error:', err);
    }
  }

  return res.status(200).json({ received: true });
};

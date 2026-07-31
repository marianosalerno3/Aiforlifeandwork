// Stripe webhook: on checkout.session.completed, emails the PDF download link.
// Needs the raw request body to verify the Stripe signature, so body parsing is disabled.
const Stripe = require('stripe');
const getRawBody = require('raw-body');
const { Resend } = require('resend');

module.exports.config = {
  api: { bodyParser: false },
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method not allowed');
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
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
    const downloadUrl = `${origin}/api/download?session_id=${session.id}`;

    if (customerEmail && process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.EMAIL_FROM,
          to: customerEmail,
          subject: 'La tua AI Skills Guide è pronta',
          html: `
            <p>Grazie per il tuo acquisto!</p>
            <p>Puoi scaricare la tua copia della AI Skills Guide da qui:</p>
            <p><a href="${downloadUrl}">${downloadUrl}</a></p>
            <p>— AI For Life And Work</p>
          `,
        });
      } catch (err) {
        console.error('Resend email error:', err);
      }
    }
  }

  return res.status(200).json({ received: true });
};

// Creates a Stripe Checkout Session for the requested product (or bundle)
// and returns its URL. Called by the CTA buttons on index.html via fetch().
const Stripe = require('stripe');
const { PRODUCTS } = require('../lib/products');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(500).json({ error: 'Checkout is not configured yet.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  const productKey = (body && body.product) || 'skills';
  const product = PRODUCTS[productKey];

  if (!product) {
    return res.status(400).json({ error: 'Unknown product.' });
  }

  const priceId = process.env[product.priceEnv];
  if (!priceId) {
    return res.status(500).json({ error: 'Checkout is not configured yet.' });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const origin = req.headers.origin || `https://${req.headers.host}`;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: { product: productKey },
      success_url: `${origin}/thank-you.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/index.html`,
    });

    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('create-checkout-session error:', err);
    return res.status(500).json({ error: 'Unable to start checkout.' });
  }
};

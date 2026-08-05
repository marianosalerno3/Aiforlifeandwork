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

  // optional_items on Checkout Sessions requires API version 2025-03-31 or
  // later — stripe-node 17.x otherwise defaults to an older version that
  // silently rejects the field. Keep a plain client on the account's own
  // default version as a safety net in case pinning ever causes trouble.
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2025-03-31.basil' });
  const stripeDefault = new Stripe(process.env.STRIPE_SECRET_KEY);
  const origin = req.headers.origin || `https://${req.headers.host}`;

  // Cross-sell the other individual guides right on the Stripe Checkout
  // page itself, via Stripe's native "optional items" feature — any bundle
  // already includes multiple guides, so bundles never offer optional items.
  const optionalItems = [];
  if (!product.includes) {
    ['skills', 'hospitality', 'restaurants'].forEach((key) => {
      if (key === productKey) return;
      const otherPriceId = process.env[PRODUCTS[key].priceEnv];
      if (otherPriceId) optionalItems.push({ price: otherPriceId, quantity: 1 });
    });
  }

  const sessionParams = {
    mode: 'payment',
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: { product: productKey },
    success_url: `${origin}/thank-you.html?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/index.html`,
  };
  if (optionalItems.length) {
    sessionParams.optional_items = optionalItems;
  }

  try {
    let session;
    try {
      session = await stripe.checkout.sessions.create(sessionParams);
    } catch (err) {
      // Anything wrong with the pinned-version request (optional_items
      // unsupported, the pinned version itself rejected, etc.) — fall back
      // to the account's own default API version with a plain checkout
      // rather than failing outright.
      console.warn('Checkout session create failed on pinned API version, falling back:', err.message);
      const { optional_items, ...fallbackParams } = sessionParams;
      session = await stripeDefault.checkout.sessions.create(fallbackParams);
    }

    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('create-checkout-session error:', err);
    return res.status(500).json({ error: 'Unable to start checkout.' });
  }
};

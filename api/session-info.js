// Tells thank-you.html which guide(s) a paid session unlocks, so it can
// render the right download button(s) without exposing the actual file URLs.
const Stripe = require('stripe');
const { PRODUCTS } = require('../lib/products');

module.exports = async (req, res) => {
  const sessionId = req.query.session_id;

  if (!sessionId) {
    return res.status(400).json({ error: 'Missing session_id.' });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return res.status(200).json({ paid: false });
    }

    const productKey = (session.metadata && session.metadata.product) || 'skills';
    const product = PRODUCTS[productKey];
    const files = product && Array.isArray(product.includes) ? product.includes : [productKey];

    return res.status(200).json({
      paid: true,
      product: productKey,
      productName: product ? product.name : productKey,
      files: files.map(function (key) {
        return { key: key, name: PRODUCTS[key].name };
      }),
    });
  } catch (err) {
    console.error('session-info error:', err);
    return res.status(400).json({ error: 'Invalid session.' });
  }
};

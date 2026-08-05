// Tells thank-you.html which guide(s) a paid session unlocks — derived from
// the session's actual line items (base purchase + any cross-sell items
// added at checkout) — so it can render the right download button(s)
// without exposing the actual file URLs.
const Stripe = require('stripe');
const { PRODUCTS, resolveGrantedFiles } = require('../lib/products');

module.exports = async (req, res) => {
  const sessionId = req.query.session_id;

  if (!sessionId) {
    return res.status(400).json({ error: 'Missing session_id.' });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2025-03-31.basil' });

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    });

    if (session.payment_status !== 'paid') {
      return res.status(200).json({ paid: false });
    }

    const priceIds = session.line_items.data.map((item) => item.price && item.price.id).filter(Boolean);
    const fileKeys = resolveGrantedFiles(priceIds);

    return res.status(200).json({
      paid: true,
      files: fileKeys.map((key) => ({ key, name: PRODUCTS[key].name })),
    });
  } catch (err) {
    console.error('session-info error:', err);
    return res.status(400).json({ error: 'Invalid session.' });
  }
};

// Verifies the Stripe Checkout Session was actually paid, then redirects
// to the private PDF file for the requested guide. Access is granted based
// on the session's real line items (base purchase + any cross-sell items
// added at checkout), not just the product it was originally created for.
const Stripe = require('stripe');
const { PRODUCTS, resolveGrantedFiles } = require('../lib/products');

module.exports = async (req, res) => {
  const sessionId = req.query.session_id;
  const requestedFile = req.query.file;

  if (!sessionId) {
    return res.status(400).send('Missing session_id.');
  }

  const requestedProduct = PRODUCTS[requestedFile];
  if (!requestedFile || !requestedProduct || !requestedProduct.fileEnv) {
    return res.status(400).send('Missing or invalid file.');
  }

  const fileUrl = process.env[requestedProduct.fileEnv];
  if (!fileUrl) {
    return res.status(500).send('Download is not configured yet.');
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2025-03-31.basil' });

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    });

    if (session.payment_status !== 'paid') {
      return res.status(403).send('Payment not found or not completed.');
    }

    const priceIds = session.line_items.data.map((item) => item.price && item.price.id).filter(Boolean);
    const grantedFiles = resolveGrantedFiles(priceIds);

    if (!grantedFiles.includes(requestedFile)) {
      return res.status(403).send('This session does not include that guide.');
    }

    res.writeHead(302, { Location: fileUrl });
    return res.end();
  } catch (err) {
    console.error('download error:', err);
    return res.status(400).send('Invalid session.');
  }
};

// Verifies the Stripe Checkout Session was actually paid, then redirects
// to the private PDF file for the requested guide. This is what makes the
// download link safe to show/email — without a paid session (matching the
// requested file) it refuses the request.
const Stripe = require('stripe');
const { PRODUCTS } = require('../lib/products');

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

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return res.status(403).send('Payment not found or not completed.');
    }

    const purchasedProduct = (session.metadata && session.metadata.product) || 'skills';
    const purchasedEntry = PRODUCTS[purchasedProduct];
    const grantsAccess =
      purchasedProduct === requestedFile ||
      (purchasedEntry && Array.isArray(purchasedEntry.includes) && purchasedEntry.includes.includes(requestedFile));

    if (!grantsAccess) {
      return res.status(403).send('This session does not include that guide.');
    }

    res.writeHead(302, { Location: fileUrl });
    return res.end();
  } catch (err) {
    console.error('download error:', err);
    return res.status(400).send('Invalid session.');
  }
};

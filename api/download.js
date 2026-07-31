// Verifies the Stripe Checkout Session was actually paid, then redirects
// to the private PDF file. This is what makes the download link safe to
// show/email — without a paid session it refuses the request.
const Stripe = require('stripe');

module.exports = async (req, res) => {
  const sessionId = req.query.session_id;

  if (!sessionId) {
    return res.status(400).send('Missing session_id.');
  }

  if (!process.env.PDF_FILE_URL) {
    return res.status(500).send('Download is not configured yet.');
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return res.status(403).send('Payment not found or not completed.');
    }

    res.writeHead(302, { Location: process.env.PDF_FILE_URL });
    return res.end();
  } catch (err) {
    console.error('download error:', err);
    return res.status(400).send('Invalid session.');
  }
};

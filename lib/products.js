// Shared catalog for every purchasable guide + the bundle.
// priceEnv/fileEnv point at the Vercel env vars holding the real Stripe
// Price ID and the private PDF URL for that product — set once in the
// Vercel dashboard, never hardcoded here.
const PRODUCTS = {
  skills: {
    name: 'AI Skills Guide',
    priceEnv: 'STRIPE_PRICE_ID',
    fileEnv: 'PDF_FILE_URL',
  },
  hospitality: {
    name: 'AI For Hospitality',
    priceEnv: 'STRIPE_PRICE_ID_HOSPITALITY',
    fileEnv: 'PDF_FILE_URL_HOSPITALITY',
  },
  restaurants: {
    name: 'AI For Restaurants',
    priceEnv: 'STRIPE_PRICE_ID_RESTAURANTS',
    fileEnv: 'PDF_FILE_URL_RESTAURANTS',
  },
  // The bundle has its own Stripe price but no PDF of its own — a paid
  // bundle session unlocks the other three products' files instead.
  bundle: {
    name: 'Complete Bundle (3 Guides)',
    priceEnv: 'STRIPE_PRICE_ID_BUNDLE',
    includes: ['skills', 'hospitality', 'restaurants'],
  },
};

module.exports = { PRODUCTS };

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
  // Bundles have their own Stripe price but no PDF of their own — a paid
  // bundle session unlocks the included products' files instead.
  bundle: {
    name: 'Complete Bundle (3 Guides)',
    priceEnv: 'STRIPE_PRICE_ID_BUNDLE',
    includes: ['skills', 'hospitality', 'restaurants'],
  },
  bundleHospitality: {
    name: 'Skills + Hospitality Bundle',
    priceEnv: 'STRIPE_PRICE_ID_BUNDLE_HOSPITALITY',
    includes: ['skills', 'hospitality'],
  },
  bundleRestaurants: {
    name: 'Skills + Restaurants Bundle',
    priceEnv: 'STRIPE_PRICE_ID_BUNDLE_RESTAURANTS',
    includes: ['skills', 'restaurants'],
  },
};

// Maps actual Stripe Price IDs (read from env at call time) back to product
// keys, so a completed session's real line items — not just the metadata
// set when the session was created — decide what the buyer gets. This is
// what makes checkout cross-sells (optional_items) work correctly: if a
// buyer adds an extra guide at checkout, its price ID shows up as its own
// line item and is resolved here just like the main purchase.
function resolveGrantedFiles(priceIds) {
  const priceIdToKey = {};
  Object.keys(PRODUCTS).forEach((key) => {
    const priceId = process.env[PRODUCTS[key].priceEnv];
    if (priceId) priceIdToKey[priceId] = key;
  });

  const granted = new Set();
  priceIds.forEach((priceId) => {
    const key = priceIdToKey[priceId];
    if (!key) return;
    const product = PRODUCTS[key];
    if (product.includes) {
      product.includes.forEach((k) => granted.add(k));
    } else {
      granted.add(key);
    }
  });
  return Array.from(granted);
}

module.exports = { PRODUCTS, resolveGrantedFiles };

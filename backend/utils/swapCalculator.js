// Weighted scoring model used to estimate a listing's swap value and
// the fairness of a proposed swap between two listings.

const BRAND_TIERS = {
  premium: ['Zara', 'H&M', 'Levi\'s', 'Nike', 'Adidas', 'Tommy Hilfiger', 'Calvin Klein'],
  midrange: ['Uniqlo', 'Gap', 'Marks & Spencer', 'United Colors of Benetton'],
};

const CONDITION_WEIGHTS = {
  'New with tags': 1.0,
  'Like New': 0.85,
  'Gently Used': 0.65,
  'Well Worn': 0.4,
};

const CATEGORY_BASE = {
  Topwear: 400,
  Bottomwear: 500,
  Outerwear: 900,
  'Ethnic Wear': 800,
  Footwear: 700,
  Accessories: 300,
  Innerwear: 150,
  Other: 350,
};

function brandWeight(brand = '') {
  const normalized = brand.trim();
  if (BRAND_TIERS.premium.includes(normalized)) return 1.4;
  if (BRAND_TIERS.midrange.includes(normalized)) return 1.15;
  return 1.0;
}

function ageWeight(ageInMonths = 0) {
  if (ageInMonths <= 3) return 1.0;
  if (ageInMonths <= 12) return 0.85;
  if (ageInMonths <= 24) return 0.65;
  return 0.45;
}

/**
 * Estimate a swap score (a proxy currency for bartering) for a listing.
 * @param {Object} listing - clothing item fields
 * @returns {number} estimated swap score
 */
function calculateSwapScore(listing) {
  const base = CATEGORY_BASE[listing.clothingType] || CATEGORY_BASE.Other;
  const condition = CONDITION_WEIGHTS[listing.condition] || 0.6;
  const brand = brandWeight(listing.brand);
  const age = ageWeight(listing.ageInMonths);
  const popularity = 1 + Math.min((listing.views || 0) / 500, 0.3); // small popularity boost, capped

  const score = base * condition * brand * age * popularity;
  return Math.round(score);
}

/**
 * Compare two listings and produce a fairness percentage for a proposed swap.
 * 100% = perfectly balanced. Lower = more lopsided.
 */
function calculateFairness(listingA, listingB) {
  const scoreA = calculateSwapScore(listingA);
  const scoreB = calculateSwapScore(listingB);
  const diff = Math.abs(scoreA - scoreB);
  const avg = (scoreA + scoreB) / 2 || 1;
  const fairness = Math.max(0, Math.round(100 - (diff / avg) * 100));

  return {
    offeredScore: scoreA,
    requestedScore: scoreB,
    valueDifference: scoreA - scoreB,
    fairnessPercentage: fairness,
  };
}

module.exports = { calculateSwapScore, calculateFairness };

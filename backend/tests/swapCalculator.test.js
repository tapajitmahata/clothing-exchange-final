const { calculateSwapScore, calculateFairness } = require('../utils/swapCalculator');

describe('swapCalculator', () => {
  test('gives a higher score to premium brands than unbranded items', () => {
    const premium = calculateSwapScore({ clothingType: 'Topwear', condition: 'Like New', brand: 'Nike', ageInMonths: 2 });
    const unbranded = calculateSwapScore({ clothingType: 'Topwear', condition: 'Like New', brand: 'NoName', ageInMonths: 2 });
    expect(premium).toBeGreaterThan(unbranded);
  });

  test('gives a lower score to well-worn items than new-with-tags items', () => {
    const worn = calculateSwapScore({ clothingType: 'Outerwear', condition: 'Well Worn', brand: 'Zara', ageInMonths: 24 });
    const fresh = calculateSwapScore({ clothingType: 'Outerwear', condition: 'New with tags', brand: 'Zara', ageInMonths: 0 });
    expect(worn).toBeLessThan(fresh);
  });

  test('fairness is 100% for two identical listings', () => {
    const listing = { clothingType: 'Topwear', condition: 'Like New', brand: 'Uniqlo', ageInMonths: 3, views: 0 };
    const result = calculateFairness(listing, { ...listing });
    expect(result.fairnessPercentage).toBe(100);
    expect(result.valueDifference).toBe(0);
  });

  test('fairness drops as the value gap between two listings widens', () => {
    const cheap = { clothingType: 'Innerwear', condition: 'Well Worn', brand: 'NoName', ageInMonths: 24, views: 0 };
    const expensive = { clothingType: 'Outerwear', condition: 'New with tags', brand: 'Nike', ageInMonths: 0, views: 0 };
    const result = calculateFairness(cheap, expensive);
    expect(result.fairnessPercentage).toBeLessThan(100);
  });
});

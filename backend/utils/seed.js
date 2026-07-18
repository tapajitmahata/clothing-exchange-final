require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Listing = require('../models/Listing');
const { calculateSwapScore } = require('./swapCalculator');

const sampleUsers = [
  { name: 'Admin User', email: 'admin@clothingexchange.com', password: 'Admin@12345', role: 'admin', city: 'Bengaluru', state: 'Karnataka' },
  { name: 'Priya Sharma', email: 'priya.sharma@example.com', password: 'Password@123', city: 'Mumbai', state: 'Maharashtra', bio: 'Sustainable fashion enthusiast, love swapping ethnic wear.' },
  { name: 'Arjun Mehta', email: 'arjun.mehta@example.com', password: 'Password@123', city: 'Delhi', state: 'Delhi', bio: 'Streetwear collector, always looking for good denim.' },
  { name: 'Sneha Reddy', email: 'sneha.reddy@example.com', password: 'Password@123', city: 'Hyderabad', state: 'Telangana', bio: 'Minimalist wardrobe, swap over shop.' },
  { name: 'Rohan Kapoor', email: 'rohan.kapoor@example.com', password: 'Password@123', city: 'Pune', state: 'Maharashtra', bio: 'Formal wear and blazers, size L mostly.' },
];

const sampleListings = [
  { title: 'Levi\'s 511 Slim Fit Jeans', clothingType: 'Bottomwear', category: 'Men', brand: 'Levi\'s', gender: 'Male', size: 'M', color: 'Indigo Blue', material: 'Denim', condition: 'Gently Used', description: 'Classic slim fit jeans, barely worn, no fading.', ageInMonths: 6 },
  { title: 'Zara Floral Wrap Dress', clothingType: 'Ethnic Wear', category: 'Women', brand: 'Zara', gender: 'Female', size: 'S', color: 'Floral Print', material: 'Rayon', condition: 'Like New', description: 'Worn once for a wedding, dry cleaned.', ageInMonths: 3 },
  { title: 'Nike Air Zoom Running Shoes', clothingType: 'Footwear', category: 'Unisex', brand: 'Nike', gender: 'Unisex', size: 'L', color: 'Black/White', material: 'Mesh', condition: 'Gently Used', description: 'Great cushioning, some scuffing on toe.', ageInMonths: 10 },
  { title: 'H&M Oversized Wool Coat', clothingType: 'Outerwear', category: 'Women', brand: 'H&M', gender: 'Female', size: 'M', color: 'Camel', material: 'Wool Blend', condition: 'Like New', description: 'Perfect for winter, only worn a handful of times.', ageInMonths: 8 },
  { title: 'Uniqlo Crew Neck T-Shirt Pack', clothingType: 'Topwear', category: 'Men', brand: 'Uniqlo', gender: 'Male', size: 'L', color: 'Assorted', material: 'Cotton', condition: 'Gently Used', description: 'Set of 3 basic tees, still in good shape.', ageInMonths: 12 },
  { title: 'Fabindia Kurta Set', clothingType: 'Ethnic Wear', category: 'Men', brand: 'Fabindia', gender: 'Male', size: 'L', color: 'Off White', material: 'Cotton', condition: 'New with tags', description: 'Never worn, bought for a festival that got postponed.', ageInMonths: 1 },
  { title: 'Adidas Track Jacket', clothingType: 'Outerwear', category: 'Unisex', brand: 'Adidas', gender: 'Unisex', size: 'M', color: 'Navy', material: 'Polyester', condition: 'Well Worn', description: 'Everyday wear jacket, some pilling but fully functional.', ageInMonths: 24 },
  { title: 'Tommy Hilfiger Formal Shirt', clothingType: 'Topwear', category: 'Men', brand: 'Tommy Hilfiger', gender: 'Male', size: 'L', color: 'Light Blue', material: 'Cotton', condition: 'Like New', description: 'Worn twice to the office, perfect condition.', ageInMonths: 4 },
];

const indianCities = [
  { city: 'Mumbai', state: 'Maharashtra' },
  { city: 'Delhi', state: 'Delhi' },
  { city: 'Bengaluru', state: 'Karnataka' },
  { city: 'Hyderabad', state: 'Telangana' },
  { city: 'Pune', state: 'Maharashtra' },
];

async function seed() {
  await connectDB();

  console.log('Clearing existing users and listings...');
  await User.deleteMany({});
  await Listing.deleteMany({});

  console.log('Creating users...');
  const createdUsers = [];
  for (const u of sampleUsers) {
    const user = await User.create(u);
    createdUsers.push(user);
  }

  console.log('Creating listings...');
  const regularUsers = createdUsers.filter((u) => u.role === 'user');
  for (let i = 0; i < sampleListings.length; i++) {
    const owner = regularUsers[i % regularUsers.length];
    const loc = indianCities[i % indianCities.length];
    const listingData = sampleListings[i];
    const estimatedSwapValue = calculateSwapScore(listingData);

    await Listing.create({
      ...listingData,
      owner: owner._id,
      city: loc.city,
      state: loc.state,
      estimatedSwapValue,
      images: [],
    });
  }

  console.log('Seed complete.');
  console.log(`Users created: ${createdUsers.length}`);
  console.log(`Listings created: ${sampleListings.length}`);
  console.log('Admin login: admin@clothingexchange.com / Admin@12345');
  console.log('Sample user login: priya.sharma@example.com / Password@123');

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

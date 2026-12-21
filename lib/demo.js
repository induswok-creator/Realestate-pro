import { emptyProperty } from './property.js';

/** Sample inventory so a fresh install is immediately explorable. */
export function demoProperties() {
  const now = Date.now();
  const mk = (fields, i) => ({
    ...emptyProperty(),
    id: `demo_${i}`,
    createdAt: now - i * 86400000,
    updatedAt: now - i * 86400000,
    ...fields,
  });

  return [
    mk(
      {
        title: '2 BHK Sea-View Flat in Andheri West',
        propertyFor: 'sale',
        price: 28500000,
        location: 'Andheri West, Mumbai',
        type: 'Flat',
        bhk: 2,
        area: 1050,
        areaUnit: 'sqft',
        furnishing: 'Semi Furnished',
        floor: '7th Floor',
        facing: 'West Facing',
        status: 'Ready to Move',
        tags: ['Ready to Move', 'Family Preferred', 'Sea Facing'],
        amenities: ['Lift', 'Parking', 'Gym', '24x7 Security', 'Power Backup', 'Clubhouse'],
        contactPhone: '+919820012345',
        contactName: 'Rahul Estates',
        description:
          'Bright 2 BHK with an unobstructed sea view, modular kitchen and wooden flooring. Walking distance to Versova metro and Oberoi Mall. society has gym, clubhouse and 24x7 power backup. Great for families — ready to move in.',
        image: 'https://raw.githubusercontent.com/induswok-creator/Realestate-pro/b2ec191d84f080d47d87816ad4f998ae205a455b/public/demo/andheri-flat.jpg',
        source: '[21/12/26, 9:14 am] Rahul: New listing\n2 BHK sea view flat in Andheri West\n₹2.85 Cr | 1050 sqft | 7th floor\nSemi-furnished, lift, gym, covered parking\nReady to move, family preferred\nCall - 9820012345',
      },
      1
    ),
    mk(
      {
        title: 'Fully Furnished 1 BHK for Rent in Mira Road',
        propertyFor: 'rent',
        price: 22000,
        location: 'Mira Road, Mumbai',
        type: 'Flat',
        bhk: 1,
        area: 550,
        areaUnit: 'sqft',
        furnishing: 'Fully Furnished',
        floor: '3rd Floor',
        facing: 'East Facing',
        status: 'Ready to Move',
        tags: ['Ready to Move', 'Family Preferred'],
        amenities: ['Lift', 'Parking', '24x7 Security', 'Power Backup'],
        contactPhone: '+919867554433',
        contactName: 'Rahul Estates',
        description:
          'Compact and fully furnished 1 BHK, ideal for a small family or working professional. Comes with AC, fridge, bed, wardrobe and washing machine. Near Mira Road station, schools and grocery stores.',
        image: 'https://raw.githubusercontent.com/induswok-creator/Realestate-pro/b2ec191d84f080d47d87816ad4f998ae205a455b/public/demo/mira-road-rent.jpg',
        source: '1 BHK available for rent in Mira Road\nRent 22000 per month, fully furnished\n550 sqft, 3rd floor, East facing\nContact 9867554433',
      },
      2
    ),
    mk(
      {
        title: '3 BHK Independent Villa in Vasai East',
        propertyFor: 'sale',
        price: 16500000,
        location: 'Vasai East, Mumbai',
        type: 'Villa',
        bhk: 3,
        area: 1800,
        areaUnit: 'sqft',
        furnishing: 'Unfurnished',
        floor: 'Ground',
        age: '2 Years Old',
        facing: 'North Facing',
        status: 'Resale',
        tags: ['Resale', 'Family Preferred', 'Vastu'],
        amenities: ['Parking', 'Garden', '24x7 Security', 'Water Supply', 'Pet Friendly'],
        contactPhone: '+919004567890',
        contactName: 'Sunil Properties',
        description:
          'Spacious 3 BHK independent villa on a 1800 sqft plot with a private garden and covered parking for two cars. Vastu compliant, 2 years old, in a gated lane 10 minutes from Vasai Fort station.',
        image: 'https://raw.githubusercontent.com/induswok-creator/Realestate-pro/b2ec191d84f080d47d87816ad4f998ae205a455b/public/demo/vasai-villa.jpg',
        source: 'Independent villa resale in Vasai East\n3 BHK villa, 1800 sqft\n₹1.65 Cr, north facing, 2 years old\nGarden + covered parking, gated lane\nContact Sunil 9004567890',
      },
      3
    ),
    mk(
      {
        title: 'Corner Showroom for Sale in Bhayandar West',
        propertyFor: 'sale',
        price: 9500000,
        location: 'Bhayandar West, Mumbai',
        type: 'Shop',
        area: 320,
        areaUnit: 'sqft',
        furnishing: 'Unfurnished',
        floor: 'Ground',
        status: 'Ready to Move',
        tags: ['Ready to Move', 'Corner Property'],
        amenities: ['Parking', '24x7 Security'],
        contactPhone: '+919769887766',
        contactName: 'PropDesk Agent',
        description:
          'High-visibility corner showroom on the main road, opposite the bus stop. 320 sqft with big glass frontage — perfect for a pharmacy, salon or retail store. Ready to move, clean title.',
        image: 'https://raw.githubusercontent.com/induswok-creator/Realestate-pro/b2ec191d84f080d47d87816ad4f998ae205a455b/public/demo/bhayandar-shop.jpg',
        source: 'Corner showroom for sale in Bhayandar West\n320 sqft, ground floor, main road\n₹95 L, opposite bus stop, ready to move\nEnquire 9769887766',
      },
      4
    ),
  ];
}

export const SAMPLE_PASTE = `[21/12/26, 9:14 am] Rahul: New listing 🏠
2 BHK flat in Andheri West
₹2.85 Cr | 1050 sqft | 7th floor
Semi-furnished, lift, covered parking, gym
Ready to move, family preferred
Call - 9820012345

[21/12/26, 9:16 am] Rahul: 1 BHK available for rent in Mira Road
Rent 22000 per month, fully furnished
550 sqft, 3rd floor, East facing
Contact 9867554433

[21/12/26, 9:21 am] Sunil: Independent villa resale in Vasai East
3 BHK villa, 1800 sqft
₹1.65 Cr, north facing, 2 years old
Garden + covered parking, gated lane
Contact Sunil 9004567890`;

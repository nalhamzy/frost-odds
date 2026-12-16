// Crop timing table. Source: University of New Hampshire Cooperative Extension fact sheet
// "Growing Vegetables: When to Plant your Vegetable Garden", Karen Downing and Olivia Saunders, April 2016.
// https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet
// Read 2026-12-17 (web page and PDF). Do not change a number without re-reading the source.
//
//   indoor  [min, max] weeks from sowing indoors to transplant size ("Time from seed to transplant")
//   out     [from, to] weeks relative to the last frost date ("Safe to set out in garden"); negative = before.
//           "After last frost" is [0, 0].
//   how     'transplant' | 'direct' (sow outdoors) | 'either' (transplant, or sow outdoors once the soil is warm)
//   soil    for crops the source times by soil temperature instead of a frost date
//   cool    true for frost-tolerant crops that go out before the last frost

export const SOURCE = {
  name: 'University of New Hampshire Cooperative Extension, "Growing Vegetables: When to Plant your Vegetable Garden" (April 2016)',
  short: 'UNH Cooperative Extension (2016)',
  url: 'https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet',
  read: '2026-12-17',
};

export const CROPS = [
  // warm-season, started indoors
  { name: 'Tomato', indoor: [6, 8], out: [1, 2], how: 'transplant' },
  { name: 'Pepper', indoor: [8, 10], out: [2, 2], how: 'transplant' },
  { name: 'Eggplant', indoor: [8, 10], out: [2, 3], how: 'transplant' },
  { name: 'Basil', indoor: [6, 8], out: [2, 2], how: 'transplant' },
  { name: 'Celery', indoor: [10, 12], out: [0, 0], how: 'transplant' },
  { name: 'Cucumber', indoor: [3, 4], out: [1, 2], how: 'either', soil: 70 },
  { name: 'Summer squash and zucchini', indoor: [3, 4], out: [2, 2], how: 'either', soil: 70 },
  { name: 'Winter squash and pumpkin', indoor: [3, 4], out: [2, 2], how: 'either', soil: 70 },
  { name: 'Melon', indoor: [3, 4], out: [2, 2], how: 'transplant' },
  // cool-season, started indoors, set out before the last frost
  { name: 'Onion', indoor: [8, 10], out: [-4, -4], how: 'transplant', cool: true },
  { name: 'Leek', indoor: [8, 10], out: [-4, -4], how: 'transplant', cool: true },
  { name: 'Parsley', indoor: [9, 10], out: [-3, -2], how: 'transplant', cool: true },
  { name: 'Broccoli', indoor: [4, 6], out: [-4, -2], how: 'transplant', cool: true },
  { name: 'Brussels sprouts', indoor: [4, 6], out: [-4, -2], how: 'transplant', cool: true },
  { name: 'Cabbage', indoor: [4, 6], out: [-4, -4], how: 'transplant', cool: true },
  { name: 'Cauliflower', indoor: [4, 6], out: [-2, -2], how: 'transplant', cool: true },
  { name: 'Kale', indoor: [4, 6], out: [-4, -4], how: 'transplant', cool: true },
  { name: 'Kohlrabi', indoor: [4, 6], out: [-4, -4], how: 'transplant', cool: true },
  { name: 'Lettuce', indoor: [4, 5], out: [-4, -3], how: 'transplant', cool: true },
  { name: 'Spinach', indoor: [4, 6], out: [-6, -3], how: 'transplant', cool: true },
  { name: 'Swiss chard', indoor: [4, 6], out: [-2, -2], how: 'transplant', cool: true, note: 'or sow outdoors 4 weeks before the last frost' },
  // sown or planted outdoors
  { name: 'Radish', out: [-4, -2], how: 'direct', cool: true },
  { name: 'Turnip', out: [-4, -2], how: 'direct', cool: true },
  { name: 'Potato (seed potatoes)', out: [-2, -1], how: 'direct', cool: true },
  { name: 'Bean', out: [0, 0], how: 'direct' },
  { name: 'Parsnip', out: [0, 0], how: 'direct' },
  { name: 'Sweet potato (slips)', out: [1, 2], how: 'direct' },
  // timed by soil, not by the frost date
  { name: 'Pea', how: 'direct', cool: true, soilText: 'as soon as the soil thaws' },
  { name: 'Beet', how: 'direct', soilText: 'when the soil warms to 45°F' },
  { name: 'Carrot', how: 'direct', soilText: 'when the soil warms to 60°F' },
  { name: 'Sweet corn', how: 'direct', soilText: 'when the soil warms to 60°F' },
];

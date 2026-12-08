export const SEED_BRANDS: readonly string[] = [
  'Aether Audio',
  'Boreal Tech',
  'Cinder Works',
  'Kestrel Gear',
  'Solstice Living',
  'Vanguard Optics',
];

export const SEED_CATEGORIES: readonly string[] = [
  'Audio',
  'Computing',
  'Home Office',
  'Optics',
  'Outdoor Tech',
];

export interface SeedProductItem {
  name: string;
  brand: string;
  category: string;
  price: number;
  stock: number;
}

export const SEED_PRODUCTS: readonly SeedProductItem[] = [
  // Aether Audio (7 products)
  { name: 'Aether Pulse Studio Headphones', brand: 'Aether Audio', category: 'Audio', price: 249.99, stock: 34 },
  { name: 'Aether Drift Wireless Earbuds', brand: 'Aether Audio', category: 'Audio', price: 139.5, stock: 62 },
  { name: 'Aether Echo Portable Speaker', brand: 'Aether Audio', category: 'Audio', price: 89.0, stock: 48 },
  { name: 'Aether Loom USB Condenser Mic', brand: 'Aether Audio', category: 'Audio', price: 119.95, stock: 29 },
  { name: 'Aether Clarity Desk Soundbar', brand: 'Aether Audio', category: 'Home Office', price: 179.0, stock: 21 },
  { name: 'Aether Crest Field Recorder', brand: 'Aether Audio', category: 'Outdoor Tech', price: 299.0, stock: 14 },
  { name: 'Aether Wave DAC Amplifier', brand: 'Aether Audio', category: 'Audio', price: 199.5, stock: 18 },

  // Boreal Tech (7 products)
  { name: 'Boreal Slate Mechanical Keyboard', brand: 'Boreal Tech', category: 'Computing', price: 159.0, stock: 54 },
  { name: 'Boreal Glide Precision Mouse', brand: 'Boreal Tech', category: 'Computing', price: 79.99, stock: 85 },
  { name: 'Boreal Dock Thunderbolt Hub', brand: 'Boreal Tech', category: 'Computing', price: 229.0, stock: 27 },
  { name: 'Boreal Vault 2TB NVMe Drive', brand: 'Boreal Tech', category: 'Computing', price: 184.5, stock: 41 },
  { name: 'Boreal Arc 27-Inch 4K Monitor', brand: 'Boreal Tech', category: 'Home Office', price: 549.0, stock: 12 },
  { name: 'Boreal Beam Compact Projector', brand: 'Boreal Tech', category: 'Optics', price: 429.0, stock: 9 },
  { name: 'Boreal Frost Laptop Cooling Stand', brand: 'Boreal Tech', category: 'Home Office', price: 54.0, stock: 73 },

  // Cinder Works (7 products)
  { name: 'Cinder Forge Aluminum Laptop Riser', brand: 'Cinder Works', category: 'Home Office', price: 68.0, stock: 64 },
  { name: 'Cinder Ember LED Task Lamp', brand: 'Cinder Works', category: 'Home Office', price: 94.5, stock: 39 },
  { name: 'Cinder Grid Cable Management Tray', brand: 'Cinder Works', category: 'Home Office', price: 42.0, stock: 110 },
  { name: 'Cinder Core 140W GaN Charger', brand: 'Cinder Works', category: 'Computing', price: 89.99, stock: 57 },
  { name: 'Cinder Spark 25000mAh Power Bank', brand: 'Cinder Works', category: 'Outdoor Tech', price: 109.0, stock: 44 },
  { name: 'Cinder Frame Dual Monitor Arm', brand: 'Cinder Works', category: 'Home Office', price: 149.0, stock: 23 },
  { name: 'Cinder Mute Acoustic Desk Panel', brand: 'Cinder Works', category: 'Audio', price: 74.25, stock: 31 },

  // Kestrel Gear (7 products)
  { name: 'Kestrel Ridge Solar Charger 30W', brand: 'Kestrel Gear', category: 'Outdoor Tech', price: 129.0, stock: 26 },
  { name: 'Kestrel Beacon Trail Headlamp', brand: 'Kestrel Gear', category: 'Outdoor Tech', price: 64.95, stock: 78 },
  { name: 'Kestrel Atlas GPS Handheld', brand: 'Kestrel Gear', category: 'Outdoor Tech', price: 349.0, stock: 15 },
  { name: 'Kestrel Storm Rugged Speaker', brand: 'Kestrel Gear', category: 'Audio', price: 114.0, stock: 36 },
  { name: 'Kestrel Shield Weatherproof Case', brand: 'Kestrel Gear', category: 'Computing', price: 49.5, stock: 92 },
  { name: 'Kestrel Summit Weather Station', brand: 'Kestrel Gear', category: 'Outdoor Tech', price: 164.0, stock: 19 },
  { name: 'Kestrel Scout Monocular 10x42', brand: 'Kestrel Gear', category: 'Optics', price: 189.0, stock: 22 },

  // Solstice Living (6 products)
  { name: 'Solstice Drift Ergonomic Task Chair', brand: 'Solstice Living', category: 'Home Office', price: 489.0, stock: 11 },
  { name: 'Solstice Rise Standing Desk Mat', brand: 'Solstice Living', category: 'Home Office', price: 59.0, stock: 68 },
  { name: 'Solstice Aura Smart Desk Clock', brand: 'Solstice Living', category: 'Home Office', price: 45.5, stock: 81 },
  { name: 'Solstice Breeze Quiet Air Purifier', brand: 'Solstice Living', category: 'Home Office', price: 219.0, stock: 17 },
  { name: 'Solstice Meadow Solar Lantern', brand: 'Solstice Living', category: 'Outdoor Tech', price: 38.99, stock: 95 },
  { name: 'Solstice Haven Felt Desk Pad', brand: 'Solstice Living', category: 'Home Office', price: 32.0, stock: 124 },

  // Vanguard Optics (6 products)
  { name: 'Vanguard Horizon 4K Webcam', brand: 'Vanguard Optics', category: 'Optics', price: 169.0, stock: 46 },
  { name: 'Vanguard Prime 35mm Cinema Lens', brand: 'Vanguard Optics', category: 'Optics', price: 649.0, stock: 8 },
  { name: 'Vanguard Prism Field Binoculars', brand: 'Vanguard Optics', category: 'Optics', price: 279.0, stock: 16 },
  { name: 'Vanguard Halo Ring Light Kit', brand: 'Vanguard Optics', category: 'Optics', price: 84.5, stock: 52 },
  { name: 'Vanguard Focus Carbon Tripod', brand: 'Vanguard Optics', category: 'Outdoor Tech', price: 215.0, stock: 20 },
  { name: 'Vanguard Studio Capture Card 4K', brand: 'Vanguard Optics', category: 'Computing', price: 194.0, stock: 28 },
];

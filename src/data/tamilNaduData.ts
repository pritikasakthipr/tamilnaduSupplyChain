import {InventoryRecord, ProductCategory, TamilNaduDistrict} from '../types/supplyChain';

export const SIMULATION_REFERENCE_DATE = '2026-12-02';

export const TAMIL_NADU_DISTRICTS: TamilNaduDistrict[] = [
  {id: 'chennai', name: 'Chennai', region: 'Northern Coastal', lat: 13.0827, lng: 80.2707},
  {id: 'coimbatore', name: 'Coimbatore', region: 'Western Industrial', lat: 11.0168, lng: 76.9558},
  {id: 'madurai', name: 'Madurai', region: 'Southern', lat: 9.9252, lng: 78.1198},
  {id: 'tiruchirappalli', name: 'Tiruchirappalli', region: 'Central', lat: 10.7905, lng: 78.7047},
  {id: 'salem', name: 'Salem', region: 'Western Industrial', lat: 11.6643, lng: 78.1460},
  {id: 'erode', name: 'Erode', region: 'Western Industrial', lat: 11.3410, lng: 77.7172},
  {id: 'thanjavur', name: 'Thanjavur', region: 'Cauvery Delta', lat: 10.7870, lng: 79.1378},
  {id: 'tirunelveli', name: 'Tirunelveli', region: 'Southern', lat: 8.7139, lng: 77.7567},
  {id: 'dindigul', name: 'Dindigul', region: 'Central', lat: 10.3673, lng: 77.9803},
  {id: 'vellore', name: 'Vellore', region: 'Northern Interior', lat: 12.9165, lng: 79.1325},
  {id: 'thoothukudi', name: 'Thoothukudi', region: 'Southern', lat: 8.7642, lng: 78.1348},
  {id: 'tiruppur', name: 'Tiruppur', region: 'Western Industrial', lat: 11.1085, lng: 77.3411},
  {id: 'cuddalore', name: 'Cuddalore', region: 'Cauvery Delta', lat: 11.7480, lng: 79.7714},
  {id: 'villupuram', name: 'Villupuram', region: 'Northern Coastal', lat: 11.9401, lng: 79.4861},
  {id: 'krishnagiri', name: 'Krishnagiri', region: 'Northern Interior', lat: 12.5186, lng: 78.2137},
];

// Geographically faithful Tamil Nadu state boundary coordinates [lat, lng]
// Covers exclusively Tamil Nadu, India (no neighboring states or international borders)
export const TAMIL_NADU_BOUNDARY_COORDS: Array<[number, number]> = [
  [13.46, 80.31], // Pulicat northern coast
  [13.10, 80.29], // Chennai coast
  [12.62, 80.19], // Mahabalipuram
  [12.18, 79.94], // Marakkanam
  [11.75, 79.79], // Cuddalore coast
  [11.43, 79.80], // Pichavaram
  [10.95, 79.85], // Karaikal / Nagapattinam
  [10.28, 79.86], // Point Calimere
  [10.33, 79.40], // Palk Bay north
  [9.92, 79.16],  // Mimisal
  [9.55, 78.93],  // Devipattinam
  [9.29, 79.29],  // Rameswaram tip
  [9.24, 79.11],  // Mandapam south
  [8.95, 78.32],  // Vembar
  [8.75, 78.17],  // Thoothukudi port
  [8.48, 78.13],  // Tiruchendur
  [8.18, 77.82],  // Koodankulam
  [8.08, 77.55],  // Kanyakumari southern tip
  [8.25, 77.22],  // Colachel / west Kanyakumari
  [8.46, 77.19],  // Western Ghats south
  [8.95, 77.21],  // Tenkasi / Shencottah pass
  [9.45, 77.45],  // Srivilliputhur hills
  [9.72, 77.26],  // Cumbum valley
  [10.12, 77.24], // Bodinayakkanur
  [10.32, 76.95], // Valparai / Anamalai
  [10.65, 76.85], // Pollachi / Palakkad gap
  [10.96, 76.80], // Coimbatore west
  [11.38, 76.48], // Coonoor / Nilgiris south
  [11.52, 76.27], // Gudalur western notch
  [11.68, 76.48], // Mudumalai north
  [11.75, 77.12], // Sathyamangalam north
  [12.02, 77.65], // Mettur / Cauvery entry
  [12.38, 77.78], // Hosur south
  [12.74, 77.82], // Hosur north
  [12.78, 78.48], // Krishnagiri / Vaniyambadi
  [12.98, 78.88], // Gudiyatham
  [13.18, 79.35], // Chittoor border / Pallikonda
  [13.20, 79.68], // Tiruttani
  [13.49, 80.07], // Gummidipoondi
];

export const PRODUCT_CATALOG_BY_CATEGORY: Record<
  ProductCategory,
  Array<{name: string; defaultUnit: InventoryRecord['unit']; defaultRate: number; perishableDays: number | null}>
> = {
  'Agricultural Products': [
    {name: 'Samba Rice', defaultUnit: 'MT', defaultRate: 18, perishableDays: 180},
    {name: 'Erode Turmeric', defaultUnit: 'MT', defaultRate: 22, perishableDays: 240},
    {name: 'Fresh Mangoes', defaultUnit: 'MT', defaultRate: 30, perishableDays: 4},
    {name: 'Bananas (Nendran & Robusta)', defaultUnit: 'MT', defaultRate: 26, perishableDays: 5},
    {name: 'Groundnut Kernels', defaultUnit: 'MT', defaultRate: 20, perishableDays: 120},
  ],
  'Manufactured Products': [
    {name: 'Cotton Yarn', defaultUnit: 'MT', defaultRate: 24, perishableDays: null},
    {name: 'Agricultural Pump Sets', defaultUnit: 'Units', defaultRate: 12, perishableDays: null},
    {name: 'Handloom Textiles', defaultUnit: 'Cartons', defaultRate: 15, perishableDays: null},
    {name: 'Drip Irrigation Pipes', defaultUnit: 'Units', defaultRate: 14, perishableDays: null},
  ],
  'Essential Commodities': [
    {name: 'Iodized Salt', defaultUnit: 'MT', defaultRate: 14, perishableDays: 365},
    {name: 'Refined Cooking Oil', defaultUnit: 'KL', defaultRate: 28, perishableDays: 90},
    {name: 'Chilled Dairy Milk', defaultUnit: 'KL', defaultRate: 38, perishableDays: 1},
    {name: 'Toor Dal', defaultUnit: 'MT', defaultRate: 20, perishableDays: 150},
  ],
};

// Strictly simulated demonstration dataset covering all 15 Tamil Nadu districts
export const INITIAL_SIMULATED_RECORDS: InventoryRecord[] = [
  // 1. Samba Rice (Agricultural) - Cauvery Delta surplus supplying Chennai, Coimbatore, Madurai, Tirunelveli
  {
    id: 'sim-rice-thanjavur',
    districtId: 'thanjavur',
    districtName: 'Thanjavur',
    category: 'Agricultural Products',
    productName: 'Samba Rice',
    availableSupply: 460,
    requiredDemand: 140,
    unit: 'MT',
    expiryDate: '2027-04-15',
    transportRatePerUnitPer100Km: 18,
  },
  {
    id: 'sim-rice-cuddalore',
    districtId: 'cuddalore',
    districtName: 'Cuddalore',
    category: 'Agricultural Products',
    productName: 'Samba Rice',
    availableSupply: 290,
    requiredDemand: 110,
    unit: 'MT',
    expiryDate: '2027-04-10',
    transportRatePerUnitPer100Km: 17,
  },
  {
    id: 'sim-rice-villupuram',
    districtId: 'villupuram',
    districtName: 'Villupuram',
    category: 'Agricultural Products',
    productName: 'Samba Rice',
    availableSupply: 240,
    requiredDemand: 100,
    unit: 'MT',
    expiryDate: '2027-03-28',
    transportRatePerUnitPer100Km: 16,
  },
  {
    id: 'sim-rice-trichy',
    districtId: 'tiruchirappalli',
    districtName: 'Tiruchirappalli',
    category: 'Agricultural Products',
    productName: 'Samba Rice',
    availableSupply: 220,
    requiredDemand: 160,
    unit: 'MT',
    expiryDate: '2027-05-01',
    transportRatePerUnitPer100Km: 18,
  },
  {
    id: 'sim-rice-chennai',
    districtId: 'chennai',
    districtName: 'Chennai',
    category: 'Agricultural Products',
    productName: 'Samba Rice',
    availableSupply: 60,
    requiredDemand: 420,
    unit: 'MT',
    expiryDate: '2027-03-20',
    transportRatePerUnitPer100Km: 19,
  },
  {
    id: 'sim-rice-coimbatore',
    districtId: 'coimbatore',
    districtName: 'Coimbatore',
    category: 'Agricultural Products',
    productName: 'Samba Rice',
    availableSupply: 90,
    requiredDemand: 280,
    unit: 'MT',
    expiryDate: '2027-04-01',
    transportRatePerUnitPer100Km: 19,
  },
  {
    id: 'sim-rice-madurai',
    districtId: 'madurai',
    districtName: 'Madurai',
    category: 'Agricultural Products',
    productName: 'Samba Rice',
    availableSupply: 110,
    requiredDemand: 240,
    unit: 'MT',
    expiryDate: '2027-04-05',
    transportRatePerUnitPer100Km: 18,
  },

  // 2. Fresh Mangoes (Perishable Agricultural) - Krishnagiri & Dindigul surplus with short shelf life
  {
    id: 'sim-mango-krishnagiri',
    districtId: 'krishnagiri',
    districtName: 'Krishnagiri',
    category: 'Agricultural Products',
    productName: 'Fresh Mangoes',
    availableSupply: 190,
    requiredDemand: 55,
    unit: 'MT',
    expiryDate: '2026-12-06',
    transportRatePerUnitPer100Km: 28,
  },
  {
    id: 'sim-mango-dindigul',
    districtId: 'dindigul',
    districtName: 'Dindigul',
    category: 'Agricultural Products',
    productName: 'Fresh Mangoes',
    availableSupply: 130,
    requiredDemand: 45,
    unit: 'MT',
    expiryDate: '2026-12-05',
    transportRatePerUnitPer100Km: 29,
  },
  {
    id: 'sim-mango-chennai',
    districtId: 'chennai',
    districtName: 'Chennai',
    category: 'Agricultural Products',
    productName: 'Fresh Mangoes',
    availableSupply: 20,
    requiredDemand: 140,
    unit: 'MT',
    expiryDate: '2026-12-06',
    transportRatePerUnitPer100Km: 30,
  },
  {
    id: 'sim-mango-tirunelveli',
    districtId: 'tirunelveli',
    districtName: 'Tirunelveli',
    category: 'Agricultural Products',
    productName: 'Fresh Mangoes',
    availableSupply: 15,
    requiredDemand: 85,
    unit: 'MT',
    expiryDate: '2026-12-05',
    transportRatePerUnitPer100Km: 30,
  },

  // 3. Erode Turmeric (Agricultural)
  {
    id: 'sim-turmeric-erode',
    districtId: 'erode',
    districtName: 'Erode',
    category: 'Agricultural Products',
    productName: 'Erode Turmeric',
    availableSupply: 165,
    requiredDemand: 40,
    unit: 'MT',
    expiryDate: '2027-08-10',
    transportRatePerUnitPer100Km: 22,
  },
  {
    id: 'sim-turmeric-vellore',
    districtId: 'vellore',
    districtName: 'Vellore',
    category: 'Agricultural Products',
    productName: 'Erode Turmeric',
    availableSupply: 20,
    requiredDemand: 75,
    unit: 'MT',
    expiryDate: '2027-07-01',
    transportRatePerUnitPer100Km: 22,
  },
  {
    id: 'sim-turmeric-madurai',
    districtId: 'madurai',
    districtName: 'Madurai',
    category: 'Agricultural Products',
    productName: 'Erode Turmeric',
    availableSupply: 25,
    requiredDemand: 80,
    unit: 'MT',
    expiryDate: '2027-07-15',
    transportRatePerUnitPer100Km: 22,
  },

  // 4. Cotton Yarn (Manufactured) - Tiruppur & Coimbatore textile cluster
  {
    id: 'sim-yarn-tiruppur',
    districtId: 'tiruppur',
    districtName: 'Tiruppur',
    category: 'Manufactured Products',
    productName: 'Cotton Yarn',
    availableSupply: 310,
    requiredDemand: 120,
    unit: 'MT',
    expiryDate: '',
    transportRatePerUnitPer100Km: 24,
  },
  {
    id: 'sim-yarn-coimbatore',
    districtId: 'coimbatore',
    districtName: 'Coimbatore',
    category: 'Manufactured Products',
    productName: 'Cotton Yarn',
    availableSupply: 240,
    requiredDemand: 130,
    unit: 'MT',
    expiryDate: '',
    transportRatePerUnitPer100Km: 24,
  },
  {
    id: 'sim-yarn-salem',
    districtId: 'salem',
    districtName: 'Salem',
    category: 'Manufactured Products',
    productName: 'Cotton Yarn',
    availableSupply: 65,
    requiredDemand: 185,
    unit: 'MT',
    expiryDate: '',
    transportRatePerUnitPer100Km: 24,
  },
  {
    id: 'sim-yarn-madurai',
    districtId: 'madurai',
    districtName: 'Madurai',
    category: 'Manufactured Products',
    productName: 'Cotton Yarn',
    availableSupply: 40,
    requiredDemand: 150,
    unit: 'MT',
    expiryDate: '',
    transportRatePerUnitPer100Km: 24,
  },

  // 5. Agricultural Pump Sets (Manufactured) - Coimbatore surplus to delta & northern farm belts
  {
    id: 'sim-pumps-coimbatore',
    districtId: 'coimbatore',
    districtName: 'Coimbatore',
    category: 'Manufactured Products',
    productName: 'Agricultural Pump Sets',
    availableSupply: 420,
    requiredDemand: 90,
    unit: 'Units',
    expiryDate: '',
    transportRatePerUnitPer100Km: 12,
  },
  {
    id: 'sim-pumps-thanjavur',
    districtId: 'thanjavur',
    districtName: 'Thanjavur',
    category: 'Manufactured Products',
    productName: 'Agricultural Pump Sets',
    availableSupply: 30,
    requiredDemand: 150,
    unit: 'Units',
    expiryDate: '',
    transportRatePerUnitPer100Km: 12,
  },
  {
    id: 'sim-pumps-villupuram',
    districtId: 'villupuram',
    districtName: 'Villupuram',
    category: 'Manufactured Products',
    productName: 'Agricultural Pump Sets',
    availableSupply: 25,
    requiredDemand: 120,
    unit: 'Units',
    expiryDate: '',
    transportRatePerUnitPer100Km: 12,
  },
  {
    id: 'sim-pumps-tirunelveli',
    districtId: 'tirunelveli',
    districtName: 'Tirunelveli',
    category: 'Manufactured Products',
    productName: 'Agricultural Pump Sets',
    availableSupply: 20,
    requiredDemand: 110,
    unit: 'Units',
    expiryDate: '',
    transportRatePerUnitPer100Km: 12,
  },

  // 6. Iodized Salt (Essential Commodity) - Thoothukudi coastal salt pans (intentionally leaves partial regional unmet shortage)
  {
    id: 'sim-salt-thoothukudi',
    districtId: 'thoothukudi',
    districtName: 'Thoothukudi',
    category: 'Essential Commodities',
    productName: 'Iodized Salt',
    availableSupply: 360,
    requiredDemand: 60,
    unit: 'MT',
    expiryDate: '2027-12-01',
    transportRatePerUnitPer100Km: 14,
  },
  {
    id: 'sim-salt-chennai',
    districtId: 'chennai',
    districtName: 'Chennai',
    category: 'Essential Commodities',
    productName: 'Iodized Salt',
    availableSupply: 35,
    requiredDemand: 195,
    unit: 'MT',
    expiryDate: '2027-11-15',
    transportRatePerUnitPer100Km: 15,
  },
  {
    id: 'sim-salt-salem',
    districtId: 'salem',
    districtName: 'Salem',
    category: 'Essential Commodities',
    productName: 'Iodized Salt',
    availableSupply: 20,
    requiredDemand: 130,
    unit: 'MT',
    expiryDate: '2027-10-30',
    transportRatePerUnitPer100Km: 14,
  },
  {
    id: 'sim-salt-vellore',
    districtId: 'vellore',
    districtName: 'Vellore',
    category: 'Essential Commodities',
    productName: 'Iodized Salt',
    availableSupply: 15,
    requiredDemand: 115,
    unit: 'MT',
    expiryDate: '2027-10-30',
    transportRatePerUnitPer100Km: 14,
  },

  // 7. Chilled Dairy Milk (Essential Commodity with tight 24-hour shelf life constraint)
  {
    id: 'sim-milk-vellore',
    districtId: 'vellore',
    districtName: 'Vellore',
    category: 'Essential Commodities',
    productName: 'Chilled Dairy Milk',
    availableSupply: 185,
    requiredDemand: 75,
    unit: 'KL',
    expiryDate: '2026-12-03',
    transportRatePerUnitPer100Km: 36,
  },
  {
    id: 'sim-milk-erode',
    districtId: 'erode',
    districtName: 'Erode',
    category: 'Essential Commodities',
    productName: 'Chilled Dairy Milk',
    availableSupply: 165,
    requiredDemand: 65,
    unit: 'KL',
    expiryDate: '2026-12-03',
    transportRatePerUnitPer100Km: 35,
  },
  {
    id: 'sim-milk-chennai',
    districtId: 'chennai',
    districtName: 'Chennai',
    category: 'Essential Commodities',
    productName: 'Chilled Dairy Milk',
    availableSupply: 45,
    requiredDemand: 200,
    unit: 'KL',
    expiryDate: '2026-12-03',
    transportRatePerUnitPer100Km: 38,
  },
  {
    id: 'sim-milk-trichy',
    districtId: 'tiruchirappalli',
    districtName: 'Tiruchirappalli',
    category: 'Essential Commodities',
    productName: 'Chilled Dairy Milk',
    availableSupply: 40,
    requiredDemand: 95,
    unit: 'KL',
    expiryDate: '2026-12-03',
    transportRatePerUnitPer100Km: 36,
  },

  // 8. Refined Cooking Oil (Essential Commodity)
  {
    id: 'sim-oil-thoothukudi',
    districtId: 'thoothukudi',
    districtName: 'Thoothukudi',
    category: 'Essential Commodities',
    productName: 'Refined Cooking Oil',
    availableSupply: 180,
    requiredDemand: 55,
    unit: 'KL',
    expiryDate: '2027-03-10',
    transportRatePerUnitPer100Km: 26,
  },
  {
    id: 'sim-oil-cuddalore',
    districtId: 'cuddalore',
    districtName: 'Cuddalore',
    category: 'Essential Commodities',
    productName: 'Refined Cooking Oil',
    availableSupply: 140,
    requiredDemand: 50,
    unit: 'KL',
    expiryDate: '2027-03-18',
    transportRatePerUnitPer100Km: 25,
  },
  {
    id: 'sim-oil-salem',
    districtId: 'salem',
    districtName: 'Salem',
    category: 'Essential Commodities',
    productName: 'Refined Cooking Oil',
    availableSupply: 35,
    requiredDemand: 130,
    unit: 'KL',
    expiryDate: '2027-02-28',
    transportRatePerUnitPer100Km: 26,
  },
  {
    id: 'sim-oil-krishnagiri',
    districtId: 'krishnagiri',
    districtName: 'Krishnagiri',
    category: 'Essential Commodities',
    productName: 'Refined Cooking Oil',
    availableSupply: 30,
    requiredDemand: 105,
    unit: 'KL',
    expiryDate: '2027-02-20',
    transportRatePerUnitPer100Km: 26,
  },
];

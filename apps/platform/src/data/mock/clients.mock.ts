export interface Client {
  id: string;
  name: string;
  region: string;
  status: "active" | "inactive";
  branchCount: number;
  macMiniCount: number;
  cameraCount: number;
  onlinePercent: number;
  lastSeen: string;
  logo?: string;
  industry: string;
  subscriptionPlan: "starter" | "professional" | "enterprise";
  coordinates: { lat: number; lng: number };
  contactEmail: string;
  contractStartDate: string;
}

const names = [
  "ArmorBuild Construction", "SteelForge Industries", "ChemPro Solutions", "PetroShield Refinery", "MineCore Operations",
  "AutoAssembly Systems", "PharmaSafe Labs", "PortLogix Terminals", "PowerGrid Utilities", "FoodGuard Processing",
  "WarehouseX Logistics", "SafeSteel Mills", "HazChem Industrial", "DrillRight Energy", "QuarryMax Mining",
  "WeldTech Manufacturing", "CleanRoom Pharma", "ColdChain Logistics", "CivicBuild Infrastructure", "MetalWorks Foundry",
];

const regions = ["North America", "Europe", "Asia Pacific", "Middle East", "South America"];

const industries = [
  "Construction", "Manufacturing", "Chemical Processing", "Oil & Gas", "Mining",
  "Automotive Manufacturing", "Pharmaceutical", "Port & Logistics", "Utilities & Energy", "Food Processing",
  "Warehousing", "Steel Manufacturing", "Chemical Processing", "Oil & Gas", "Mining",
  "Manufacturing", "Pharmaceutical", "Cold Storage & Logistics", "Civil Construction", "Foundry & Metals",
];

const plans: Client["subscriptionPlan"][] = [
  "enterprise", "enterprise", "professional", "enterprise", "professional",
  "starter", "enterprise", "professional", "enterprise", "professional",
  "professional", "starter", "enterprise", "professional", "enterprise",
  "professional", "starter", "starter", "professional", "enterprise",
];

const hqCoordinates: { lat: number; lng: number }[] = [
  { lat: 40.7128, lng: -74.0060 },   // New York
  { lat: 51.4500, lng: -2.5833 },    // Bristol (steel)
  { lat: 31.2304, lng: 121.4737 },   // Shanghai
  { lat: 26.4207, lng: 50.0888 },    // Dammam (refinery hub)
  { lat: -26.3054, lng: 27.8966 },   // Johannesburg (mining)
  { lat: 43.6532, lng: -79.3832 },   // Toronto
  { lat: 48.1351, lng: 11.5820 },    // Munich
  { lat: 1.2899, lng: 103.8508 },    // Singapore Port
  { lat: 24.7136, lng: 46.6753 },    // Riyadh
  { lat: -23.5505, lng: -46.6333 },  // Sao Paulo
  { lat: 41.8781, lng: -87.6298 },   // Chicago
  { lat: 52.5200, lng: 13.4050 },    // Berlin
  { lat: 22.5726, lng: 88.3639 },    // Kolkata
  { lat: 29.3759, lng: 47.9774 },    // Kuwait City
  { lat: -34.9285, lng: 138.6007 },  // Adelaide (mining)
  { lat: 45.4215, lng: -75.6919 },   // Ottawa
  { lat: 47.3769, lng: 8.5417 },     // Zurich
  { lat: 13.0827, lng: 80.2707 },    // Chennai
  { lat: 25.2048, lng: 55.2708 },    // Dubai
  { lat: -19.9167, lng: -43.9345 },  // Belo Horizonte (metals)
];

export const mockClients: Client[] = names.map((name, i) => ({
  id: `client-${i + 1}`,
  name,
  region: regions[i % regions.length],
  status: i < 17 ? "active" : "inactive",
  branchCount: 30 + Math.floor(Math.random() * 70),
  macMiniCount: 60 + Math.floor(Math.random() * 140),
  cameraCount: 960 + Math.floor(Math.random() * 2240),
  onlinePercent: 85 + Math.floor(Math.random() * 15),
  lastSeen: new Date(Date.now() - Math.floor(Math.random() * 3600000)).toISOString(),
  industry: industries[i],
  subscriptionPlan: plans[i],
  coordinates: hqCoordinates[i],
  contactEmail: `safety@${name.toLowerCase().replace(/\s+/g, "")}.com`,
  contractStartDate: new Date(2023, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28)).toISOString(),
}));

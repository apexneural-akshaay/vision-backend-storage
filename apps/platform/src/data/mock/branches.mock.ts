export interface Branch {
  id: string;
  clientId: string;
  name: string;
  city: string;
  status: "online" | "offline" | "degraded";
  macMiniCount: number;
  cameraCount: number;
  activeCameras: number;
  lastHeartbeat: string;
  coordinates: { lat: number; lng: number };
}

const facilityTypes = [
  "Plant A", "Plant B", "Factory 1", "Factory 2",
  "Site North", "Site South", "Unit 1", "Unit 2",
  "Refinery Block A", "Shaft 3", "Warehouse Hub", "Assembly Bay",
  "Processing Unit", "Terminal Gate", "Yard East", "Yard West",
];

const cities = [
  "Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Pune", "Kolkata", "Ahmedabad",
  "New York", "London", "Tokyo", "Dubai", "Singapore", "Sydney", "Toronto", "Berlin",
];

const cityCoordinates: Record<string, { lat: number; lng: number }> = {
  Mumbai:    { lat: 19.0760, lng: 72.8777 },
  Delhi:     { lat: 28.6139, lng: 77.2090 },
  Bangalore: { lat: 12.9716, lng: 77.5946 },
  Chennai:   { lat: 13.0827, lng: 80.2707 },
  Hyderabad: { lat: 17.3850, lng: 78.4867 },
  Pune:      { lat: 18.5204, lng: 73.8567 },
  Kolkata:   { lat: 22.5726, lng: 88.3639 },
  Ahmedabad: { lat: 23.0225, lng: 72.5714 },
  "New York":{ lat: 40.7128, lng: -74.0060 },
  London:    { lat: 51.5074, lng: -0.1278 },
  Tokyo:     { lat: 35.6762, lng: 139.6503 },
  Dubai:     { lat: 25.2048, lng: 55.2708 },
  Singapore: { lat: 1.3521, lng: 103.8198 },
  Sydney:    { lat: -33.8688, lng: 151.2093 },
  Toronto:   { lat: 43.6532, lng: -79.3832 },
  Berlin:    { lat: 52.5200, lng: 13.4050 },
};

export function generateBranches(clientId: string, count: number): Branch[] {
  return Array.from({ length: count }, (_, i) => {
    const city = cities[i % cities.length];
    const facility = facilityTypes[i % facilityTypes.length];
    const base = cityCoordinates[city];
    return {
      id: `branch-${clientId}-${i + 1}`,
      clientId,
      name: `${city} – ${facility}`,
      city,
      status: (["online", "online", "online", "online", "degraded", "offline"] as const)[Math.floor(Math.random() * 6)],
      macMiniCount: 2,
      cameraCount: 32,
      activeCameras: 26 + Math.floor(Math.random() * 6),
      lastHeartbeat: new Date(Date.now() - Math.floor(Math.random() * 300000)).toISOString(),
      coordinates: {
        lat: base.lat + (Math.random() - 0.5) * 0.05,
        lng: base.lng + (Math.random() - 0.5) * 0.05,
      },
    };
  });
}

export const mockBranches: Branch[] = Array.from({ length: 20 }, (_, i) =>
  generateBranches(`client-${i + 1}`, 8),
).flat();

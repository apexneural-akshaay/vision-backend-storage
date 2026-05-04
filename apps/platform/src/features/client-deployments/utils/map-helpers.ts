import L from "leaflet";

export function createClientMarkerIcon(status: "active" | "inactive"): L.DivIcon {
  const color = status === "active" ? "#22c55e" : "#6b7280";
  return L.divIcon({
    className: "",
    html: `<div style="width:24px;height:24px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14],
  });
}

export function createBranchMarkerIcon(status: "online" | "offline" | "degraded"): L.DivIcon {
  const colors: Record<string, string> = {
    online: "#22c55e",
    degraded: "#f59e0b",
    offline: "#ef4444",
  };
  const color = colors[status] ?? "#6b7280";
  return L.divIcon({
    className: "",
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -10],
  });
}

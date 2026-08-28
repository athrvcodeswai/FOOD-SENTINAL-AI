"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";

// Custom hook to inject the heat layer into react-leaflet
function HeatmapLayer({ points }: { points: [number, number, number][] }) {
  const map = useMap();
  
  useEffect(() => {
    if (!map || points.length === 0) return;
    
    const heat = (L as any).heatLayer(points, {
      radius: 25,
      blur: 15,
      maxZoom: 10,
      gradient: { 0.4: 'blue', 0.6: 'cyan', 0.8: 'yellow', 1.0: 'red' }
    }).addTo(map);
    
    return () => {
      map.removeLayer(heat);
    };
  }, [map, points]);
  
  return null;
}

export default function MapComponent({ complaints }: { complaints: any[] }) {
  // Filter valid coordinates and assign heat weight based on severity
  const points = complaints
    .filter((c) => c.lat && c.lng)
    .map((c) => {
      let intensity = 0.3;
      if (c.severity === "Critical") intensity = 1.0;
      else if (c.severity === "High") intensity = 0.8;
      else if (c.severity === "Medium") intensity = 0.5;
      
      return [c.lat, c.lng, intensity] as [number, number, number];
    });

  // Default center (use the latest complaint's location, or a default fallback)
  const defaultCenter: [number, number] = points.length > 0 
    ? [points[0][0], points[0][1]] 
    : [18.8154, 73.3444]; // Fallback coordinates

  return (
    <div className="h-[350px] w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative z-0">
      <MapContainer center={defaultCenter} zoom={7} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.length > 0 && <HeatmapLayer points={points} />}
      </MapContainer>
    </div>
  );
}
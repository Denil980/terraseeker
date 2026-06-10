'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Pin {
  id: string;
  name: string;
  category: string;
  country: string;
  city: string;
  rating: number;
  latitude: number;
  longitude: number;
  imageUrl: string;
  description: string;
  status?: 'visited' | 'planned' | 'wishlist';
}

interface MapComponentProps {
  pins: Pin[];
  selectedPin: Pin | null;
  setSelectedPin: (pin: Pin | null) => void;
  activeRoute: any | null;
  activeRouteProfile: string;
  showTerritory: boolean;
}

export default function MapComponent({
  pins,
  selectedPin,
  setSelectedPin,
  activeRoute,
  activeRouteProfile,
  showTerritory,
}: MapComponentProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});
  const routeLayersRef = useRef<L.Layer[]>([]);
  const territoryLayersRef = useRef<L.Layer[]>([]);
  const animationFrameIdRef = useRef<number | null>(null);

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const bounds = L.latLngBounds(L.latLng(-85.05112878, -180), L.latLng(85.05112878, 180));

    // Map initialization
    const map = L.map(mapContainerRef.current, {
      zoomControl: false, 
      attributionControl: false,
      minZoom: 2,
      maxBounds: bounds,
      maxBoundsViscosity: 1.0,
    }).setView([20, 0], 2); 

    // Premium light map tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      noWrap: true,
      bounds: bounds,
    }).addTo(map);

    // Zoom controls at bottom-right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    mapRef.current = map;

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 2A. Render Markers with Status Color Coding
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing markers
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    pins.forEach((pin) => {
      let pinColorClass = 'bg-secondary';
      let pingColorClass = 'bg-secondary/30';
      if (pin.status === 'visited') {
        pinColorClass = 'bg-emerald-500';
        pingColorClass = 'bg-emerald-500/30';
      } else if (pin.status === 'planned') {
        pinColorClass = 'bg-blue-500';
        pingColorClass = 'bg-blue-500/30';
      } else if (pin.status === 'wishlist') {
        pinColorClass = 'bg-purple-500';
        pingColorClass = 'bg-purple-500/30';
      }

      // Re-use Stitch pulse ring styling using Leaflet DivIcon
      const pinIcon = L.divIcon({
        className: 'custom-pin-icon',
        html: `
          <div class="relative flex flex-col items-center group pointer-events-auto">
            <span class="absolute inline-flex h-8 w-8 -left-2 -top-2 rounded-full ${pingColorClass} animate-ping opacity-75"></span>
            <div class="w-4 h-4 rounded-full ${pinColorClass} border-2 border-white shadow-md transition-transform flex items-center justify-center">
              <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
            </div>
          </div>
        `,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const marker = L.marker([pin.latitude, pin.longitude], { icon: pinIcon }).addTo(map);
      
      marker.on('click', () => {
        setSelectedPin(pin);
      });

      markersRef.current[pin.id] = marker;
    });
  }, [pins, setSelectedPin]);

  // 2B. Render Territory claimed zones (Paper.io-inspired overlay)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing territory layers
    territoryLayersRef.current.forEach((layer) => layer.remove());
    territoryLayersRef.current = [];

    if (!showTerritory) return;

    pins.forEach((pin) => {
      let color = '#10b981'; // Visited: emerald green
      if (pin.status === 'planned') color = '#3b82f6'; // Planned: royal blue
      else if (pin.status === 'wishlist') color = '#a855f7'; // Wishlist: purple

      // Paper.io-inspired claimed territory (glowing outline polygon/circle)
      // Visited spots claim a larger territory
      const radius = pin.status === 'visited' ? 300000 : pin.status === 'planned' ? 150000 : 60000;
      
      const outerCircle = L.circle([pin.latitude, pin.longitude], {
        radius: radius,
        color: color,
        weight: 2,
        opacity: 0.75,
        fillColor: color,
        fillOpacity: 0.18,
        dashArray: pin.status === 'wishlist' ? '5, 5' : undefined,
      }).addTo(map);

      // Inner stroke for a nice neon border style
      const innerCircle = L.circle([pin.latitude, pin.longitude], {
        radius: radius * 0.96,
        color: color,
        weight: 0.5,
        opacity: 0.35,
        fill: false,
      }).addTo(map);

      territoryLayersRef.current.push(outerCircle, innerCircle);
    });
  }, [pins, showTerritory]);

  // 3. Zoom / Center Selected Pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPin) return;

    map.setView([selectedPin.latitude, selectedPin.longitude], 12, { animate: true });
  }, [selectedPin]);

  // 4. Draw Route Paths, POIs & Vehicles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing route layers
    routeLayersRef.current.forEach((layer) => layer.remove());
    routeLayersRef.current = [];

    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
      animationFrameIdRef.current = null;
    }

    if (!activeRoute || !activeRoute.waypoints || activeRoute.waypoints.length === 0) {
      return;
    }

    // Determine colors
    let pathColor = '#3b82f6';
    let shadowColor = '#60a5fa';
    if (activeRouteProfile === 'fastest') {
      pathColor = '#06b6d4';
      shadowColor = '#22d3ee';
    } else if (activeRouteProfile === 'cheapest') {
      pathColor = '#10b981';
      shadowColor = '#34d399';
    } else if (activeRouteProfile === 'scenic') {
      pathColor = '#f59e0b';
      shadowColor = '#fbbf24';
    } else if (activeRouteProfile === 'safest') {
      pathColor = '#ec4899';
      shadowColor = '#f472b6';
    }

    const latlngs = activeRoute.waypoints.map((wp: any) => [wp.latitude, wp.longitude] as [number, number]);

    // A. Draw Neon Glow Path
    const glowLine = L.polyline(latlngs, {
      color: shadowColor,
      weight: 10,
      opacity: 0.35,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    const coreLine = L.polyline(latlngs, {
      color: pathColor,
      weight: 4,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    routeLayersRef.current.push(glowLine, coreLine);

    // B. Draw Start/End nodes
    const startWp = latlngs[0];
    const endWp = latlngs[latlngs.length - 1];

    const startNode = L.circleMarker(startWp, {
      radius: 6,
      color: '#10b981',
      fillColor: '#fff',
      fillOpacity: 1,
      weight: 2,
    }).addTo(map).bindPopup('Start: ' + (activeRoute.startName || 'Origin'));

    const endNode = L.circleMarker(endWp, {
      radius: 6,
      color: '#ef4444',
      fillColor: '#fff',
      fillOpacity: 1,
      weight: 2,
    }).addTo(map).bindPopup('Destination: ' + (activeRoute.endName || 'Destination'));

    routeLayersRef.current.push(startNode, endNode);

    // C. Draw POIs
    const drawPois = (pois: any[], color: string, category: string) => {
      if (!pois) return;
      pois.forEach((poi: any) => {
        const marker = L.circleMarker([poi.lat, poi.lng], {
          radius: 4.5,
          color: color,
          fillColor: '#fff',
          fillOpacity: 1,
          weight: 2,
        }).addTo(map).bindPopup(`<b>${poi.name}</b><br/>${poi.description || category}`);

        routeLayersRef.current.push(marker);
      });
    };

    drawPois(activeRoute.cafes, '#d97706', 'Cafe');
    drawPois(activeRoute.restaurants, '#db2777', 'Restaurant');
    drawPois(activeRoute.fuelStations, '#ca8a04', 'Fuel/Charging');
    drawPois(activeRoute.hospitals, '#2563eb', 'Medical Aid');
    drawPois(activeRoute.attractions, '#7c3aed', 'Attraction');

    // D. Fit Route Bounds
    const bounds = L.latLngBounds(latlngs);
    map.fitBounds(bounds, { padding: [60, 60] });

    // E. Vehicle Pulse Animation
    const vehicleMarker = L.circleMarker(startWp, {
      radius: 7,
      color: pathColor,
      fillColor: pathColor,
      fillOpacity: 0.9,
      weight: 1.5,
    }).addTo(map);

    routeLayersRef.current.push(vehicleMarker);

    let offset = 0;
    const animateVehicle = () => {
      offset += 0.3;
      const progress = (offset * 0.005) % 1.0;
      const totalWps = latlngs.length;

      const floatIdx = progress * (totalWps - 1);
      const startIdx = Math.floor(floatIdx);
      const endIdx = Math.ceil(floatIdx);
      const blend = floatIdx - startIdx;

      const sw = latlngs[startIdx];
      const ew = latlngs[endIdx];

      if (sw && ew) {
        const lat = sw[0] + (ew[0] - sw[0]) * blend;
        const lng = sw[1] + (ew[1] - sw[1]) * blend;
        vehicleMarker.setLatLng([lat, lng]);
      }

      animationFrameIdRef.current = requestAnimationFrame(animateVehicle);
    };

    animateVehicle();

  }, [activeRoute, activeRouteProfile]);

  return (
    <div 
      ref={mapContainerRef} 
      className="absolute inset-0 w-full h-full z-0 bg-[#e2e8f0]"
      style={{ outline: 'none' }}
    />
  );
}

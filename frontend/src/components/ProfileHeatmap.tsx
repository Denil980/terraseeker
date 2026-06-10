'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface ProfileHeatmapProps {
  countriesVisited: string[];
  customCountryColors: Record<string, string>;
  onCountryClick: (countryName: string) => void;
}

export default function ProfileHeatmap({ 
  countriesVisited, 
  customCountryColors, 
  onCountryClick 
}: ProfileHeatmapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);
  const flightPathsRef = useRef<L.Polyline[]>([]);
  const onCountryClickRef = useRef(onCountryClick);

  // Keep callback ref fresh to avoid map re-initialization
  useEffect(() => {
    onCountryClickRef.current = onCountryClick;
  }, [onCountryClick]);

  // 1. Map Initialization and GeoJSON Loading (runs once on mount)
  useEffect(() => {
    if (!mapRef.current) return;

    let active = true;

    const bounds = L.latLngBounds(L.latLng(-85.05112878, -180), L.latLng(85.05112878, 180));

    // Initialize Leaflet map with sky-blue background, disabled scroll wheel zoom
    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
      minZoom: 1.5,
      maxZoom: 5,
      dragging: true,
      scrollWheelZoom: false,
      maxBounds: bounds,
      maxBoundsViscosity: 1.0,
    }).setView([20, 0], 1.5);

    leafletMapRef.current = map;

    // Fetch lightweight world countries GeoJSON
    const primaryUrl = 'https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson';
    const fallbackUrl = 'https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json';

    // Invalidate map size after container mounts
    const initTimer = setTimeout(() => {
      if (active) {
        map.invalidateSize();
      }
    }, 250);

    fetch(primaryUrl)
      .then((res) => {
        if (!res.ok) throw new Error('Primary GeoJSON load failed');
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('text/html')) {
          throw new Error('Primary GeoJSON returned HTML instead of JSON');
        }
        return res.json();
      })
      .catch((err) => {
        console.warn('Primary GeoJSON load failed, attempting fallback URL:', err.message);
        return fetch(fallbackUrl).then((res) => {
          if (!res.ok) throw new Error('Fallback GeoJSON load failed');
          return res.json();
        });
      })
      .then((geoJsonData) => {
        if (!active || !leafletMapRef.current) return;

        // Initialize GeoJSON layer with default styles
        const geoJsonLayer = L.geoJSON(geoJsonData, {
          style: (feature: any) => {
            const countryName = feature?.properties?.name || feature?.properties?.ADMIN || feature?.properties?.admin || '';
            const key = countryName.toLowerCase();
            const customColor = customCountryColors[key];

            const isVisited = countriesVisited.some((visited) => {
              const v = visited.toLowerCase();
              return key.includes(v) || v.includes(key);
            });

            // Seed variety colors (e.g. orange and red opponent claims in Paper.io)
            const isRedClaim = ['australia', 'egypt', 'libya', 'algeria', 'sudan'].some((c) => 
              key.includes(c)
            );
            const isOrangeClaim = ['china', 'india', 'russia'].some((c) => 
              key.includes(c)
            );

            let fillColor = '#ffffff'; // Unclaimed: white/light gray
            let borderColor = '#e5e7eb';
            let weight = 0.8;

            if (customColor) {
              fillColor = customColor;
              borderColor = customColor;
              weight = 1.2;
            } else if (isVisited) {
              fillColor = '#22c55e'; // Claimed: bright green
              borderColor = '#16a34a';
              weight = 1.2;
            } else if (isRedClaim) {
              fillColor = '#f97316'; // Opponent A: bright orange
              borderColor = '#ea580c';
              weight = 1.0;
            } else if (isOrangeClaim) {
              fillColor = '#ef4444'; // Opponent B: bright red
              borderColor = '#dc2626';
              weight = 1.0;
            }

            return {
              fillColor,
              fillOpacity: 1.0, // Solid fill
              color: borderColor,
              weight,
            };
          },
          onEachFeature: (feature, layer) => {
            const name = feature?.properties?.name || feature?.properties?.ADMIN || feature?.properties?.admin;
            if (name) {
              layer.bindTooltip(name, {
                direction: 'top',
                sticky: true,
                className: 'custom-map-tooltip',
              });
            }

            // Click listener to set custom color via ref callback
            layer.on('click', () => {
              if (name) {
                onCountryClickRef.current(name);
              }
            });
          },
        }).addTo(map);

        geoJsonLayerRef.current = geoJsonLayer;
        map.invalidateSize();

        // Trigger an initial run of style and path mapping
        triggerUpdate();
      })
      .catch((err) => {
        if (active) {
          console.error('Failed to load countries GeoJSON:', err);
        }
      });

    return () => {
      active = false;
      clearTimeout(initTimer);
      map.remove();
      leafletMapRef.current = null;
      geoJsonLayerRef.current = null;
    };
  }, []);

  // Helper function to update map elements dynamically
  const triggerUpdate = () => {
    const geoJsonLayer = geoJsonLayerRef.current;
    const map = leafletMapRef.current;
    if (!map) return;

    // 1. Update GeoJSON country styles
    if (geoJsonLayer) {
      geoJsonLayer.eachLayer((layer: any) => {
        const feature = layer.feature;
        const countryName = feature?.properties?.name || feature?.properties?.ADMIN || feature?.properties?.admin || '';
        const key = countryName.toLowerCase();
        const customColor = customCountryColors[key];

        const isVisited = countriesVisited.some((visited) => {
          const v = visited.toLowerCase();
          return key.includes(v) || v.includes(key);
        });

        const isRedClaim = ['australia', 'egypt', 'libya', 'algeria', 'sudan'].some((c) => 
          key.includes(c)
        );
        const isOrangeClaim = ['china', 'india', 'russia'].some((c) => 
          key.includes(c)
        );

        let fillColor = '#ffffff';
        let borderColor = '#e5e7eb';
        let weight = 0.8;

        if (customColor) {
          fillColor = customColor;
          borderColor = customColor;
          weight = 1.2;
        } else if (isVisited) {
          fillColor = '#22c55e';
          borderColor = '#16a34a';
          weight = 1.2;
        } else if (isRedClaim) {
          fillColor = '#f97316';
          borderColor = '#ea580c';
          weight = 1.0;
        } else if (isOrangeClaim) {
          fillColor = '#ef4444';
          borderColor = '#dc2626';
          weight = 1.0;
        }

        layer.setStyle({
          fillColor,
          fillOpacity: 1.0,
          color: borderColor,
          weight,
        });
      });
    }

    // 2. Redraw flight path connections
    flightPathsRef.current.forEach((path) => path.remove());
    flightPathsRef.current = [];

    const coordinates: Record<string, [number, number]> = {
      'japan': [36.2048, 138.2529],
      'chile': [-35.6751, -71.5430],
      'switzerland': [46.8182, 8.2275],
      'tanzania': [-6.3690, 34.8888],
      'india': [20.5937, 78.9629],
      'usa': [37.0902, -95.7129],
      'iceland': [64.9631, -19.0208],
    };

    const visitedCoords: [number, number][] = [];
    countriesVisited.forEach((country) => {
      const key = country.toLowerCase();
      if (coordinates[key]) {
        visitedCoords.push(coordinates[key]);
      }
    });

    if (visitedCoords.length >= 2) {
      for (let i = 0; i < visitedCoords.length - 1; i++) {
        const start = visitedCoords[i];
        const end = visitedCoords[i + 1];

        // Add curve offset
        const midLat = (start[0] + end[0]) / 2 + 10;
        const midLng = (start[1] + end[1]) / 2;
        const pathPoints = [start, [midLat, midLng], end] as [number, number][];

        const polyline = L.polyline(pathPoints, {
          color: '#ffffff',
          weight: 2,
          opacity: 0.8,
          dashArray: '5, 8',
        }).addTo(map);

        flightPathsRef.current.push(polyline);
      }
    }
  };

  // 2. Separate Effect for reactive color and path updates
  useEffect(() => {
    triggerUpdate();
  }, [customCountryColors, countriesVisited]);

  return (
    <div 
      ref={mapRef} 
      className="w-full h-full min-h-[280px] z-10 bg-[#38bdf8]" 
      style={{ outline: 'none' }}
    />
  );
}

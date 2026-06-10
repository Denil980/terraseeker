'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import Navbar from '../../components/Navbar';
import SideNav from '../../components/SideNav';
import MobileBottomNav from '../../components/MobileBottomNav';
import { useAuth } from '../../context/AuthContext';

const MapComponent = dynamic(() => import('../../components/MapComponent'), { ssr: false });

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

export default function MapPage() {
  const { activeUser } = useAuth();
  const [selectedPin, setSelectedPin] = useState<Pin | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [dynamicPins, setDynamicPins] = useState<Pin[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [showTerritory, setShowTerritory] = useState(true);

  // Travel Memory States
  const [activeTab, setActiveTab] = useState<'about' | 'memory'>('about');
  const [memory, setMemory] = useState<any | null>(null);
  const [loadingMemory, setLoadingMemory] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState('');
  const [dateVisited, setDateVisited] = useState('');
  const [budgetSpent, setBudgetSpent] = useState('');
  const [experience, setExperience] = useState('');
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [savingMemory, setSavingMemory] = useState(false);

  // Route Intelligence States
  const [sidebarTab, setSidebarTab] = useState<'search' | 'routes' | 'territory'>('search');
  const [startQuery, setStartQuery] = useState('');
  const [endQuery, setEndQuery] = useState('');
  const [startLocation, setStartLocation] = useState<{ name: string; lat: number; lng: number } | null>(null);
  const [endLocation, setEndLocation] = useState<{ name: string; lat: number; lng: number } | null>(null);
  const [transitMode, setTransitMode] = useState<'flight' | 'train' | 'bus' | 'car' | 'bike' | 'bicycle' | 'walking'>('car');
  const [calculatedRoutes, setCalculatedRoutes] = useState<any[]>([]);
  const [activeRouteProfile, setActiveRouteProfile] = useState<'fastest' | 'cheapest' | 'scenic' | 'safest'>('fastest');
  const [calculatingRoutes, setCalculatingRoutes] = useState(false);
  const [routeError, setRouteError] = useState('');
  const activeRouteRef = useRef<any | null>(null);

  // Sync active route to ref for canvas animation loop access
  const activeRoute = calculatedRoutes.find(r => r.profile === activeRouteProfile);
  useEffect(() => {
    activeRouteRef.current = activeRoute || null;
  }, [activeRoute]);

  // Fetch routes from backend when start, end, or transit mode changes
  useEffect(() => {
    if (startLocation && endLocation) {
      const fetchRoutes = async () => {
        setCalculatingRoutes(true);
        setRouteError('');
        try {
          const res = await fetch('http://localhost:3001/api/routes/calculate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              startName: startLocation.name,
              startLat: startLocation.lat,
              startLng: startLocation.lng,
              endName: endLocation.name,
              endLat: endLocation.lat,
              endLng: endLocation.lng,
              mode: transitMode,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            setCalculatedRoutes(data);
          } else {
            const errData = await res.json().catch(() => ({}));
            setRouteError(errData.message || 'Failed to calculate routes.');
          }
        } catch (e) {
          console.error(e);
          setRouteError('Error connecting to routing server.');
        } finally {
          setCalculatingRoutes(false);
        }
      };

      fetchRoutes();
    } else {
      setCalculatedRoutes([]);
    }
  }, [startLocation, endLocation, transitMode]);

  const searchStartLocation = async () => {
    if (!startQuery.trim()) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(startQuery)}&limit=1`,
        { headers: { 'User-Agent': 'TerraSeeker' } }
      );
      const data = await res.json();
      if (data && data[0]) {
        setStartLocation({
          name: data[0].display_name.split(',')[0],
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        });
      } else {
        alert('Start location not found.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const searchEndLocation = async () => {
    if (!endQuery.trim()) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(endQuery)}&limit=1`,
        { headers: { 'User-Agent': 'TerraSeeker' } }
      );
      const data = await res.json();
      if (data && data[0]) {
        setEndLocation({
          name: data[0].display_name.split(',')[0],
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        });
      } else {
        alert('Destination location not found.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch memory details when selectedPin changes
  useEffect(() => {
    if (!selectedPin) {
      setMemory(null);
      setEditMode(false);
      setActiveTab('about');
      return;
    }

    const fetchMemory = async () => {
      setLoadingMemory(true);
      try {
        const res = await fetch(`http://localhost:3001/api/memories/place/${selectedPin.id}`, {
          headers: {
            'x-user-id': activeUser.id,
          },
        });
        if (res.ok) {
          const text = await res.text();
          const data = text ? JSON.parse(text) : null;
          setMemory(data);
          if (data) {
            setRating(data.rating || 5);
            setNotes(data.notes || '');
            setDateVisited(data.dateVisited ? new Date(data.dateVisited).toISOString().split('T')[0] : '');
            setBudgetSpent(data.budgetSpent?.toString() || '');
            setExperience(data.experience || '');
            setPhotos(data.photos || []);
            setEditMode(false);
          } else {
            // Reset to defaults
            setRating(5);
            setNotes('');
            setDateVisited(new Date().toISOString().split('T')[0]);
            setBudgetSpent('');
            setExperience('');
            setPhotos([]);
            setEditMode(true); // Default to logging form if no memory exists
          }
        }
      } catch (e) {
        console.error('Failed to fetch memory:', e);
      } finally {
        setLoadingMemory(false);
      }
    };

    fetchMemory();
  }, [selectedPin, activeUser.id]);

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPin) return;

    setSavingMemory(true);
    try {
      const isDynamic = selectedPin.id.startsWith('dynamic-');
      const body: any = {
        placeId: selectedPin.id,
        rating,
        notes,
        dateVisited,
        budgetSpent: budgetSpent ? Number(budgetSpent) : null,
        experience,
        photos: photos.length > 0 ? photos : ['https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80'],
        videos: [],
      };

      if (isDynamic) {
        body.placeDetails = {
          name: selectedPin.name,
          category: selectedPin.category || 'adventure',
          country: selectedPin.country,
          city: selectedPin.city,
          longitude: selectedPin.longitude,
          latitude: selectedPin.latitude,
        };
      }

      const res = await fetch('http://localhost:3001/api/memories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': activeUser.id,
        },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        const updatedMemory = await res.json();
        setMemory(updatedMemory);
        setEditMode(false);
        if (isDynamic && updatedMemory.placeId) {
          // Update selected pin ID with backend generated UUID so subsequent updates work
          setSelectedPin(prev => prev ? { ...prev, id: updatedMemory.placeId } : null);
        }
      }
    } catch (err) {
      console.error('Failed to save memory:', err);
    } finally {
      setSavingMemory(false);
    }
  };

  const initialPins: Pin[] = [
    {
      id: 'kyoto',
      name: 'Golden Pavilion',
      category: 'culture',
      country: 'Japan',
      city: 'Kyoto',
      rating: 4.9,
      latitude: 35.0394,
      longitude: 135.7292,
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA98oXby4QgJgoUtFdGU1XAC1-uA-i7ovvnSFsvBSJXZSN7lMIkdxl5QNr1uAWKHoK9VXJ7GHa6QIaYVwECEJv-flecnl57MxtgKANMXNA-J4No-ncFf89jGimPkk4gpxNqpnONImOaCUNatMZWSx3SgdggpMg_FwKsMRqkrJP2-IrzoUybNYxP9Qy5QdCUhtIlNFONmgmbhG8lWgPydNdmqrllHNLIMrafJKM2R9m0PMWj8Ig9DOigoPBbI5CztwHnTlC4yeflLcq7',
      description: 'Golden Zen temple reflecting on tranquil water.',
      status: 'visited',
    },
    {
      id: 'patagonia',
      name: 'Base Las Torres',
      category: 'adventure',
      country: 'Chile',
      city: 'Torres del Paine',
      rating: 4.8,
      latitude: -50.9423,
      longitude: -72.9869,
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBG77zLR1RycAsnO3SrEqL9VNAUmEIBpIzFMqK8zFvlu_HNwdySQ7WyqT0tJUUKq1pM0Jg9tMLTNDN5LMF26W-Zp3BbsTrONa4qaYIDbwy5T1RNni-DjTwyizbuyOHNeNhYPlSpHHkm_3WPqsk3Z0RRwmWMzlEihbg7TXeHo47znOk4Vs79_BA8mW1iHU1pFNdhJi1Os61NeMGprLvmt9oBy4ua8f957g6pJXx-ufLV7FBmma3zIXD0ZuEt_lNm3dYLiVUfHIi_Uoc7',
      description: 'Towering granite peaks and emerald glacier lakes.',
      status: 'planned',
    },
    {
      id: 'matterhorn',
      name: 'Matterhorn Peak',
      category: 'luxury',
      country: 'Switzerland',
      city: 'Zermatt',
      rating: 4.9,
      latitude: 46.0207,
      longitude: 7.7491,
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCsTS5VWkMyabvAPh7m-MESx_-eDuMCY5goEcS6PtEHzJ6u1QCrx4nu7nfd1ZnomhYI4x3WgKqsVIz9IyL9uuswiZ1jKdlPimw0YPqEPzMKbtAD0cpoout9BkOubolaZU_s7ZCu0ZeIeLrXOx8Rqpvwg6EGi0_VpUxlDKWI9VZghKtpMgZ54FU96wAgdyZ7pl2Jf-Dn2Gy7sRhzqbDxZh3nXTjRczZL8VEC-zev3Xs1ooPGsZNwR76vnyPfex2vnHG-O2j1WeIvmGq5',
      description: 'Iconic snow-capped pyramid peak and luxury chalets.',
      status: 'wishlist',
    },
    {
      id: 'serengeti',
      name: 'Serengeti Savanna',
      category: 'adventure',
      country: 'Tanzania',
      city: 'Serengeti',
      rating: 4.8,
      latitude: -2.1540,
      longitude: 34.8333,
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDZxaQlpYastaKWSZLBOkX2773ndHpHYKMMxe1vVcrN6rzV80qmqPZGOQJEIKoSvayWrGcfJF5IHp1sInwIw4kERV0R9l9XHFgqy3q8JBBGT_-ua1rsvfC3wVseOA_lepw66MD9LxH2v-rQ2KDvH65VO9VH1Vb9_9vH5mDKGkZaIeoBjvScu1eZaI-s3foFFhrwsnnmjtQFhF6bduiUWwzgYO_hPZxmkMIGMghaHxZuSbRHT5mtEDWcGwjvRHqgFfzJ0tkB65mEPg2h',
      description: 'Vast grasslands with migration safari routes.',
      status: 'visited',
    },
  ];

  const [customPins, setCustomPins] = useState<Pin[]>(initialPins);

  const allPins = [...customPins, ...dynamicPins];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const selectId = params.get('select');
      if (selectId) {
        const found = allPins.find(p => p.id === selectId);
        if (found) {
          setSelectedPin(found);
        }
      }
    }
  }, [allPins]);

  const filteredPins = allPins.filter(pin => {
    const matchesSearch = pin.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          pin.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          pin.country.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = filterCategory ? pin.category === filterCategory : true;
    return matchesSearch && matchesCat;
  });

  const handleGlobalSearch = async () => {
    const query = searchQuery.trim();
    if (!query) return;

    setSearching(true);
    setSearchError('');

    // First check local matches
    const localMatch = allPins.find(
      p => p.name.toLowerCase().includes(query.toLowerCase()) || 
           p.city.toLowerCase().includes(query.toLowerCase()) ||
           p.country.toLowerCase().includes(query.toLowerCase())
    );

    if (localMatch) {
      setSelectedPin(localMatch);
      setSearching(false);
      return;
    }

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
        {
          headers: {
            'User-Agent': 'TerraSeeker-Adventure-Map-App'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Geocoding service unavailable');
      }

      const data = await response.json();

      if (data && data.length > 0) {
        const place = data[0];
        const displayName = place.display_name;
        const parts = displayName.split(',');
        const name = parts[0]?.trim() || query;
        const country = parts[parts.length - 1]?.trim() || '';
        const city = parts[1]?.trim() || parts[0]?.trim() || '';

        const newPin: Pin = {
          id: `dynamic-${Date.now()}`,
          name: name,
          category: filterCategory || 'adventure',
          country: country,
          city: city,
          rating: 4.8,
          latitude: parseFloat(place.lat),
          longitude: parseFloat(place.lon),
          imageUrl: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
          description: `Dynamically located: ${displayName} (Lat: ${parseFloat(place.lat).toFixed(4)}, Lng: ${parseFloat(place.lon).toFixed(4)}).`,
        };

        setDynamicPins(prev => [...prev, newPin]);
        setSelectedPin(newPin);
      } else {
        setSearchError('No places found on map. Try checking the spelling.');
      }
    } catch (err) {
      console.error('Nominatim Geocoding error:', err);
      setSearchError('Error searching global database. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  // Render a futuristic background vector grid canvas as map fallback


  return (
    <div className="min-h-screen flex flex-col relative bg-surface overflow-hidden">
      <Navbar />
      <SideNav activeSegment="map" />

      {/* Full screen Map container adjusting for SideNav on desktop */}
      <div className="flex-1 md:pl-72 h-screen relative pt-20">
        <h1 className="sr-only">Interactive Global Explorer Map - TerraSeeker</h1>
        
        {/* Real Interactive Map Component (Leaflet) */}
        <MapComponent 
          pins={filteredPins}
          selectedPin={selectedPin}
          setSelectedPin={setSelectedPin}
          activeRoute={activeRoute}
          activeRouteProfile={activeRouteProfile}
          showTerritory={showTerritory}
        />

        {/* Floating Side Panel Control (Search & Category filters) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="absolute left-6 md:left-[312px] top-24 z-20 w-80 pointer-events-auto bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-outline-variant/30 flex flex-col gap-4"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-primary">Explorer Map</h2>
            <p className="text-[10px] text-on-surface-variant">Plot routes and track achievements</p>
          </div>

          {/* Tab Selector */}
          <div className="flex bg-surface-container-low p-1 rounded-xl border border-outline-variant/20 shrink-0">
            <button
              onClick={() => setSidebarTab('search')}
              className={`flex-1 py-1 rounded-lg text-[10px] font-bold text-center transition-all cursor-pointer ${
                sidebarTab === 'search'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Search Spots
            </button>
            <button
              onClick={() => setSidebarTab('routes')}
              className={`flex-1 py-1 rounded-lg text-[10px] font-bold text-center transition-all cursor-pointer ${
                sidebarTab === 'routes'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Routes
            </button>
            <button
              onClick={() => setSidebarTab('territory')}
              className={`flex-1 py-1 rounded-lg text-[10px] font-bold text-center transition-all cursor-pointer ${
                sidebarTab === 'territory'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Territory
            </button>
          </div>

          {/* Render Territory Tab contents */}
          {sidebarTab === 'territory' && (
            <div className="flex flex-col gap-4 max-h-[55vh] overflow-y-auto no-scrollbar pr-1">
              {/* Paper.io overlay Toggle */}
              <div className="flex items-center justify-between bg-surface-container-low p-3 rounded-xl border border-outline-variant/20">
                <div>
                  <h4 className="text-xs font-bold text-primary">Territory Claim Overlay</h4>
                  <p className="text-[9px] text-on-surface-variant">Paper.io-inspired visualization</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTerritory(!showTerritory)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 outline-none flex items-center ${
                    showTerritory ? 'bg-emerald-500 justify-end' : 'bg-surface-container-high border border-outline-variant/30 justify-start'
                  }`}
                >
                  <motion.div
                    layout
                    className="w-4 h-4 rounded-full bg-white shadow-sm"
                  />
                </button>
              </div>

              {/* Exploration Stats Hierarchy */}
              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20 space-y-3">
                <div className="flex items-center gap-1.5 pb-2 border-b border-outline-variant/10">
                  <span className="material-symbols-outlined text-sm text-primary">analytics</span>
                  <h4 className="text-xs font-bold text-primary uppercase tracking-wider">Territory Coverage</h4>
                </div>

                {/* Progress bar hierarchy */}
                <div className="space-y-2.5">
                  {/* World */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-on-surface-variant">
                      <span>World Explored</span>
                      <span className="text-primary">24.5%</span>
                    </div>
                    <div className="w-full bg-surface-container rounded-full h-1.5">
                      <div className="bg-primary h-1.5 rounded-full" style={{ width: '24.5%' }}></div>
                    </div>
                  </div>

                  {/* Country */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-on-surface-variant">
                      <span>Country Explored ({selectedPin?.country || 'Japan'})</span>
                      <span className="text-emerald-500">35.2%</span>
                    </div>
                    <div className="w-full bg-surface-container rounded-full h-1.5">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '35.2%' }}></div>
                    </div>
                  </div>

                  {/* State */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-on-surface-variant">
                      <span>State/Prefecture ({selectedPin?.city ? `${selectedPin.city} Area` : 'Kyoto Prefecture'})</span>
                      <span className="text-blue-500">45.8%</span>
                    </div>
                    <div className="w-full bg-surface-container rounded-full h-1.5">
                      <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '45.8%' }}></div>
                    </div>
                  </div>

                  {/* District */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-on-surface-variant">
                      <span>District Explored (Kamigyo District)</span>
                      <span className="text-purple-500">60.5%</span>
                    </div>
                    <div className="w-full bg-surface-container rounded-full h-1.5">
                      <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '60.5%' }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Exploration Zoom Hierarchy guide */}
              <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/15 space-y-2">
                <h4 className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">zoom_in</span>
                  Zoom Hierarchy Structure
                </h4>
                <div className="flex flex-col gap-1.5 pl-1.5 border-l-2 border-primary/20">
                  <div className="flex justify-between text-[10px]">
                    <span className="font-semibold text-on-surface">World View</span>
                    <span className="text-on-surface-variant">Global Heatmap</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="font-semibold text-on-surface">→ Country View</span>
                    <span className="text-on-surface-variant">Claims & Borders</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="font-semibold text-on-surface">→ State/Prefecture</span>
                    <span className="text-on-surface-variant">Regional Outlines</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="font-semibold text-on-surface">→ District View</span>
                    <span className="text-on-surface-variant">Sectors</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="font-semibold text-on-surface">→ City View</span>
                    <span className="text-on-surface-variant">Highways & Zones</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="font-semibold text-on-surface">→ Place (POI)</span>
                    <span className="text-on-surface-variant">Log Details</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {sidebarTab === 'search' ? (
            <>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm">
                    search
                  </span>
                  <input
                    className="w-full bg-surface-container-low border border-outline-variant rounded-full py-2 pl-9 pr-4 text-xs focus:ring-1 focus:ring-primary outline-none text-on-surface"
                    placeholder="Search map spots..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleGlobalSearch();
                    }}
                    type="text"
                  />
                </div>
                <button
                  onClick={handleGlobalSearch}
                  disabled={searching}
                  className="px-4 py-2 bg-primary text-white rounded-full text-xs font-semibold hover:scale-105 active:scale-95 transition-all shadow-sm cursor-pointer shrink-0 disabled:opacity-50"
                >
                  {searching ? 'Finding...' : 'Search'}
                </button>
              </div>

              {searchError && (
                <div className="bg-error-container/30 border border-error/20 text-on-error-container p-2.5 rounded-xl text-[10px] font-semibold flex items-center gap-1.5 animate-pulse">
                  <span className="material-symbols-outlined text-error text-xs">error</span>
                  <span>{searchError}</span>
                </div>
              )}

              {searchQuery.trim() !== '' && (
                <div className="bg-white border border-outline-variant/30 rounded-xl overflow-hidden shadow-inner max-h-40 overflow-y-auto no-scrollbar flex flex-col divide-y divide-outline-variant/10">
                  {filteredPins.length > 0 ? (
                    filteredPins.map((pin) => (
                      <button
                        key={pin.id}
                        onClick={() => setSelectedPin(pin)}
                        className="w-full text-left px-3.5 py-2 hover:bg-surface-container-high transition-colors flex items-center justify-between text-xs cursor-pointer group"
                      >
                        <div>
                          <p className="font-semibold text-primary group-hover:text-secondary transition-colors">{pin.name}</p>
                          <p className="text-[10px] text-on-surface-variant">{pin.city}, {pin.country}</p>
                        </div>
                        <span className="material-symbols-outlined text-[14px] text-on-surface-variant/40 group-hover:text-primary transition-all">
                          arrow_forward_ios
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="p-3 text-center text-xs text-on-surface-variant">
                      No spots found matching "{searchQuery}"
                    </div>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {['adventure', 'culture', 'nature', 'luxury'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(filterCategory === cat ? null : cat)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                      filterCategory === cat
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface-container border-outline-variant/30 text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </>
          ) : (
            /* Route Planner Sidebar Content */
            <div className="flex flex-col gap-3.5 max-h-[55vh] overflow-y-auto no-scrollbar pr-1">
              {/* Start Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Start Location</label>
                {startLocation ? (
                  <div className="flex items-center justify-between bg-surface-container border border-outline-variant/30 rounded-xl px-3 py-2 text-xs">
                    <div className="flex items-center gap-1.5 text-primary font-medium truncate">
                      <span className="material-symbols-outlined text-[14px] text-success">my_location</span>
                      <span className="truncate">{startLocation.name}</span>
                    </div>
                    <button 
                      onClick={() => { setStartLocation(null); setStartQuery(''); }}
                      className="text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">cancel</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-1.5">
                    <input
                      className="flex-1 bg-surface-container-low border border-outline-variant rounded-xl py-1.5 px-3 text-xs focus:ring-1 focus:ring-primary outline-none text-on-surface"
                      placeholder="e.g. Kyoto"
                      value={startQuery}
                      onChange={(e) => setStartQuery(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') searchStartLocation(); }}
                    />
                    <button
                      onClick={searchStartLocation}
                      className="px-3 py-1.5 bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high rounded-xl text-xs font-semibold text-primary cursor-pointer shrink-0"
                    >
                      Find
                    </button>
                  </div>
                )}
              </div>

              {/* End Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Destination</label>
                {endLocation ? (
                  <div className="flex items-center justify-between bg-surface-container border border-outline-variant/30 rounded-xl px-3 py-2 text-xs">
                    <div className="flex items-center gap-1.5 text-primary font-medium truncate">
                      <span className="material-symbols-outlined text-[14px] text-error">location_on</span>
                      <span className="truncate">{endLocation.name}</span>
                    </div>
                    <button 
                      onClick={() => { setEndLocation(null); setEndQuery(''); }}
                      className="text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">cancel</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-1.5">
                    <input
                      className="flex-1 bg-surface-container-low border border-outline-variant rounded-xl py-1.5 px-3 text-xs focus:ring-1 focus:ring-primary outline-none text-on-surface"
                      placeholder="e.g. Tokyo"
                      value={endQuery}
                      onChange={(e) => setEndQuery(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') searchEndLocation(); }}
                    />
                    <button
                      onClick={searchEndLocation}
                      className="px-3 py-1.5 bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high rounded-xl text-xs font-semibold text-primary cursor-pointer shrink-0"
                    >
                      Find
                    </button>
                  </div>
                )}
              </div>

              {/* Transit Modes */}
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Transit Mode</label>
                <div className="grid grid-cols-7 gap-1 bg-surface-container-low p-1 rounded-xl border border-outline-variant/20">
                  {(['flight', 'train', 'bus', 'car', 'bike', 'bicycle', 'walking'] as const).map((mode) => {
                    let icon = 'directions_car';
                    if (mode === 'flight') icon = 'flight';
                    else if (mode === 'train') icon = 'train';
                    else if (mode === 'bus') icon = 'directions_bus';
                    else if (mode === 'bike') icon = 'two_wheeler';
                    else if (mode === 'bicycle') icon = 'pedal_bike';
                    else if (mode === 'walking') icon = 'directions_walk';

                    return (
                      <button
                        key={mode}
                        onClick={() => setTransitMode(mode)}
                        title={mode.charAt(0).toUpperCase() + mode.slice(1)}
                        className={`py-1.5 rounded-lg text-center flex items-center justify-center transition-all cursor-pointer ${
                          transitMode === mode
                            ? 'bg-primary text-white shadow-sm'
                            : 'text-on-surface-variant hover:bg-surface-container-high'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">{icon}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Profile Selector */}
              {startLocation && endLocation && (
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Route Strategy</label>
                  <div className="grid grid-cols-4 gap-1 bg-surface-container-low p-1 rounded-xl border border-outline-variant/20">
                    {(['fastest', 'cheapest', 'scenic', 'safest'] as const).map((prof) => (
                      <button
                        key={prof}
                        onClick={() => setActiveRouteProfile(prof)}
                        className={`py-1 rounded-lg text-[9px] font-bold text-center uppercase tracking-wider transition-all cursor-pointer ${
                          activeRouteProfile === prof
                            ? 'bg-primary text-white shadow-sm'
                            : 'text-on-surface-variant hover:bg-surface-container-high'
                        }`}
                      >
                        {prof.slice(0, 5)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Status and Calculation Details */}
              {calculatingRoutes && (
                <div className="py-6 text-center flex flex-col items-center gap-1.5">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-[10px] text-on-surface-variant font-medium">Computing route logistics...</span>
                </div>
              )}

              {routeError && (
                <div className="bg-error-container/30 border border-error/20 text-on-error-container p-2.5 rounded-xl text-[10px] font-semibold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-error text-xs">error</span>
                  <span>{routeError}</span>
                </div>
              )}

              {!calculatingRoutes && startLocation && endLocation && activeRoute && (
                <div className="space-y-3.5 pt-1">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-surface-container border border-outline-variant/20 p-2 rounded-xl text-center">
                      <p className="text-[8px] text-on-surface-variant font-bold uppercase tracking-wider">Distance</p>
                      <p className="text-xs font-bold text-primary">{activeRoute.distance} km</p>
                    </div>
                    <div className="bg-surface-container border border-outline-variant/20 p-2 rounded-xl text-center">
                      <p className="text-[8px] text-on-surface-variant font-bold uppercase tracking-wider">Duration</p>
                      <p className="text-xs font-bold text-primary">
                        {activeRoute.duration > 60
                          ? `${Math.floor(activeRoute.duration / 60)}h ${activeRoute.duration % 60}m`
                          : `${activeRoute.duration}m`}
                      </p>
                    </div>
                    <div className="bg-surface-container border border-outline-variant/20 p-2 rounded-xl text-center">
                      <p className="text-[8px] text-on-surface-variant font-bold uppercase tracking-wider">Est. Cost</p>
                      <p className="text-xs font-bold text-success">${activeRoute.estimatedCost.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* POIs List Dropdown / Accordion */}
                  <div className="bg-surface-container border border-outline-variant/15 rounded-xl p-3 space-y-2">
                    <h3 className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">explore_nearby</span>
                      Points of Interest Along Route
                    </h3>
                    <div className="text-[10px] text-on-surface-variant space-y-1.5 max-h-32 overflow-y-auto no-scrollbar">
                      {/* Combine POIs for display */}
                      {([
                        ...(activeRoute.attractions || []).map((p: any) => ({ ...p, type: 'Attraction', icon: 'grade', color: 'text-purple-600' })),
                        ...(activeRoute.cafes || []).map((p: any) => ({ ...p, type: 'Cafe', icon: 'local_cafe', color: 'text-amber-600' })),
                        ...(activeRoute.restaurants || []).map((p: any) => ({ ...p, type: 'Restaurant', icon: 'restaurant', color: 'text-pink-600' })),
                        ...(activeRoute.fuelStations || []).map((p: any) => ({ ...p, type: 'Fuel/Hydration', icon: 'local_gas_station', color: 'text-yellow-600' })),
                        ...(activeRoute.hospitals || []).map((p: any) => ({ ...p, type: 'Medical Aid', icon: 'local_hospital', color: 'text-blue-600' })),
                      ]).map((poi: any, idx: number) => (
                        <div key={idx} className="flex items-start gap-1.5 p-1 hover:bg-surface-container-high/60 rounded transition-colors">
                          <span className={`material-symbols-outlined text-[13px] ${poi.color} shrink-0 mt-0.5`}>{poi.icon}</span>
                          <div className="leading-tight">
                            <p className="font-semibold text-on-surface">{poi.name}</p>
                            <p className="text-[9px] text-on-surface-variant/80">{poi.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Floating Selected Pin Details Card */}
        <AnimatePresence>
          {selectedPin && (
            <motion.div 
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="absolute right-6 bottom-24 md:bottom-6 z-20 w-80 md:w-96 pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl overflow-hidden shadow-2xl border border-outline-variant/30 flex flex-col max-h-[520px]"
            >
              <div className="relative h-36 shrink-0">
                <img
                  className="w-full h-full object-cover"
                  alt={selectedPin.name}
                  src={selectedPin.imageUrl}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-3 left-4 text-white">
                  <h3 className="font-display font-semibold text-sm">{selectedPin.name}</h3>
                  <p className="text-[9px] text-white/80">{selectedPin.city}, {selectedPin.country}</p>
                </div>
                <button
                  onClick={() => setSelectedPin(null)}
                  className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xs">close</span>
                </button>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-outline-variant/30 text-xs font-semibold shrink-0">
                <button 
                  onClick={() => setActiveTab('about')}
                  className={`flex-1 py-2.5 text-center transition-colors cursor-pointer ${activeTab === 'about' ? 'text-primary border-b-2 border-primary font-bold bg-surface-container-low/20' : 'text-on-surface-variant hover:text-primary'}`}
                >
                  About Spot
                </button>
                <button 
                  onClick={() => setActiveTab('memory')}
                  className={`flex-1 py-2.5 text-center transition-colors cursor-pointer ${activeTab === 'memory' ? 'text-primary border-b-2 border-primary font-bold bg-surface-container-low/20' : 'text-on-surface-variant hover:text-primary'}`}
                >
                  My Logged Memory
                </button>
              </div>

              {/* Tab Content Panel */}
              <div className="p-4 overflow-y-auto no-scrollbar flex-1 space-y-3">
                {activeTab === 'about' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center bg-surface-container-low p-2.5 rounded-xl border border-outline-variant/10">
                      <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Spot Rating</span>
                      <div className="flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-tertiary text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                        <span className="text-xs font-bold text-on-surface">{selectedPin.rating}</span>
                      </div>
                    </div>

                    {/* Visited, Planned, Wishlist status claim selector */}
                    <div className="flex justify-between items-center bg-surface-container-low p-2.5 rounded-xl border border-outline-variant/10">
                      <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Claim Status</span>
                      <select
                        value={selectedPin.status || 'wishlist'}
                        onChange={(e) => {
                          const newStatus = e.target.value as 'visited' | 'planned' | 'wishlist';
                          setCustomPins(prev => prev.map(p => p.id === selectedPin.id ? { ...p, status: newStatus } : p));
                          setDynamicPins(prev => prev.map(p => p.id === selectedPin.id ? { ...p, status: newStatus } : p));
                          setSelectedPin(prev => prev ? { ...prev, status: newStatus } : null);
                        }}
                        className="bg-transparent border-0 text-xs font-bold text-primary focus:ring-0 cursor-pointer outline-none"
                      >
                        <option value="visited" className="text-emerald-500 font-bold">Visited (Emerald)</option>
                        <option value="planned" className="text-blue-500 font-bold">Planned (Blue)</option>
                        <option value="wishlist" className="text-purple-500 font-bold">Wishlist (Purple)</option>
                      </select>
                    </div>
                    
                    <div>
                      <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block mb-1">Description</span>
                      <p className="text-xs text-on-surface-variant leading-relaxed">{selectedPin.description}</p>
                    </div>

                    <div className="flex flex-col gap-2 pt-2 shrink-0">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setStartLocation({
                              name: selectedPin.name,
                              lat: selectedPin.latitude,
                              lng: selectedPin.longitude,
                            });
                            setStartQuery(selectedPin.name);
                            setSidebarTab('routes');
                          }}
                          className="flex-1 py-2 bg-surface-container border border-outline-variant text-primary hover:bg-surface-container-high rounded-lg text-xs font-semibold cursor-pointer text-center transition-colors"
                        >
                          Set as Start
                        </button>
                        <button
                          onClick={() => {
                            setEndLocation({
                              name: selectedPin.name,
                              lat: selectedPin.latitude,
                              lng: selectedPin.longitude,
                            });
                            setEndQuery(selectedPin.name);
                            setSidebarTab('routes');
                          }}
                          className="flex-1 py-2 bg-surface-container border border-outline-variant text-primary hover:bg-surface-container-high rounded-lg text-xs font-semibold cursor-pointer text-center transition-colors"
                        >
                          Set as End
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <Link
                          href={`/plan?destination=${encodeURIComponent(selectedPin.city || selectedPin.name)}`}
                          className="flex-1 text-center py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:scale-102 active:scale-98 transition-all"
                        >
                          Generate Plan
                        </Link>
                        {selectedPin.id === 'kyoto' && (
                          <Link
                            href="/destination/kyoto"
                            className="px-3 py-2 border border-outline-variant text-primary rounded-lg text-xs font-semibold hover:bg-surface-container-low transition-colors text-center"
                          >
                            Details
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'memory' && (
                  <div>
                    {loadingMemory ? (
                      <div className="py-8 text-center flex flex-col items-center gap-2">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-[10px] text-on-surface-variant font-medium">Retrieving memory log...</span>
                      </div>
                    ) : !editMode && memory ? (
                      /* Memory Details View */
                      <div className="space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <span 
                                  key={s} 
                                  className={`material-symbols-outlined text-sm ${s <= memory.rating ? 'text-yellow-500' : 'text-outline-variant'}`}
                                  style={{ fontVariationSettings: s <= memory.rating ? "'FILL' 1" : undefined }}
                                >
                                  star
                                </span>
                              ))}
                            </div>
                            <span className="text-[10px] text-on-surface-variant font-medium">
                              Visited on {new Date(memory.dateVisited).toLocaleDateString()}
                            </span>
                          </div>
                          {memory.budgetSpent !== null && (
                            <div className="bg-success-container/10 border border-success/20 px-2 py-1 rounded-lg text-right">
                              <p className="text-[8px] text-on-surface-variant font-bold uppercase tracking-wider">Spent</p>
                              <p className="text-xs font-bold text-success">${memory.budgetSpent}</p>
                            </div>
                          )}
                        </div>

                        {memory.experience && (
                          <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/10">
                            <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block mb-1">Personal Experience</span>
                            <p className="text-xs text-on-surface-variant leading-relaxed italic">"{memory.experience}"</p>
                          </div>
                        )}

                        {memory.notes && (
                          <div>
                            <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block mb-1">Journal Notes</span>
                            <p className="text-xs text-on-surface-variant leading-relaxed">{memory.notes}</p>
                          </div>
                        )}

                        {memory.photos && memory.photos.length > 0 && (
                          <div>
                            <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block mb-1.5">Logged Photos</span>
                            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                              {memory.photos.map((photo: string, index: number) => (
                                <img
                                  key={index}
                                  src={photo}
                                  alt="Logged memory"
                                  className="w-16 h-16 rounded-lg object-cover border border-outline-variant/30 shrink-0"
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        <button
                          onClick={() => setEditMode(true)}
                          className="w-full py-2 bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant text-primary rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Edit Memory Log
                        </button>
                      </div>
                    ) : (
                      /* Memory Form View */
                      <form onSubmit={handleSaveMemory} className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-primary">Log New Memory</span>
                          {memory && (
                            <button
                              type="button"
                              onClick={() => setEditMode(false)}
                              className="text-[10px] text-on-surface-variant hover:text-primary underline cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>

                        {/* Rating Selector */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Your Rating</label>
                          <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setRating(s)}
                                className="hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                              >
                                <span
                                  className={`material-symbols-outlined text-lg ${s <= rating ? 'text-yellow-500' : 'text-outline'}`}
                                  style={{ fontVariationSettings: s <= rating ? "'FILL' 1" : undefined }}
                                >
                                  star
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          {/* Date visited */}
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Date Visited</label>
                            <input
                              type="date"
                              required
                              value={dateVisited}
                              onChange={(e) => setDateVisited(e.target.value)}
                              className="w-full bg-surface-container border border-outline-variant rounded-lg px-2.5 py-1.5 text-xs text-on-surface outline-none focus:ring-1 focus:ring-primary"
                            />
                          </div>

                          {/* Budget spent */}
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Budget ($)</label>
                            <input
                              type="number"
                              placeholder="e.g. 120"
                              value={budgetSpent}
                              onChange={(e) => setBudgetSpent(e.target.value)}
                              className="w-full bg-surface-container border border-outline-variant rounded-lg px-2.5 py-1.5 text-xs text-on-surface outline-none focus:ring-1 focus:ring-primary"
                            />
                          </div>
                        </div>

                        {/* Experience */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Personal Experience</label>
                          <input
                            type="text"
                            placeholder="e.g. Breathtaking views, peaceful stroll"
                            value={experience}
                            onChange={(e) => setExperience(e.target.value)}
                            className="w-full bg-surface-container border border-outline-variant rounded-lg px-2.5 py-1.5 text-xs text-on-surface outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>

                        {/* Journal Notes */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Journal Notes</label>
                          <textarea
                            placeholder="Write down details, secret viewpoints, or photogenic highlights..."
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full bg-surface-container border border-outline-variant rounded-lg px-2.5 py-1.5 text-xs text-on-surface outline-none focus:ring-1 focus:ring-primary resize-none"
                          />
                        </div>

                        {/* Photos URLs list */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Photos URLs</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Paste photo URL..."
                              value={photoUrlInput}
                              onChange={(e) => setPhotoUrlInput(e.target.value)}
                              className="flex-1 bg-surface-container border border-outline-variant rounded-lg px-2.5 py-1 text-[10px] text-on-surface outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (photoUrlInput.trim()) {
                                  setPhotos(prev => [...prev, photoUrlInput.trim()]);
                                  setPhotoUrlInput('');
                                }
                              }}
                              className="px-2 py-1 bg-surface-container-high border border-outline-variant hover:bg-surface-container-highest rounded-lg text-xs font-semibold text-primary cursor-pointer shrink-0"
                            >
                              Add
                            </button>
                          </div>
                          {photos.length > 0 && (
                            <div className="flex gap-1.5 overflow-x-auto py-1 no-scrollbar">
                              {photos.map((url, idx) => (
                                <div key={idx} className="relative w-8 h-8 rounded border border-outline-variant shrink-0 overflow-hidden">
                                  <img src={url} alt="Added" className="w-full h-full object-cover" />
                                  <button
                                    type="button"
                                    onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))}
                                    className="absolute inset-0 bg-black/60 text-white flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-[8px]"
                                  >
                                    Del
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={savingMemory}
                          className="w-full py-2 bg-primary text-white hover:bg-primary/95 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
                        >
                          {savingMemory ? 'Saving Log...' : 'Save Exploration Memory'}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <MobileBottomNav activeSegment="map" />
    </div>
  );
}

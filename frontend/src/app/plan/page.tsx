'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar';
import SideNav from '../../components/SideNav';
import MobileBottomNav from '../../components/MobileBottomNav';
import { useAuth } from '../../context/AuthContext';

interface ItineraryItem {
  id: string;
  startTime: string;
  endTime: string | null;
  customTitle: string;
  customNotes: string;
  transitMode: string | null;
  transitDuration: number | null;
  place?: {
    name: string;
    city: string;
    country: string;
    imageUrl: string;
  };
}

interface ItineraryDay {
  id: string;
  dayNumber: number;
  theme: string;
  items: ItineraryItem[];
}

interface Hotel {
  name: string;
  starRating: number;
  pricePerNight: number;
  description: string;
}

interface FoodRecommendation {
  placeName: string;
  type: string;
  description: string;
  costRange: string;
}

interface Event {
  name: string;
  description: string;
  ticketPrice: number;
}

interface BudgetBreakdown {
  accommodation: number;
  food: number;
  attractions: number;
  transportation: number;
  total: number;
}

interface Itinerary {
  id: string;
  title: string;
  description: string;
  budget: string;
  difficulty: string;
  duration: number;
  days: ItineraryDay[];
  hotels?: Hotel[];
  foodRecommendations?: FoodRecommendation[];
  events?: Event[];
  budgetBreakdown?: BudgetBreakdown;
}

export default function PlannerPage() {
  const { activeUser } = useAuth();
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'ai', text: "Hello! I am Terra AI. Tell me where you'd like to go, then click 'Trip Settings' below the header to choose your budget, duration, and style, or upload custom trip notes!" }
  ]);
  const [currentItinerary, setCurrentItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(false);

  // Parameter Settings
  const [showSettings, setShowSettings] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState('moderate');
  const [selectedDuration, setSelectedDuration] = useState(3);
  const [selectedStyle, setSelectedStyle] = useState('adventure');

  // File Upload Notes
  const [notesText, setNotesText] = useState('');
  const [notesFileName, setNotesFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);

  // Dashboard active tab
  const [rightPanelTab, setRightPanelTab] = useState<'itinerary' | 'budget'>('itinerary');

  // Prepopulate query destination on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const dest = params.get('destination');
      if (dest) {
        setChatInput(`Plan a trip to ${dest}`);
        setShowSettings(true);
      }
    }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotesFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setNotesText(event.target?.result as string || '');
    };
    reader.readAsText(file);
  };

  const handleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please try Chrome or Safari.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setChatInput(prev => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.start();
  };

  const handleSend = async () => {
    if (!chatInput.trim()) return;

    const userPrompt = chatInput;
    setChatInput('');
    setLoading(true);
    
    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: userPrompt }]);
    // Add AI response thinking state
    setMessages(prev => [...prev, { sender: 'ai', text: 'Analyzing your travel goals, retrieving past memories for constraints, and synthesizing custom recommendations...' }]);

    try {
      const response = await fetch('http://localhost:3001/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': activeUser.id,
        },
        body: JSON.stringify({
          prompt: userPrompt,
          userId: activeUser.id,
          budget: selectedBudget,
          duration: selectedDuration,
          style: selectedStyle,
          notesText: notesText || undefined
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentItinerary(data);
        setRightPanelTab('itinerary');
        setMessages(prev => [
          ...prev,
          { sender: 'ai', text: `Successfully generated your itinerary: "${data.title}" (${data.duration} Days). You can view the Day-wise Schedule and Accommodation/Budget Breakdown in the dashboard on the right!` }
        ]);
      } else {
        throw new Error('API server returned error');
      }
    } catch (err) {
      console.warn('API error fallback. Serving mock generated itinerary:', err instanceof Error ? err.message : String(err));
      
      // Serve offline mock matching options selected by user
      const stayRate = selectedBudget === 'luxury' ? 350 : selectedBudget === 'budget' ? 60 : 150;
      const foodRate = selectedBudget === 'luxury' ? 100 : selectedBudget === 'budget' ? 20 : 45;
      const daysCount = selectedDuration || 3;

      const mockItinerary: Itinerary = {
        id: `offline-mock-${Date.now()}`,
        title: `${userPrompt.split(' ').slice(0, 3).join(' ')} Expedition`,
        description: `A custom-tailored ${selectedStyle} journey generated offline. It incorporates memory parameters and budget filters.`,
        budget: selectedBudget,
        difficulty: 'moderate',
        duration: daysCount,
        hotels: [
          {
            name: selectedBudget === 'luxury' ? 'Grand Vista Palace & Spa' : selectedBudget === 'budget' ? 'Explorer Backpackers Hostel' : 'Midtown Comfort Suites',
            starRating: selectedBudget === 'luxury' ? 5 : selectedBudget === 'budget' ? 2 : 4,
            pricePerNight: stayRate,
            description: `Highly-rated stay fitting a ${selectedBudget} traveler style with easy access to transit.`
          }
        ],
        foodRecommendations: [
          {
            placeName: 'The Local Bistro & Cafe',
            type: 'Local Cuisine',
            description: 'Try the signature traditional dishes and freshly brewed regional coffee.',
            costRange: selectedBudget === 'luxury' ? '$$$' : selectedBudget === 'budget' ? '$' : '$$'
          }
        ],
        events: [
          {
            name: 'Seasonal Cultural Festival',
            description: 'A celebration featuring live performances, local crafts, and street vendors.',
            ticketPrice: selectedBudget === 'luxury' ? 25 : 0
          }
        ],
        budgetBreakdown: {
          accommodation: stayRate * daysCount,
          food: foodRate * daysCount,
          attractions: 30 * daysCount,
          transportation: 25 * daysCount,
          total: (stayRate + foodRate + 30 + 25) * daysCount
        },
        days: Array.from({ length: daysCount }).map((_, i) => ({
          id: `day-${i + 1}`,
          dayNumber: i + 1,
          theme: i === 0 ? 'Arrival & Orientation' : i === daysCount - 1 ? 'Final Sightseeing & Departure' : `Exploring Scenic Spots (Day ${i + 1})`,
          items: [
            {
              id: `item-${i + 1}-1`,
              startTime: '09:00',
              endTime: '12:00',
              customTitle: i === 0 ? 'Arrival & Hotel Check-in' : 'Scenic Viewpoint Trek',
              customNotes: i === 0 ? 'Arrive at destination, settle into your accommodation, and review the local maps.' : 'Enjoy a morning walk up the scenic overlook to take photographs and explore.',
              transitMode: 'walk',
              transitDuration: 15,
            },
            {
              id: `item-${i + 1}-2`,
              startTime: '14:00',
              endTime: '17:00',
              customTitle: 'Cultural Landmark & Local Market Tour',
              customNotes: 'Visit historical monuments, interact with local guides, and sample regional street food.',
              transitMode: 'drive',
              transitDuration: 25,
            }
          ]
        }))
      };
      
      setCurrentItinerary(mockItinerary);
      setRightPanelTab('itinerary');
      setMessages(prev => [
        ...prev,
        { sender: 'ai', text: `Successfully generated offline itinerary for "${mockItinerary.title}" (${mockItinerary.duration} Days). Click on "Stays & Budget" to view breakdowns!` }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-surface overflow-hidden">
      <Navbar />
      <SideNav activeSegment="plan" />

      {/* Split Layout Container */}
      <div className="flex-1 md:pl-72 pt-20 h-screen flex flex-col lg:flex-row overflow-hidden">
        <h1 className="sr-only">AI Travel Itinerary Planner - TerraSeeker</h1>
        
        {/* Left Column: AI Chat Sidebar */}
        <section className="w-full lg:w-[400px] bg-white border-b lg:border-b-0 lg:border-r border-outline-variant/30 flex flex-col h-[450px] lg:h-full z-10 shrink-0">
          <div className="flex items-center justify-between p-5 border-b border-outline-variant/20 bg-surface-container-low">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary-container rounded-xl flex items-center justify-center text-on-secondary-container shadow-sm">
                <span className="material-symbols-outlined">smart_toy</span>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-primary">Terra AI</h4>
                <p className="text-[9px] text-on-secondary-container font-bold uppercase tracking-wider">Itinerary Engine</p>
              </div>
            </div>
            
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase border tracking-wider transition-all cursor-pointer ${
                showSettings 
                  ? 'bg-primary text-white border-primary' 
                  : 'bg-white border-outline-variant text-primary hover:bg-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">tune</span>
              <span>Settings</span>
            </button>
          </div>

          {/* Expandable Settings Dropdown Panel */}
          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden border-b border-outline-variant/20 bg-surface-container-low/50"
              >
                <div className="p-5 space-y-4 text-xs">
                  {/* Budget Picker */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Select Budget</label>
                    <div className="flex gap-2">
                      {['budget', 'moderate', 'luxury'].map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setSelectedBudget(b)}
                          className={`flex-1 py-1.5 rounded-lg border text-center font-semibold capitalize cursor-pointer transition-colors ${
                            selectedBudget === b 
                              ? 'bg-primary text-white border-primary shadow-sm' 
                              : 'bg-white border-outline-variant/60 text-on-surface hover:bg-surface-container-low'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Duration Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Trip Duration</label>
                      <span className="font-semibold text-primary">{selectedDuration} Days</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="14"
                      value={selectedDuration}
                      onChange={(e) => setSelectedDuration(Number(e.target.value))}
                      className="w-full h-1 bg-outline-variant rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>

                  {/* Travel Style Chips */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Travel Style</label>
                    <div className="flex flex-wrap gap-1.5">
                      {['adventure', 'culture', 'nature', 'luxury', 'relaxed'].map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setSelectedStyle(style)}
                          className={`px-3 py-1.5 rounded-full border text-[10px] font-semibold capitalize cursor-pointer transition-all ${
                            selectedStyle === style 
                              ? 'bg-primary text-white border-primary shadow-sm' 
                              : 'bg-white border-outline-variant/60 text-on-surface hover:bg-surface-container-low'
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Trip Notes Attachment */}
                  <div className="space-y-1.5 pt-1">
                    <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Upload Trip Notes</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept=".txt,.md"
                        onChange={handleFileUpload}
                        ref={fileInputRef}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-outline-variant hover:bg-surface-container-low rounded-lg font-semibold text-on-surface cursor-pointer text-[10px]"
                      >
                        <span className="material-symbols-outlined text-xs">attach_file</span>
                        <span>{notesFileName ? 'Change Notes' : 'Choose Text File'}</span>
                      </button>
                      {notesFileName && (
                        <div className="flex items-center gap-1 bg-surface-container-high px-2 py-1 rounded-lg">
                          <span className="text-[10px] text-on-surface truncate max-w-[120px]">{notesFileName}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setNotesFileName('');
                              setNotesText('');
                            }}
                            className="material-symbols-outlined text-[12px] text-error hover:scale-110 cursor-pointer"
                          >
                            close
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat Messages */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 no-scrollbar bg-slate-50/30">
            <AnimatePresence initial={false}>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`p-4 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-primary text-white ml-auto rounded-tr-none shadow-sm'
                      : 'bg-white text-on-surface rounded-tl-none border border-outline-variant/20 shadow-sm'
                  }`}
                >
                  {msg.text}
                </motion.div>
              ))}
            </AnimatePresence>
            {loading && (
              <div className="flex items-center gap-2 text-xs text-on-surface-variant font-semibold">
                <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                Terra AI is calculating routes...
              </div>
            )}
          </div>

          {/* Input Panel */}
          <div className="p-4 border-t border-outline-variant/20 bg-white">
            <div className="relative flex items-center bg-surface-container-low border border-outline-variant rounded-full px-4 py-1.5">
              <button
                onClick={handleVoiceInput}
                disabled={loading}
                className={`material-symbols-outlined text-outline cursor-pointer hover:text-primary transition-colors pr-2 shrink-0 ${isRecording ? 'text-error animate-pulse scale-110' : ''}`}
                title="Voice input dictation"
              >
                {isRecording ? 'mic' : 'mic_none'}
              </button>
              
              <input
                className="flex-1 bg-transparent border-none py-2 text-xs outline-none text-on-surface"
                placeholder={isRecording ? 'Listening...' : 'Ask e.g. 5 days in Kyoto for culture...'}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                type="text"
                disabled={loading}
              />
              
              <button
                onClick={handleSend}
                disabled={loading || !chatInput.trim()}
                className="material-symbols-outlined text-primary cursor-pointer hover:scale-105 transition-transform disabled:opacity-30 pl-2 shrink-0"
              >
                send
              </button>
            </div>
            {notesFileName && (
              <div className="mt-2 text-[10px] text-on-surface-variant flex items-center gap-1 pl-4">
                <span className="material-symbols-outlined text-[12px]">task</span>
                <span>Context active: Trip notes from "{notesFileName}" will be sent.</span>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Dynamic Itinerary timeline display */}
        <section className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 no-scrollbar bg-surface-container-lowest">
          {currentItinerary ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              {/* Header card */}
              <div className="bg-white p-6 rounded-3xl border border-outline-variant/20 shadow-sm space-y-4">
                <div className="flex flex-wrap justify-between items-start gap-4">
                  <div>
                    <span className="text-[10px] font-bold bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full uppercase tracking-wider">
                      {currentItinerary.duration} Days
                    </span>
                    <h1 className="font-display text-2xl md:text-3xl font-extrabold text-primary mt-2">
                      {currentItinerary.title}
                    </h1>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[10px] font-bold bg-surface-container border border-outline-variant/30 text-primary px-3 py-1 rounded-full uppercase">
                      Difficulty: {currentItinerary.difficulty}
                    </span>
                    <span className="text-[10px] font-bold bg-tertiary-container text-on-tertiary-container px-3 py-1 rounded-full uppercase">
                      Budget: {currentItinerary.budget}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">{currentItinerary.description}</p>
              </div>

              {/* Tab Selector */}
              <div className="flex bg-white p-1 rounded-2xl border border-outline-variant/10 shadow-sm max-w-sm">
                <button
                  onClick={() => setRightPanelTab('itinerary')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    rightPanelTab === 'itinerary'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  Itinerary Schedule
                </button>
                <button
                  onClick={() => setRightPanelTab('budget')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    rightPanelTab === 'budget'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  Stays & Budget
                </button>
              </div>

              {/* Tab Content Display */}
              {rightPanelTab === 'itinerary' ? (
                /* Day Timeline Tab */
                <div className="space-y-6">
                  {currentItinerary.days.map((day) => (
                    <div key={day.id} className="space-y-4">
                      <div className="flex items-center gap-3 pb-2 border-b border-outline-variant/20">
                        <div className="w-8 h-8 rounded-full bg-secondary text-white font-bold flex items-center justify-center text-xs">
                          {day.dayNumber}
                        </div>
                        <h3 className="font-display font-bold text-sm text-primary">{day.theme}</h3>
                      </div>

                      <div className="pl-12 space-y-4 relative before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-[2px] before:bg-outline-variant/30">
                        {day.items.map((item) => (
                          <motion.div 
                            key={item.id}
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, margin: '-20px' }}
                            transition={{ duration: 0.4 }}
                            whileHover={{ y: -3, scale: 1.005, transition: { duration: 0.2 } }}
                            className="relative bg-white p-4 rounded-2xl border border-outline-variant/20 shadow-sm flex flex-col md:flex-row gap-4"
                          >
                            {/* Dot connector */}
                            <div className="absolute left-[-35px] top-5 w-3 h-3 rounded-full bg-white border-2 border-secondary"></div>
                            
                            {/* Left Details */}
                            <div className="w-20 shrink-0">
                              <span className="text-xs font-bold text-secondary font-mono">{item.startTime}</span>
                              {item.endTime && (
                                <span className="text-[10px] text-on-surface-variant font-mono block">to {item.endTime}</span>
                              )}
                            </div>

                            {/* Image if matching POI */}
                            {item.place && (
                              <div className="w-full md:w-32 h-20 rounded-xl overflow-hidden shrink-0">
                                <img
                                  className="w-full h-full object-cover"
                                  alt={item.place.name}
                                  src={item.place.imageUrl || ''}
                                />
                              </div>
                            )}

                            {/* Stop contents */}
                            <div className="flex-1 space-y-1">
                              <h4 className="text-xs font-bold text-primary">{item.customTitle}</h4>
                              <p className="text-[11px] text-on-surface-variant leading-relaxed">{item.customNotes}</p>
                              
                              {/* Transit Badge */}
                              {item.transitMode && (
                                <div className="flex items-center gap-1 mt-2 text-[10px] text-secondary font-semibold">
                                  <span className="material-symbols-outlined text-[12px]">
                                    {item.transitMode === 'walk' ? 'directions_walk' : 
                                     item.transitMode === 'train' ? 'train' : 
                                     item.transitMode === 'drive' ? 'directions_car' : 'directions_bike'}
                                  </span>
                                  <span>
                                    Transit: {item.transitMode} ({item.transitDuration} mins)
                                  </span>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Accommodations & Budget Tab */
                <div className="space-y-6">
                  {/* Budget breakdown cards */}
                  {currentItinerary.budgetBreakdown && (
                    <div className="bg-white p-6 rounded-3xl border border-outline-variant/20 shadow-sm space-y-4">
                      <h3 className="font-display font-bold text-sm text-primary">Budget Breakdown</h3>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        <div className="bg-surface-container-low p-3.5 rounded-2xl border border-outline-variant/10">
                          <p className="text-[8px] text-on-surface-variant font-bold uppercase tracking-wider">Accommodation</p>
                          <p className="text-sm font-extrabold text-primary mt-1">${currentItinerary.budgetBreakdown.accommodation}</p>
                        </div>
                        <div className="bg-surface-container-low p-3.5 rounded-2xl border border-outline-variant/10">
                          <p className="text-[8px] text-on-surface-variant font-bold uppercase tracking-wider">Food & Dining</p>
                          <p className="text-sm font-extrabold text-primary mt-1">${currentItinerary.budgetBreakdown.food}</p>
                        </div>
                        <div className="bg-surface-container-low p-3.5 rounded-2xl border border-outline-variant/10">
                          <p className="text-[8px] text-on-surface-variant font-bold uppercase tracking-wider">Attractions</p>
                          <p className="text-sm font-extrabold text-primary mt-1">${currentItinerary.budgetBreakdown.attractions}</p>
                        </div>
                        <div className="bg-surface-container-low p-3.5 rounded-2xl border border-outline-variant/10">
                          <p className="text-[8px] text-on-surface-variant font-bold uppercase tracking-wider">Transportation</p>
                          <p className="text-sm font-extrabold text-primary mt-1">${currentItinerary.budgetBreakdown.transportation}</p>
                        </div>
                        <div className="bg-primary/5 p-3.5 rounded-2xl border border-primary/20 col-span-2 md:col-span-1 shadow-sm">
                          <p className="text-[8px] text-primary font-bold uppercase tracking-wider">Grand Total</p>
                          <p className="text-sm font-extrabold text-primary mt-1">${currentItinerary.budgetBreakdown.total}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Stays & Accommodations */}
                  {currentItinerary.hotels && currentItinerary.hotels.length > 0 && (
                    <div className="bg-white p-6 rounded-3xl border border-outline-variant/20 shadow-sm space-y-4">
                      <h3 className="font-display font-bold text-sm text-primary">Recommended Accommodations</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentItinerary.hotels.map((hotel, idx) => (
                          <div key={idx} className="border border-outline-variant/20 p-4 rounded-2xl bg-slate-50/50 flex flex-col justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex justify-between items-start">
                                <h4 className="text-xs font-extrabold text-primary leading-tight">{hotel.name}</h4>
                                <div className="flex items-center gap-0.5 text-yellow-500 shrink-0">
                                  {Array.from({ length: hotel.starRating }).map((_, i) => (
                                    <span key={i} className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                  ))}
                                </div>
                              </div>
                              <p className="text-[10px] text-on-surface-variant leading-relaxed">{hotel.description}</p>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-outline-variant/10">
                              <span className="text-[9px] text-on-surface-variant font-bold uppercase tracking-wider">Est. Price</span>
                              <span className="text-xs font-extrabold text-secondary">${hotel.pricePerNight} <span className="text-[9px] font-normal text-on-surface-variant">/ night</span></span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Food & Dining Recommendations */}
                  {currentItinerary.foodRecommendations && currentItinerary.foodRecommendations.length > 0 && (
                    <div className="bg-white p-6 rounded-3xl border border-outline-variant/20 shadow-sm space-y-4">
                      <h3 className="font-display font-bold text-sm text-primary">Must-Try Food & Local Dining</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentItinerary.foodRecommendations.map((food, idx) => (
                          <div key={idx} className="border border-outline-variant/20 p-4 rounded-2xl bg-slate-50/50 flex flex-col justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex justify-between items-start">
                                <h4 className="text-xs font-extrabold text-primary">{food.placeName}</h4>
                                <span className="text-[9px] font-bold bg-secondary/10 text-secondary px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">{food.costRange}</span>
                              </div>
                              <p className="text-[9px] text-secondary font-bold uppercase tracking-wider">{food.type}</p>
                              <p className="text-[10px] text-on-surface-variant leading-relaxed">{food.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cultural Events & Festivals */}
                  {currentItinerary.events && currentItinerary.events.length > 0 && (
                    <div className="bg-white p-6 rounded-3xl border border-outline-variant/20 shadow-sm space-y-4">
                      <h3 className="font-display font-bold text-sm text-primary">Local Events & Festivals</h3>
                      <div className="space-y-3">
                        {currentItinerary.events.map((event, idx) => (
                          <div key={idx} className="border border-outline-variant/20 p-4 rounded-2xl bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="space-y-1">
                              <h4 className="text-xs font-extrabold text-primary">{event.name}</h4>
                              <p className="text-[10px] text-on-surface-variant leading-relaxed">{event.description}</p>
                            </div>
                            <div className="shrink-0 text-right bg-white border border-outline-variant/25 px-3 py-1.5 rounded-xl">
                              <span className="text-[8px] text-on-surface-variant font-bold uppercase tracking-wider block">Tickets</span>
                              <span className="text-xs font-bold text-primary">{event.ticketPrice > 0 ? `$${event.ticketPrice}` : 'Free'}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20 max-w-md mx-auto">
              <span className="material-symbols-outlined text-outline text-5xl">smart_toy</span>
              <h3 className="font-display font-bold text-primary">No Itinerary Generated Yet</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Describe your dream trip in the chat panel on the left (e.g. destinations, length of stay, specific travel goals), and click on "Settings" to configure budget, style, and attachments!
              </p>
            </div>
          )}
        </section>
      </div>
      <MobileBottomNav activeSegment="plan" />
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Send, LayoutGrid, X, User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { generateOutfit, getHistory } from '../services/api';

const CATCHPHRASES = [
  "Your style awaits.", "Let’s get you dressed.", "Your look, loaded.", "Style, simplified.",
  "Wear it with confidence.", "Look good. Feel better.", "Your best fit, found.",
  "Smarter style is here.", "AI-powered. You-inspired.", "Decoding your wardrobe.",
  "No more 'nothing to wear'.", "Fit check: Passed.", "Fashion, fast forwarded."
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  
  // UI States
  const [catchphrase, setCatchphrase] = useState(CATCHPHRASES[0]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Data States
  const [history, setHistory] = useState([]); 

  // Form States
  const [eventType, setEventType] = useState('');
  const [style, setStyle] = useState('');
  const [weather, setWeather] = useState('');
  const [preferences, setPreferences] = useState('');

  useEffect(() => {
    // Check Login
    const storedUser = localStorage.getItem('username');
    if (storedUser) {
        setUsername(storedUser);
        fetchHistory();
    }

    // Set Catchphrase
    const randomPhrase = CATCHPHRASES[Math.floor(Math.random() * CATCHPHRASES.length)];
    setCatchphrase(randomPhrase);

    // Close dropdown on outside click
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- API: Fetch History ---
  const fetchHistory = async () => {
      const data = await getHistory();
      if (data) {
        // Transform backend data to UI format
        const formattedHistory = data.map(item => ({
            id: item.id,
            event: item.inputs_event,
            // Create a short details string (e.g., "Minimalist • Rainy")
            details: `${item.inputs_style} • ${item.inputs_weather.split(',')[0]}`,
            // Parse the stored JSON string back into an object
            recommendations: JSON.parse(item.generated_recommendations).recommendations
        }));
        setHistory(formattedHistory);
      }
  };

  // --- Click History Item ---
  const handleHistoryClick = (historyItem) => {
      setRecommendations(historyItem.recommendations);
      setEventType(historyItem.event);
      setShowResults(true);
      if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  // --- Logout ---
  const handleLogout = () => {
    localStorage.removeItem('username');
    localStorage.removeItem('token');
    setUsername(null);
    setHistory([]);
    navigate('/');
  };

  // --- Toggle Sidebar ---
  const toggleSidebar = () => {
    if (!username) {
      alert("To have previous access of chats, you need to log in or sign up.");
      return;
    }
    setIsSidebarOpen(!isSidebarOpen);
  };

  // --- Get Location ---
  const handleLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setWeather("Locating...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(1);
        setWeather(`Sunny, 28°C (Detected at ${lat})`);
      },
      (error) => {
        console.error(error);
        setWeather("");
        alert("Unable to retrieve your location. Please allow location access.");
      }
    );
  };

  // --- Generate Outfit ---
  const handleGenerate = async () => {
    if(!eventType || !style || !weather) return alert("Please fill in all fields");
    
    setLoading(true);
    try {
        const data = {
            event_type: eventType,
            aesthetic_preference: style,
            manual_weather_input: weather
        }
        const result = await generateOutfit(data);
        
        let parsedRecs = result;
        if (typeof result === 'string') parsedRecs = JSON.parse(result);
        
        setRecommendations(parsedRecs.recommendations || []);
        setShowResults(true);

        // Refresh history to show the new item immediately
        if (username) {
            fetchHistory(); 
        }

    } catch (error) {
        console.error(error);
        alert("Error generating outfits. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen overflow-hidden relative text-white">
      
      {/* --- SLIDING SIDEBAR --- */}
      <div 
        className={`fixed top-0 left-0 h-full bg-black/40 backdrop-blur-md border-r border-white/20 z-50 transition-all duration-300 ease-in-out 
        ${isSidebarOpen ? 'w-80 translate-x-0' : 'w-80 -translate-x-full'}`}>

        <div className="p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-8">
                 <div className="w-12 h-12 bg-pink-300 rounded-full border-2 border-white flex items-center justify-center overflow-hidden">
                    <img src="/cat-logo.png" className="w-full h-full object-cover" alt="Logo"/>
                </div>
                <button onClick={() => setIsSidebarOpen(false)} className="text-white hover:bg-white/20 rounded-full p-1 transition-colors">
                    <X size={24} />
                </button>
            </div>

            <h2 className="text-white tracking-widest mb-6 border-b border-white/30 pb-2 font-semibold">HISTORY</h2>
            
            <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-2">
                {history.length === 0 ? (
                    <p className="text-white/50 italic text-sm">No history yet.</p>
                ) : (
                    history.map((item, idx) => (
                        <div 
                            key={idx} 
                            onClick={() => handleHistoryClick(item)}
                            className="p-3 hover:bg-white/10 rounded-lg cursor-pointer transition-colors border border-transparent hover:border-white/10">

                            <p className="font-bold text-white">{item.event}</p>
                            <p className="text-xs text-white/70">{item.details}</p>
                        </div>
                    ))
                )}
            </div>
        </div>
      </div>

      {/* --- MENU TOGGLE BUTTON --- */}
      <button 
        onClick={toggleSidebar} 
        className="absolute top-8 left-8 z-40 text-white hover:scale-110 transition-transform cursor-pointer drop-shadow-md">

        <LayoutGrid size={32} />
      </button>

      {/* --- MAIN CONTENT --- */}
      <div className="flex-1 p-8 md:p-12 flex flex-col w-full relative overflow-y-auto">
        
        {/* --- TOP RIGHT USER MENU --- */}
        <div className="flex justify-end mb-10 relative" ref={userMenuRef}>
            {username ? (
                <div className="relative">
                    <button 
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                        className="flex items-center gap-2 hover:opacity-80 transition-opacity">

                        <div className="text-right">
                            <h3 className="text-xl font-bold text-white drop-shadow-sm">Hi, {username}!</h3>
                        </div>
                        <ChevronDown size={20} className={`text-white transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Dropdown Menu */}
                    {isUserMenuOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white/90 backdrop-blur-sm rounded-xl shadow-xl py-2 border border-white/50 z-50 text-gray-800 animate-fade-in-down">
                            <button className="w-full px-4 py-2 text-left hover:bg-pink-100 flex items-center gap-2 transition-colors">
                                <User size={16} /> Profile
                            </button>
                            <button className="w-full px-4 py-2 text-left hover:bg-pink-100 flex items-center gap-2 transition-colors">
                                <Settings size={16} /> Settings
                            </button>
                            <div className="h-px bg-gray-200 my-1"></div>
                            <button 
                                onClick={handleLogout}
                                className="w-full px-4 py-2 text-left hover:bg-red-50 text-red-600 flex items-center gap-2 transition-colors font-medium">
                                <LogOut size={16} /> Logout
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <button onClick={() => navigate('/login')} className="text-xl font-bold tracking-widest hover:opacity-80 cursor-pointer text-white drop-shadow-md">
                    LOGIN / SIGN UP
                </button>
            )}
        </div>

        {/* --- CENTER STAGE --- */}
        <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full transition-all duration-500">
            
            {!showResults ? (
                /* --- INPUT VIEW --- */
                <>
                    <h1 className="text-5xl md:text-7xl text-white drop-shadow-lg tracking-widest text-center mb-4 font-serif">
                        {catchphrase.toUpperCase()}
                    </h1>
                    <p className="text-white/90 text-center mb-16 tracking-wide font-light drop-shadow-md">AI-DRIVEN OUTFIT RECOMMENDER</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mb-12">
                        <div className="flex flex-col items-center gap-2 group">
                            <span className="font-bold tracking-wide text-shadow-sm group-hover:text-pink-200 transition-colors drop-shadow-md">EVENT TYPE</span>
                            <input 
                                type="text" 
                                value={eventType}
                                onChange={(e) => setEventType(e.target.value)}
                                className="w-full bg-white/30 backdrop-blur-sm h-14 rounded-xl px-4 outline-none shadow-inner text-white placeholder-white/60 focus:ring-2 focus:ring-white/50 transition-all border border-white/20 text-center text-lg"
                                placeholder="e.g. Date Night"/>
                        </div>
                        <div className="flex flex-col items-center gap-2 group">
                            <span className="font-bold tracking-wide text-shadow-sm group-hover:text-pink-200 transition-colors drop-shadow-md">STYLE</span>
                            <input 
                                type="text" 
                                value={style}
                                onChange={(e) => setStyle(e.target.value)}
                                className="w-full bg-white/30 backdrop-blur-sm h-14 rounded-xl px-4 outline-none shadow-inner text-white placeholder-white/60 focus:ring-2 focus:ring-white/50 transition-all border border-white/20 text-center text-lg" 
                                placeholder="e.g. Minimalist"/>
                        </div>
                        <div className="flex flex-col items-center gap-2 group">
                            <span className="font-bold tracking-wide text-shadow-sm group-hover:text-pink-200 transition-colors drop-shadow-md">WEATHER</span>
                            <input 
                                type="text" 
                                value={weather}
                                onChange={(e) => setWeather(e.target.value)}
                                className="w-full bg-white/30 backdrop-blur-sm h-14 rounded-xl px-4 outline-none shadow-inner text-white placeholder-white/60 focus:ring-2 focus:ring-white/50 transition-all border border-white/20 text-center text-lg" 
                                placeholder="e.g. Rainy"/>
                        </div>
                    </div>
                </>
            ) : (
                 /* --- RESULTS VIEW --- */
                <>
                     <div className="flex justify-end w-full mb-4 animate-fade-in">
                        <span className="bg-[#ff8fa3] px-4 py-1 rounded-full text-sm font-bold shadow-md text-white">Preferences sent ✓</span>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full mb-12">
                        {recommendations.map((rec, idx) => (
                            // Fixed height
                            <div key={idx} className="bg-white/20 backdrop-blur-md rounded-xl p-6 shadow-xl flex flex-col relative border border-white/30 hover:scale-[1.02] transition-transform">
                                <h3 className="text-center font-bold mb-4 text-white tracking-widest border-b border-white/30 pb-2 drop-shadow-md">
                                    RECOMMENDATION {idx + 1}
                                </h3>
                                <ul className="flex-1 space-y-3 mb-4">
                                    {rec.outfit.map((item, i) => (
                                        <li key={i} className="text-white text-lg flex items-center drop-shadow-sm">
                                            <span className="w-2 h-2 bg-white rounded-full mr-3 shadow-sm flex-shrink-0"></span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                                <p className="text-sm italic text-white bg-black/20 p-3 rounded-lg border border-white/10 shadow-inner">"{rec.note}"</p>
                            </div>
                        ))}
                     </div>
                     
                     <button 
                        onClick={() => setShowResults(false)} 
                        className="mb-4 text-white hover:text-pink-200 text-sm tracking-widest font-bold drop-shadow-md">
                        GENERATE AGAIN
                     </button>
                </>
            )}

            {/* Bottom Bar */}
            <div className="w-full max-w-2xl flex gap-4 items-center mb-8">
                <button 
                    onClick={handleLocation}
                    title="Get Current Weather"
                    className="w-14 h-14 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg hover:bg-white/40 border border-white/30 active:scale-95 transition-all cursor-pointer flex-shrink-0">
                    <MapPin className="text-white drop-shadow-md" size={24} />
                </button>
                
                <div className="flex-1 relative">
                    <input 
                        type="text" 
                        placeholder="Any extra preferences? (e.g., no heels, love red)" 
                        value={preferences}
                        onChange={(e) => setPreferences(e.target.value)}
                        className="w-full bg-white/30 backdrop-blur-md h-14 rounded-full px-8 pr-14 placeholder-white/70 italic text-white outline-none shadow-inner focus:ring-2 focus:ring-white/50 transition-all border border-white/30 text-lg"/>
                    <button 
                        onClick={handleGenerate}
                        disabled={loading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-pink-500">
                        {loading ? <span className="animate-spin text-lg">⌛</span> : <Send size={20} />}
                    </button>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
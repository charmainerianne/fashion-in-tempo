import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Send, LayoutGrid, X } from 'lucide-react';
import { generateOutfit } from '../services/api';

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

  // Form States
  const [eventType, setEventType] = useState('');
  const [style, setStyle] = useState('');
  const [weather, setWeather] = useState('');
  const [preferences, setPreferences] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('username');
    if (storedUser) setUsername(storedUser);

    // Random catchphrase on load
    const randomPhrase = CATCHPHRASES[Math.floor(Math.random() * CATCHPHRASES.length)];
    setCatchphrase(randomPhrase);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('username');
    setUsername(null);
    navigate('/');
  };

  // --- Menu Button ---
  const toggleSidebar = () => {
    if (!username) {
      alert("To have previous access of chats, you need to log in or sign up.");
      return;
    }
    setIsSidebarOpen(!isSidebarOpen);
  };

  // --- Location ---
  const handleLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    // Show temporary loading state in the input
    setWeather("Locating...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // In a real app, we send these coords to a Weather API. For now, simulate a successful detection.
        const lat = position.coords.latitude.toFixed(1);
        setWeather(`Sunny, 28°C (Detected at ${lat})`);
      },
      (error) => {
        console.error(error);
        setWeather(""); // Clear on error
        alert("Unable to retrieve your location. Please allow location access in your browser.");
      }
    );
  };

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
    } catch (error) {
        console.error(error);
        alert("Error generating outfits");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen overflow-hidden relative">
      
      {/* --- SLIDING SIDEBAR (History) --- */}
      <div 
        className={`fixed top-0 left-0 h-full bg-white/10 backdrop-blur-md border-r border-white/20 z-50 transition-all duration-300 ease-in-out 
        ${isSidebarOpen ? 'w-80 translate-x-0' : 'w-80 -translate-x-full'}`}
      >
        <div className="p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-8">
                 <div className="w-12 h-12 bg-pink-300 rounded-full border-2 border-black flex items-center justify-center overflow-hidden">
                    <img src="/cat-logo.png" className="w-full h-full object-cover"/>
                </div>
                <button onClick={() => setIsSidebarOpen(false)} className="text-white hover:bg-white/20 rounded-full p-1">
                    <X size={24} />
                </button>
            </div>

            <h2 className="text-white tracking-widest mb-6 border-b border-white/30 pb-2">HISTORY</h2>
            
            <div className="space-y-4 text-sm text-white/90 flex-1 overflow-y-auto">
                <div className="p-3 hover:bg-white/10 rounded-lg cursor-pointer transition-colors">
                    <p className="font-bold">Casual Date Night</p>
                    <p className="text-xs opacity-70">Minimalist • Rainy</p>
                </div>
                <div className="p-3 hover:bg-white/10 rounded-lg cursor-pointer transition-colors">
                    <p className="font-bold">Job Interview</p>
                    <p className="text-xs opacity-70">Professional • Sunny</p>
                </div>
            </div>
        </div>
      </div>

      {/* --- MENU TOGGLE BUTTON --- */}
      <button 
        onClick={toggleSidebar} 
        className="absolute top-8 left-8 z-40 text-white hover:scale-110 transition-transform cursor-pointer"
      >
        <LayoutGrid size={32} />
      </button>

      {/* --- MAIN CONTENT --- */}
      <div className="flex-1 p-8 md:p-12 flex flex-col w-full">
        
        {/* Top Right Auth */}
        <div className="flex justify-end mb-10">
            {username ? (
                <div className="text-right">
                    <h3 className="text-xl font-bold">Hi, {username}!</h3>
                    <button onClick={handleLogout} className="text-xs underline cursor-pointer hover:text-pink-200">Logout</button>
                </div>
            ) : (
                <button onClick={() => navigate('/login')} className="text-xl font-bold tracking-widest hover:opacity-80 cursor-pointer">
                    LOGIN / SIGN UP
                </button>
            )}
        </div>

        {/* Center Stage */}
        <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full transition-all duration-500">
            
            {!showResults ? (
                /* --- INPUT VIEW --- */
                <>
                    <h1 className="text-5xl md:text-7xl text-white drop-shadow-md tracking-widest text-center mb-4">
                        {catchphrase.toUpperCase()}
                    </h1>
                    <p className="text-white/70 text-center mb-16 tracking-wide">AI-DRIVEN OUTFIT RECOMMENDER</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mb-12">
                        <div className="flex flex-col items-center gap-2 group">
                            <span className="font-bold tracking-wide text-shadow-sm group-hover:text-pink-200 transition-colors">EVENT TYPE</span>
                            <input 
                                type="text" 
                                value={eventType}
                                onChange={(e) => setEventType(e.target.value)}
                                className="w-full bg-[#eebbc3] h-12 rounded-xl px-4 outline-none shadow-inner text-gray-800 focus:ring-2 focus:ring-white/50 transition-all" 
                            />
                        </div>
                        <div className="flex flex-col items-center gap-2 group">
                            <span className="font-bold tracking-wide text-shadow-sm group-hover:text-pink-200 transition-colors">STYLE</span>
                            <input 
                                type="text" 
                                value={style}
                                onChange={(e) => setStyle(e.target.value)}
                                className="w-full bg-[#eebbc3] h-12 rounded-xl px-4 outline-none shadow-inner text-gray-800 focus:ring-2 focus:ring-white/50 transition-all" 
                            />
                        </div>
                        <div className="flex flex-col items-center gap-2 group">
                            <span className="font-bold tracking-wide text-shadow-sm group-hover:text-pink-200 transition-colors">WEATHER</span>
                            <input 
                                type="text" 
                                value={weather}
                                onChange={(e) => setWeather(e.target.value)}
                                className="w-full bg-[#eebbc3] h-12 rounded-xl px-4 outline-none shadow-inner text-gray-800 focus:ring-2 focus:ring-white/50 transition-all" 
                            />
                        </div>
                    </div>
                </>
            ) : (
                 /* --- RESULTS VIEW --- */
                <>
                     <div className="flex justify-end w-full mb-4 animate-fade-in">
                        <span className="bg-[#ff8fa3] px-4 py-1 rounded-full text-sm font-bold shadow-md">Preferences sent ✓</span>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full mb-12">
                        {recommendations.map((rec, idx) => (
                            <div key={idx} className="bg-[#f497aa] rounded-xl p-6 shadow-xl h-80 flex flex-col relative border border-white/20 hover:scale-[1.02] transition-transform">
                                <h3 className="text-center font-bold mb-4 text-white tracking-widest border-b border-white/30 pb-2">
                                    RECOMMENDATION {idx + 1}
                                </h3>
                                <ul className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
                                    {rec.outfit.map((item, i) => (
                                        <li key={i} className="text-white text-lg flex items-center">
                                            <span className="w-2 h-2 bg-white rounded-full mr-2"></span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <p className="text-xs italic mt-4 text-white/90 bg-black/10 p-3 rounded-lg">"{rec.note}"</p>
                            </div>
                        ))}
                     </div>
                     
                     <button 
                        onClick={() => setShowResults(false)} 
                        className="mb-4 text-white hover:text-pink-200 underline decoration-2 underline-offset-4 text-sm tracking-widest"
                     >
                        GENERATE AGAIN
                     </button>
                </>
            )}

            {/* Bottom Bar */}
            <div className="w-full max-w-2xl flex gap-4 items-center">
                <button 
                    onClick={handleLocation}
                    title="Get Current Weather"
                    className="w-12 h-12 bg-[#eebbc3] rounded-full flex items-center justify-center shadow-lg hover:bg-[#dbaabb] active:scale-95 transition-all cursor-pointer"
                >
                    <MapPin className="text-white drop-shadow-sm" />
                </button>
                
                <div className="flex-1 relative">
                    <input 
                        type="text" 
                        placeholder="Any extra preferences? (e.g., no heels, love red)" 
                        value={preferences}
                        onChange={(e) => setPreferences(e.target.value)}
                        className="w-full bg-[#eebbc3] h-12 rounded-full px-6 pr-12 placeholder-white/70 italic text-gray-800 outline-none shadow-inner focus:ring-2 focus:ring-white/50 transition-all" 
                    />
                    <button 
                        onClick={handleGenerate}
                        disabled={loading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? <span className="animate-spin text-xs">⌛</span> : <Send className="text-[#eebbc3] w-4 h-4 ml-0.5" />}
                    </button>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
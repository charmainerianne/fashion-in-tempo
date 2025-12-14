import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Send, LayoutGrid, X, PlusCircle, Lock, Heart, Sparkles } from 'lucide-react';
import { sendChatMessage, getSessions, getSessionMessages, saveOutfitToProfile } from '../services/api';
import api from '../services/api';

const CATCHPHRASES = [
  "Your style awaits.", "Let’s get you dressed.", "Your look, loaded.", "Style, simplified.",
  "Wear it with confidence.", "Look good. Feel better.", "Your best fit, found.",
  "Smarter style is here.", "AI-powered. You-inspired.", "Decoding your wardrobe.",
  "No more 'nothing to wear'.", "Fit check: Passed.", "Fashion, fast forwarded."
];

const EVENT_OPTIONS = [
    "Casual Hangout", "Date", "Job Interview", "Wedding Guest", "Gym / Workout", "Beach Trip",
    "Formal Gala", "Office / Work", "School / University", "Party / Clubbing"
];

const STYLE_OPTIONS = [
    "Minimalist", "Streetwear", "Vintage / Retro", "Business", "Casual", "Formal", "Bohemian", 
    "Preppy", "Grunge", "Athleisure", "Chic", "Dark Academia", "Coquette"
];

const WEATHER_OPTIONS = [
    "Sunny / Hot", "Rainy / Humid", "Cloudy / Overcast", "Stormy", "Cold / Air-conditioned",
    "Windy", "Winter", "Spring", "Summer", "Fall" 
]

const BODY_TYPES = [
    "Petite", "Plus Size", "Tall", "Average", "Muscular", "Curvy"
]

const GENDER_OPTIONS = [
    "Woman", "Man", "Non-binary", "Genderqueer"
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  
  // CHAT STATE
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([]); 
  const [isChatActive, setIsChatActive] = useState(false);
  const [loading, setLoading] = useState(false);

  const [sessions, setSessions] = useState([]);
  
  const [catchphrase, setCatchphrase] = useState(CATCHPHRASES[0]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Generation of image according to the recommendation
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [gender, setGender] = useState("Woman");

  // Form States
  const [eventType, setEventType] = useState('');
  const [style, setStyle] = useState('');
  const [weather, setWeather] = useState('');
  const [userInput, setUserInput] = useState('');
  const [bodyType, setBodyType] = useState(BODY_TYPES[3]);

  useEffect(() => {
    const storedUser = localStorage.getItem('username');
    if (storedUser) {
        setUsername(storedUser);
        loadSessions();
        fetchUserProfile();
    }
    const randomPhrase = CATCHPHRASES[Math.floor(Math.random() * CATCHPHRASES.length)];
    setCatchphrase(randomPhrase);

    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchUserProfile = async () => {
    try {
        const {data} = await api.get('/users/me');
        setAvatarUrl(data.avatar_url);
    } catch (error) {
        console.error("Could not fetch profile avatar");
    }
  };

  const loadSessions = async () => {
      const storedUser = localStorage.getItem('username');
      if (!storedUser) return;

      const data = await getSessions();
      if (data) setSessions(data);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleLogout = () => {
    localStorage.removeItem('username');
    localStorage.removeItem('token');
    navigate('/');
  };

  const handleNewChat = () => {
      setLoading(false);
      setMessages([]);
      setCurrentSessionId(null);
      setIsChatActive(false);

      setEventType('');
      setStyle('');
      setWeather('');
      setUserInput('');
      setGender('');
      setBodyType('');

      setGeneratedImage(null);
      if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  // CLICK HISTORY ITEM
  const handleSessionClick = async (session) => {
      setLoading(true);
      setGeneratedImage(null);
      setCurrentSessionId(session.id);
      
      const msgs = await getSessionMessages(session.id);
      setMessages(msgs);
      
      setIsChatActive(true);
      setLoading(false);
      if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  // CORE CHAT LOGIC
  const sendMessage = async (initialContext = null) => {
    if (loading) return;

    let msgText = userInput;
    if (initialContext) {
        msgText = `I am a ${initialContext.gender} with a ${initialContext.body_type} body type.
        I need an outfit for a ${initialContext.event_type} (${initialContext.aesthetic_preference} style). The weather is ${initialContext.manual_weather_input}. ${userInput}`;
    }
    if (!msgText) return;

    // Update msg immediately
    const tempMsg = { role: 'user', content: msgText };
    setMessages(prev => [...prev, tempMsg]);
    
    setUserInput('');
    setLoading(true);
    setIsChatActive(true);

    try {
        // Call API
        const result = await sendChatMessage(msgText, currentSessionId, initialContext || {});
        
        // Update Session ID
        if (result.session_id) {
            setCurrentSessionId(result.session_id);
            if (username) {
                loadSessions();
            }
        }
        // AI Response
        const aiMsg = { role: 'model', content: result.response };
        setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
        console.error(error);
        alert("Error talking to AI.");
    } finally {
        setLoading(false);
    }
  };

  const handleInitialSubmit = () => {
      if(!eventType || !style || !weather || !gender || !bodyType) return alert("Please fill in all fields.");
      sendMessage({
          event_type: eventType,
          aesthetic_preference: style,
          manual_weather_input: weather,
          gender: gender,
          body_type: bodyType
      });
  };

  const handleGenerateImage = async (outfitDescription) => {
    setIsGeneratingImage(true);
    setGeneratedImage(null);
    try {
        const res = await api.post('/generate-image', {
            description: outfitDescription,
            body_type: bodyType,
            gender: gender
        } , { responseType: 'blob' });
        const imageURL = URL.createObjectURL(res.data);
        setGeneratedImage(imageURL);
    } catch (error) {
        alert("Image generation failed (Model might be busy). Try again!");
    } finally {
        setIsGeneratingImage(false);
    }
  };

  return (
    <div className="flex min-h-screen overflow-hidden relative text-white font-serif">
      {/* SIDEBAR */}
      <div className={`fixed top-0 left-0 h-full bg-black/40 backdrop-blur-md border-r border-white/20 z-50 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-80 translate-x-0' : 'w-80 -translate-x-full'}`}>
        <div className="p-6 flex flex-col h-full">
             <div className="flex justify-between items-center mb-8">
                 <div className="w-12 h-12 bg-pink-300 rounded-full border-2 border-white flex items-center justify-center overflow-hidden">
                    <img src="/cat-logo.png" className="w-full h-full object-cover" alt="Logo"/>
                </div>
                <p className="text-sm font-semibold mb-1">Fashion In-Tempo</p>
                <button onClick={() => setIsSidebarOpen(false)} className="text-white hover:bg-white/20 rounded-full p-1"><X size={24} /></button>
            </div>

            <button onClick={handleNewChat} className="w-full mb-6 bg-white/20 hover:bg-white/30 text-white py-3 rounded-xl flex items-center justify-center gap-2 transition-colors font-bold tracking-wider cursor-pointer">
                <PlusCircle size={20} /> NEW CHAT
            </button>

            <h2 className="text-white tracking-widest mb-4 border-b border-white/30 pb-2 text-sm">HISTORY</h2>
            
            <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-2">
                {username ? (
                    sessions.map((session) => (
                        <div 
                            key={session.id} 
                            onClick={() => handleSessionClick(session)}
                            className={`p-3 rounded-lg cursor-pointer transition-colors border hover:border-white/30 ${currentSessionId === session.id ? 'bg-white/20 border-white/50' : 'hover:bg-white/10 border-transparent'}`}>
                            <p className="font-bold text-white truncate">{session.title || "New Conversation"}</p>
                            <p className="text-xs text-white/70">{new Date(session.created_at).toLocaleDateString()}</p>
                        </div>
                    ))
                ) : (
                    // IF GUEST: Show Login Prompt
                    <div className="flex flex-col items-center justify-center h-48 text-center text-white/60 bg-white/5 rounded-xl p-4 border border-white/10">
                        <Lock className="mb-2 opacity-50" size={24} />
                        <p className="text-sm font-semibold mb-1">Guest Mode</p>
                        <p className="text-xs mb-3 text-white/50">Register to save your outfits and chat history.</p>
                        <button onClick={() => navigate('/AuthPage.jsx')}> </button>
                    </div>
                )}
            </div>
        </div>
      </div>

        {/* Header */}
        <div className="flex-1 p-6 md:p-12 flex flex-col w-full relative h-screen">
            <div className="flex justify-end mb-4 relative" ref={userMenuRef}>
                 <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="absolute top-0 left-0 z-40 text-white hover:scale-110 transition-transform cursor-pointer drop-shadow-md">
                    <LayoutGrid size={32} />
                 </button>

                 <button
                    onClick={() => navigate('/about')}
                    className="mr-4 px-6 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all font-bold tracking-widest text-xs md:text-sm uppercase"> 
                    About System  </button>

                {username ? (
                    <div className="relative">
                        <div
                            className="flex items-center gap-3 cursor-pointer hover:bg-white/10 p-2 rounded-xl transition-all"
                            onClick={() => navigate('/account')} >

                            <div className="text-right hidden md:block">
                                <p className="text-xs text-white/60 uppercase tracking-widest">Welcome,</p>
                                <h3 className="text-lg font-bold drop-shadow-sm leading-tight">{username} !</h3>
                            </div>
                            
                            {/* AVATAR DISPLAY */}
                            <div className="w-10 h-10 rounded-full bg-[#ff8fa3] border-2 border-white overflow-hidden shadow-lg relative">
                                <img 
                                    src={avatarUrl || `https://ui-avatars.com/api/?name=${username}&background=random`} 
                                    alt="Profile" 
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <button onClick={() => navigate('/login')} className="text-lg font-bold">LOGIN</button>
                )}
            </div>

            {/* CONTENT */}
            {!isChatActive ? (
                <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full animate-fade-in">
                    <h1 className="text-4xl md:text-5xl text-white drop-shadow-lg tracking-widest text-center m-2 md:mb-4 leading-tight">{catchphrase.toUpperCase()}</h1>
                    <p className="text-xs md:text-lg text-white/70 text-center mb-12 tracking-wide font-light">AI-DRIVEN OUTFIT RECOMMENDER</p>
                    {/* DROPDOWN */}
                    <div className="grid grid-cols-1 md:grid-cols-6 gap-4 md:gap-4 w-full mb-10">
                        <div className="flex flex-col items-center md:col-span-2 gap-2">
                            <span className="font-bold tracking-wide text-shadow-sm text-xs md:text-base text-white">EVENT TYPE</span>
                            <div className="relative w-full">
                                <select
                                    value={eventType}
                                    onChange={(e) => setEventType(e.target.value)}
                                    className="w-full bg-white/20 backdrop-blur-md h-12 rounded-xl px-4 text-white border border-white/20 focus:bg-white/30 outline-none appearance-none text-center cursor-pointer"
                                >
                                    <option value="" disabled className="bg-[#5f5a75]/50 text-white">Select Event</option>
                                    {EVENT_OPTIONS.map(opt => <option key={opt} value={opt} className="bg-[#7d6a80] text-white">{opt}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="flex flex-col items-center md:col-span-2 gap-2">
                            <span className="font-bold tracking-wide text-shadow-sm text-xs md:text-base text-white">STYLE</span>
                            <div className="relative w-full">
                                <select
                                    value={style}
                                    onChange={(e) => setStyle(e.target.value)}
                                    className="w-full bg-white/20 backdrop-blur-md h-12 rounded-xl px-4 text-white border border-white/20 focus:bg-white/30 outline-none appearance-none text-center cursor-pointer"
                                >
                                    <option value="" disabled className="bg-[#5f5a75]/50 text-white">Select Style</option>
                                    {STYLE_OPTIONS.map(opt => <option key={opt} value={opt} className="bg-[#7d6a80] text-white">{opt}</option>)}
                                </select>
                            </div>                        
                        </div>

                        <div className="flex flex-col items-center md:col-span-2 gap-2">
                            <span className="font-bold tracking-wide text-shadow-sm text-xs md:text-base text-white">WEATHER</span>
                            <div className="relative w-full">
                                <select
                                    value={weather}
                                    onChange={(e) => setWeather(e.target.value)}
                                    className="w-full bg-white/20 backdrop-blur-md h-12 rounded-xl px-4 text-white border border-white/20 focus:bg-white/30 outline-none appearance-none text-center cursor-pointer"
                                >
                                    <option value="" disabled className="bg-[#5f5a75]/50 text-white">Select Weather</option>
                                    {WEATHER_OPTIONS.map(opt => <option key={opt} value={opt} className="bg-[#7d6a80] text-white">{opt}</option>)}
                                </select>
                            </div>                        
                        </div>

                        <div className="flex flex-col items-center md:col-span-2 md:col-start-2 gap-2">
                            <span className="font-bold tracking-wide text-shadow-sm text-xs md:text-base text-white">IDENTITY</span>
                            <div className="relative w-full">
                                <select
                                    value={gender}
                                    onChange={(e) => setGender(e.target.value)}
                                    className="w-full bg-white/20 backdrop-blur-md h-12 rounded-xl px-4 text-white border border-white/20 focus:bg-white/30 outline-none appearance-none text-center cursor-pointer"
                                >
                                    {GENDER_OPTIONS.map(opt => <option key={opt} value={opt} className="bg-[#7d6a80] text-white">{opt}</option>)}
                                </select>
                            </div>                        
                        </div>

                        <div className="flex flex-col items-center md:col-span-2 gap-2">
                            <span className="font-bold tracking-wide text-shadow-sm text-xs md:text-base text-white">BODY TYPE</span>
                            <div className="relative w-full">
                                <select
                                    value={bodyType}
                                    onChange={(e) => setBodyType(e.target.value)}
                                    className="w-full bg-white/20 backdrop-blur-md h-12 rounded-xl px-4 text-white border border-white/20 focus:bg-white/30 outline-none appearance-none text-center cursor-pointer"
                                >
                                    {BODY_TYPES.map(opt => <option key={opt} value={opt} className="bg-[#7d6a80] text-white">{opt}</option>)}
                                </select>
                            </div>                        
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 overflow-y-auto custom-scrollbar w-full max-w-5xl mx-auto space-y-6 px-2 md:px-4 pb-24">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'user' ? (
                                <div className="bg-black/12 backdrop-blur-md text-white px-6 py-4 rounded-2xl rounded-tr-none max-w-[80%] border border-white/10 shadow-md">{msg.content}</div>
                            ) : (
                                <div className="w-full max-w-[90%] relative group">
                                    {msg.content.type === 'recommendation' ? (
                                        <div className="bg-[#1a1420]/40 backdrop-blur-xl rounded-2xl p-3 md:p-6 border border-white/20 shadow-xl max-w-full">
                                            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
                                                <div className="w-6 h-6 md:w-8 md:h-8 bg-pink-300 rounded-full border border-white flex items-center justify-center overflow-hidden"><img src="/cat-logo.png" className="w-full h-full object-cover"/></div>
                                                <span className="font-bold tracking-wider text-pink-200 text-[15px] md:text-base">FASHION IN-TEMPO SYSTEM</span>
                                            </div>

                                            {/* Outfit Card */}
                                            <div className="bg-white/5 rounded-xl p-3 md:p-6 border border-white/5">
                                                <h3 className="text-md md:text-xl font-bold mb-3 md:mb-4 text-center tracking-widest border-b border-white/10 pb-2">OUTFIT RECOMMENDATION</h3>
                                                <ul className="space-y-2 md:space-y-3 mb-3 md:mb-6">
                                                    {msg.content.outfit?.map((item, i) => (
                                                        <li key={i} className="flex items-start text-xs md:text-base text-white/90 leading-relaxed"><span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-white rounded-full mr-2 md:mr-3 mt-1.5 flex-shrink-0"></span>{item}</li>
                                                    ))}
                                                </ul>
                                                <p className="text-xs md:text-sm bg-black/18 p-3 md:p-4 rounded-lg text-white/90 leading-relaxed">"{msg.content.note}"</p>
                                                {(msg.content.stylist_rationale || msg.content.scent_pairing) && (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 border-t border-white/10 pt-4">
                                                        {msg.content.stylist_rationale && (
                                                            <div className="bg-pink-500/10 p-3 rounded-lg border border-pink-500/20">
                                                                <h4 className="text-pink-200 text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                                                                    Stylist's Rationale
                                                                </h4>
                                                                <p className="text-xs md:text-sm text-white/80 leading-snug">{msg.content.stylist_rationale}</p>
                                                            </div>
                                                        )}
                                                        {msg.content.scent_pairing && (
                                                            <div className="bg-purple-500/10 p-3 rounded-lg border border-pink-500/20">
                                                                <h4 className="text-purple-200 text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                                                                    Scent Pairing
                                                                </h4>
                                                                <p className="text-xs md:text-sm text-white/80 leading-snug">{msg.content.scent_pairing}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                                <div className="mt-6 border-t border-white/20 pt-4">
                                                    <h3 className="text-white font-bold mb-2 text-sm uppercase tracking widest">Visual Try-On Preview</h3>
                                                    {!generatedImage && (
                                                        <button onClick={() => handleGenerateImage(
                                                            (msg.content.outfit ? msg.content.outfit.join(", ") : "Outfit") + ". " + msg.content.note
                                                        )}
                                                        disabled={isGeneratingImage}
                                                        className="bg-[#aa4bb7] hover:bg-[#a61db8] text-white px-4 py-2 rounded-lg transition-all w-full md:w-auto text-xs md:text-sm font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                                        >
                                                            {isGeneratingImage ? (
                                                                <>
                                                                    <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                                                                    Generating Preview...
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Sparkles size={18} className="text-yellow-300"/> Generate Look for My Body Type
                                                                </>
                                                            )}
                                                        </button>
                                                    )}

                                                    {generatedImage && (
                                                        <div className="flex flex-col items-center gap-4 mt-4 animate-fade-in bg-black/20 p-4 rounded-xl border border-white/10">
                                                            <div className="relative group">
                                                                <img 
                                                                    src={generatedImage} 
                                                                    alt="AI Outfit Generation" 
                                                                    className="w-full max-w-sm rounded-xl shadow-2xl border border-white/20"
                                                                />
                                                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-xl pointer-events-none"></div>
                                                            </div>
                                                            
                                                            <a 
                                                                href={generatedImage} 
                                                                download={`fit_outfit_${new Date().getTime()}.png`}
                                                                className="flex items-center gap-2 bg-[#aa4bb7] hover:bg-[#a61db8] text-white px-6 py-2 rounded-lg font-bold text-sm shadow-md hover:scale-105 transition-transform"
                                                            >
                                                                Download Image
                                                            </a>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-[#1a1420]/40 backdrop-blur-md text-white-800 px-4 py-3 md:px-6 md:py-4 rounded-2xl rounded-tl-none shadow-lg inline-block text-xs md:text-base leading-relaxed">{typeof msg.content == 'string' ? msg.content : msg.content.message}</div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                    {loading && ( <div className="text-white animate-pulse">Loading...</div> )}
                    <div ref={messagesEndRef} />
                </div>
            )}

             {/* INPUT BAR */}
            <div className="w-full max-w-3xl mx-auto mt-4 relative z-20">
                <div className="flex-1 relative">
                    <input type="text" placeholder={isChatActive ? "Reply to Fashion System..." : "Any extra preferences?"} value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (isChatActive ? sendMessage() : handleInitialSubmit())} className="w-full bg-white/20 backdrop-blur-md h-10 md:h-12 rounded-full px-4 md:px-6 pr-10 md:pr-12 text-white placeholder-white/60 outline-none border border-white/30 focus:bg-white/30 transition-all shadow-lg text-sm md:text-lg"/>
                    <button onClick={isChatActive ? () => sendMessage() : handleInitialSubmit} disabled={loading} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center text-pink-500 hover:scale-110 transition-transform disabled:opacity-50 cursor-pointer"><Send size={16} /></button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Dashboard;
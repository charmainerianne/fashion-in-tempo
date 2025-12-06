import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Info, Heart, BookOpen, User, Lock } from 'lucide-react';

const AboutPage = () => {
    const navigate = useNavigate();
    const [currentSlide, setCurrentSlide] = useState(0);

    const slides = [
      {
          title: "For Guests Users",
          icon : <Lock className="w-6 h-6 text-gray-400" />,
          steps: [
          "1. No Login Required: Just click the input fields and you're good to go.",
          "2. Get Recommendations: Instant AI outfit ideas.",
          "3. Privacy: Chat history is not saved."
          ]
      },
      {
          title: "For Registered Users",
          icon: <User className="w-6 h-6 text-[#ff8fa3]" />,
          steps: [
              "1. Create Profile: Sign up to unlock all features.",
              "2. History: Access past chat sessions anytime.",
              "3. Status Tags: Earn 'Slay' or 'Icon' badges over time.",
          ]
      }
    ];
  
    const nextSlide = () => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    };
  
    const prevSlide = () => {
      setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
    };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#4a3b52] to-[#2d2436] p-4 md:p-12 text-white font-serif">
      
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-10 flex items-center gap-4">
        <button 
          onClick={() => navigate('/app')} 
          className="text-white/50 hover:text-white flex items-center gap-2 transition-colors text-sm md:text-base">
          <ChevronLeft size={20} /> Back to Dashboard
        </button>
      </div>

      <div className="max-w-4xl mx-auto space-y-8 md:space-y-12 animate-fade-in">
        
        {/* Title Section */}
        <div className="text-center space-y-2 md:space-y-4">
            <div className="inline-block p-3 md:p-4 rounded-full bg-pink-500/20 mb-4">
                <img src="/cat-logo.png" alt="Logo" className="w-16 h-16 object-contain" />
            </div>
            <h1 className="text-3xl md:text-5xl font-bold tracking-widest text-pink-200">ABOUT THE SYSTEM</h1>
            <p className="text-sm md:text-xl text-white/60 font-light px-4">The story behind Fashion In-Tempo</p>
        </div>

        {/* System Information */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/10 shadow-xl">
            <h2 className="text-xl md:text-2xl font-bold mb-4 flex items-center gap-3 text-[#ff8fa3]">
                <Info size={24}/> What is FIT?
            </h2>
            <p className="text-sm md:text-lg leading-relaxed text-white/80 text-justify">
                Fashion In-Tempo [FIT] is an AI-driven outfit recommender designed to decode your wardrobe. 
                Whether you're going to a formal gala or a casual coffee date, our system analyzes your event type, 
                style preferences, and local weather to curate the perfect look for you.
            </p>
        </div>

        {/* Instructions */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/10 shadow-xl relative">
            <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl md:text-2xl font-bold flex items-center gap-3 text-[#ff8fa3]">
                <BookOpen size={24}/> How to Use
            </h2>

            <div className="flex gap-2">
                <button onClick={prevSlide} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-all"><ChevronLeft size={20}/></button>
                <button onClick={nextSlide} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-all"><ChevronRight size={20}/></button>
            </div>
        </div>

        <div className="bg-black/20 rounded-xl p-6 min-h-[200px] flex flex-col justify-center transition-all duration-300">
            <div className="flex items-center gap-3 mb-4 border-b border-white/10 pb-2">
                {slides[currentSlide].icon}
                <h3 className="text-lg md:text-xl font-bold text-white">{slides[currentSlide].title}</h3>
            </div>
            <ul className="space-y-3">
                {slides[currentSlide].steps.map((step, index) => (
                    <li key={index} className="text-white/80 text-sm md:text-base leading-relaxed">
                        {step}
                    </li>
                ))}
            </ul>
        </div>
            
        {/* Dots Indicator */}
        <div className="flex justify-center gap-2 mt-4">
            {slides.map((_, idx) => (
                <div key={idx} className={`w-2 h-2 rounded-full transition-all ${idx === currentSlide ? 'bg-[#ff8fa3] w-4' : 'bg-white/30'}`} />
            ))}
        </div>
    </div>

        {/* Creator Quotes */}
        <div className="bg-gradient-to-r from-pink-500/20 to-purple-500/20 rounded-2xl p-6 md:p-10 text-center border border-white/10">
            <h2 className="text-xl md:text-2xl font-bold mb-8 text-white">Words from the Creators</h2>
            
            <div className="grid grid-gols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                    <p className="text-lg md:text-xl italic font-light">"Match your days with your outfits, and make them know you rock it."</p>
                    <p className="text-xs md:text-sm font-bold text-pink-300 uppercase tracking-widest">— C.R. Bordario</p>
                </div>
                <div className="space-y-2">
                    <p className="text-lg md:text-xl italic font-light">"Dress like you mean it, and walk like you own the moment."</p>
                    <p className="text-xs md:text-sm font-bold text-pink-300 uppercase tracking-widest">— P.G. Lim</p>
                </div>
            </div>
            
            <div className="mt-8 pt-8 border-t border-white/10">
                <p className="text-xs text-white/50">Developed with love for fashion by the FIT Team © 2025</p>
            </div>
        </div>

      </div>
    </div>
  );
};

export default AboutPage;

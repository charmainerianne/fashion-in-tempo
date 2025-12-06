import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex flex-col items-center justify-center text-center p-4">
      {/* Logo Section */}
      <h1 className="text-5xl md:text-8xl font-serif tracking-widest text-white drop-shadow-md flex items-center gap-2">
        FASHION
      </h1>
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6">
        <h1 className="text-5xl md:text-8xl tracking-widest font-serif whitespace-nowrap">
          IN-TEMP
        </h1>
        {/* The Cat Logo as O */}
        <div className="w-12 h-12 md:w-24 md:h-24 bg-pink-300 rounded-full flex items-center justify-center shadow-lg transform transition-transform flex-shrink-0">
           <img src="/cat-logo.png" alt="O" className="w-full h-full object-cover rounded-full" />
        </div>
      </div>

      <p className="text-xs md:text-xl md:text-base tracking-widest font-serif mb-12 uppercase">
        AI-Driven Outfit Recommender
      </p>

      <button 
        onClick={() => navigate('/app')}
        className="bg-[#ff8fa3] text-white px-10 py-3 rounded-full text-lg font-serif font-bold shadow-lg hover:bg-[#ff708a] transition-all cursor-pointer">
        Get Started
      </button>

      {/* Footer */}
      <footer className="absolute bottom-6 w-full text-center text-white/20 text-xs tracking-widest font-sans">
        © 2025 Fashion In-Tempo. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
};

export default LandingPage;
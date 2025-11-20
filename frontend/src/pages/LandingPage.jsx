import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex flex-col items-center justify-center text-center p-4">
      {/* Logo Section */}
      <h1 className="text-6xl md:text-8xl font-normal tracking-widest text-white drop-shadow-md flex items-center gap-2">
        FASHION
      </h1>
      <div className="text-6xl md:text-8xl font-normal tracking-widest text-white drop-shadow-md flex items-center mb-4">
        IN-TEMP
        {/* The Cat Logo acting as the 'O' */}
        <div className="bg-pink-300 rounded-full w-16 h-16 md:w-24 md:h-24 flex items-center justify-center border-2 border-black overflow-hidden mx-1">
           <img src="/cat-logo.png" alt="O" className="w-full h-full object-cover" />
        </div>
      </div>

      <p className="text-sm md:text-base tracking-widest mb-12 uppercase">
        AI-Driven Outfit Recommender
      </p>

      <button 
        onClick={() => navigate('/app')}
        className="bg-[#ff8fa3] text-white px-10 py-3 rounded-full text-lg font-bold shadow-lg hover:bg-[#ff708a] transition-all cursor-pointer"
      >
        Get Started
      </button>

      {/* Decorative bottom visuals */}
      <div className="absolute bottom-10 flex gap-4 opacity-50">
         {/* Little sparkles or flowers could go here */}
      </div>
    </div>
  );
};

export default LandingPage;
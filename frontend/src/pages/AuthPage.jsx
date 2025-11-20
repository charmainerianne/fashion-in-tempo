import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = location.pathname === '/signup'; // Check URL to decide view

  const handleAuth = (e) => {
    e.preventDefault();
    // Here you would usually call your backend login API. For now, simulate a successful login
    localStorage.setItem('username', 'Charmaine'); // Fake saving user
    navigate('/app');
  };

  return (
    <div className="min-h-screen flex flex-col items-center pt-20 p-4 relative">
      
      {/* Back Button */}
      <button onClick={() => navigate('/')} className="absolute top-10 left-10 text-white hover:opacity-80 cursor-pointer">
        <ChevronLeft size={40} />
      </button>

      <h1 className="text-5xl md:text-6xl mb-12 text-white drop-shadow-md text-center">
        {isSignup ? 'CREATE ACCOUNT' : 'LOG IN'}
      </h1>

      <form onSubmit={handleAuth} className="flex flex-col gap-6 w-full max-w-md">
        
        {/* Username only for Signup */}
        {isSignup && (
          <div className="flex flex-col">
            <input type="text" required className="bg-[#eebbc3] p-4 rounded-xl text-gray-700 placeholder-white outline-none shadow-inner" />
            <span className="text-xs text-white ml-2 mt-1 italic">USERNAME</span>
          </div>
        )}

        <div className="flex flex-col">
          <input type="email" required className="bg-[#eebbc3] p-4 rounded-xl text-gray-700 placeholder-white outline-none shadow-inner" />
          <span className="text-xs text-white ml-2 mt-1 italic">EMAIL</span>
        </div>

        <div className="flex flex-col">
          <input type="password" required className="bg-[#eebbc3] p-4 rounded-xl text-gray-700 placeholder-white outline-none shadow-inner" />
          <span className="text-xs text-white ml-2 mt-1 italic">PASSWORD</span>
        </div>

        {!isSignup && (
          <p className="text-center text-sm mt-2">
            Don't have an account? 
            <span onClick={() => navigate('/signup')} className="text-blue-700 font-bold cursor-pointer ml-1">
               Create an account
            </span>
          </p>
        )}

        <div className="flex justify-center mt-8">
          <button type="submit" className="bg-[#ff8fa3] px-8 py-3 rounded-full font-bold shadow-lg hover:bg-[#ff708a] cursor-pointer">
            {isSignup ? 'Create Account' : 'LOG IN'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AuthPage;
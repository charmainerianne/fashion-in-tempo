import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Loader2 } from 'lucide-react';
import { loginUser, signupUser } from '../services/auth';

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = location.pathname === '/signup';

  // State for inputs
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
        if (isSignup) {
            // HANDLE SIGN UP
            await signupUser(username, email, password);
            alert("Account created! Please check your email and log in.");
            navigate('/login');
        } else {
            // HANDLE LOGIN
            const data = await loginUser(username, password);
            
            // Save the token to browser storage
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('username', data.username);
            
            navigate('/app');
        }
    } catch (err) {
        console.error(err);
        // Show the specific error message from the backend
        setError(err.detail || "Authentication failed. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center pt-20 p-4 relative transition-all duration-500 font-serif">
      
      {/* Back Button */}
      <button onClick={() => navigate('/')} className="absolute top-10 left-10 text-white hover:opacity-80 cursor-pointer">
        <ChevronLeft size={40} />
      </button>

      <h1 className="text-5xl md:text-6xl mb-12 text-white drop-shadow-md text-center tracking-widest">
        {isSignup ? 'CREATE ACCOUNT' : 'LOG IN'}
      </h1>

      <form onSubmit={handleAuth} className="flex flex-col gap-6 w-full max-w-md">
        
        {/* Show Error if any */}
        {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative text-center">
                {error}
            </div>
        )}

        {/* Username Input */}
        <div className="flex flex-col">
          <input 
            type="text" 
            required 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="bg-[#eebbc3] p-4 rounded-xl text-gray-700 placeholder-white/70 outline-none shadow-inner focus:ring-2 focus:ring-white"/>

          <span className="text-xs text-white ml-2 mt-1 italic tracking-wider">USERNAME</span>
        </div>

        {/* Email Input */}
        {isSignup && (
          <div className="flex flex-col">
            <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[#eebbc3] p-4 rounded-xl text-gray-700 placeholder-white/70 outline-none shadow-inner focus:ring-2 focus:ring-white"/>

            <span className="text-xs text-white ml-2 mt-1 italic tracking-wider">EMAIL</span>
          </div>
        )}

        {/* Password Input */}
        <div className="flex flex-col">
          <input 
            type="password" 
            required 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-[#eebbc3] p-4 rounded-xl text-gray-700 placeholder-white/70 outline-none shadow-inner focus:ring-2 focus:ring-white"/>

          <span className="text-xs text-white ml-2 mt-1 italic tracking-wider">PASSWORD</span>
        </div>

        {!isSignup && (
          <p className="text-center text-sm mt-2 text-white/90">
            Don't have an account? 
            <span onClick={() => navigate('/signup')} className="text-white font-bold cursor-pointer ml-1 hover:underline">
               Create an account
            </span>
          </p>
        )}

        <div className="flex justify-center mt-8">
          <button 
            type="submit" 
            disabled={loading}
            className="bg-[#ff8fa3] px-10 py-3 rounded-full font-bold text-white shadow-lg hover:bg-[#ff708a] hover:scale-105 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">

            {loading && <Loader2 className="animate-spin w-4 h-4" />}
            {isSignup ? 'Create Account' : 'LOG IN'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AuthPage;
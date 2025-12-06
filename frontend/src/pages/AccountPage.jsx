import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Settings, LogOut, Camera, Save, Lock, ChevronLeft, Award } from 'lucide-react';
import { getProfile, updateProfile, changePassword } from '../services/user';

const AccountPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState({ username: '', email: '', avatar_url: '', bio: '', created_at: '' });

  // State for forms
  const [editMode, setEditMode] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newAvatar, setNewAvatar] = useState('');
  const [newBio, setNewBio] = useState('');
  const [savedOutfits, setSavedOutfits] = useState([]);
  
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await getProfile();
      setUser(data);
      setNewUsername(data.username);
      setNewAvatar(data.avatar_url || '');
      setNewBio(data.bio || '');
    } catch (error) {
      console.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  // HANDLE IMAGE FILE UPLOAD
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setNewAvatar(reader.result);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const updated = await updateProfile({ 
        username: newUsername, 
        avatar_url: newAvatar,
        bio: newBio
      });
      setUser(updated);
      localStorage.setItem('username', updated.username); 
      setEditMode(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    try {
      await changePassword({ current_password: passwords.current, new_password: passwords.new });
      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (error) {
      setMessage({ type: 'error', text: error.detail || 'Incorrect current password.' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/');
  };

  // TAG LOGIC
  const getStatusTag = (dateString) => {
      if (!dateString) return { label: 'New User', icon: '✨' };
      
      const joined = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - joined);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays >= 30) return { label: 'Purr', icon: '🐱' };
      if (diffDays >= 7) return { label: 'Slay', icon: '💅' };
      if (diffDays >= 3) return { label: 'Icon', icon: '🐣' };
      return { label: 'Newbie', icon: '🌱' };
  };

  const status = getStatusTag(user.created_at);

  if (loading) return <div className="text-white text-center mt-20">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#4a3b52] to-[#2d2436] p-2 md:p-4 flex justify-center items-center font-serif">
      
      {/* Back Button */}
      <button onClick={() => navigate('/app')} className="absolute top-4 left-4 md:top-6 md:left-6 text-white/50 hover:text-white flex items-center gap-2 z-50 text-sm md:text-base">
        <ChevronLeft /> Back
      </button>

      {/* UI ADJUSTMENTS */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl w-full max-w-5xl h-[90vh] md:h-[85vh] flex flex-col md:flex-row shadow-2xl overflow-hidden border border-white/10 relative mt-10 md:mt-0">
        
        {/* LEFT SIDEBAR */}
        <div className="w-full md:w-1/4 bg-black/20 p-4 md:p-6 flex md:flex-col justify-between items-center md:items-stretch border-b md:border-b-0 md:border-r border-white/10 shrink-0">
          <div className="flex md:flex-col gap-2 md:gap-4 overflow-x-auto md:overflow-visible w-full">
            <h2 className="text-white/50 text-[10px] md:text-xs font-bold tracking-widest uppercase mb-2 hidden md:block">Account</h2>
            
            <button 
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 md:gap-3 px-3 py-2 md:px-4 md:py-3 rounded-lg whitespace-nowrap text-sm md:text-base ${activeTab === 'profile' ? 'bg-[#ff8fa3] text-white shadow-lg' : 'text-white/70 hover:bg-transparent hover:text-white/70'}`}>
              <User size={16} className="md:w-[18px] md:h-[18px]" /> Profile
            </button>

            <button 
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 md:gap-3 px-3 py-2 md:px-4 md:py-3 rounded-lg whitespace-nowrap text-sm md:text-base ${activeTab === 'settings' ? 'bg-[#ff8fa3] text-white shadow-lg' : 'text-white/70 hover:bg-transparent hover:text-white/70'}`}>
              <Settings size={16} className="md:w-[18px] md:h-[18px]" /> Settings
            </button>
          </div>

          <button onClick={handleLogout} className="hidden md:flex items-center gap-3 px-4 py-3 text-red-300 hover:text-red-100 transition-colors">
            <LogOut size={18} /> Logout
          </button>
        </div>

        {/*  RIGHT CONTENT */}
        <div className="w-full md:w-3/4 p-6 md:p-10 overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <style>{`::-webkit-scrollbar { display: none; }`}</style>

            {message.text && (
                <div className={`mb-6 p-3 text-sm md:text-base rounded-lg text-center ${message.type === 'success' ? 'bg-green-500/20 text-green-200' : 'bg-red-500/20 text-red-200'}`}>
                    {message.text}
                </div>
            )}

            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
                <div className="animate-fade-in pb-10">
                    <div className="flex justify-between items-end mb-6 md:mb-8">
                        <h1 className="text-2xl md:text-3xl text-white font-serif">My Profile</h1>
                        <div className="flex items-center gap-2 bg-[#ff8fa3]/10 px-2 py-1 md:px-3 rounded-full border border-[#ff8fa3]/30">
                            <span className="text-base md:text-lg">{status.icon}</span>
                            <span className="text-[#ff8fa3] text-[10px] md:text-sm font-bold uppercase tracking-wider">{status.label}</span>
                        </div>
                    </div>
                    
                    {/* Avatar Section */}
                    <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8 mb-8 md:mb-10">
                        <div className="relative group">
                            <div 
                                onClick={() => editMode && fileInputRef.current.click()} 
                                className={`w-24 h-24 md:w-32 md:h-32 rounded-full bg-gray-300 overflow-hidden border-4 border-[#ff8fa3] shadow-lg ${editMode ? 'cursor-pointer hover:opacity-80' : ''}`}>
                                <img 
                                    src={editMode ? newAvatar || user.avatar_url : user.avatar_url || `https://ui-avatars.com/api/?name=${user.username}&background=random`} 
                                    alt="Profile" 
                                    className="w-full h-full object-cover"/>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    onChange={handleImageUpload} 
                                    className="hidden" 
                                    accept="image/*"/>
                            </div>
                            {editMode && (
                                <div className="absolute bottom-0 right-0 bg-white text-pink-500 p-1.5 md:p-2 rounded-full shadow-md pointer-events-none">
                                    <Camera size={14} className="md:w-4 md:h-4" />
                                </div>
                            )}
                        </div>

                        <div className="flex-1 w-full space-y-4">
                             <div>
                                <label className="text-[10px] md:text-xs text-white/60 mb-1 block uppercase tracking-wider">Username</label>
                                {editMode ? (
                                    <input 
                                        type="text" 
                                        value={newUsername} 
                                        onChange={(e) => setNewUsername(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 md:p-3 text-sm md:text-base text-white outline-none focus:border-[#ff8fa3]"/>
                                ) : (
                                    <p className="text-xl md:text-2xl text-white font-medium">{user.username}</p>
                                )}
                             </div>

                             {/* BIO FIELD REPLACING URL FIELD */}
                             <div>
                                <label className="text-[10px] md:text-xs text-white/60 mb-2 block uppercase tracking-wider">Bio</label>
                                {editMode ? (
                                    <textarea 
                                        value={newBio} 
                                        onChange={(e) => setNewBio(e.target.value)}
                                        placeholder="Tell us about your style..."
                                        rows="2"
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 md:p-3 text-white text-sm md:text-base outline-none focus:border-[#ff8fa3] resize-none"/>
                                ) : (
                                    <p className="text-white/80 italic text-sm md:text-base">{user.bio || "No bio yet."}</p>
                                )}
                             </div>
                        </div>
                    </div>

                    {/* Email Display */}
                    <div className="bg-white/5 p-3 md:p-4 rounded-xl border border-white/10 mb-8">
                        <label className="text-[10px] md:text-xs text-white/60 mb-1 block uppercase tracking-wider">Email (Private)</label>
                        <p className="text-white/50 text-sm md:text-base">{user.email || 'No email linked'}</p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4 border-b border-white/10 pb-8 mb-8">
                        {editMode ? (
                            <>
                                <button onClick={handleSaveProfile} className="bg-[#ff8fa3] hover:bg-[#ff708a] text-white px-4 py-2 md:px-6 rounded-lg flex items-center gap-2 shadow-lg transition-all text-sm md:text-base">
                                    <Save size={16} /> Save Changes
                                </button>
                                <button onClick={() => { setEditMode(false); loadData(); }} className="text-white/60 hover:text-white px-4 py-2 md:px-6 text-sm md:text-base">
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <button onClick={() => setEditMode(true)} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 md:px-6 rounded-lg flex items-center gap-2 transition-all text-sm md:text-base">
                                <Camera size={16} /> Edit Profile
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
                <div className="animate-fade-in">
                    <h1 className="text-2xl md:text-3xl text-white font-serif mb-6 md:mb-8">Settings</h1>
                    
                    {/* Change Password */}
                    <div className="bg-white/5 p-4 md:p-6 rounded-xl border border-white/10 mb-8">
                        <h3 className="text-white text-base md:text-lg mb-4 flex items-center gap-2"><Lock size={18} /> Change Password</h3>
                        <form onSubmit={handleChangePassword} className="space-y-4">
                            <input 
                                type="password" 
                                placeholder="Current Password"
                                value={passwords.current}
                                onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white text-sm md:text-base outline-none focus:border-[#ff8fa3]"
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <input 
                                    type="password" 
                                    placeholder="New Password"
                                    value={passwords.new}
                                    onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white text-sm md:text-base outline-none focus:border-[#ff8fa3]"
                                />
                                <input 
                                    type="password" 
                                    placeholder="Confirm New Password"
                                    value={passwords.confirm}
                                    onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white text-sm md:text-base outline-none focus:border-[#ff8fa3]"
                                />
                            </div>
                            <button type="submit" className="bg-[#ff8fa3] text-white px-6 py-2 rounded-lg mt-2 shadow-lg hover:bg-[#ff708a] transition-all text-sm md:text-base">
                                Update Password
                            </button>
                        </form>
                    </div>
                </div>
            )}
            
            {/* Mobile Logout Button */}
             <button onClick={handleLogout} className="md:hidden w-full mt-8 bg-red-500/10 text-red-300 py-3 rounded-lg flex items-center justify-center gap-2">
                <LogOut size={16} /> Log Out
            </button>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
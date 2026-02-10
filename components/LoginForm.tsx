import React, { useState } from 'react';
import { authenticateUser } from '../utils';
import { User } from '../types';
import { Lock, Mail } from 'lucide-react';

interface LoginFormProps {
  onLogin: (user: User) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = authenticateUser(email, password);
    if (user) {
      onLogin(user);
    } else {
      setError('Access Denied: Invalid email or password.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600"></div>
        <div className="bg-slate-800 p-8 text-center border-b border-slate-700">
            <div className="flex justify-center mb-6">
                <img 
                    src="https://i.postimg.cc/SxTmySrV/logo-holiday.png" 
                    alt="Mapstone Holiday Homes" 
                    className="h-24 w-auto object-contain"
                />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">MAPSTONE</h1>
            <p className="text-xs text-gold-500 tracking-widest uppercase font-semibold mt-1">Holiday Homes Rental L.L.C</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {error && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center font-medium animate-pulse">
                    {error}
                </div>
            )}
            
            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                    <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-gold-500 outline-none transition-all text-slate-800"
                        placeholder="Authorized email only"
                        required
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                <div className="relative">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-gold-500 outline-none transition-all text-slate-800"
                        placeholder="••••••••"
                        required
                    />
                </div>
            </div>

            <button 
                type="submit" 
                className="w-full bg-slate-900 text-white font-bold py-4 rounded-lg hover:bg-slate-800 transition-all shadow-lg border border-slate-700 flex justify-center items-center group mt-2"
            >
                <span className="text-gold-500 group-hover:text-gold-400 transition-colors">Sign In to Dashboard</span>
            </button>
        </form>
        <div className="bg-slate-50 p-4 text-center border-t border-slate-100">
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">Restricted Access • Authorized Personnel Only</p>
        </div>
      </div>
    </div>
  );
};
import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../App';

export default function Login() {
  const { setAuth } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);

      const res = await axios.post('http://localhost:8000/auth/login', formData);
      const { access_token, role } = res.data;

      localStorage.setItem('token', access_token);
      localStorage.setItem('role', role);
      setAuth({ token: access_token, role });
    } catch (err) {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        
        {/* Header Section */}
        <div className="bg-indigo-600 p-8 text-center">
          <h2 className="text-3xl font-extrabold text-white">Welcome Back</h2>
          <p className="text-indigo-200 mt-2 text-sm">Enter your credentials to access the portal</p>
        </div>

        {/* Form Section */}
        <div className="p-8">
          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <input 
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" 
                type="email" 
                placeholder="you@company.com"
                value={email} 
                onChange={e=>setEmail(e.target.value)} 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input 
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" 
                type="password" 
                placeholder="••••••••"
                value={password} 
                onChange={e=>setPassword(e.target.value)} 
                required 
              />
            </div>
            
            <button 
              disabled={loading}
              className={`w-full py-3 px-4 rounded-lg text-white font-bold shadow-md transition-all 
                ${loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5'}`}
            >
              {loading ? 'Signing in...' : 'Sign In Dashboard'}
            </button>
          </form>

          {/* Demo Credentials Box */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide text-center mb-3">Demo Access</p>
            <div className="bg-slate-50 p-3 rounded-lg text-center text-sm text-slate-600 space-y-1">
              <p><span className="font-semibold">User:</span> hire-me@anshumat.org</p>
              <p><span className="font-semibold">Pass:</span> HireMe@2025!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
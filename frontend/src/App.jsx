
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

export const AuthContext = React.createContext(null);

function App() {
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (token) setAuth({ token, role });
  }, []);

  const logout = () => {
    localStorage.clear();
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ auth, setAuth, logout }}>
      <Router>
        {/* Background changed to a slight off-white for better contrast */}
        <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
           
           {/* Navbar: Added gradient, blur effect, and better button styling */}
           <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">P</div>
                    <h1 className="font-extrabold text-xl tracking-tight text-slate-800">PayMaster<span className="text-indigo-600">.</span></h1>
                  </div>
                  
                  {auth && (
                    <div className="flex items-center gap-6">
                      <div className="hidden md:flex flex-col items-end">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Role</span>
                        <span className="text-sm font-semibold text-slate-700 capitalize">{auth.role}</span>
                      </div>
                      <button 
                        onClick={logout} 
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
           </nav>
           
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Routes>
              <Route path="/login" element={!auth ? <Login /> : <Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={auth ? <Dashboard /> : <Navigate to="/login" />} />
              <Route path="*" element={<Navigate to={auth ? "/dashboard" : "/login"} />} />
            </Routes>
           </div>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;
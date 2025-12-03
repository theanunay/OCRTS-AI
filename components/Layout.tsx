
import React from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Shield, LayoutDashboard, FileText, LogOut, Users, Menu, X, PlusCircle, Mail, Phone } from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, userProfile, logout } = useAuth();
  const navigate = ReactRouterDOM.useNavigate();
  const location = ReactRouterDOM.useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path ? 'bg-indigo-700 text-white' : 'text-indigo-100 hover:bg-indigo-600';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-indigo-800 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center cursor-pointer" onClick={() => navigate('/')}>
              <Shield className="h-8 w-8 text-indigo-300" />
              <span className="ml-2 text-xl font-bold tracking-tight">OCRTS</span>
            </div>
            
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <ReactRouterDOM.Link to="/" className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/')}`}>Home</ReactRouterDOM.Link>
                
                {user ? (
                  <>
                    {userProfile && <span className="px-3 py-2 text-sm font-medium text-indigo-300">Welcome, {userProfile.displayName}</span>}
                    <ReactRouterDOM.Link to="/dashboard" className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/dashboard')}`}>Dashboard</ReactRouterDOM.Link>
                    {userProfile?.role === UserRole.ADMIN && (
                      <ReactRouterDOM.Link to="/admin" className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/admin')}`}>Admin Panel</ReactRouterDOM.Link>
                    )}
                    <button onClick={handleLogout} className="px-3 py-2 rounded-md text-sm font-medium text-red-200 hover:bg-red-700 hover:text-white flex items-center">
                      <LogOut className="w-4 h-4 mr-1" /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <ReactRouterDOM.Link to="/login" className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/login')}`}>Login</ReactRouterDOM.Link>
                    <ReactRouterDOM.Link to="/register" className="bg-indigo-500 hover:bg-indigo-600 px-3 py-2 rounded-md text-sm font-medium">Register</ReactRouterDOM.Link>
                  </>
                )}
              </div>
            </div>

            <div className="-mr-2 flex md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="bg-indigo-800 inline-flex items-center justify-center p-2 rounded-md text-indigo-200 hover:text-white hover:bg-indigo-700 focus:outline-none"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <ReactRouterDOM.Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-indigo-700">Home</ReactRouterDOM.Link>
              {user ? (
                <>
                  <ReactRouterDOM.Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-indigo-700">Dashboard</ReactRouterDOM.Link>
                  {userProfile?.role === UserRole.ADMIN && (
                     <ReactRouterDOM.Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-indigo-700">Admin Panel</ReactRouterDOM.Link>
                  )}
                  <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-200 hover:bg-red-700">Logout</button>
                </>
              ) : (
                <>
                  <ReactRouterDOM.Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-indigo-700">Login</ReactRouterDOM.Link>
                  <ReactRouterDOM.Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-indigo-200 hover:bg-indigo-700">Register</ReactRouterDOM.Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <footer className="bg-gray-800 text-white">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {/* Column 1: Government Info */}
                <div className="space-y-4">
                    <div className="flex items-center">
                        <Shield className="h-10 w-10 text-indigo-400" />
                        <span className="ml-3 text-xl font-bold">OCRTS Portal</span>
                    </div>
                    <p className="text-sm text-gray-400">
                        Official Portal for Online Crime Reporting & Tracking System. An initiative by the Government of India to empower citizens.
                    </p>
                </div>

                {/* Column 2: Quick Links */}
                <div>
                    <h3 className="text-sm font-semibold tracking-wider uppercase">Quick Links</h3>
                    <ul className="mt-4 space-y-2">
                        <li><ReactRouterDOM.Link to="/" className="text-base text-gray-300 hover:text-white">Home</ReactRouterDOM.Link></li>
                        <li><ReactRouterDOM.Link to="/login" className="text-base text-gray-300 hover:text-white">File a Complaint</ReactRouterDOM.Link></li>
                        <li><ReactRouterDOM.Link to="/dashboard" className="text-base text-gray-300 hover:text-white">My Dashboard</ReactRouterDOM.Link></li>
                    </ul>
                </div>
                
                {/* Column 3: Support (Demo) */}
                <div>
                    <h3 className="text-sm font-semibold tracking-wider uppercase">Support (Demo)</h3>
                    <ul className="mt-4 space-y-3">
                        <li className="flex items-center text-base text-gray-300">
                            <Mail className="w-4 h-4 mr-2" /> support.ocrts@gov.in
                        </li>
                        <li className="flex items-center text-base text-gray-300">
                            <Phone className="w-4 h-4 mr-2" /> Toll-Free: 1800-000-0000
                        </li>
                        <li className="flex items-center text-base text-gray-300 font-bold">
                            Emergency: 112
                        </li>
                    </ul>
                </div>

                {/* Column 4: Disclaimer */}
                <div>
                    <h3 className="text-sm font-semibold tracking-wider uppercase">Disclaimer</h3>
                    <p className="mt-4 text-sm text-gray-400">
                        This is an official government portal. Misuse of this system is a punishable offense under the Indian Penal Code.
                    </p>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="mt-12 border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
                <p>&copy; {new Date().getFullYear()} Government of India. All Rights Reserved.</p>
                <p className="mt-4 md:mt-0">Designed by <span className="font-semibold text-gray-200">AnuNay SiNgh</span></p>
            </div>
        </div>
      </footer>
    </div>
  );
};

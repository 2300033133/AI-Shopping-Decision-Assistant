// ============================================================
// ShopWise AI — Navbar Component
// ============================================================
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, BarChart3, Heart, Menu, X, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { state } = useApp();

  const links = [
    { to: '/', label: 'Home', icon: Sparkles },
    { to: '/browse', label: 'Browse', icon: ShoppingBag },
    { to: '/compare', label: 'Compare', icon: BarChart3, badge: state.comparisonList.length },
    { to: '/saved', label: 'Saved', icon: Heart, badge: state.savedProducts.length },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-surface-200/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-accent-600 flex items-center justify-center shadow-md group-hover:shadow-glow transition-shadow duration-300">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold bg-gradient-to-r from-primary-700 to-accent-600 bg-clip-text text-transparent leading-tight">
                ShopWise AI
              </span>
              <span className="text-[10px] text-surface-400 font-medium -mt-0.5 hidden sm:block">
                Smart Shopping Assistant
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(link => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 shadow-sm'
                      : 'text-surface-600 hover:text-primary-700 hover:bg-surface-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                  {link.badge ? (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary-600 text-white text-[10px] font-bold flex items-center justify-center animate-scale-in">
                      {link.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl text-surface-600 hover:bg-surface-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl border-b border-surface-200 animate-fade-in-down">
          <div className="px-4 py-3 space-y-1">
            {links.map(link => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-surface-600 hover:bg-surface-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {link.label}
                  {link.badge ? (
                    <span className="ml-auto w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center">
                      {link.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}

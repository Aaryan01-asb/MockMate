import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_TABS = [
  { label: 'Mock Interviews', to: '/', match: ['/', '/setup', '/lobby'] },
  { label: 'Resume ATS Check', to: '/resume-ats', match: ['/resume-ats'] },
  { label: 'History & Reports', to: '/history', match: ['/history'] },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-30 bg-[#0D121F]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Logo + Wordmark + AI Coach Pill */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logo.png"
            alt="MockMate Logo"
            className="h-8 w-auto object-contain"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <span className="font-bold text-lg text-[#F9FAFB] tracking-tight">MockMate</span>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
            AI Coach
          </span>
        </Link>

        {/* Center: Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_TABS.map((tab) => {
            const isActive =
              tab.match.includes(location.pathname) ||
              (tab.to === '/history' && location.pathname.startsWith('/report/'));
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`px-3.5 py-2 text-sm font-medium transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#F9FAFB] border-[#5B5BF6]'
                    : 'text-[#9CA3AF] border-transparent hover:text-[#F9FAFB]'
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Bell + Beta Pill + User Profile / Auth */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#5B5BF6]/15 text-[#A5B4FC] border border-[#5B5BF6]/30">
            Beta
          </span>

          <button
            type="button"
            onClick={() => navigate('/history')}
            title="Recent reports & activity"
            className="relative p-2 rounded-xl bg-[#111827] border border-white/10 text-[#9CA3AF] hover:text-[#F9FAFB] hover:border-white/20 transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#10B981]" />
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/history"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111827] border border-white/10 text-xs font-medium text-[#F9FAFB] hover:border-white/20 max-w-[160px]"
              >
                <span className="w-5 h-5 rounded-full bg-[#5B5BF6]/25 text-[#A5B4FC] flex items-center justify-center text-[11px] font-bold shrink-0">
                  {(user?.name || user?.email || 'U')[0].toUpperCase()}
                </span>
                <span className="truncate">{user?.name || user?.email}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111827] border border-white/10 text-xs font-medium text-[#9CA3AF] hover:text-[#F9FAFB] hover:border-white/20 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#111827] border border-white/10 text-xs text-[#9CA3AF]">
                <User className="w-3.5 h-3.5 text-[#6B7280]" />
                Guest
              </span>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#6366F1] text-white text-xs font-semibold transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="flex md:hidden items-center justify-center gap-4 mt-2 pt-2 border-t border-white/5 text-xs">
        {NAV_TABS.map((tab) => {
          const isActive = tab.match.includes(location.pathname);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`pb-1 font-medium border-b-2 ${
                isActive ? 'text-[#F9FAFB] border-[#5B5BF6]' : 'text-[#9CA3AF] border-transparent'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}

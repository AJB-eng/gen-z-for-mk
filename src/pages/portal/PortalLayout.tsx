import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Calendar,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Network,
  Newspaper,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const PORTAL_LINKS = [
  { to: '/portal/dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
  { to: '/portal/news', label: 'News & Announcements', icon: Newspaper },
  { to: '/portal/activities-events', label: 'Activities & Events', icon: Calendar },
  { to: '/portal/publications', label: 'Reports & Documents', icon: FileText },
  { to: '/portal/leadership', label: 'Leadership Directory', icon: Network },
  { to: '/portal/memberships', label: 'Memberships & Inquiries', icon: Users },
  { to: '/portal/users', label: 'Users & Access Roles', icon: Shield },
];

export const PortalLayout: React.FC = () => {
  const { adminProfile, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    showToast('info', 'Signed Out', 'Your executive session has been closed securely.');
    navigate('/portal/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-zinc-100 flex">
      {/* Sidebar Desktop + Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-[#111111] text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="p-5 border-b border-zinc-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BrandLogo size="sm" />
              <div>
                <p className="font-display font-black text-base text-white leading-none">
                  GEN Z FOR MK
                </p>
                <p className="text-[11px] font-bold text-[#FFD000] mt-1">Executive Portal</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav aria-label="Executive portal navigation" className="p-3 space-y-1">
            {PORTAL_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                      isActive
                        ? 'bg-[#FFD000] text-[#111111]'
                        : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-800 space-y-3">
          {adminProfile && (
            <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800">
              <p className="text-xs font-bold text-white truncate">{adminProfile.full_name}</p>
              <p className="text-[11px] text-zinc-400 truncate">{adminProfile.email}</p>
              <span className="inline-block mt-1.5 text-[10px] font-extrabold uppercase bg-[#FFD000]/20 text-[#FFD000] px-2 py-0.5 rounded-full">
                Role: {adminProfile.role.replace('_', ' ')}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center justify-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold py-2.5 px-3 rounded-xl"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 bg-red-950 hover:bg-red-900 text-red-200 text-xs font-bold py-2.5 px-3 rounded-xl border border-red-800/60"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-zinc-200 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open portal navigation"
              className="lg:hidden p-2 rounded-lg border border-zinc-200 text-[#111111]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display font-extrabold text-base sm:text-lg text-[#111111]">
              GEN Z FOR MK — Executive Administration
            </h1>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline-block font-semibold text-zinc-500">
              Mobilise • Organise • Transform
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

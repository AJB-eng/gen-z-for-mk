import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Lock,
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  Info,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PLACEHOLDER_CONTACT_INFO } from '../data/placeholderData';
import { isSupabaseConfigured } from '../lib/supabase';

interface NavDropdownItem {
  label: string;
  to: string;
  description?: string;
}

interface NavItem {
  label: string;
  to: string;
  dropdown?: NavDropdownItem[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  {
    label: 'About Us',
    to: '/about',
    dropdown: [
      { label: 'Who We Are & Background', to: '/about' },
      { label: 'Vision, Mission & Objectives', to: '/about#vision-mission' },
      { label: 'Core Values', to: '/about#core-values' },
      { label: 'Our Approach: Mobilise • Organise • Transform', to: '/about#our-approach' },
      { label: 'Join the Movement', to: '/join' },
    ],
  },
  {
    label: 'Leadership',
    to: '/leadership',
    dropdown: [
      { label: 'Full Leadership Directory', to: '/leadership' },
      { label: 'National Leadership', to: '/leadership?level=national' },
      { label: 'Regional Leadership', to: '/leadership?level=regional' },
      { label: 'District Leadership', to: '/leadership?level=district' },
      { label: 'Organisational Structures', to: '/leadership?level=structure' },
    ],
  },
  {
    label: 'Our Activities',
    to: '/activities',
    dropdown: [
      { label: 'All Activities & Initiatives', to: '/activities' },
      { label: 'Current Initiatives', to: '/activities?status=Current+Initiative' },
      { label: 'Upcoming Activities', to: '/activities?status=Upcoming' },
      { label: 'Past Activities', to: '/activities?status=Past+Activity' },
      { label: 'Events & Registration Calendar', to: '/events' },
    ],
  },
  {
    label: 'Reports',
    to: '/reports',
    dropdown: [
      { label: 'All Reports Library', to: '/reports' },
      { label: 'Activity Reports', to: '/reports?category=Activity+Reports' },
      { label: 'Annual Reports', to: '/reports?category=Annual+Reports' },
      { label: 'Project Reports', to: '/reports?category=Project+Reports' },
      { label: 'Documents & Resources Centre', to: '/documents' },
    ],
  },
  {
    label: 'News & Announcements',
    to: '/news',
    dropdown: [
      { label: 'Latest News & Updates', to: '/news' },
      { label: 'Official Announcements', to: '/news?category=Official+Announcement' },
      { label: 'Press Releases', to: '/news?category=Press+Release' },
      { label: 'Upcoming Events & Calendar', to: '/events' },
    ],
  },
  { label: 'Contact', to: '/contact' },
];

const SocialIconX = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const SocialIconFacebook = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
  </svg>
);

const SocialIconYouTube = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const SocialIconTikTok = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    }
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isNavItemActive = (item: NavItem) => {
    if (item.to === '/') return location.pathname === '/';
    if (location.pathname.startsWith(item.to)) return true;
    if (item.label === 'Reports' && location.pathname.startsWith('/documents')) return true;
    if (
      (item.label === 'Our Activities' || item.label === 'News & Announcements') &&
      location.pathname.startsWith('/events')
    ) {
      return item.label === 'Our Activities';
    }
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[90] focus:bg-[#FFD000] focus:text-[#111111] focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Top Announcement & Social Bar */}
      <div className="bg-[#111111] text-white border-b border-zinc-800 relative z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-2 sm:gap-4">
          <p className="text-[11px] sm:text-sm font-semibold italic tracking-tight sm:tracking-wide text-zinc-100 whitespace-nowrap">
            Mobilise <span className="text-[#FFD000] mx-1 sm:mx-1.5 not-italic">•</span> Organise{' '}
            <span className="text-[#FFD000] mx-1 sm:mx-1.5 not-italic">•</span> Transform
          </p>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-3.5 text-white">
              <a
                href={PLACEHOLDER_CONTACT_INFO.socialLinks.x}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Official X (Twitter) channel"
                className="hover:text-[#FFD000] transition-colors"
              >
                <SocialIconX />
              </a>
              <a
                href={PLACEHOLDER_CONTACT_INFO.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Official Facebook page"
                className="hover:text-[#FFD000] transition-colors"
              >
                <SocialIconFacebook />
              </a>
              <a
                href={PLACEHOLDER_CONTACT_INFO.socialLinks.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Official YouTube channel"
                className="hover:text-[#FFD000] transition-colors"
              >
                <SocialIconYouTube />
              </a>
              <a
                href={PLACEHOLDER_CONTACT_INFO.socialLinks.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Official TikTok account"
                className="hover:text-[#FFD000] transition-colors"
              >
                <SocialIconTikTok />
              </a>
            </div>

            <Link
              to="/portal"
              className="inline-flex items-center gap-1.5 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-bold text-xs px-3.5 py-1.5 rounded-full transition-colors shadow-sm"
            >
              <span>Executive Portal</span>
              <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header
        ref={navRef}
        className="sticky top-0 z-40 bg-white/98 backdrop-blur-md border-b border-zinc-200/80 shadow-xs"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 lg:h-[86px] gap-4">
            {/* Brand Emblem + Wordmark */}
            <Link
              to="/"
              className="flex items-center gap-3 sm:gap-3.5 group focus:outline-none"
              aria-label="GEN Z FOR MK Home"
            >
              <BrandLogo
                size="md"
                className="group-hover:scale-[1.02] transition-transform duration-200"
              />
              <div>
                <span className="block font-display font-black text-lg sm:text-2xl lg:text-[26px] tracking-tight text-[#111111] leading-none">
                  GEN Z FOR MK
                </span>
                <span className="block text-[11px] sm:text-sm italic font-medium text-zinc-700 mt-1">
                  Young People. A Stronger Uganda.
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav
              aria-label="Main navigation"
              className="hidden xl:flex items-center gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const active = isNavItemActive(item);
                const isOpen = openDropdown === item.label;

                if (!item.dropdown) {
                  return (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      className={`px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${
                        active
                          ? 'bg-[#FFD000] text-[#111111]'
                          : 'text-[#111111] hover:bg-zinc-100'
                      }`}
                    >
                      {item.label}
                    </NavLink>
                  );
                }

                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.label)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <div className="flex items-center">
                      <Link
                        to={item.to}
                        className={`pl-3 pr-1.5 py-2 rounded-l-lg text-sm font-bold transition-colors ${
                          active
                            ? 'bg-[#FFD000] text-[#111111]'
                            : 'text-[#111111] hover:bg-zinc-100'
                        }`}
                      >
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                        aria-label={`Toggle ${item.label} submenu`}
                        onClick={() =>
                          setOpenDropdown((prev) => (prev === item.label ? null : item.label))
                        }
                        className={`pr-2.5 pl-1 py-2 rounded-r-lg text-sm font-bold transition-colors ${
                          active
                            ? 'bg-[#FFD000] text-[#111111]'
                            : 'text-[#111111] hover:bg-zinc-100'
                        }`}
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {isOpen && (
                      <div className="absolute left-0 top-full pt-1.5 w-64 z-50">
                        <div className="bg-white rounded-xl shadow-xl border border-zinc-200 py-2 overflow-hidden">
                          {item.dropdown.map((sub) => (
                            <Link
                              key={sub.to + sub.label}
                              to={sub.to}
                              onClick={() => setOpenDropdown(null)}
                              className="block px-4 py-2.5 text-sm font-medium text-zinc-800 hover:bg-[#FFD000]/25 hover:text-[#111111] transition-colors"
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Mobile Hamburger Button */}
            <div className="flex items-center gap-2 xl:hidden">
              <Link
                to="/join"
                className="hidden sm:inline-flex items-center gap-1 bg-[#111111] hover:bg-zinc-800 text-[#FFD000] font-bold text-xs px-3.5 py-2 rounded-full transition-colors"
              >
                Join Us
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label="Toggle navigation menu"
                className="p-2.5 rounded-lg border border-zinc-200 text-[#111111] hover:bg-zinc-100"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="xl:hidden bg-white border-t border-zinc-200 shadow-xl max-h-[calc(100vh-8rem)] overflow-y-auto">
            <div className="px-4 py-4 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const active = isNavItemActive(item);
                const expanded = mobileExpanded === item.label;

                if (!item.dropdown) {
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className={`block px-4 py-3 rounded-xl font-bold text-sm ${
                        active ? 'bg-[#FFD000] text-[#111111]' : 'text-[#111111] hover:bg-zinc-100'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                }

                return (
                  <div key={item.label} className="rounded-xl border border-zinc-100 overflow-hidden">
                    <div
                      className={`flex items-center justify-between ${
                        active ? 'bg-[#FFD000] text-[#111111]' : 'bg-zinc-50/70 text-[#111111]'
                      }`}
                    >
                      <Link to={item.to} className="flex-1 px-4 py-3 font-bold text-sm">
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={`Expand ${item.label}`}
                        onClick={() =>
                          setMobileExpanded((prev) => (prev === item.label ? null : item.label))
                        }
                        className="px-4 py-3 border-l border-black/10"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                        />
                      </button>
                    </div>
                    {expanded && (
                      <div className="bg-white py-1.5 px-2 space-y-1 border-t border-zinc-100">
                        {item.dropdown.map((sub) => (
                          <Link
                            key={sub.to + sub.label}
                            to={sub.to}
                            className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 hover:bg-[#FFD000]/20 hover:text-[#111111]"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-3 mt-3 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Link
                  to="/join"
                  className="inline-flex items-center justify-center gap-2 bg-[#FFD000] text-[#111111] font-bold text-sm py-3 px-4 rounded-xl"
                >
                  <span>Join the Movement</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/portal"
                  className="inline-flex items-center justify-center gap-2 bg-[#111111] text-white font-bold text-sm py-3 px-4 rounded-xl"
                >
                  <Lock className="w-4 h-4 text-[#FFD000]" />
                  <span>Executive Portal</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Transparent Placeholder Content Mode Notice (when Supabase env is not yet connected) */}
      {!isSupabaseConfigured && (
        <div className="bg-amber-50 border-b border-amber-200/80 text-zinc-800 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>Template Preview Mode:</strong> Displaying clearly labelled sample
                placeholders. Connect Supabase credentials in <code className="font-mono bg-amber-100 px-1 rounded">.env</code> to enable live database storage &amp; Executive Portal CRUD.
              </span>
            </div>
            <Link
              to="/portal"
              className="font-bold text-[#111111] underline hover:text-amber-900 shrink-0"
            >
              Integration Setup Guide →
            </Link>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#111111] text-white relative overflow-hidden border-t-4 border-[#FFD000]">
        {/* Subtle Ugandan Flag Corner Ribbon Accent (matching reference screenshot bottom-right) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-8 -right-8 w-44 h-28 rotate-[-28deg] opacity-95"
        >
          <div className="h-5 bg-[#111111] border-t border-zinc-700" />
          <div className="h-5 bg-[#FFD000]" />
          <div className="h-5 bg-[#D90000]" />
          <div className="h-5 bg-[#111111]" />
          <div className="h-5 bg-[#FFD000]" />
          <div className="h-5 bg-[#D90000]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-zinc-800">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <BrandLogo size="sm" />
                <div>
                  <p className="font-display font-black text-xl tracking-tight text-white">
                    GEN Z FOR MK
                  </p>
                  <p className="text-xs italic text-zinc-300">
                    Young People. A Stronger Uganda.
                  </p>
                </div>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed max-w-sm">
                Official youth mobilisation and organisational movement platform uniting young
                Ugandans through structured leadership, constructive community action, and civic
                participation.
              </p>
              <p className="text-sm font-bold italic text-[#FFD000]">
                Mobilise • Organise • Transform
              </p>
            </div>

            {/* Organisation Links */}
            <div className="lg:col-span-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#FFD000] mb-4">
                Organisation
              </h2>
              <ul className="space-y-2.5 text-sm text-zinc-300">
                <li>
                  <Link to="/about" className="hover:text-[#FFD000] transition-colors">
                    About Gen Z for MK
                  </Link>
                </li>
                <li>
                  <Link to="/leadership" className="hover:text-[#FFD000] transition-colors">
                    Leadership Directory
                  </Link>
                </li>
                <li>
                  <Link to="/activities" className="hover:text-[#FFD000] transition-colors">
                    Our Activities &amp; Projects
                  </Link>
                </li>
                <li>
                  <Link to="/events" className="hover:text-[#FFD000] transition-colors">
                    Events &amp; Calendar
                  </Link>
                </li>
                <li>
                  <Link to="/join" className="hover:text-[#FFD000] transition-colors font-semibold text-white">
                    Join the Movement
                  </Link>
                </li>
              </ul>
            </div>

            {/* Publications & Portal */}
            <div className="lg:col-span-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#FFD000] mb-4">
                Publications
              </h2>
              <ul className="space-y-2.5 text-sm text-zinc-300">
                <li>
                  <Link to="/news" className="hover:text-[#FFD000] transition-colors">
                    News &amp; Announcements
                  </Link>
                </li>
                <li>
                  <Link to="/reports" className="hover:text-[#FFD000] transition-colors">
                    Official Reports
                  </Link>
                </li>
                <li>
                  <Link to="/documents" className="hover:text-[#FFD000] transition-colors">
                    Documents &amp; Policies
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#FFD000] transition-colors">
                    Contact Secretariat
                  </Link>
                </li>
                <li>
                  <Link to="/portal" className="hover:text-[#FFD000] transition-colors inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#FFD000]" />
                    <span>Executive Portal</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Official Contact Placeholders */}
            <div className="lg:col-span-3 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#FFD000] mb-4">
                Secretariat Contact
              </h2>
              <div className="flex items-start gap-2.5 text-sm text-zinc-300">
                <MapPin className="w-4 h-4 text-[#FFD000] shrink-0 mt-0.5" />
                <span>{PLACEHOLDER_CONTACT_INFO.officeLocation}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-zinc-300">
                <Phone className="w-4 h-4 text-[#FFD000] shrink-0" />
                <span>{PLACEHOLDER_CONTACT_INFO.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-zinc-300">
                <Mail className="w-4 h-4 text-[#FFD000] shrink-0" />
                <span>{PLACEHOLDER_CONTACT_INFO.email}</span>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <a
                  href={PLACEHOLDER_CONTACT_INFO.socialLinks.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-[#FFD000] hover:text-[#111111] flex items-center justify-center transition-colors"
                >
                  <SocialIconX />
                </a>
                <a
                  href={PLACEHOLDER_CONTACT_INFO.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-[#FFD000] hover:text-[#111111] flex items-center justify-center transition-colors"
                >
                  <SocialIconFacebook />
                </a>
                <a
                  href={PLACEHOLDER_CONTACT_INFO.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-[#FFD000] hover:text-[#111111] flex items-center justify-center transition-colors"
                >
                  <SocialIconYouTube />
                </a>
                <a
                  href={PLACEHOLDER_CONTACT_INFO.socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-[#FFD000] hover:text-[#111111] flex items-center justify-center transition-colors"
                >
                  <SocialIconTikTok />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar matching reference screenshot */}
          <div className="pt-6 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
            <p>
              © {new Date().getFullYear()} <strong className="text-white">GEN Z FOR MK</strong>. All
              rights reserved. Official Organisational Platform.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-zinc-300">
              <Link to="/" className="hover:text-[#FFD000]">Home</Link>
              <span className="text-zinc-600">|</span>
              <Link to="/about" className="hover:text-[#FFD000]">About Us</Link>
              <span className="text-zinc-600">|</span>
              <Link to="/leadership" className="hover:text-[#FFD000]">Leadership</Link>
              <span className="text-zinc-600">|</span>
              <Link to="/activities" className="hover:text-[#FFD000]">Activities</Link>
              <span className="text-zinc-600">|</span>
              <Link to="/reports" className="hover:text-[#FFD000]">Reports</Link>
              <span className="text-zinc-600">|</span>
              <Link to="/news" className="hover:text-[#FFD000]">News</Link>
              <span className="text-zinc-600">|</span>
              <Link to="/contact" className="hover:text-[#FFD000]">Contact</Link>
            </div>
            <p className="font-bold italic text-[#FFD000] pr-6">
              Mobilise • Organise • Transform
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

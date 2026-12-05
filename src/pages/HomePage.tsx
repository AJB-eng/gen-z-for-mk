import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Calendar,
  FileText,
  Folder,
  MapPin,
  Network,
  Users,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { fetchPublishedEvents, fetchPublishedNews } from '../services/api';
import { assetUrl } from '../lib/assets';
import type { EventItem, NewsArticle } from '../types/database';

interface QuickCard {
  title: string;
  subtitle: string;
  to: string;
  theme: 'yellow' | 'black';
  icon: React.ReactNode;
}

const QUICK_CARDS: QuickCard[] = [
  {
    title: 'About Gen Z for MK',
    subtitle: 'Our vision, mission and purpose',
    to: '/about',
    theme: 'yellow',
    icon: <Users className="w-8 h-8 stroke-[2.2]" />,
  },
  {
    title: 'Leadership Directory',
    subtitle: 'National leadership and structures',
    to: '/leadership',
    theme: 'black',
    icon: <Network className="w-8 h-8 stroke-[2.2]" />,
  },
  {
    title: 'Our Activities',
    subtitle: 'Events, projects and initiatives',
    to: '/activities',
    theme: 'yellow',
    icon: <Calendar className="w-8 h-8 stroke-[2.2]" />,
  },
  {
    title: 'Reports',
    subtitle: 'Activity reports and documentation',
    to: '/reports',
    theme: 'black',
    icon: <FileText className="w-8 h-8 stroke-[2.2]" />,
  },
  {
    title: 'News & Announcements',
    subtitle: 'Stay informed',
    to: '/news',
    theme: 'yellow',
    icon: <Bell className="w-8 h-8 stroke-[2.2]" />,
  },
  {
    title: 'Documents',
    subtitle: 'Guidelines, resolutions and resources',
    to: '/documents',
    theme: 'black',
    icon: <Folder className="w-8 h-8 stroke-[2.2]" />,
  },
];

function formatShortDate(iso: string) {
  const date = new Date(iso);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getEventBadgeParts(iso: string) {
  const date = new Date(iso);
  return {
    weekday: date.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase(),
    day: date.toLocaleDateString('en-GB', { day: '2-digit' }),
    month: date.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(),
  };
}

export const HomePage: React.FC = () => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublishedNews(), fetchPublishedEvents()]).then(([newsRes, evtRes]) => {
      if (!active) return;
      setNews(newsRes.data);
      const upcoming = evtRes.data.filter(
        (e) => new Date(e.event_date).getTime() >= Date.now() - 86400000
      );
      setEvents(upcoming.length > 0 ? upcoming : evtRes.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const primaryNews = news[0];
  const secondaryNews = news.slice(1, 4);
  const primaryEvent = events[0];
  const secondaryEvents = events.slice(1, 3);

  return (
    <>
      <PageMeta
        title="Home — Young People. A Stronger Uganda."
        description="Official website of GEN Z FOR MK — Mobilising, organising and empowering the next generation in support of Gen. MK's vision."
      />

      {/* HERO SECTION */}
      <section className="relative bg-[#111111] text-white overflow-hidden">
        {/* Subtle curved top wave accent echoing the supplied screenshot */}
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 z-10 pointer-events-none overflow-hidden leading-none"
        >
          <svg
            viewBox="0 0 1440 34"
            preserveAspectRatio="none"
            className="w-full h-4 sm:h-6 fill-white"
          >
            <path d="M0,0 L1440,0 L1440,8 Q980,34 520,16 Q220,4 0,24 Z" />
          </svg>
        </div>

        {/* Hero Background Photograph */}
        <div className="absolute inset-0">
          <img
            src={assetUrl('/images/hero-gathering.jpg')}
            alt="Energised Ugandan youth gathered outdoors in unity"
            className="w-full h-full object-cover object-[68%_18%] sm:object-[center_18%]"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/95 via-[#111111]/75 to-[#111111]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/85 via-transparent to-black/25" />
        </div>

        {/* Hero Foreground Copy */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32">
          <div className="max-w-2xl">
            <h1 className="font-display font-black italic tracking-tight leading-[1.04]">
              <span className="block text-4xl sm:text-5xl lg:text-[62px] text-white uppercase drop-shadow-sm">
                GEN Z FOR MK
              </span>
              <span className="block text-3xl sm:text-5xl lg:text-[54px] text-[#FFD000] mt-1.5 drop-shadow-sm">
                A Movement for a Greater Uganda.
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-xl text-zinc-100 font-medium leading-relaxed max-w-xl drop-shadow-xs">
              Mobilising, organising and empowering the next generation in support of Gen. MK&apos;s
              vision.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2.5 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-bold text-sm sm:text-base px-7 py-3.5 rounded-full shadow-lg transition-all hover:-translate-y-0.5"
              >
                <span>Learn More</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </Link>

              <Link
                to="/activities"
                className="inline-flex items-center gap-2.5 bg-black/55 hover:bg-black/80 text-white border-2 border-[#FFD000] font-bold text-sm sm:text-base px-7 py-3.5 rounded-full shadow-lg transition-all hover:-translate-y-0.5"
              >
                <span>Our Activities</span>
                <Calendar className="w-4 h-4 text-[#FFD000]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SIX QUICK-ACCESS CARDS (Overlapping Bottom of Hero) */}
      <section
        aria-label="Quick access organisational sections"
        className="relative z-20 -mt-12 sm:-mt-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 lg:gap-4">
          {QUICK_CARDS.map((card) => {
            const isYellow = card.theme === 'yellow';
            return (
              <Link
                key={card.title}
                to={card.to}
                className={`group rounded-2xl p-5 text-center flex flex-col items-center justify-center min-h-[168px] shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${
                  isYellow
                    ? 'bg-[#FFD000] text-[#111111] hover:bg-[#ffe033]'
                    : 'bg-[#181818] text-white border border-zinc-700/80 hover:border-[#FFD000]'
                }`}
              >
                <div
                  className={`mb-3 transition-transform duration-200 group-hover:scale-110 ${
                    isYellow ? 'text-[#111111]' : 'text-white group-hover:text-[#FFD000]'
                  }`}
                >
                  {card.icon}
                </div>
                <h2 className="font-display font-extrabold text-base leading-snug">
                  {card.title}
                </h2>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    isYellow ? 'text-zinc-900 font-medium' : 'text-zinc-300'
                  }`}
                >
                  {card.subtitle}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED THREE-COLUMN ROW (Matching Supplied Visual Reference) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Panel 1: Latest News */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-zinc-200 shadow-sm p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-1 h-5 rounded-full bg-[#FFD000]" aria-hidden="true" />
                  <h2 className="font-display font-extrabold text-lg text-[#111111]">
                    Latest News
                  </h2>
                </div>
                <Link
                  to="/news"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#111111] hover:text-amber-700 transition-colors"
                >
                  <span>View All News</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <div className="py-10 text-center text-sm text-zinc-500">
                  Loading latest news...
                </div>
              ) : primaryNews ? (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <Link
                    to={`/news/${primaryNews.slug}`}
                    className="sm:col-span-5 block overflow-hidden rounded-xl aspect-[16/11] bg-zinc-100"
                  >
                    <img
                      src={assetUrl(primaryNews.featured_image_url, '/images/news-rally.jpg')}
                      alt={primaryNews.headline}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <div className="sm:col-span-7 space-y-2">
                    <Link
                      to={`/news/${primaryNews.slug}`}
                      className="block font-display font-extrabold text-base text-[#111111] hover:underline leading-snug line-clamp-2"
                    >
                      {primaryNews.headline}
                    </Link>
                    <p className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{formatShortDate(primaryNews.published_at)}</span>
                    </p>
                    <p className="text-xs sm:text-sm text-zinc-600 line-clamp-2 leading-relaxed">
                      {primaryNews.excerpt}
                    </p>
                    <Link
                      to={`/news/${primaryNews.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] bg-zinc-100 hover:bg-[#FFD000] px-3 py-1.5 rounded-full transition-colors mt-1"
                    >
                      <span>Read More</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="py-8 text-sm text-zinc-500">No published news articles yet.</p>
              )}
            </div>
          </div>

          {/* Panel 2: Upcoming Events */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-zinc-200 shadow-sm p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-1 h-5 rounded-full bg-[#FFD000]" aria-hidden="true" />
                  <h2 className="font-display font-extrabold text-lg text-[#111111]">
                    Upcoming Events
                  </h2>
                </div>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#111111] hover:text-amber-700 transition-colors"
                >
                  <span>View Calendar</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <div className="py-10 text-center text-sm text-zinc-500">
                  Loading upcoming events...
                </div>
              ) : primaryEvent ? (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <Link
                    to={`/events/${primaryEvent.slug}`}
                    className="sm:col-span-5 relative block overflow-hidden rounded-xl aspect-[16/11] bg-zinc-100"
                  >
                    <img
                      src={assetUrl(primaryEvent.image_url, '/images/event-summit.jpg')}
                      alt={primaryEvent.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    {(() => {
                      const badge = getEventBadgeParts(primaryEvent.event_date);
                      return (
                        <div className="absolute left-2 top-2 bottom-2 w-14 bg-[#FFD000] text-[#111111] rounded-lg shadow-md flex flex-col items-center justify-center leading-none p-1">
                          <span className="text-[10px] font-extrabold tracking-wider">
                            {badge.weekday}
                          </span>
                          <span className="font-display font-black text-xl my-0.5">
                            {badge.day}
                          </span>
                          <span className="text-[10px] font-extrabold tracking-wider">
                            {badge.month}
                          </span>
                        </div>
                      );
                    })()}
                  </Link>

                  <div className="sm:col-span-7 space-y-2.5">
                    <Link
                      to={`/events/${primaryEvent.slug}`}
                      className="block font-display font-extrabold text-base text-[#111111] hover:underline leading-snug line-clamp-2"
                    >
                      {primaryEvent.title}
                    </Link>
                    <p className="flex items-start gap-1.5 text-xs text-zinc-600 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{primaryEvent.venue}</span>
                    </p>
                    <div>
                      <Link
                        to={`/events/${primaryEvent.slug}#register`}
                        className="inline-flex items-center gap-1.5 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-bold text-xs px-4 py-2 rounded-full shadow-xs transition-colors"
                      >
                        <span>Register Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="py-8 text-sm text-zinc-500">No upcoming events scheduled.</p>
              )}
            </div>
          </div>

          {/* Panel 3: Join the Movement Banner Card */}
          <div className="lg:col-span-3 bg-[#111111] text-white rounded-2xl p-6 relative overflow-hidden shadow-md flex flex-col justify-between border border-zinc-800">
            {/* Subtle radial highlight */}
            <div
              aria-hidden="true"
              className="absolute -right-6 -bottom-6 w-36 h-36 rounded-full bg-[#FFD000]/15 blur-2xl pointer-events-none"
            />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-black italic text-2xl sm:text-[26px] leading-tight">
                  <span className="block text-white">Together for</span>
                  <span className="block text-[#FFD000]">a Greater Uganda.</span>
                </h2>
                {/* Signature yellow underline swish */}
                <svg
                  viewBox="0 0 180 14"
                  className="w-36 h-3.5 mt-1.5 text-[#FFD000]"
                  aria-hidden="true"
                >
                  <path
                    d="M4 10 Q90 2 176 7"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>

              {/* Stylized Raised Solidarity Fist Vector Emblem */}
              <svg
                viewBox="0 0 80 100"
                className="w-16 h-20 text-[#FFD000] shrink-0 drop-shadow"
                aria-hidden="true"
              >
                <path
                  d="M24 44 C20 44 17 40 17 35 L17 26 C17 21 21 18 25 18 C27 18 29 19 30 21 C31 17 34 15 38 15 C41 15 43 17 44 19 C45 16 48 15 52 15 C55 15 58 17 59 20 C61 19 63 19 65 20 C69 22 70 26 70 31 L70 48 C70 57 64 64 58 68 L58 95 L28 95 L28 67 C22 62 19 54 19 46 Z"
                  fill="currentColor"
                  stroke="#111111"
                  strokeWidth="2.5"
                />
                <path
                  d="M24 44 L56 44 C59 44 61 47 61 50 C61 53 58 55 54 55 L34 55"
                  fill="none"
                  stroke="#111111"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M27 32 L64 32"
                  stroke="#111111"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="relative z-10 mt-6">
              <Link
                to="/join"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-extrabold text-sm px-5 py-3 rounded-full shadow-md transition-colors"
              >
                <span>Join the Movement</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* EXTENDED ORGANISATIONAL DISPATCHES & PILLARS */}
      <section className="bg-zinc-50 border-y border-zinc-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Core Pillars Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                pillar: 'Mobilise',
                text: 'Inspiring and uniting young Ugandans across campuses, communities, municipalities, and districts around shared civic purpose.',
              },
              {
                step: '02',
                pillar: 'Organise',
                text: 'Building accountable national, regional, and district youth structures with disciplined coordination and transparent communication.',
              },
              {
                step: '03',
                pillar: 'Transform',
                text: 'Channeling youth energy into constructive leadership, skills readiness, community stewardship, and a stronger Uganda.',
              },
            ].map((item) => (
              <div
                key={item.pillar}
                className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-xs flex items-start gap-4"
              >
                <span className="font-display font-black text-2xl text-[#111111] bg-[#FFD000] w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
                  {item.step}
                </span>
                <div>
                  <h3 className="font-display font-extrabold text-lg text-[#111111]">
                    {item.pillar}
                  </h3>
                  <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">{item.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* More News & Announcements Grid */}
          {secondaryNews.length > 0 && (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                    Communications &amp; Updates
                  </span>
                  <h2 className="font-display font-black text-2xl sm:text-3xl text-[#111111] mt-1">
                    Recent Dispatches &amp; Announcements
                  </h2>
                </div>
                <Link
                  to="/news"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#111111] hover:text-amber-700"
                >
                  <span>Browse Newsroom</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {secondaryNews.map((article) => (
                  <article
                    key={article.id}
                    className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
                  >
                    <Link
                      to={`/news/${article.slug}`}
                      className="aspect-[16/10] bg-zinc-100 overflow-hidden block"
                    >
                      <img
                        src={assetUrl(article.featured_image_url, '/images/news-symposium.jpg')}
                        alt={article.headline}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-2">
                          <span className="font-bold text-[#111111] bg-[#FFD000]/35 px-2.5 py-0.5 rounded-full">
                            {article.category}
                          </span>
                          <span>{formatShortDate(article.published_at)}</span>
                        </div>
                        <h3 className="font-display font-bold text-base text-[#111111] leading-snug line-clamp-2">
                          <Link to={`/news/${article.slug}`} className="hover:underline">
                            {article.headline}
                          </Link>
                        </h3>
                        <p className="mt-2 text-sm text-zinc-600 line-clamp-3 leading-relaxed">
                          {article.excerpt}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-zinc-100">
                        <Link
                          to={`/news/${article.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#111111] hover:text-amber-700"
                        >
                          <span>Read Full Update</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Additional Scheduled Events Strip */}
          {secondaryEvents.length > 0 && (
            <div className="bg-[#111111] text-white rounded-2xl p-6 sm:p-8 border border-zinc-800">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#FFD000]">
                    National &amp; Regional Schedule
                  </span>
                  <h2 className="font-display font-black text-2xl text-white mt-1">
                    More Scheduled Gatherings
                  </h2>
                </div>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-colors"
                >
                  <span>Full Events Calendar</span>
                  <Calendar className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {secondaryEvents.map((ev) => {
                  const badge = getEventBadgeParts(ev.event_date);
                  return (
                    <div
                      key={ev.id}
                      className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex items-center gap-4"
                    >
                      <div className="w-16 h-16 rounded-xl bg-[#FFD000] text-[#111111] flex flex-col items-center justify-center shrink-0 leading-none">
                        <span className="text-[10px] font-extrabold">{badge.weekday}</span>
                        <span className="font-display font-black text-xl my-0.5">{badge.day}</span>
                        <span className="text-[10px] font-extrabold">{badge.month}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display font-bold text-sm sm:text-base text-white truncate">
                          {ev.title}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-1 truncate">{ev.venue}</p>
                        <div className="mt-2.5 flex items-center gap-3">
                          <Link
                            to={`/events/${ev.slug}`}
                            className="text-xs font-bold text-[#FFD000] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Event Details &amp; Registration</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

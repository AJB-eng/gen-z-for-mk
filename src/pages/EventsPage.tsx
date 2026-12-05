import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  List,
  MapPin,
  Search,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { fetchPublishedEvents } from '../services/api';
import { assetUrl } from '../lib/assets';
import type { EventItem } from '../types/database';

export const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [timeFilter, setTimeFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [query, setQuery] = useState('');
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date());

  useEffect(() => {
    let active = true;
    fetchPublishedEvents().then((res) => {
      if (!active) return;
      setEvents(res.data);
      const firstUpcoming = res.data.find(
        (e) => new Date(e.event_date).getTime() >= Date.now() - 86400000
      );
      if (firstUpcoming) {
        const d = new Date(firstUpcoming.event_date);
        setCalendarMonth(new Date(d.getFullYear(), d.getMonth(), 1));
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    const now = Date.now() - 86400000;
    return events.filter((ev) => {
      const ts = new Date(ev.event_date).getTime();
      if (timeFilter === 'upcoming' && ts < now) return false;
      if (timeFilter === 'past' && ts >= now) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${ev.title} ${ev.venue} ${ev.district} ${ev.region} ${ev.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, timeFilter, query]);

  // Calendar grid generation
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { day: number | null; dateIso?: string; items: EventItem[] }[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, items: [] });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = events.filter((e) => {
        const d = new Date(e.event_date);
        return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
      });
      cells.push({
        day,
        dateIso: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        items: dayEvents,
      });
    }
    return cells;
  }, [calendarMonth, events]);

  return (
    <>
      <PageMeta
        title="Events & Calendar"
        description="Upcoming and past GEN Z FOR MK assemblies, leadership workshops, calendar view, and delegate registration."
      />

      <PageBanner
        badge="Gatherings & Accreditation"
        title="Events & Calendar"
        subtitle="Browse scheduled youth summits, regional dialogues, and workshops, or switch to the interactive monthly calendar."
        breadcrumbs={[{ label: 'Events & Calendar' }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Top Toolbar */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 shadow-xs mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'upcoming', label: 'Upcoming Events' },
                { id: 'past', label: 'Past Events' },
                { id: 'all', label: 'All Events' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setTimeFilter(tab.id);
                  setViewMode('list');
                }}
                className={`px-4 py-2 rounded-full text-xs font-extrabold transition-colors ${
                  viewMode === 'list' && timeFilter === tab.id
                    ? 'bg-[#FFD000] text-[#111111]'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {viewMode === 'list' && (
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search venue, district, or title..."
                  aria-label="Search events"
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                />
              </div>
            )}

            <div className="inline-flex rounded-xl border border-zinc-200 p-1 bg-zinc-50 self-start">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                  viewMode === 'list'
                    ? 'bg-[#111111] text-[#FFD000]'
                    : 'text-zinc-700 hover:text-[#111111]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                  viewMode === 'calendar'
                    ? 'bg-[#111111] text-[#FFD000]'
                    : 'text-zinc-700 hover:text-[#111111]'
                }`}
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Calendar View</span>
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-zinc-500">Loading events schedule...</div>
        ) : viewMode === 'calendar' ? (
          /* CALENDAR VIEW */
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
            <div className="bg-[#111111] text-white px-6 py-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                  )
                }
                aria-label="Previous month"
                className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="font-display font-black text-lg sm:text-xl text-[#FFD000]">
                {calendarMonth.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
              </h2>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                  )
                }
                aria-label="Next month"
                className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 bg-zinc-100 border-b border-zinc-200 text-center text-xs font-extrabold uppercase text-zinc-600 py-2.5">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-zinc-200">
              {calendarDays.map((cell, index) => (
                <div
                  key={index}
                  className={`min-h-[96px] sm:min-h-[120px] p-2 ${
                    cell.day ? 'bg-white' : 'bg-zinc-50/70'
                  }`}
                >
                  {cell.day && (
                    <>
                      <span className="text-xs font-bold text-zinc-500">{cell.day}</span>
                      <div className="mt-1 space-y-1">
                        {cell.items.map((ev) => (
                          <Link
                            key={ev.id}
                            to={`/events/${ev.slug}`}
                            className="block text-[11px] font-bold bg-[#FFD000] text-[#111111] px-2 py-1 rounded-md leading-tight hover:bg-[#E6BB00] line-clamp-2"
                          >
                            {ev.title}
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-12 text-center">
            <h2 className="font-display font-bold text-lg text-[#111111]">
              No events found for this filter
            </h2>
            <button
              type="button"
              onClick={() => {
                setTimeFilter('all');
                setQuery('');
              }}
              className="mt-4 bg-[#FFD000] text-[#111111] font-bold text-xs px-4 py-2 rounded-full"
            >
              View All Events
            </button>
          </div>
        ) : (
          /* LIST VIEW */
          <div className="space-y-6">
            {filteredEvents.map((ev) => {
              const d = new Date(ev.event_date);
              const isPast = d.getTime() < Date.now() - 86400000;
              return (
                <article
                  key={ev.id}
                  className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow grid grid-cols-1 md:grid-cols-12"
                >
                  <Link
                    to={`/events/${ev.slug}`}
                    className="md:col-span-4 relative aspect-[16/10] md:aspect-auto bg-zinc-100 block"
                  >
                    <img
                      src={assetUrl(ev.image_url, '/images/event-summit.jpg')}
                      alt={ev.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-[#FFD000] text-[#111111] rounded-xl px-3 py-2 text-center leading-none shadow-md">
                      <span className="block text-[10px] font-extrabold uppercase">
                        {d.toLocaleDateString('en-GB', { weekday: 'short' })}
                      </span>
                      <span className="block font-display font-black text-2xl my-0.5">
                        {d.toLocaleDateString('en-GB', { day: '2-digit' })}
                      </span>
                      <span className="block text-[10px] font-extrabold uppercase">
                        {d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </Link>

                  <div className="md:col-span-8 p-6 sm:p-7 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 text-xs mb-2">
                        <span className="font-bold bg-zinc-100 text-[#111111] px-3 py-0.5 rounded-full">
                          {ev.category}
                        </span>
                        <span
                          className={`font-bold px-3 py-0.5 rounded-full ${
                            ev.registration_open && !isPast
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-zinc-200 text-zinc-700'
                          }`}
                        >
                          {ev.registration_open && !isPast
                            ? 'Registration Open'
                            : 'Registration Closed'}
                        </span>
                      </div>

                      <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#111111]">
                        <Link to={`/events/${ev.slug}`} className="hover:underline">
                          {ev.title}
                        </Link>
                      </h2>

                      <p className="mt-2 flex items-center gap-1.5 text-xs sm:text-sm text-zinc-600 font-medium">
                        <MapPin className="w-4 h-4 text-zinc-500 shrink-0" />
                        <span>
                          {ev.venue} • {ev.district} ({ev.region} Region)
                        </span>
                      </p>

                      <p className="mt-3 text-sm text-zinc-600 leading-relaxed">{ev.summary}</p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-zinc-100 flex flex-wrap items-center gap-3">
                      <Link
                        to={`/events/${ev.slug}#register`}
                        className="inline-flex items-center gap-2 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-colors"
                      >
                        <span>
                          {ev.registration_open && !isPast ? 'Register Now' : 'View Event Summary'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
};

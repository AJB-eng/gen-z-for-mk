import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Search } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { fetchPublishedActivities } from '../services/api';
import { assetUrl } from '../lib/assets';
import type { Activity, ActivityCategory, ActivityStatus } from '../types/database';

const CATEGORIES: ('All' | ActivityCategory)[] = [
  'All',
  'Youth Mobilisation',
  'Community Engagement',
  'Projects & Campaigns',
  'Civic Leadership',
  'Campus Outreach',
];

const STATUSES: ('All' | ActivityStatus)[] = [
  'All',
  'Current Initiative',
  'Upcoming',
  'Past Activity',
];

export const ActivitiesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const selectedCategory = (searchParams.get('category') as 'All' | ActivityCategory) || 'All';
  const selectedStatus = (searchParams.get('status') as 'All' | ActivityStatus) || 'All';

  useEffect(() => {
    let active = true;
    fetchPublishedActivities().then((res) => {
      if (!active) return;
      setActivities(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const updateFilter = (key: 'category' | 'status', value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const filtered = useMemo(() => {
    return activities.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedStatus !== 'All' && item.status !== selectedStatus) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${item.title} ${item.summary} ${item.location} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activities, selectedCategory, selectedStatus, query]);

  const statusBadgeStyle = (status: ActivityStatus) => {
    if (status === 'Current Initiative') return 'bg-[#FFD000] text-[#111111]';
    if (status === 'Upcoming') return 'bg-emerald-600 text-white';
    return 'bg-zinc-800 text-white';
  };

  return (
    <>
      <PageMeta
        title="Our Activities & Projects"
        description="Explore GEN Z FOR MK youth mobilisation, community engagement, campus outreach, current initiatives, and past activities."
      />

      <PageBanner
        badge="Action & Field Programmes"
        title="Our Activities & Initiatives"
        subtitle="Youth mobilisation, community engagement, campus dialogues, and organised campaigns across Uganda."
        breadcrumbs={[{ label: 'Our Activities' }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filter Controls */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs space-y-4 mb-10">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search activities by title, location, or focus..."
                aria-label="Search activities"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase text-zinc-500">Status:</span>
              {STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateFilter('status', st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    selectedStatus === st
                      ? 'bg-[#111111] text-[#FFD000]'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100">
            <span className="text-xs font-bold uppercase text-zinc-500 mr-1">Category:</span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => updateFilter('category', cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#FFD000] text-[#111111]'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="py-16 text-center text-sm text-zinc-500">Loading activities...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-12 text-center">
            <h2 className="font-display font-bold text-lg text-[#111111]">
              No activities match your current filters
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearchParams({});
              }}
              className="mt-4 bg-[#FFD000] text-[#111111] font-bold text-xs px-4 py-2 rounded-full"
            >
              Show All Activities
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
              >
                <Link
                  to={`/activities/${item.slug}`}
                  className="relative aspect-[16/9] bg-zinc-100 block overflow-hidden"
                >
                  <img
                    src={assetUrl(item.cover_image_url, '/images/activity-trees.jpg')}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <span
                    className={`absolute top-3 left-3 text-xs font-extrabold px-3 py-1 rounded-full shadow-sm ${statusBadgeStyle(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </Link>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 mb-2.5">
                      <span className="font-bold text-[#111111] bg-zinc-100 px-2.5 py-0.5 rounded-full">
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(item.activity_date).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {item.location}
                      </span>
                    </div>

                    <h2 className="font-display font-extrabold text-xl text-[#111111] leading-snug">
                      <Link to={`/activities/${item.slug}`} className="hover:underline">
                        {item.title}
                      </Link>
                    </h2>

                    <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed">{item.summary}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between">
                    <Link
                      to={`/activities/${item.slug}`}
                      className="inline-flex items-center gap-1.5 bg-[#111111] hover:bg-zinc-800 text-white font-bold text-xs px-4 py-2.5 rounded-full transition-colors"
                    >
                      <span>View Activity Details</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#FFD000]" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
};

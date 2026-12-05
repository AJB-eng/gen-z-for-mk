import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Search, Star, User } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { fetchPublishedNews } from '../services/api';
import { assetUrl } from '../lib/assets';
import type { NewsArticle, NewsCategory } from '../types/database';

const NEWS_CATEGORIES: ('All' | NewsCategory)[] = [
  'All',
  'News Article',
  'Official Announcement',
  'Press Release',
  'Organisational Update',
];

const PAGE_SIZE = 6;

export const NewsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const selectedCategory = (searchParams.get('category') as 'All' | NewsCategory) || 'All';

  useEffect(() => {
    let active = true;
    fetchPublishedNews().then((res) => {
      if (!active) return;
      setArticles(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, query]);

  const handleCategory = (cat: 'All' | NewsCategory) => {
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
  };

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      if (selectedCategory !== 'All' && a.category !== selectedCategory) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${a.headline} ${a.excerpt} ${a.author} ${a.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, selectedCategory, query]);

  const featuredArticle = useMemo(() => {
    if (selectedCategory !== 'All' || query.trim()) return null;
    return filtered.find((a) => a.is_featured) || filtered[0] || null;
  }, [filtered, selectedCategory, query]);

  const listItems = useMemo(() => {
    if (!featuredArticle) return filtered;
    return filtered.filter((a) => a.id !== featuredArticle.id);
  }, [filtered, featuredArticle]);

  const totalPages = Math.max(1, Math.ceil(listItems.length / PAGE_SIZE));
  const paginatedItems = listItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <PageMeta
        title="News & Announcements"
        description="Official news articles, secretariat announcements, press releases, and organisational updates from GEN Z FOR MK."
      />

      <PageBanner
        badge="Official Communications"
        title="News & Announcements"
        subtitle="Stay informed with verified press releases, official circulars, and national youth mobilisation updates."
        breadcrumbs={[{ label: 'News & Announcements' }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search & Category Filter */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 shadow-xs mb-10 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search headlines, announcements, or authors..."
              aria-label="Search news and announcements"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {NEWS_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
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

        {loading ? (
          <div className="py-16 text-center text-sm text-zinc-500">Loading newsroom...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-12 text-center">
            <h2 className="font-display font-bold text-lg text-[#111111]">
              No matching articles or announcements
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                handleCategory('All');
              }}
              className="mt-4 bg-[#FFD000] text-[#111111] font-bold text-xs px-4 py-2 rounded-full"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured Spotlight */}
            {featuredArticle && (
              <article className="bg-[#111111] text-white rounded-2xl overflow-hidden shadow-lg border border-zinc-800 grid grid-cols-1 lg:grid-cols-12">
                <Link
                  to={`/news/${featuredArticle.slug}`}
                  className="lg:col-span-6 aspect-[16/10] lg:aspect-auto block overflow-hidden bg-zinc-900"
                >
                  <img
                    src={assetUrl(featuredArticle.featured_image_url, '/images/news-rally.jpg')}
                    alt={featuredArticle.headline}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs mb-3">
                      <span className="inline-flex items-center gap-1 bg-[#FFD000] text-[#111111] font-extrabold px-3 py-1 rounded-full">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        Featured
                      </span>
                      <span className="text-zinc-300 font-semibold">
                        {featuredArticle.category}
                      </span>
                    </div>

                    <h2 className="font-display font-black text-2xl sm:text-3xl text-white leading-tight">
                      <Link to={`/news/${featuredArticle.slug}`} className="hover:text-[#FFD000]">
                        {featuredArticle.headline}
                      </Link>
                    </h2>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#FFD000]" />
                        {new Date(featuredArticle.published_at).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#FFD000]" />
                        {featuredArticle.author}
                      </span>
                    </div>

                    <p className="mt-4 text-sm sm:text-base text-zinc-300 leading-relaxed">
                      {featuredArticle.excerpt}
                    </p>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={`/news/${featuredArticle.slug}`}
                      className="inline-flex items-center gap-2 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-extrabold text-xs sm:text-sm px-6 py-3 rounded-full transition-colors"
                    >
                      <span>Read Full Article</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {/* Paginated News Cards */}
            {paginatedItems.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedItems.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
                  >
                    <Link
                      to={`/news/${item.slug}`}
                      className="aspect-[16/10] bg-zinc-100 block overflow-hidden"
                    >
                      <img
                        src={assetUrl(item.featured_image_url, '/images/news-symposium.jpg')}
                        alt={item.headline}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-2">
                          <span className="font-bold bg-[#FFD000]/35 text-[#111111] px-2.5 py-0.5 rounded-full">
                            {item.category}
                          </span>
                          <span>
                            {new Date(item.published_at).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#111111] leading-snug">
                          <Link to={`/news/${item.slug}`} className="hover:underline">
                            {item.headline}
                          </Link>
                        </h3>
                        <p className="mt-2 text-sm text-zinc-600 line-clamp-3 leading-relaxed">
                          {item.excerpt}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                        <span className="text-zinc-500 truncate max-w-[160px]">{item.author}</span>
                        <Link
                          to={`/news/${item.slug}`}
                          className="inline-flex items-center gap-1 font-extrabold text-[#111111] hover:text-amber-700"
                        >
                          <span>Read More</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="p-2 rounded-lg border border-zinc-300 disabled:opacity-40 hover:bg-zinc-100"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-zinc-700 px-3">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                  className="p-2 rounded-lg border border-zinc-300 disabled:opacity-40 hover:bg-zinc-100"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
};

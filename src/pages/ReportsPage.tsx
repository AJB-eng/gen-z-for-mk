import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Download, Eye, FileText, Search, X } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { fetchPublicReports } from '../services/api';
import { assetUrl } from '../lib/assets';
import type { ReportCategory, ReportItem } from '../types/database';

const REPORT_CATEGORIES: ('All' | ReportCategory)[] = [
  'All',
  'Activity Reports',
  'Annual Reports',
  'Project Reports',
  'Organisational Updates',
  'Official Publications',
];

export const ReportsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<ReportItem | null>(null);

  const selectedCategory = (searchParams.get('category') as 'All' | ReportCategory) || 'All';

  useEffect(() => {
    let active = true;
    fetchPublicReports().then((res) => {
      if (!active) return;
      setReports(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleCategory = (cat: 'All' | ReportCategory) => {
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
  };

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${r.title} ${r.description} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, selectedCategory, query]);

  return (
    <>
      <PageMeta
        title="Reports Library"
        description="Browse, preview, and download official GEN Z FOR MK activity reports, annual reviews, and project documentation."
      />

      <PageBanner
        badge="Documentation & Accountability"
        title="Reports Library"
        subtitle="Official activity reports, annual organisational reviews, and project documentation authorised for public inspection and download."
        breadcrumbs={[{ label: 'Reports' }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filters */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 shadow-xs mb-8 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reports by title, topic, or category..."
              aria-label="Search reports"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {REPORT_CATEGORIES.map((cat) => (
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
          <div className="py-16 text-center text-sm text-zinc-500">Loading reports library...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-12 text-center">
            <FileText className="w-10 h-10 text-zinc-400 mx-auto mb-2" />
            <h2 className="font-display font-bold text-lg text-[#111111]">
              No matching reports found
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                handleCategory('All');
              }}
              className="mt-4 bg-[#FFD000] text-[#111111] font-bold text-xs px-4 py-2 rounded-full"
            >
              Show All Reports
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((rep) => (
              <article
                key={rep.id}
                className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs mb-1.5">
                      <span className="font-extrabold bg-[#FFD000]/40 text-[#111111] px-2.5 py-0.5 rounded-full">
                        {rep.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-zinc-500">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(rep.published_date).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="text-zinc-400">• {rep.file_size_label}</span>
                    </div>
                    <h2 className="font-display font-bold text-lg text-[#111111]">{rep.title}</h2>
                    <p className="mt-1 text-sm text-zinc-600 max-w-2xl leading-relaxed">
                      {rep.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(rep)}
                    className="inline-flex items-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-[#111111] font-bold text-xs px-4 py-2.5 rounded-full transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Preview PDF</span>
                  </button>
                  <a
                    href={assetUrl(rep.file_url)}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-extrabold text-xs px-4 py-2.5 rounded-full transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* In-Browser PDF Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewItem.title}`}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#111111] text-white px-5 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#FFD000] font-bold">{previewItem.category}</p>
                <h2 className="font-display font-bold text-sm sm:text-base truncate">
                  {previewItem.title}
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={assetUrl(previewItem.file_url)}
                  download
                  className="inline-flex items-center gap-1.5 bg-[#FFD000] text-[#111111] font-bold text-xs px-3.5 py-1.5 rounded-full"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close document preview"
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <object
              data={assetUrl(previewItem.file_url)}
              type="application/pdf"
              aria-label={previewItem.title}
              className="flex-1 w-full bg-zinc-100"
            >
              <div className="p-10 text-center space-y-4">
                <p className="text-sm text-zinc-700">
                  Inline PDF rendering is not supported in this browser view. You can open or
                  download the official PDF directly:
                </p>
                <a
                  href={assetUrl(previewItem.file_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#FFD000] text-[#111111] font-extrabold text-xs px-5 py-2.5 rounded-full"
                >
                  <Download className="w-4 h-4" />
                  <span>Open / Download PDF</span>
                </a>
              </div>
            </object>
          </div>
        </div>
      )}
    </>
  );
};

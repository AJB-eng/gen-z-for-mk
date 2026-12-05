import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Download, Eye, FolderOpen, Search, ShieldCheck, X } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { fetchPublicDocuments } from '../services/api';
import { assetUrl } from '../lib/assets';
import type { DocumentCategory, DocumentItem } from '../types/database';

const DOC_CATEGORIES: ('All' | DocumentCategory)[] = [
  'All',
  'Organisational Guidelines',
  'Resolutions',
  'Policies',
  'Official Resources',
  'Downloadable Forms',
];

export const DocumentsPage: React.FC = () => {
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<'All' | DocumentCategory>('All');
  const [query, setQuery] = useState('');
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicDocuments().then((res) => {
      if (!active) return;
      // Enforce public-only safeguard client-side in addition to PostgreSQL RLS
      setDocs(res.data.filter((d) => d.is_public));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return docs.filter((d) => {
      if (selectedCategory !== 'All' && d.category !== selectedCategory) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${d.title} ${d.description} ${d.category} ${d.version_label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [docs, selectedCategory, query]);

  return (
    <>
      <PageMeta
        title="Documents & Resources"
        description="Official GEN Z FOR MK guidelines, adopted resolutions, policies, and authorised public resources."
      />

      <PageBanner
        badge="Official Resource Centre"
        title="Documents & Resources"
        subtitle="Guidelines, adopted resolutions, governance policies, and official resources authorised for public download."
        breadcrumbs={[{ label: 'Documents & Resources' }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6 bg-zinc-50 border border-zinc-200 rounded-xl p-4 flex items-center gap-3 text-xs sm:text-sm text-zinc-700">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>
            Only documents explicitly authorised for public distribution are published in this
            resource centre.
          </span>
        </div>

        {/* Search & Filter */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 shadow-xs mb-8 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guidelines, resolutions, policies, or forms..."
              aria-label="Search documents"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {DOC_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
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
          <div className="py-16 text-center text-sm text-zinc-500">Loading documents...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-12 text-center">
            <FolderOpen className="w-10 h-10 text-zinc-400 mx-auto mb-2" />
            <h2 className="font-display font-bold text-lg text-[#111111]">
              No matching documents found
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4 bg-[#FFD000] text-[#111111] font-bold text-xs px-4 py-2 rounded-full"
            >
              Show All Public Documents
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((doc) => (
              <article
                key={doc.id}
                className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-[#FFD000] text-[#111111] flex items-center justify-center">
                      <FolderOpen className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold bg-zinc-100 text-zinc-800 px-2.5 py-1 rounded-full">
                      {doc.version_label}
                    </span>
                  </div>

                  <span className="text-xs font-extrabold text-amber-700">{doc.category}</span>
                  <h2 className="font-display font-bold text-lg text-[#111111] mt-1 leading-snug">
                    {doc.title}
                  </h2>
                  <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{doc.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(doc.published_date).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span>{doc.file_size_label}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-[#111111] font-bold text-xs py-2.5 px-3 rounded-full transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <a
                      href={assetUrl(doc.file_url)}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#111111] hover:bg-zinc-800 text-[#FFD000] font-bold text-xs py-2.5 px-3 rounded-full transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {previewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewDoc.title}`}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#111111] text-white px-5 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#FFD000] font-bold">{previewDoc.category}</p>
                <h2 className="font-display font-bold text-sm sm:text-base truncate">
                  {previewDoc.title}
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={assetUrl(previewDoc.file_url)}
                  download
                  className="inline-flex items-center gap-1.5 bg-[#FFD000] text-[#111111] font-bold text-xs px-3.5 py-1.5 rounded-full"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  aria-label="Close document preview"
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <object
              data={assetUrl(previewDoc.file_url)}
              type="application/pdf"
              aria-label={previewDoc.title}
              className="flex-1 w-full bg-zinc-100"
            >
              <div className="p-10 text-center space-y-4">
                <p className="text-sm text-zinc-700">
                  Inline PDF rendering is not supported in this browser view. You can open or
                  download the official PDF directly:
                </p>
                <a
                  href={assetUrl(previewDoc.file_url)}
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

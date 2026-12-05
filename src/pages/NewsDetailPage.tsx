import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Link2, Share2, User } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { fetchNewsBySlug, fetchPublishedNews } from '../services/api';
import { assetUrl } from '../lib/assets';
import { useToast } from '../context/ToastContext';
import type { NewsArticle } from '../types/database';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { showToast } = useToast();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [related, setRelated] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    Promise.all([fetchNewsBySlug(slug), fetchPublishedNews()]).then(([res, allRes]) => {
      setArticle(res.data);
      setRelated(allRes.data.filter((a) => a.slug !== slug).slice(0, 3));
      setLoading(false);
    });
  }, [slug]);

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('success', 'Link Copied', 'Article URL copied to your clipboard.');
    } catch {
      showToast('info', 'Share URL', window.location.href);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-zinc-500">
        Loading article...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-[#111111]">Article Not Found</h1>
        <Link
          to="/news"
          className="inline-flex items-center gap-2 bg-[#FFD000] text-[#111111] font-bold text-sm px-5 py-2.5 rounded-full"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to News &amp; Announcements</span>
        </Link>
      </div>
    );
  }

  const shareUrl = encodeURIComponent(window.location.href);
  const shareTitle = encodeURIComponent(article.headline);

  return (
    <>
      <PageMeta title={article.headline} description={article.excerpt} />

      <PageBanner
        badge={article.category}
        title={article.headline}
        subtitle={article.excerpt}
        breadcrumbs={[
          { label: 'News & Announcements', to: '/news' },
          { label: article.headline },
        ]}
      />

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6">
          <Link
            to="/news"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-[#111111]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to News &amp; Announcements</span>
          </Link>
        </div>

        <article className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
          {article.featured_image_url && (
            <div className="aspect-[16/9] bg-zinc-100">
              <img
                src={assetUrl(article.featured_image_url)}
                alt={article.headline}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-200 text-xs sm:text-sm text-zinc-600">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Calendar className="w-4 h-4 text-amber-700" />
                  {new Date(article.published_at).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <User className="w-4 h-4 text-amber-700" />
                  {article.author}
                </span>
              </div>

              {/* Social Sharing */}
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-zinc-500">
                  <Share2 className="w-3.5 h-3.5" />
                  Share:
                </span>
                <a
                  href={`https://x.com/intent/tweet?text=${shareTitle}&url=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-[#FFD000] text-[#111111] text-xs font-bold transition-colors"
                >
                  X
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-[#FFD000] text-[#111111] text-xs font-bold transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={`https://wa.me/?text=${shareTitle}%20${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-[#FFD000] text-[#111111] text-xs font-bold transition-colors"
                >
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={copyShareLink}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111111] text-[#FFD000] text-xs font-bold hover:bg-zinc-800"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>
            </div>

            <div className="mt-6 text-zinc-800 text-base leading-relaxed whitespace-pre-line">
              {article.content}
            </div>
          </div>
        </article>

        {/* Related Articles */}
        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="font-display font-black text-xl text-[#111111] mb-5">
              Related News &amp; Announcements
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/news/${rel.slug}`}
                  className="bg-white rounded-2xl border border-zinc-200 p-5 hover:border-[#FFD000] transition-colors block shadow-xs"
                >
                  <span className="text-[11px] font-extrabold text-amber-700">{rel.category}</span>
                  <h3 className="font-display font-bold text-sm text-[#111111] mt-1.5 line-clamp-2">
                    {rel.headline}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-2">
                    {new Date(rel.published_at).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
};

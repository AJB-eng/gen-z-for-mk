import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, MapPin, Tag } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { fetchActivityBySlug, fetchPublishedActivities } from '../services/api';
import { assetUrl } from '../lib/assets';
import type { Activity } from '../types/database';

export const ActivityDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [related, setRelated] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    Promise.all([fetchActivityBySlug(slug), fetchPublishedActivities()]).then(
      ([detailRes, allRes]) => {
        setActivity(detailRes.data);
        setRelated(allRes.data.filter((a) => a.slug !== slug).slice(0, 2));
        setLoading(false);
      }
    );
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-zinc-500">
        Loading activity details...
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-[#111111]">Activity Not Found</h1>
        <p className="text-sm text-zinc-600">
          The requested activity could not be located or may have been unpublished.
        </p>
        <Link
          to="/activities"
          className="inline-flex items-center gap-2 bg-[#FFD000] text-[#111111] font-bold text-sm px-5 py-2.5 rounded-full"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Our Activities</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageMeta title={activity.title} description={activity.summary} />

      <PageBanner
        badge={activity.status}
        title={activity.title}
        subtitle={activity.summary}
        breadcrumbs={[
          { label: 'Our Activities', to: '/activities' },
          { label: activity.title },
        ]}
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6">
          <Link
            to="/activities"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-[#111111]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Activities</span>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
          <div className="aspect-[16/9] bg-zinc-100">
            <img
              src={assetUrl(activity.cover_image_url, '/images/activity-trees.jpg')}
              alt={activity.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-4 pb-6 border-b border-zinc-200 text-xs sm:text-sm text-zinc-700">
              <span className="inline-flex items-center gap-1.5 bg-[#FFD000] text-[#111111] font-extrabold px-3 py-1 rounded-full">
                <Tag className="w-3.5 h-3.5" />
                {activity.category}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Calendar className="w-4 h-4 text-zinc-500" />
                {new Date(activity.activity_date).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <MapPin className="w-4 h-4 text-zinc-500" />
                {activity.location} ({activity.region})
              </span>
            </div>

            <div className="mt-6 space-y-4 text-zinc-800 leading-relaxed whitespace-pre-line">
              {activity.description}
            </div>

            {activity.gallery_urls && activity.gallery_urls.length > 1 && (
              <div className="mt-8 pt-8 border-t border-zinc-200">
                <h2 className="font-display font-bold text-lg text-[#111111] mb-4">
                  Activity Gallery
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activity.gallery_urls.map((imgUrl, idx) => (
                    <img
                      key={imgUrl + idx}
                      src={assetUrl(imgUrl)}
                      alt={`${activity.title} photograph ${idx + 1}`}
                      loading="lazy"
                      className="rounded-xl border border-zinc-200 aspect-[16/10] object-cover w-full"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-zinc-200 bg-zinc-50 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-extrabold text-base text-[#111111]">
                  Get Involved in Chapter Initiatives
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 mt-0.5">
                  Register as a volunteer or member to participate in upcoming regional activities.
                </p>
              </div>
              <Link
                to="/join"
                className="inline-flex items-center gap-2 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full shrink-0"
              >
                <span>Join the Movement</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="font-display font-black text-xl text-[#111111] mb-5">
              Other Organisational Activities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/activities/${rel.slug}`}
                  className="bg-white rounded-2xl border border-zinc-200 p-5 hover:border-[#FFD000] shadow-xs transition-all block"
                >
                  <span className="text-xs font-bold text-amber-700">{rel.category}</span>
                  <h3 className="font-display font-bold text-base text-[#111111] mt-1">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-2">{rel.location}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageBannerProps {
  badge: string;
  title: string;
  subtitle: string;
  breadcrumbs: { label: string; to?: string }[];
}

export const PageBanner: React.FC<PageBannerProps> = ({
  badge,
  title,
  subtitle,
  breadcrumbs,
}) => {
  return (
    <section className="bg-[#111111] text-white relative overflow-hidden border-b-4 border-[#FFD000]">
      <div
        aria-hidden="true"
        className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-[#FFD000]/10 blur-3xl pointer-events-none"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-400 mb-4">
          <Link to="/" className="hover:text-[#FFD000] transition-colors">
            Home
          </Link>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.label + idx}>
              <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
              {crumb.to ? (
                <Link to={crumb.to} className="hover:text-[#FFD000] transition-colors">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-[#FFD000] font-semibold truncate max-w-[240px]">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>

        <span className="inline-block text-xs font-extrabold uppercase tracking-widest bg-[#FFD000] text-[#111111] px-3 py-1 rounded-full">
          {badge}
        </span>
        <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-white mt-3 tracking-tight">
          {title}
        </h1>
        <p className="mt-3 text-base sm:text-lg text-zinc-300 max-w-3xl leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';

export const NotFoundPage: React.FC = () => {
  return (
    <>
      <PageMeta title="Page Not Found" />
      <section className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <span className="inline-block bg-[#FFD000] text-[#111111] font-display font-black text-sm px-4 py-1 rounded-full">
          404 • Route Not Found
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl text-[#111111]">
          We Couldn&apos;t Find That Page
        </h1>
        <p className="text-zinc-600 text-sm sm:text-base max-w-lg mx-auto">
          The page you requested may have moved or the URL may be mistyped. Return to the official
          GEN Z FOR MK homepage or explore our sections below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-extrabold text-sm px-6 py-3 rounded-full"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-[#111111] text-white font-bold text-sm px-6 py-3 rounded-full"
          >
            <span>Contact Secretariat</span>
          </Link>
        </div>
      </section>
    </>
  );
};

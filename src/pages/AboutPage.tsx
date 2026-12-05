import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Eye,
  FileText,
  Flag,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { assetUrl } from '../lib/assets';

export const AboutPage: React.FC = () => {
  return (
    <>
      <PageMeta
        title="About Us"
        description="Learn about GEN Z FOR MK — Who We Are, Vision, Mission, Core Objectives, Values, and Our Approach: Mobilise, Organise, Transform."
      />

      <PageBanner
        badge="Organisational Profile"
        title="About GEN Z FOR MK"
        subtitle="Young People. A Stronger Uganda. Bringing together Uganda's youth through structured leadership, constructive civic participation, and organised community action."
        breadcrumbs={[{ label: 'About Us' }]}
      />

      {/* WHO WE ARE & BACKGROUND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
              Who We Are
            </span>
            <h2 className="font-display font-black text-2xl sm:text-4xl text-[#111111] leading-tight">
              A Youth Mobilisation &amp; Organisational Movement for a Stronger Uganda
            </h2>
            <p className="text-zinc-700 leading-relaxed">
              <strong>GEN Z FOR MK</strong> is a youth mobilisation and organisational movement in
              Uganda bringing together young people through structured leadership chapters,
              coordinated community activities, public events, transparent communication, and active
              membership engagement.
            </p>
            <p className="text-zinc-700 leading-relaxed">
              Guided by the core message <strong>Mobilise • Organise • Transform</strong>, the
              organisation channels the talent, energy, and patriotism of young Ugandans into
              credible structures supporting constructive participation and Gen. MK&apos;s vision for
              a greater Uganda.
            </p>

            {/* Background & Establishment Editable Placeholder Box */}
            <div className="bg-zinc-50 border-l-4 border-[#FFD000] rounded-r-xl p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-sm uppercase tracking-wide text-[#111111]">
                  Background &amp; Establishment
                </h3>
                <span className="text-[11px] font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                  Editable Official Placeholder
                </span>
              </div>
              <p className="text-sm text-zinc-600 leading-relaxed">
                <em>
                  [Official Founding History &amp; Establishment Charter Placeholder — To preserve
                  factual integrity, official founding dates, founding conveners, and formal charter
                  citations should be inserted here once supplied and verified by the National
                  Secretariat.]
                </em>
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden shadow-xl border border-zinc-200">
              <img
                src={assetUrl('/images/about-unity.jpg')}
                alt="Diverse young Ugandan leaders standing together outdoors in Kampala"
                className="w-full h-full object-cover aspect-[4/3]"
              />
              <div className="bg-[#111111] text-white px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display font-extrabold text-sm text-[#FFD000]">
                    Mobilise • Organise • Transform
                  </p>
                  <p className="text-xs text-zinc-300 mt-0.5">
                    Structured national, regional, district, and institutional participation
                  </p>
                </div>
                <Flag className="w-6 h-6 text-[#FFD000] shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISION & MISSION */}
      <section
        id="vision-mission"
        className="bg-[#111111] text-white py-14 sm:py-18 border-y border-zinc-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-7 sm:p-8 relative overflow-hidden">
              <div className="w-12 h-12 rounded-xl bg-[#FFD000] text-[#111111] flex items-center justify-center mb-5">
                <Eye className="w-6 h-6 stroke-[2.3]" />
              </div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h2 className="font-display font-black text-2xl text-white">Our Vision</h2>
                <span className="text-[11px] font-semibold text-[#FFD000] border border-[#FFD000]/40 px-2.5 py-0.5 rounded-full">
                  Editable Statement
                </span>
              </div>
              <p className="text-zinc-200 leading-relaxed text-base">
                An organised, patriotic, empowered, and united generation of young Ugandans actively
                shaping a prosperous, disciplined, and stronger Uganda.{' '}
                <span className="text-zinc-400 text-xs block mt-2 italic">
                  [Secretariat may replace with verbatim ratified Vision Statement where required.]
                </span>
              </p>
            </div>

            <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-7 sm:p-8 relative overflow-hidden">
              <div className="w-12 h-12 rounded-xl bg-[#FFD000] text-[#111111] flex items-center justify-center mb-5">
                <Compass className="w-6 h-6 stroke-[2.3]" />
              </div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h2 className="font-display font-black text-2xl text-white">Our Mission</h2>
                <span className="text-[11px] font-semibold text-[#FFD000] border border-[#FFD000]/40 px-2.5 py-0.5 rounded-full">
                  Editable Statement
                </span>
              </div>
              <p className="text-zinc-200 leading-relaxed text-base">
                To mobilise, organise, and equip young people across all regions and districts of
                Uganda through credible leadership structures, civic responsibility, community
                programmes, and coordinated engagement in support of Gen. MK&apos;s vision.{' '}
                <span className="text-zinc-400 text-xs block mt-2 italic">
                  [Secretariat may replace with verbatim ratified Mission Statement where required.]
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CORE OBJECTIVES & CORE VALUES */}
      <section id="core-values" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Core Objectives */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                Strategic Mandate
              </span>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#111111] mt-1">
                Core Objectives
              </h2>
              <p className="text-sm text-zinc-600 mt-1">
                Structured placeholder objectives aligned with organisational governance; editable by
                authorised leadership.
              </p>
            </div>

            <div className="space-y-3.5">
              {[
                'Establish and maintain accountable youth coordination structures at National, Regional, District, and Institutional levels.',
                'Promote constructive youth participation in community stewardship, skills readiness, and socio-economic transformation.',
                'Provide verified, timely, and accessible official communication, reports, and organisational guidelines to members and the public.',
                'Foster mentorship, leadership discipline, and unity among young Ugandans across diverse backgrounds and regions.',
                'Organise inclusive forums, symposiums, and outreach activities that connect grassroots youth initiatives with national development priorities.',
              ].map((obj, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3.5 bg-zinc-50 border border-zinc-200/90 rounded-xl p-4"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#111111] fill-[#FFD000] shrink-0 mt-0.5" />
                  <p className="text-sm sm:text-base text-zinc-800 leading-relaxed">{obj}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Core Values */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                Guiding Principles
              </span>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#111111] mt-1">
                Core Values
              </h2>
              <p className="text-sm text-zinc-600 mt-1">
                Standards expected across all chapters and leadership tiers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: 'Patriotism',
                  desc: 'Putting Uganda’s unity, dignity, and long-term progress first.',
                  icon: <Flag className="w-5 h-5" />,
                },
                {
                  title: 'Discipline & Integrity',
                  desc: 'Accountable leadership, lawful conduct, and transparent stewardship.',
                  icon: <ShieldCheck className="w-5 h-5" />,
                },
                {
                  title: 'Inclusivity',
                  desc: 'Welcoming young Ugandans from every region, campus, and vocation.',
                  icon: <Users className="w-5 h-5" />,
                },
                {
                  title: 'Organised Action',
                  desc: 'Turning ideas into structured, documented, and measurable service.',
                  icon: <Award className="w-5 h-5" />,
                },
              ].map((val) => (
                <div
                  key={val.title}
                  className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#FFD000] text-[#111111] flex items-center justify-center mb-3">
                    {val.icon}
                  </div>
                  <h3 className="font-display font-extrabold text-base text-[#111111]">
                    {val.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 mt-1.5 leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* OUR APPROACH: MOBILISE • ORGANISE • TRANSFORM */}
      <section
        id="our-approach"
        className="bg-zinc-50 border-t border-zinc-200 py-14 sm:py-18"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
              Operational Methodology
            </span>
            <h2 className="font-display font-black text-2xl sm:text-4xl text-[#111111] mt-1">
              Our Approach: Mobilise • Organise • Transform
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '1. Mobilise',
                title: 'Grassroots & Institutional Outreach',
                body: 'Engaging young people across districts, municipalities, universities, vocational centres, and professional networks through open dialogue and shared purpose.',
                linkLabel: 'Explore Activities',
                linkTo: '/activities',
              },
              {
                num: '2. Organise',
                title: 'Structured Leadership & Documentation',
                body: 'Coordinating verified chapters with clear roles, documented guidelines, regular reporting, and responsive communication between local chapters and the Secretariat.',
                linkLabel: 'View Leadership Directory',
                linkTo: '/leadership',
              },
              {
                num: '3. Transform',
                title: 'Constructive Impact & Youth Empowerment',
                body: 'Delivering community service drives, leadership capacity workshops, innovation forums, and civic engagement that strengthen communities nationwide.',
                linkLabel: 'Join the Movement',
                linkTo: '/join',
              },
            ].map((step, index) => (
              <div
                key={step.num}
                className={`rounded-2xl p-7 flex flex-col justify-between shadow-sm border ${
                  index === 1
                    ? 'bg-[#111111] text-white border-zinc-800'
                    : 'bg-white text-[#111111] border-zinc-200'
                }`}
              >
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase px-3 py-1 rounded-full ${
                      index === 1
                        ? 'bg-[#FFD000] text-[#111111]'
                        : 'bg-[#111111] text-[#FFD000]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    {step.num}
                  </span>
                  <h3 className="font-display font-extrabold text-xl mt-4">{step.title}</h3>
                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${
                      index === 1 ? 'text-zinc-300' : 'text-zinc-600'
                    }`}
                  >
                    {step.body}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-current/10">
                  <Link
                    to={step.linkTo}
                    className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${
                      index === 1
                        ? 'text-[#FFD000] hover:underline'
                        : 'text-[#111111] hover:text-amber-700'
                    }`}
                  >
                    <span>{step.linkLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Banner */}
          <div className="mt-12 bg-[#FFD000] rounded-2xl p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md">
            <div>
              <h3 className="font-display font-black text-2xl sm:text-3xl text-[#111111]">
                Ready to Participate in GEN Z FOR MK?
              </h3>
              <p className="text-sm sm:text-base text-zinc-900 mt-1 max-w-2xl font-medium">
                Register as a member or volunteer, or review our official organisational guidelines
                and publications.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/join"
                className="inline-flex items-center gap-2 bg-[#111111] hover:bg-zinc-800 text-white font-bold text-sm px-6 py-3.5 rounded-full transition-colors"
              >
                <span>Join the Movement</span>
                <ArrowRight className="w-4 h-4 text-[#FFD000]" />
              </Link>
              <Link
                to="/documents"
                className="inline-flex items-center gap-2 bg-white hover:bg-zinc-100 text-[#111111] font-bold text-sm px-6 py-3.5 rounded-full transition-colors border border-black/15"
              >
                <FileText className="w-4 h-4" />
                <span>Read Guidelines</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
  Globe,
  Mail,
  MapPin,
  Network,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { fetchLeadershipDirectory } from '../services/api';
import type { HierarchyLevel, LeadershipProfile, UgandanRegion } from '../types/database';

const LEVEL_TABS: { value: 'all' | HierarchyLevel; label: string; subtitle: string }[] = [
  { value: 'all', label: 'All Structures', subtitle: 'Complete organisational hierarchy' },
  { value: 'national', label: 'National Leadership', subtitle: 'Executive & Secretariat' },
  { value: 'regional', label: 'Regional Leadership', subtitle: 'Central, Eastern, Northern & Western' },
  { value: 'district', label: 'District Leadership', subtitle: 'District & Municipal Coordinators' },
  { value: 'structure', label: 'Specialised Organs', subtitle: 'Campuses, Women & Youth Desks' },
];

const REGIONS: ('All' | UgandanRegion)[] = [
  'All',
  'National',
  'Central',
  'Eastern',
  'Northern',
  'Western',
];

function getInitials(name: string) {
  const cleaned = name.replace(/[\[\]]/g, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'GZ';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export const LeadershipPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLevel = (searchParams.get('level') as HierarchyLevel | null) || 'all';

  const [profiles, setProfiles] = useState<LeadershipProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingPlaceholders, setUsingPlaceholders] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<'all' | HierarchyLevel>(
    ['national', 'regional', 'district', 'structure'].includes(initialLevel)
      ? (initialLevel as HierarchyLevel)
      : 'all'
  );
  const [selectedRegion, setSelectedRegion] = useState<'All' | UgandanRegion>('All');
  const [query, setQuery] = useState('');
  const [activeProfile, setActiveProfile] = useState<LeadershipProfile | null>(null);

  useEffect(() => {
    const paramLevel = searchParams.get('level');
    if (paramLevel && ['national', 'regional', 'district', 'structure'].includes(paramLevel)) {
      setSelectedLevel(paramLevel as HierarchyLevel);
    } else if (!paramLevel) {
      setSelectedLevel('all');
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    fetchLeadershipDirectory().then((res) => {
      if (!active) return;
      setProfiles(res.data);
      setUsingPlaceholders(res.usingPlaceholders);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLevelChange = (lvl: 'all' | HierarchyLevel) => {
    setSelectedLevel(lvl);
    if (lvl === 'all') {
      searchParams.delete('level');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ level: lvl });
    }
  };

  const filtered = useMemo(() => {
    return profiles.filter((p) => {
      if (selectedLevel !== 'all' && p.hierarchy_level !== selectedLevel) return false;
      if (selectedRegion !== 'All' && p.region !== selectedRegion) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${p.full_name} ${p.position_title} ${p.structure_unit} ${p.region} ${
          p.district ?? ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [profiles, selectedLevel, selectedRegion, query]);

  const groupedByLevel = useMemo(() => {
    const order: { key: HierarchyLevel; heading: string; desc: string }[] = [
      {
        key: 'national',
        heading: '1. National Executive & Secretariat Leadership',
        desc: 'Strategic coordination, administration, mobilisation, and official communications.',
      },
      {
        key: 'regional',
        heading: '2. Regional Coordination Directorate',
        desc: 'Regional coordinators linking Central, Eastern, Northern, and Western Uganda chapters.',
      },
      {
        key: 'district',
        heading: '3. District & Municipal Leadership',
        desc: 'Grassroots district chairpersons and municipal youth coordinators.',
      },
      {
        key: 'structure',
        heading: '4. Specialised Organisational Structures',
        desc: 'Campus chapters, young women desks, professional networks, and thematic committees.',
      },
    ];

    return order
      .map((tier) => ({
        ...tier,
        items: filtered.filter((item) => item.hierarchy_level === tier.key),
      }))
      .filter((tier) => tier.items.length > 0);
  }, [filtered]);

  return (
    <>
      <PageMeta
        title="Leadership Directory"
        description="Explore the hierarchical National, Regional, District, and Institutional leadership structures of GEN Z FOR MK."
      />

      <PageBanner
        badge="Organisational Governance"
        title="Leadership Directory"
        subtitle="Structured national, regional, district, and specialised youth coordination tiers designed for accountable representation across Uganda."
        breadcrumbs={[{ label: 'Leadership Directory' }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Organisational Integrity Notice */}
        {(usingPlaceholders || profiles.some((p) => p.is_placeholder)) && (
          <div className="mb-8 bg-zinc-50 border border-zinc-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
            <UserCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
              <strong className="text-[#111111]">Editable Sample Placeholders:</strong> No personal
              identities have been fabricated. Authorised administrators can add verified office
              bearers, upload official portraits, and control public contact visibility in the{' '}
              <strong>Executive Portal → Leadership Management</strong> module.
            </div>
          </div>
        )}

        {/* Hierarchical Structure Visual Overview */}
        <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {LEVEL_TABS.map((tab) => {
            const active = selectedLevel === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleLevelChange(tab.value)}
                className={`text-left rounded-xl p-4 border transition-all ${
                  active
                    ? 'bg-[#111111] text-white border-[#111111] shadow-md'
                    : 'bg-white text-[#111111] border-zinc-200 hover:border-[#FFD000]'
                }`}
              >
                <p
                  className={`font-display font-extrabold text-sm ${
                    active ? 'text-[#FFD000]' : 'text-[#111111]'
                  }`}
                >
                  {tab.label}
                </p>
                <p className={`text-xs mt-1 ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                  {tab.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Search & Region Filter Bar */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 shadow-xs mb-10 flex flex-col md:flex-row items-stretch md:items-center gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by office title, name, structure, or district..."
              aria-label="Search leadership directory"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000] focus:border-[#111111]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-zinc-500 uppercase mr-1">Region:</span>
            {REGIONS.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setSelectedRegion(reg)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  selectedRegion === reg
                    ? 'bg-[#FFD000] text-[#111111]'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        {/* Directory Content */}
        {loading ? (
          <div className="py-16 text-center text-sm text-zinc-500">
            Loading leadership structures...
          </div>
        ) : groupedByLevel.length === 0 ? (
          <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-12 text-center">
            <Network className="w-10 h-10 text-zinc-400 mx-auto mb-3" />
            <h2 className="font-display font-bold text-lg text-[#111111]">
              No matching leadership profiles
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Try clearing your search query or switching the selected hierarchy level or region.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedRegion('All');
                handleLevelChange('all');
              }}
              className="mt-4 bg-[#FFD000] text-[#111111] font-bold text-xs px-4 py-2 rounded-full"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {groupedByLevel.map((group) => (
              <div key={group.key}>
                <div className="border-b border-zinc-200 pb-3 mb-6">
                  <h2 className="font-display font-black text-xl sm:text-2xl text-[#111111]">
                    {group.heading}
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">{group.desc}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {group.items.map((leader) => (
                    <article
                      key={leader.id}
                      className="bg-white rounded-2xl border border-zinc-200 shadow-xs hover:shadow-md transition-shadow p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start gap-4">
                          {leader.photo_url ? (
                            <img
                              src={leader.photo_url}
                              alt={leader.full_name}
                              loading="lazy"
                              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#FFD000] shrink-0"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-2xl bg-[#111111] text-[#FFD000] border-2 border-[#FFD000] flex items-center justify-center font-display font-black text-lg shrink-0">
                              {getInitials(leader.position_title)}
                            </div>
                          )}

                          <div className="min-w-0">
                            <span className="inline-block text-[11px] font-extrabold uppercase tracking-wide bg-[#FFD000]/40 text-[#111111] px-2.5 py-0.5 rounded-full">
                              {leader.position_title}
                            </span>
                            <h3 className="font-display font-bold text-base text-[#111111] mt-1.5 leading-snug">
                              {leader.full_name}
                            </h3>
                          </div>
                        </div>

                        <div className="mt-4 space-y-1.5 text-xs text-zinc-600">
                          <p className="flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span>{leader.structure_unit}</span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span>
                              {leader.region}
                              {leader.district ? ` • ${leader.district}` : ''}
                            </span>
                          </p>
                        </div>

                        <p className="mt-3 text-sm text-zinc-600 line-clamp-3 leading-relaxed">
                          {leader.short_bio}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveProfile(leader)}
                          className="text-xs font-extrabold text-[#111111] hover:text-amber-700 underline"
                        >
                          View Profile Details
                        </button>

                        {leader.show_contact && leader.contact_email && (
                          <a
                            href={`mailto:${leader.contact_email}`}
                            aria-label={`Email ${leader.position_title}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-[#111111] bg-zinc-100 px-2.5 py-1 rounded-full"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Official Desk</span>
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Profile Detail Modal */}
      {activeProfile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="leader-modal-title"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveProfile(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                {activeProfile.photo_url ? (
                  <img
                    src={activeProfile.photo_url}
                    alt={activeProfile.full_name}
                    className="w-18 h-18 rounded-2xl object-cover border-2 border-[#FFD000]"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-[#111111] text-[#FFD000] flex items-center justify-center font-display font-black text-xl">
                    {getInitials(activeProfile.position_title)}
                  </div>
                )}
                <div>
                  <span className="text-xs font-extrabold uppercase bg-[#FFD000] text-[#111111] px-2.5 py-0.5 rounded-full">
                    {activeProfile.position_title}
                  </span>
                  <h2
                    id="leader-modal-title"
                    className="font-display font-black text-xl text-[#111111] mt-1.5"
                  >
                    {activeProfile.full_name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveProfile(null)}
                aria-label="Close profile dialog"
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 bg-zinc-50 rounded-xl p-4 space-y-1.5 text-xs sm:text-sm text-zinc-700">
              <p>
                <strong>Organisational Unit:</strong> {activeProfile.structure_unit}
              </p>
              <p>
                <strong>Region / Jurisdiction:</strong> {activeProfile.region}
                {activeProfile.district ? ` — ${activeProfile.district}` : ''}
              </p>
            </div>

            <p className="mt-4 text-sm text-zinc-700 leading-relaxed">{activeProfile.short_bio}</p>

            {activeProfile.show_contact &&
              (activeProfile.contact_email ||
                activeProfile.social_x ||
                activeProfile.social_linkedin) && (
                <div className="mt-5 pt-4 border-t border-zinc-200 flex flex-wrap items-center gap-3">
                  {activeProfile.contact_email && (
                    <a
                      href={`mailto:${activeProfile.contact_email}`}
                      className="inline-flex items-center gap-1.5 bg-[#111111] text-white text-xs font-bold px-4 py-2 rounded-full"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#FFD000]" />
                      <span>{activeProfile.contact_email}</span>
                    </a>
                  )}
                  {activeProfile.social_x && (
                    <a
                      href={activeProfile.social_x}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-zinc-100 text-[#111111] text-xs font-bold px-3.5 py-2 rounded-full"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Official X Profile</span>
                    </a>
                  )}
                </div>
              )}
          </div>
        </div>
      )}
    </>
  );
};

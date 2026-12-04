import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import {
  AREAS_OF_INTEREST_OPTIONS,
  UGANDA_DISTRICTS_BY_REGION,
} from '../data/placeholderData';
import { submitMembershipRegistration } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { ParticipationType } from '../types/database';

export const JoinPage: React.FC = () => {
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState<'Central' | 'Eastern' | 'Northern' | 'Western'>('Central');
  const [district, setDistrict] = useState('Kampala');
  const [customDistrict, setCustomDistrict] = useState('');
  const [participationType, setParticipationType] = useState<ParticipationType>('member');
  const [interests, setInterests] = useState<string[]>([
    'Youth Mobilisation & Grassroots Outreach',
  ]);
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  const regionDistricts = useMemo(() => {
    return UGANDA_DISTRICTS_BY_REGION[region] || [];
  }, [region]);

  const handleRegionChange = (nextRegion: 'Central' | 'Eastern' | 'Northern' | 'Western') => {
    setRegion(nextRegion);
    const first = UGANDA_DISTRICTS_BY_REGION[nextRegion]?.[0] || '';
    setDistrict(first);
    setCustomDistrict('');
  };

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const resolvedDistrict =
      district === '__OTHER__' ? customDistrict.trim() : district.trim();

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 9) {
      setError('Please enter a valid Ugandan or international telephone number.');
      return;
    }
    if (!resolvedDistrict) {
      setError('Please select or enter your district.');
      return;
    }
    if (interests.length === 0) {
      setError('Please select at least one area of interest.');
      return;
    }
    if (!consent) {
      setError(
        'Please confirm your consent to the confidential collection and processing of your registration details.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await submitMembershipRegistration({
        full_name: fullName,
        email,
        phone,
        region,
        district: resolvedDistrict,
        areas_of_interest: interests,
        participation_type: participationType,
        notes,
        consent_granted: consent,
      });
      setRegistered(true);
      showToast(
        'success',
        'Membership Registration Received',
        'Welcome to GEN Z FOR MK. Your registration has been securely recorded.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete registration.';
      setError(msg);
      showToast('error', 'Registration Not Saved', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Join the Movement"
        description="Register as a member or volunteer with GEN Z FOR MK — Young People. A Stronger Uganda."
      />

      <PageBanner
        badge="Membership & Volunteer Participation"
        title="Join the Movement"
        subtitle="Together for a Greater Uganda. Register to participate in regional chapters, youth leadership programmes, and organised community initiatives."
        breadcrumbs={[{ label: 'Join the Movement' }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Context & Privacy Commitment */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#111111] text-white rounded-2xl p-7 space-y-4 border border-zinc-800">
              <div className="w-12 h-12 rounded-xl bg-[#FFD000] text-[#111111] flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="font-display font-black text-2xl text-white">
                Why Join GEN Z FOR MK?
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Young people across Uganda are uniting through structured chapters to contribute
                skills, civic leadership, and organised service in their communities.
              </p>
              <ul className="space-y-2.5 text-sm text-zinc-200 pt-2">
                <li className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#FFD000] mt-2 shrink-0" />
                  <span>Connect with Regional, District, and Campus coordination chapters.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#FFD000] mt-2 shrink-0" />
                  <span>Receive verified invitations to youth summits and leadership forums.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#FFD000] mt-2 shrink-0" />
                  <span>Volunteer in community stewardship, communications, and innovation drives.</span>
                </li>
              </ul>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-[#111111]">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <h3 className="font-display font-bold text-base">
                  Strict Data Privacy Protection
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                Your personal information and membership details are <strong>never published</strong>{' '}
                on any public webpage. Submissions are protected by Row Level Security (RLS) so only
                authorised membership coordinators can review registrations.
              </p>
              <Link
                to="/documents"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#111111] underline"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Read Membership Privacy Notice</span>
              </Link>
            </div>
          </div>

          {/* Right Registration Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 shadow-md p-6 sm:p-9">
            {registered ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#111111]">
                  Registration Confirmed
                </h2>
                <p className="text-sm sm:text-base text-zinc-700 max-w-lg mx-auto leading-relaxed">
                  Thank you, <strong>{fullName}</strong>. Your membership/volunteer registration for{' '}
                  <strong>{region} Region</strong> has been securely recorded for chapter
                  verification.
                </p>
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/activities"
                    className="bg-[#FFD000] text-[#111111] font-bold text-xs sm:text-sm px-6 py-3 rounded-full"
                  >
                    Explore Activities
                  </Link>
                  <Link
                    to="/events"
                    className="bg-[#111111] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-full"
                  >
                    View Upcoming Events
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <h2 className="font-display font-black text-2xl text-[#111111]">
                  Membership &amp; Volunteer Registration Form
                </h2>
                <p className="text-sm text-zinc-600 mt-1">
                  Simple, mobile-friendly registration. Fields marked with * are required.
                </p>

                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                  {error && (
                    <div
                      role="alert"
                      className="bg-red-50 border border-red-300 text-red-900 rounded-xl p-4 text-xs sm:text-sm leading-relaxed flex items-start gap-2.5"
                    >
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Participation Mode */}
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-700 mb-2">
                      Participation Category *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(
                        [
                          { id: 'member', label: 'General Movement Member' },
                          { id: 'volunteer', label: 'Active Field Volunteer' },
                          { id: 'campus_mobiliser', label: 'University / Tertiary Chapter' },
                          { id: 'professional_network', label: 'Young Professionals Network' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setParticipationType(opt.id)}
                          className={`text-left px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                            participationType === opt.id
                              ? 'bg-[#111111] text-[#FFD000] border-[#111111]'
                              : 'bg-zinc-50 text-zinc-800 border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Personal Contact */}
                  <div>
                    <label
                      htmlFor="join-name"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="join-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="join-email"
                        className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="join-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="join-phone"
                        className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                      >
                        Telephone Number *
                      </label>
                      <input
                        id="join-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+256 7XX XXX XXX"
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                      />
                    </div>
                  </div>

                  {/* Region & District */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="join-region"
                        className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                      >
                        Region *
                      </label>
                      <select
                        id="join-region"
                        value={region}
                        onChange={(e) =>
                          handleRegionChange(
                            e.target.value as 'Central' | 'Eastern' | 'Northern' | 'Western'
                          )
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                      >
                        <option value="Central">Central Region</option>
                        <option value="Eastern">Eastern Region</option>
                        <option value="Northern">Northern Region</option>
                        <option value="Western">Western Region</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="join-district"
                        className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                      >
                        District *
                      </label>
                      <select
                        id="join-district"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                      >
                        {regionDistricts.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                        <option value="__OTHER__">Other Ugandan District (Specify)</option>
                      </select>
                    </div>
                  </div>

                  {district === '__OTHER__' && (
                    <div>
                      <label
                        htmlFor="join-custom-district"
                        className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                      >
                        Specify Your District *
                      </label>
                      <input
                        id="join-custom-district"
                        type="text"
                        required
                        value={customDistrict}
                        onChange={(e) => setCustomDistrict(e.target.value)}
                        placeholder="Enter your Ugandan district name"
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                      />
                    </div>
                  )}

                  {/* Areas of Interest */}
                  <div>
                    <span className="block text-xs font-bold uppercase text-zinc-700 mb-2">
                      Areas of Interest * (Select one or more)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {AREAS_OF_INTEREST_OPTIONS.map((interest) => {
                        const checked = interests.includes(interest);
                        return (
                          <label
                            key={interest}
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                              checked
                                ? 'bg-[#FFD000]/25 border-[#111111] text-[#111111] font-semibold'
                                : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleInterest(interest)}
                              className="accent-[#111111]"
                            />
                            <span>{interest}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="join-notes"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                    >
                      Skills, Institution or Additional Notes (Optional)
                    </label>
                    <textarea
                      id="join-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional: mention your university, profession, or how you wish to support"
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                  </div>

                  {/* Consent */}
                  <label className="flex items-start gap-3 bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-xs text-zinc-700 cursor-pointer leading-relaxed">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 accent-[#111111]"
                    />
                    <span>
                      <strong>Consent to Data Collection &amp; Processing *:</strong> I voluntarily
                      submit my registration to <strong>GEN Z FOR MK</strong> and consent to
                      authorised coordinators processing this information for membership
                      verification, chapter communication, and mobilisation updates. I understand my
                      personal details will not be published publicly.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#FFD000] hover:bg-[#E6BB00] disabled:opacity-60 text-[#111111] font-extrabold text-sm sm:text-base py-4 px-6 rounded-full shadow-md transition-colors"
                  >
                    {submitting ? 'Submitting Registration...' : 'Complete Membership Registration'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

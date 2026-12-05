import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Users,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { fetchEventBySlug, submitEventRegistration } from '../services/api';
import { assetUrl } from '../lib/assets';
import { useToast } from '../context/ToastContext';
import type { EventItem } from '../types/database';

export const EventDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);

  // Registration form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [chapter, setChapter] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationCode, setConfirmationCode] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchEventBySlug(slug).then((res) => {
      setEvent(res.data);
      setLoading(false);
    });
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;
    setFormError(null);

    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 9) {
      setFormError('Please enter a valid telephone number.');
      return;
    }
    if (district.trim().length < 2) {
      setFormError('Please specify your district.');
      return;
    }
    if (!consent) {
      setFormError('You must consent to confidential participant registration processing.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitEventRegistration({
        event_id: event.id,
        full_name: fullName,
        email,
        phone,
        district,
        chapter_or_institution: chapter,
        consent_granted: consent,
      });
      setConfirmationCode(res.referenceCode);
      showToast(
        'success',
        'Event Registration Confirmed',
        `Your reference code is ${res.referenceCode}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit registration.';
      setFormError(msg);
      showToast('error', 'Registration Not Saved', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-zinc-500">
        Loading event details...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-[#111111]">Event Not Found</h1>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 bg-[#FFD000] text-[#111111] font-bold text-sm px-5 py-2.5 rounded-full"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Events Calendar</span>
        </Link>
      </div>
    );
  }

  const startDate = new Date(event.event_date);
  const isPast = startDate.getTime() < Date.now() - 86400000;
  const canRegister = event.registration_open && !isPast;

  return (
    <>
      <PageMeta title={event.title} description={event.summary} />

      <PageBanner
        badge={event.category}
        title={event.title}
        subtitle={event.summary}
        breadcrumbs={[
          { label: 'Events & Calendar', to: '/events' },
          { label: event.title },
        ]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6">
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-[#111111]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Events &amp; Calendar</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Event Overview */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
            <div className="aspect-[16/9] bg-zinc-100">
              <img
                src={assetUrl(event.image_url, '/images/event-summit.jpg')}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-50 rounded-xl p-4 border border-zinc-200/80 text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase text-zinc-500">Date</p>
                    <p className="font-semibold text-[#111111]">
                      {startDate.toLocaleDateString('en-GB', {
                        weekday: 'long',
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase text-zinc-500">Time (EAT)</p>
                    <p className="font-semibold text-[#111111]">
                      {startDate.toLocaleTimeString('en-GB', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase text-zinc-500">Venue</p>
                    <p className="font-semibold text-[#111111]">
                      {event.venue}, {event.district}
                    </p>
                  </div>
                </div>

                {event.capacity && (
                  <div className="flex items-start gap-2.5">
                    <Users className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold uppercase text-zinc-500">Planned Capacity</p>
                      <p className="font-semibold text-[#111111]">
                        Up to {event.capacity.toLocaleString()} delegates
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-display font-extrabold text-xl text-[#111111] mb-3">
                  Event Information &amp; Briefing
                </h2>
                <div className="text-sm sm:text-base text-zinc-700 leading-relaxed whitespace-pre-line">
                  {event.description}
                </div>
              </div>
            </div>
          </div>

          {/* Right Participant Registration Card */}
          <div
            id="register"
            className="lg:col-span-5 bg-white rounded-2xl border-2 border-[#111111] p-6 sm:p-7 shadow-md"
          >
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-zinc-200">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                  Participant Accreditation
                </span>
                <h2 className="font-display font-black text-xl text-[#111111]">
                  Event Registration
                </h2>
              </div>
              <Lock className="w-5 h-5 text-[#111111]" />
            </div>

            {!canRegister ? (
              <div className="mt-6 bg-zinc-50 rounded-xl p-5 text-sm text-zinc-700">
                Online registration is closed for this gathering. Explore upcoming open events on
                the{' '}
                <Link to="/events" className="font-bold underline text-[#111111]">
                  Events Calendar
                </Link>
                .
              </div>
            ) : confirmationCode ? (
              <div className="mt-6 bg-emerald-50 border border-emerald-300 rounded-xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <h3 className="font-display font-extrabold text-lg text-[#111111]">
                  Registration Submitted
                </h3>
                <p className="text-sm text-zinc-700">
                  Thank you, <strong>{fullName}</strong>. Keep your accreditation reference code for
                  check-in:
                </p>
                <div className="bg-[#111111] text-[#FFD000] font-mono font-bold text-lg py-2.5 px-4 rounded-lg inline-block">
                  {confirmationCode}
                </div>
                <p className="text-xs text-zinc-500">
                  Your participant details are stored privately and are never displayed publicly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                {formError && (
                  <div
                    role="alert"
                    className="bg-red-50 border border-red-300 text-red-900 rounded-xl p-3.5 text-xs leading-relaxed flex items-start gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="evt-name"
                    className="block text-xs font-bold uppercase text-zinc-700 mb-1"
                  >
                    Full Name *
                  </label>
                  <input
                    id="evt-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="evt-email"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1"
                    >
                      Email Address *
                    </label>
                    <input
                      id="evt-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="evt-phone"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1"
                    >
                      Telephone *
                    </label>
                    <input
                      id="evt-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+256 7XX XXX XXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="evt-district"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1"
                    >
                      District *
                    </label>
                    <input
                      id="evt-district"
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Kampala"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="evt-chapter"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1"
                    >
                      Chapter / Institution (Optional)
                    </label>
                    <input
                      id="evt-chapter"
                      type="text"
                      value={chapter}
                      onChange={(e) => setChapter(e.target.value)}
                      placeholder="Youth chapter or campus"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-zinc-700 bg-zinc-50 p-3 rounded-xl border border-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 accent-[#111111]"
                  />
                  <span>
                    I consent to GEN Z FOR MK collecting and processing this registration solely for
                    event accreditation. Participant records are private and never published
                    publicly.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#FFD000] hover:bg-[#E6BB00] disabled:opacity-60 text-[#111111] font-extrabold text-sm py-3.5 px-6 rounded-full shadow-sm transition-colors"
                >
                  {submitting ? 'Submitting Registration...' : 'Confirm Event Registration'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

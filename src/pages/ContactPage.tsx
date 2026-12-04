import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageBanner } from '../components/PageBanner';
import { PLACEHOLDER_CONTACT_INFO } from '../data/placeholderData';
import { submitContactInquiry } from '../services/api';
import { useToast } from '../context/ToastContext';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Secretariat Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please enter a subject for your inquiry.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please provide a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactInquiry({
        full_name: fullName,
        email,
        phone,
        subject,
        message,
      });
      setSubmitted(true);
      showToast('success', 'Inquiry Sent', 'Your message has been logged with the Secretariat.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message.';
      setError(msg);
      showToast('error', 'Message Not Recorded', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Contact Us"
        description="Contact the GEN Z FOR MK National Secretariat — official contact placeholders, communications channels, and direct inquiry form."
      />

      <PageBanner
        badge="Secretariat & Inquiries"
        title="Contact Us"
        subtitle="Reach out to the GEN Z FOR MK Secretariat for chapter inquiries, media verification, event coordination, or general communication."
        breadcrumbs={[{ label: 'Contact Us' }]}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Official Contact Information */}
          <div id="official-channels" className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                Official Channels
              </span>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#111111] mt-1">
                National Secretariat Information
              </h2>
              <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                Clearly labelled placeholders below are ready to be replaced with verified telephone
                lines, physical office coordinates, and official domain mailboxes.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-[#111111]">
                    Office Location
                  </h3>
                  <p className="text-sm text-zinc-700 mt-1">
                    {PLACEHOLDER_CONTACT_INFO.officeLocation}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {PLACEHOLDER_CONTACT_INFO.postalAddress}
                  </p>
                </div>
              </div>

              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-[#111111]">
                    Official Email Addresses
                  </h3>
                  <p className="text-sm text-zinc-700 mt-1">{PLACEHOLDER_CONTACT_INFO.email}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Media Desk: {PLACEHOLDER_CONTACT_INFO.pressEmail}
                  </p>
                </div>
              </div>

              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-[#111111]">
                    Telephone Hotline
                  </h3>
                  <p className="text-sm text-zinc-700 mt-1">{PLACEHOLDER_CONTACT_INFO.phone}</p>
                </div>
              </div>

              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-[#111111]">
                    Secretariat Hours
                  </h3>
                  <p className="text-sm text-zinc-700 mt-1">
                    {PLACEHOLDER_CONTACT_INFO.officeHours}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#111111] text-white rounded-2xl p-6">
              <h3 className="font-display font-extrabold text-base text-[#FFD000]">
                Official Social Media Channels
              </h3>
              <p className="text-xs text-zinc-300 mt-1">
                Follow verified digital updates across our official platforms:
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {[
                  { name: 'X (Twitter)', url: PLACEHOLDER_CONTACT_INFO.socialLinks.x },
                  { name: 'Facebook', url: PLACEHOLDER_CONTACT_INFO.socialLinks.facebook },
                  { name: 'YouTube', url: PLACEHOLDER_CONTACT_INFO.socialLinks.youtube },
                  { name: 'TikTok', url: PLACEHOLDER_CONTACT_INFO.socialLinks.tiktok },
                ].map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-zinc-800 hover:bg-[#FFD000] hover:text-[#111111] text-white text-xs font-bold px-4 py-2 rounded-full transition-colors"
                  >
                    {soc.name}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Validated Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 shadow-md p-6 sm:p-9">
            <h2 className="font-display font-black text-2xl text-[#111111]">
              Send a Direct Message
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Complete the form below and an authorised officer will review your inquiry.
            </p>

            {submitted ? (
              <div className="mt-6 bg-emerald-50 border border-emerald-300 rounded-2xl p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
                <h3 className="font-display font-extrabold text-xl text-[#111111]">
                  Message Received
                </h3>
                <p className="text-sm text-zinc-700 max-w-md mx-auto">
                  Thank you for contacting GEN Z FOR MK. Your inquiry has been securely recorded for
                  Secretariat review.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="bg-[#111111] text-[#FFD000] font-bold text-xs px-5 py-2.5 rounded-full"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="cnt-name"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="cnt-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cnt-email"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="cnt-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="cnt-phone"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                    >
                      Telephone (Optional)
                    </label>
                    <input
                      id="cnt-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+256 7XX XXX XXX"
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cnt-subject"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                    >
                      Inquiry Subject *
                    </label>
                    <select
                      id="cnt-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    >
                      <option value="General Secretariat Inquiry">
                        General Secretariat Inquiry
                      </option>
                      <option value="Regional / District Chapter Coordination">
                        Regional / District Chapter Coordination
                      </option>
                      <option value="Media & Press Accreditation">
                        Media &amp; Press Accreditation
                      </option>
                      <option value="Events & Youth Mobilisation">
                        Events &amp; Youth Mobilisation
                      </option>
                      <option value="Documentation & Official Publications">
                        Documentation &amp; Official Publications
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cnt-message"
                    className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                  >
                    Message *
                  </label>
                  <textarea
                    id="cnt-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message or inquiry clearly..."
                    className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 bg-[#FFD000] hover:bg-[#E6BB00] disabled:opacity-60 text-[#111111] font-extrabold text-sm px-8 py-3.5 rounded-full shadow-sm transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

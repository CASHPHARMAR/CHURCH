import React, { useState } from 'react';
import {
  MapPin,
  Mail,
  Send,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { CHURCH_INFO, CHURCH_LOGO_URL, submitContactMessage } from '../lib/churchData';
import Button from '../components/Button';

const Contact = () => {
  const { services, isSupabaseConfigured } = useChurchData();
  const [topic, setTopic] = useState('General Inquiry');
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [honeypot, setHoneypot] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    // Honeypot: humans never see or fill this field; bots that do are dropped silently.
    if (honeypot.trim()) {
      setForm({ first_name: '', last_name: '', email: '', message: '' });
      setStatus({
        type: 'success',
        message: 'Thank you for reaching out. Our church team has received your message.',
      });
      return;
    }

    if (
      !form.first_name.trim() ||
      !form.last_name.trim() ||
      !form.email.trim() ||
      form.message.trim().length < 5
    ) {
      setStatus({
        type: 'error',
        message: 'Please complete all fields with a brief message (at least 5 characters).',
      });
      return;
    }

    if (!isSupabaseConfigured) {
      setStatus({
        type: 'info',
        message: `Online messaging activates once Supabase is connected. You can email us directly at ${CHURCH_INFO.email}.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const taggedMessage =
        topic === 'Prayer Request'
          ? `[Prayer Request] ${form.message.trim()}`
          : form.message.trim();

      await submitContactMessage({
        ...form,
        message: taggedMessage.slice(0, 2000),
      });
      setForm({ first_name: '', last_name: '', email: '', message: '' });
      setStatus({
        type: 'success',
        message:
          topic === 'Prayer Request'
            ? 'Thank you. Our prayer team has received your request and will be praying with you.'
            : 'Thank you for reaching out. Our church team has received your message.',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to send your message right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoDraft = `mailto:${CHURCH_INFO.email}?subject=${encodeURIComponent(
    `${topic} from ${form.first_name || 'Website Visitor'} ${form.last_name || ''}`.trim()
  )}&body=${encodeURIComponent(form.message)}`;

  return (
    <div className="bg-primary">
      <section className="py-16 md:py-24 border-b border-white/10 bg-surface-deep">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent mb-3">
            Connect With Us
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-white mb-5">
            Contact Us
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Have a prayer request, question about visiting, or want to get involved? We
            would love to hear from you.
          </p>
        </div>
      </section>

      {/* Warm Alabaster Form & Info Band */}
      <section className="py-20 bg-cream text-ink">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Contact Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="bg-cream-card border border-cream-border rounded-xl p-7 md:p-9 shadow-sm space-y-6"
              >
                {/* Honeypot field (offscreen, aria-hidden) to trap spam bots */}
                <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </label>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-semibold text-primary">
                    Send a Message
                  </h2>
                  <div
                    className="inline-flex items-center gap-1 p-1 bg-cream rounded-lg border border-cream-border self-start"
                    role="group"
                    aria-label="Message type"
                  >
                    {['General Inquiry', 'Prayer Request'].map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setTopic(option)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          topic === option
                            ? 'bg-primary text-white'
                            : 'text-ink-muted hover:text-primary'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {status.message && (
                  <div
                    role="status"
                    className={`flex items-start gap-3 p-4 rounded-lg text-sm border ${
                      status.type === 'success'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : status.type === 'error'
                        ? 'bg-red-50 border-red-300 text-red-900'
                        : 'bg-amber-50 border-amber-300 text-amber-950'
                    }`}
                  >
                    {status.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p>{status.message}</p>
                      {status.type === 'info' && (
                        <a
                          href={mailtoDraft}
                          className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline"
                        >
                          Open email app to send
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-first-name"
                      className="block text-sm font-medium text-primary mb-2"
                    >
                      First Name
                    </label>
                    <input
                      id="contact-first-name"
                      type="text"
                      required
                      maxLength={80}
                      value={form.first_name}
                      onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                      className="w-full bg-cream border border-cream-border rounded-lg px-4 py-3 text-sm text-primary placeholder-slate-400 focus:border-primary"
                      placeholder="Kwame"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-last-name"
                      className="block text-sm font-medium text-primary mb-2"
                    >
                      Last Name
                    </label>
                    <input
                      id="contact-last-name"
                      type="text"
                      required
                      maxLength={80}
                      value={form.last_name}
                      onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                      className="w-full bg-cream border border-cream-border rounded-lg px-4 py-3 text-sm text-primary placeholder-slate-400 focus:border-primary"
                      placeholder="Mensah"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-primary mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-cream border border-cream-border rounded-lg px-4 py-3 text-sm text-primary placeholder-slate-400 focus:border-primary"
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-primary mb-2"
                  >
                    {topic === 'Prayer Request' ? 'Your Prayer Request' : 'Your Message'}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    minLength={5}
                    maxLength={1980}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-cream border border-cream-border rounded-lg px-4 py-3 text-sm text-primary placeholder-slate-400 focus:border-primary resize-y"
                    placeholder={
                      topic === 'Prayer Request'
                        ? 'Share how our prayer team can stand with you in prayer...'
                        : 'How can we help or welcome you?'
                    }
                  />
                </div>

                <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                  {submitting
                    ? 'Sending...'
                    : topic === 'Prayer Request'
                    ? 'Send Prayer Request'
                    : 'Send Message'}
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>

            {/* Info Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-cream-card border border-cream-border rounded-xl p-7 shadow-sm">
                <div className="flex items-center gap-3.5 mb-6 pb-5 border-b border-cream-border">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-white p-0.5 ring-1 ring-cream-border shrink-0">
                    <img
                      src={CHURCH_LOGO_URL}
                      alt="Assemblies of God Ashalaja"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-primary leading-tight">
                      Church Office
                    </h2>
                    <p className="text-xs text-ink-muted">Assemblies Of God · Ashalaja</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-lg bg-cream flex items-center justify-center text-secondary shrink-0">
                      <MapPin className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-sans text-sm font-semibold text-primary mb-1">
                        Location
                      </h3>
                      <p className="text-sm text-ink-muted leading-relaxed">
                        {CHURCH_INFO.addressLine1}
                        <br />
                        {CHURCH_INFO.addressLine2}
                      </p>
                      <a
                        href={CHURCH_INFO.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary mt-2 transition-colors"
                      >
                        Open in Google Maps
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-cream-border flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-lg bg-cream flex items-center justify-center text-secondary shrink-0">
                      <Mail className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-sans text-sm font-semibold text-primary mb-1">
                        Email
                      </h3>
                      <a
                        href={`mailto:${CHURCH_INFO.email}`}
                        className="text-sm text-ink-muted hover:text-secondary break-all transition-colors"
                      >
                        {CHURCH_INFO.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Weekly Gathering Summary */}
              <div className="bg-primary text-white rounded-xl p-7">
                <div className="flex items-center gap-2.5 mb-4">
                  <Clock className="w-5 h-5 text-accent" />
                  <h2 className="font-display text-xl font-semibold text-white">
                    Weekly Schedule
                  </h2>
                </div>
                {services.length === 0 ? (
                  <p className="text-sm text-slate-300">
                    Service times are currently being updated.
                  </p>
                ) : (
                  <ul className="divide-y divide-white/10 text-sm">
                    {services.map((srv) => (
                      <li
                        key={srv.id}
                        className="py-3 flex items-center justify-between gap-4"
                      >
                        <span className="text-slate-200">{srv.name}</span>
                        <span className="text-accent font-medium tabular-nums whitespace-nowrap">
                          {srv.day_label ? `${srv.day_label} · ${srv.time_label}` : srv.time_label}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="mt-10 rounded-xl overflow-hidden border border-cream-border bg-cream-card shadow-sm">
            <iframe
              title="Map showing Amasaman, Ashalaja near K. Ofori Ltd"
              src="https://maps.google.com/maps?q=Amasaman+Ashalaja+Near+K.+Ofori+Ltd+Accra+Ghana&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="w-full h-[320px] md:h-[380px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              sandbox="allow-scripts allow-same-origin allow-popups"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;

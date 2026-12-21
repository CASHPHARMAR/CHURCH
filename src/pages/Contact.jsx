import React, { useState } from 'react';
import { MapPin, Mail, Send, ExternalLink, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useChurchData } from '../context/useChurchData';
import { CHURCH_INFO, submitContactMessage } from '../lib/churchData';
import Button from '../components/Button';

const Contact = () => {
  const { services, isSupabaseConfigured } = useChurchData();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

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
      await submitContactMessage(form);
      setForm({ first_name: '', last_name: '', email: '', message: '' });
      setStatus({
        type: 'success',
        message: 'Thank you for reaching out. Our church team has received your message.',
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
    `Message from ${form.first_name || 'Website Visitor'} ${form.last_name || ''}`.trim()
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

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Contact Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="bg-surface border border-white/10 rounded-xl p-7 md:p-9 space-y-6"
              >
                <h2 className="font-display text-2xl font-semibold text-white">
                  Send a Message
                </h2>

                {status.message && (
                  <div
                    role="status"
                    className={`flex items-start gap-3 p-4 rounded-lg text-sm border ${
                      status.type === 'success'
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                        : status.type === 'error'
                        ? 'bg-red-950/50 border-red-500/40 text-red-100'
                        : 'bg-primary border-accent/40 text-slate-100'
                    }`}
                  >
                    {status.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p>{status.message}</p>
                      {status.type === 'info' && (
                        <a
                          href={mailtoDraft}
                          className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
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
                      className="block text-sm font-medium text-slate-200 mb-2"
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
                      className="w-full bg-primary border border-white/15 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-accent"
                      placeholder="Kwame"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-last-name"
                      className="block text-sm font-medium text-slate-200 mb-2"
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
                      className="w-full bg-primary border border-white/15 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-accent"
                      placeholder="Mensah"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-slate-200 mb-2"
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
                    className="w-full bg-primary border border-white/15 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-accent"
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-slate-200 mb-2"
                  >
                    Message or Prayer Request
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    minLength={5}
                    maxLength={2000}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-primary border border-white/15 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-accent resize-y"
                    placeholder="How can we pray for or assist you?"
                  />
                </div>

                <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                  {submitting ? 'Sending...' : 'Send Message'}
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>

            {/* Info Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-surface border border-white/10 rounded-xl p-7">
                <h2 className="font-display text-2xl font-semibold text-white mb-6">
                  Church Office
                </h2>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <span className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-accent shrink-0">
                      <MapPin className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-sans text-sm font-semibold text-white mb-1">
                        Location
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {CHURCH_INFO.addressLine1}
                        <br />
                        {CHURCH_INFO.addressLine2}
                      </p>
                      <a
                        href={CHURCH_INFO.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-white mt-2 transition-colors"
                      >
                        Open in Google Maps
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-white/10 flex items-start gap-4">
                    <span className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-accent shrink-0">
                      <Mail className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-sans text-sm font-semibold text-white mb-1">
                        Email
                      </h3>
                      <a
                        href={`mailto:${CHURCH_INFO.email}`}
                        className="text-sm text-slate-300 hover:text-accent break-all transition-colors"
                      >
                        {CHURCH_INFO.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Weekly Gathering Summary */}
              <div className="bg-surface border border-white/10 rounded-xl p-7">
                <div className="flex items-center gap-2.5 mb-5">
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
        </div>
      </section>
    </div>
  );
};

export default Contact;

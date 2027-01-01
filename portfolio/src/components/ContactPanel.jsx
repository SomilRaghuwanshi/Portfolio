import { useState } from 'react';
import { Check, Copy, Github, Linkedin, Mail, Phone, Send } from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import { useMagnetic } from '../utils/useInteractiveMotion';

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
  phone: Phone,
};

export default function ContactPanel() {
  const { channels, formspreeEndpoint } = SITE_CONTENT.sections.contact;
  const fallbackEmail = SITE_CONTENT.socials.email;
  const [copiedId, setCopiedId] = useState(null);
  const magneticSubmit = useMagnetic(5);

  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState({ type: 'idle', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleCopy = async (id, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (name.length < 2) {
      setFormStatus({ type: 'error', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 10) {
      setFormStatus({ type: 'error', text: 'Please enter a message (at least 10 characters).' });
      return;
    }

    setSubmitting(true);
    setFormStatus({ type: 'idle', text: '' });

    try {
      // If placeholder Formspree ID hasn't been replaced yet, confirm locally without failing
      if (formspreeEndpoint.includes('your-form-id')) {
        setFormStatus({
          type: 'success',
          text: `Message validated. Add your Formspree ID in src/data/content.js or email ${fallbackEmail} directly.`,
        });
        setFormData({ name: '', email: '', message: '' });
      } else {
        const res = await fetch(formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, message }),
        });
        if (!res.ok) throw new Error('Submission failed');
        setFormStatus({
          type: 'success',
          text: 'Message sent successfully. Thank you for reaching out!',
        });
        setFormData({ name: '', email: '', message: '' });
      }
    } catch {
      setFormStatus({
        type: 'error',
        text: `Could not send right now. Please email ${fallbackEmail} directly.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Large Channel Link Buttons */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {channels.map((ch) => {
          const Icon = ICON_MAP[ch.id] || Mail;
          const isCopied = copiedId === ch.id;

          return (
            <div
              key={ch.id}
              className="group glass-card rounded-[20px] p-4 flex items-center justify-between gap-3 hover:-translate-y-0.5"
            >
              <a
                href={ch.href}
                target={ch.id === 'github' || ch.id === 'linkedin' ? '_blank' : undefined}
                rel={ch.id === 'github' || ch.id === 'linkedin' ? 'noopener noreferrer' : undefined}
                className="flex items-center gap-3 min-w-0 flex-1 min-h-[44px] lg:min-h-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-sm"
              >
                <Icon
                  className="w-4 h-4 text-coral flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="font-ui font-semibold text-[11px] uppercase tracking-[0.06em] text-muted">
                    {ch.label}
                  </div>
                  <div className="text-base lg:text-sm text-ink truncate">{ch.value}</div>
                </div>
              </a>

              {ch.copyable && (
                <button
                  type="button"
                  onClick={() => handleCopy(ch.id, ch.value)}
                  aria-label={`Copy ${ch.label}`}
                  className="flex-shrink-0 inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 px-3 py-2 lg:px-2.5 lg:py-1.5 border border-hairline hover:border-coral rounded-sm font-mono text-xs lg:text-[11px] text-muted hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-coral" />
                      <span className="text-coral">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Validated Contact Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="glass-card rounded-[22px] p-5 sm:p-6 max-w-2xl space-y-4"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contact-name" className="block font-mono text-sm lg:text-xs text-muted mb-1.5">
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              placeholder="Your name"
              className="w-full min-h-[44px] lg:min-h-0 bg-[#0B1220]/55 border border-white/[0.07] focus:border-sky-400/45 rounded-xl px-3.5 py-2.5 text-base lg:text-sm text-ink placeholder:text-muted/60 focus:outline-none transition-colors duration-300"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block font-mono text-sm lg:text-xs text-muted mb-1.5">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              placeholder="you@example.com"
              className="w-full min-h-[44px] lg:min-h-0 bg-[#0B1220]/55 border border-white/[0.07] focus:border-sky-400/45 rounded-xl px-3.5 py-2.5 text-base lg:text-sm text-ink placeholder:text-muted/60 focus:outline-none transition-colors duration-300"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="block font-mono text-sm lg:text-xs text-muted mb-1.5">
            Message
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={formData.message}
            onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
            placeholder="Share opportunity details, project inquiry, or feedback..."
            className="w-full bg-canvas border border-hairline focus:border-coral rounded-sm px-3.5 py-2.5 text-base lg:text-sm text-ink placeholder:text-muted/60 focus:outline-none resize-y"
          />
        </div>

        {formStatus.type !== 'idle' && (
          <p
            role="status"
            className={`text-sm lg:text-xs font-mono ${
              formStatus.type === 'error' ? 'text-coral' : 'text-ink'
            }`}
          >
            {formStatus.text}
          </p>
        )}

        <button
          ref={magneticSubmit.ref}
          onMouseMove={magneticSubmit.onMouseMove}
          onMouseLeave={magneticSubmit.onMouseLeave}
          type="submit"
          disabled={submitting}
          className="btn-sheen inline-flex items-center justify-center gap-2 min-h-[44px] lg:min-h-0 px-6 py-3 bg-coral hover:bg-[#d63835] disabled:opacity-50 text-white text-base lg:text-sm font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
        >
          <Send className="relative z-10 w-3.5 h-3.5" />
          <span className="relative z-10">{submitting ? 'Sending...' : 'Send Message'}</span>
        </button>
      </form>
    </div>
  );
}

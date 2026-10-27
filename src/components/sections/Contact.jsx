import React, { useState } from 'react';
import { Mail, Shield, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { SiGithub } from '@icons-pack/react-simple-icons';
import useLanguageStore from '../../stores/useLanguageStore';

// Modularized contact information block
const ContactInfoItem = ({ Icon, title, link, linkText }) => (
  <div className="flex items-start">
    <Icon className="mt-1 mr-4 h-6 w-6 shrink-0 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
    <div>
      <h3 className="mb-1 font-semibold text-slate-900 dark:text-white">{title}</h3>
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="text-slate-600 transition-colors hover:text-cyan-700 dark:text-slate-300 dark:hover:text-cyan-400"
      >
        {linkText}
      </a>
    </div>
  </div>
);

// Modularized contact form
const ContactForm = () => {

  const { t } = useLanguageStore();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: ''
  });

  // Status: 'idle' | 'submitting' | 'success' | 'error'
  const [status, setStatus] = useState('idle');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');

    try {

      const XANO_ENDPOINT = 'https://x8ki-letl-twmt.n7.xano.io/api:5m-n75rP/contact-us';

      const response = await fetch(XANO_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      // Success
      setStatus('success');
      setFormData({ name: '', email: '', company: '', message: '' });

      // Reset success message after 5 seconds
      setTimeout(() => setStatus('idle'), 5000);

    } catch (error) {
      console.error('Error submitting form:', error);
      setStatus('error');
    }
  };

  return (
    <div className="panel p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name Input */}
        <div>
          <label htmlFor="contact-name" className="form-label mb-2 block text-slate-900 dark:text-white">
            {t('contact.name')}
          </label>
          <input id="contact-name"
                type="text"
                name="name"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                className="field"
                placeholder={t('contact.name_placeholder')}
                required />
        </div>

        {/* Email Input */}
        <div>
          <label htmlFor="contact-email" className="form-label mb-2 block text-slate-900 dark:text-white">
            {t('contact.email')}
          </label>
          <input id="contact-email"
                type="email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                className="field"
                placeholder="your@email.com"
                required />
        </div>

        {/* Company Input */}
        <div>
          <label htmlFor="contact-company" className="form-label mb-2 block text-slate-900 dark:text-white">
            {t('contact.company')}
          </label>
          <input id="contact-company"
                type="text"
                name="company"
                autoComplete="organization"
                value={formData.company}
                onChange={handleChange}
                className="field"
                placeholder={t('contact.company_placeholder')} />
        </div>

        {/* Message Textarea */}
        <div>
          <label htmlFor="contact-message" className="form-label mb-2 block text-slate-900 dark:text-white">
            {t('contact.message')}
          </label>
          <textarea id="contact-message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={4}
                    className="field"
                    placeholder={t('contact.message_placeholder')}
                    required></textarea>
        </div>

        {/* Feedback Messages */}
        <div aria-live="polite" className="space-y-3">
          {status === 'success' && (
            <div className="flex items-center gap-2 rounded border border-green-600/60 bg-green-500/15 p-3 text-green-800 dark:border-green-500 dark:text-green-300">
              <CheckCircle size={18} aria-hidden="true" />
              <span>{t('contact.success')}</span>
            </div>
          )}

          {status === 'error' && (
            <div className="flex items-center gap-2 rounded border border-red-600/60 bg-red-500/15 p-3 text-red-800 dark:border-red-500 dark:text-red-300">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{t('contact.failure')}</span>
            </div>
          )}
        </div>

        <button type="submit" className="btn-primary w-full" disabled={status === 'submitting'}>
          {status === 'submitting' ? (
              <>
                <Loader2 className="animate-spin" size={20} aria-hidden="true" />
                {t('contact.sending')}
              </>
            ) : (
              t('contact.button')
            )
          }
        </button>
      </form>
    </div>
  );
};


const Contact = () => {

  const { t } = useLanguageStore();

  return (
    <section id="contact" className="py-20">
      <div className="glass-card mx-auto max-w-7xl p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <h2 className="mb-6 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
              {t('contact.heading')}
            </h2>
            <p className="mb-8 text-lg text-slate-600 dark:text-slate-300">
              {t('contact.sub')}
            </p>

            <div className="space-y-6">
              <ContactInfoItem Icon={Mail}
                              title={t('contact.email')}
                              link="mailto:hello@surestack.tech"
                              linkText="hello@surestack.tech" />

              <ContactInfoItem Icon={SiGithub}
                              title="GitHub"
                              link="https://github.com/surestack"
                              linkText="github.com/surestack" />

              <ContactInfoItem Icon={Shield}
                              title="WWW"
                              link="https://surestack.tech"
                              linkText="surestack.tech" />

            </div>
          </div>

          <ContactForm />

        </div>
      </div>
    </section>
  );
};

export default Contact;

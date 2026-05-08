import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Mail, User, MessageSquare, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api';

export function ContactForm({ username, showNotice }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.message.trim()) e.message = 'Message is required';
    else if (form.message.trim().length < 10) e.message = 'Message too short';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSending(true);
    try {
      const res = await apiRequest(`/api/portfolio/${username}/contact/`, {
        method: 'POST',
        body: form,
      });
      showNotice(res.detail || 'Message sent successfully!');
      setSent(true);
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      showNotice(err.message, 'error');
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card p-10 text-center flex flex-col items-center gap-4"
      >
        <div className="w-16 h-16 rounded-full bg-[#00d4aa]/10 flex items-center justify-center">
          <CheckCircle2 size={32} className="text-[#00d4aa]" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Message Sent!</h3>
        <p className="text-slate-500 dark:text-slate-400">Thanks for reaching out. I'll get back to you soon.</p>
        <button onClick={() => setSent(false)} className="btn-secondary">Send Another</button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 flex flex-col gap-4 max-w-2xl">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            <User size={13} className="inline mr-1" />Name
          </label>
          <input
            className={`input-base ${errors.name ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            <Mail size={13} className="inline mr-1" />Email
          </label>
          <input
            type="email"
            className={`input-base ${errors.email ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
            placeholder="your@email.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          <MessageSquare size={13} className="inline mr-1" />Message
        </label>
        <textarea
          rows={5}
          className={`input-base resize-none ${errors.message ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
          placeholder="Tell me about your project or opportunity..."
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
        />
        {errors.message && <p className="text-xs text-red-500 mt-1">{errors.message}</p>}
      </div>
      <button type="submit" disabled={sending} className="btn-primary self-start">
        <Send size={15} />
        {sending ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}

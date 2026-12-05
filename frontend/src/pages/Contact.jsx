import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaEnvelope, FaPhoneAlt, FaMapMarkerAlt, FaWhatsapp } from 'react-icons/fa';
import useSEO from '../hooks/useSEO.js';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  useSEO({ title: 'Contact Us', description: 'Get in touch with the DealDost team.' });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { toast.error('Please fill in all fields'); return; }
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`);
    window.location.href = `mailto:support@dealdost.pk?subject=${encodeURIComponent('Website enquiry')}&body=${body}`;
    toast.success('Opening your email app…');
  };

  return (
    <div className="container">
      <nav className="breadcrumbs"><Link to="/">Home</Link> / <span>Contact</span></nav>
      <h1 className="page-title">Contact Us</h1>
      <div className="contact-grid">
        <div className="card">
          <h3>Get in touch</h3>
          <p className="muted">Questions about a deal or want to suggest a product? We usually reply within 24 hours.</p>
          <p><FaMapMarkerAlt /> Lahore, Pakistan</p>
          <p><FaPhoneAlt /> +92 300 0000000</p>
          <p><FaEnvelope /> support@dealdost.pk</p>
          <p><FaWhatsapp /> <a href="https://wa.me/923000000000" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></p>
          <p className="muted small">For order, delivery or refund issues, please contact Daraz customer care directly.</p>
        </div>
        <form className="card" onSubmit={submit}>
          <h3>Send a message</h3>
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Message<textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
          <button type="submit" className="btn btn-primary">Send Message</button>
        </form>
      </div>
    </div>
  );
}

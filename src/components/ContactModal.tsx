import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  MapPin, 
  Phone, 
  Smartphone, 
  Mail,
  Clock, 
  Send, 
  CheckCircle, 
  ExternalLink
} from 'lucide-react';
import { CONTACT_INFO, INDUSTRY_OPTIONS } from '../data/siteData';
import FormSelect from './FormSelect';
import { useAccessibleModal } from '../hooks/useAccessibleModal';
import { InquiryErrors, validateInquiryForm } from '../utils/inquiryValidation';
import { sendInquiryEmail } from '../utils/sendInquiryEmail';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fallbackMailto, setFallbackMailto] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [mobileTab, setMobileTab] = useState<'inquiry' | 'details' | 'location'>('inquiry');
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    business: '',
    email: '',
    phone: '',
    industry: 'Hotels & Resorts',
    message: ''
  });

  const dialogRef = useAccessibleModal(isOpen, onClose);

  // Reset submitted and validation state whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setSubmitting(false);
      setFallbackMailto(false);
      setStartedAt(Date.now());
      setWebsite('');
      setErrors({});
      setMobileTab('inquiry');
    }
  }, [isOpen]);

  const handleMobileTabChange = (tab: 'inquiry' | 'details' | 'location') => {
    setMobileTab(tab);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  };

  if (!isOpen) return null;

  const generateMailtoUrl = () => {
    const subject = encodeURIComponent(`[Care4 Inquiry] ${formData.name} - ${formData.business || 'Hospitality Inquiry'}`);
    const body = encodeURIComponent(
`Care4 Associates - Client Inquiry

Contact Name: ${formData.name}
Business / Establishment: ${formData.business}
Industry Segment: ${formData.industry}
Email: ${formData.email}
Phone: ${formData.phone}

Message / Requirements:
${formData.message || 'General hospitality inquiry'}

Sent via Care4 Associates Web Portal`
    );
    return `mailto:${CONTACT_INFO.inquiryEmail}?subject=${subject}&body=${body}`;
  };

  const generateWhatsAppUrl = () => {
    const text = encodeURIComponent(
`*Care4 Associates - Inquiry*
*Name:* ${formData.name}
*Business:* ${formData.business}
*Industry:* ${formData.industry}
*Phone:* ${formData.phone}
*Email:* ${formData.email}

*Message:*
${formData.message || 'General hospitality inquiry'}`
    );
    return `${CONTACT_INFO.whatsappUrl}?text=${text}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateInquiryForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const result = await sendInquiryEmail({
      type: 'contact',
      name: formData.name,
      company: formData.business,
      email: formData.email,
      phone: formData.phone,
      industry: formData.industry,
      message: formData.message,
      website,
      startedAt
    });
    setSubmitting(false);

    if (result.ok) {
      setFallbackMailto(false);
      setSubmitted(true);
      return;
    }

    if (result.fieldErrors && Object.keys(result.fieldErrors).length > 0) {
      setErrors(result.fieldErrors as InquiryErrors);
      return;
    }

    setFallbackMailto(true);
    setSubmitted(true);
    try {
      window.location.href = generateMailtoUrl();
    } catch {
      // Fallback handled in success state
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setSubmitting(false);
    setFallbackMailto(false);
    setStartedAt(Date.now());
    setWebsite('');
    setErrors({});
    setFormData({
      name: '',
      business: '',
      email: '',
      phone: '',
      industry: 'Hotels & Resorts',
      message: ''
    });
  };

  return (
    <div className="contact-modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="contact-modal-dialog"
        data-mobile-tab={mobileTab}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          type="button"
          className="contact-modal-close-btn" 
          onClick={onClose} 
          aria-label="Close contact popup"
        >
          <X size={22} />
        </button>

        {/* Mobile Quick Switcher (Hidden on Desktop) */}
        <div className="contact-mobile-nav">
          <div className="contact-mobile-top">
            <span className="contact-badge-pill">Quick Inquiry</span>
          </div>
          <div className="contact-mobile-tabs" role="tablist" aria-label="Contact sections">
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'inquiry'}
              className={`contact-mobile-tab${mobileTab === 'inquiry' ? ' active' : ''}`}
              onClick={() => handleMobileTabChange('inquiry')}
            >
              <Send size={13} aria-hidden="true" />
              <span>Send Message</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'details'}
              className={`contact-mobile-tab${mobileTab === 'details' ? ' active' : ''}`}
              onClick={() => handleMobileTabChange('details')}
            >
              <Phone size={13} aria-hidden="true" />
              <span>Contact Info</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'location'}
              className={`contact-mobile-tab${mobileTab === 'location' ? ' active' : ''}`}
              onClick={() => handleMobileTabChange('location')}
            >
              <MapPin size={13} aria-hidden="true" />
              <span>Location</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div ref={scrollBodyRef} className="contact-modal-scrollable">
          
          {/* SECTION 1: Form (The very first thing you see) */}
          <div className="contact-modal-form-section">
            <div className="contact-modal-header">
              <span className="contact-badge-pill">Quick Inquiry</span>
              <h2 id="contact-modal-title" className="contact-modal-title">Send Us a Message</h2>
              <p className="contact-modal-subtitle">
                Fill out the form below and our hospitality consultants will get back to you shortly.
              </p>
            </div>

            {submitted ? (
              <div className="contact-modal-success">
                <CheckCircle size={56} className="success-icon" />
                <h3 className="success-title">
                  {fallbackMailto ? 'Inquiry Prepared!' : 'Message Sent!'}
                </h3>
                <p className="success-message">
                  {fallbackMailto ? (
                    <>
                      Your message has been drafted for <strong>{CONTACT_INFO.inquiryEmail}</strong>.
                      You can send it directly or chat instantly with our sales team via WhatsApp.
                    </>
                  ) : (
                    <>
                      Thank you — your enquiry has been sent to{' '}
                      <strong>{CONTACT_INFO.inquiryEmail}</strong>. You can also chat instantly with
                      our sales team via WhatsApp.
                    </>
                  )}
                </p>
                <div className="contact-success-actions">
                  <a 
                    href={generateWhatsAppUrl()} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-contact-whatsapp"
                  >
                    Chat on WhatsApp ({CONTACT_INFO.whatsapp})
                  </a>
                  <a 
                    href={generateMailtoUrl()} 
                    className="btn-contact-email"
                  >
                    Send via Email App
                  </a>
                  <button 
                    type="button" 
                    className="btn-modal-reset" 
                    onClick={handleReset}
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form className="contact-modal-form" onSubmit={handleSubmit} noValidate>
                <div className="form-two-col-grid">
                  <div className="form-field-group">
                    <label htmlFor="modal-name">Contact Name *</label>
                    <input 
                      id="modal-name"
                      type="text" 
                      required 
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'modal-name-error' : undefined}
                      placeholder="e.g. Rahul Sharma"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                    />
                    {errors.name && <span id="modal-name-error" className="form-error-msg" role="alert">{errors.name}</span>}
                  </div>

                  <div className="form-field-group">
                    <label htmlFor="modal-business">Business / Property Name *</label>
                    <input 
                      id="modal-business"
                      type="text" 
                      required 
                      aria-invalid={Boolean(errors.business)}
                      aria-describedby={errors.business ? 'modal-business-error' : undefined}
                      placeholder="e.g. Grand Palace Hotel"
                      value={formData.business}
                      onChange={(e) => {
                        setFormData({ ...formData, business: e.target.value });
                        if (errors.business) setErrors({ ...errors, business: undefined });
                      }}
                    />
                    {errors.business && <span id="modal-business-error" className="form-error-msg" role="alert">{errors.business}</span>}
                  </div>

                  <div className="form-field-group">
                    <label htmlFor="modal-email">Work Email *</label>
                    <input 
                      id="modal-email"
                      type="email" 
                      required 
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'modal-email-error' : undefined}
                      placeholder="rahul@hotel.com"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                    />
                    {errors.email && <span id="modal-email-error" className="form-error-msg" role="alert">{errors.email}</span>}
                  </div>

                  <div className="form-field-group">
                    <label htmlFor="modal-phone">Phone Number *</label>
                    <input 
                      id="modal-phone"
                      type="tel" 
                      required 
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'modal-phone-error' : undefined}
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (errors.phone) setErrors({ ...errors, phone: undefined });
                      }}
                    />
                    {errors.phone && <span id="modal-phone-error" className="form-error-msg" role="alert">{errors.phone}</span>}
                  </div>
                </div>

                <div className="form-field-group full-width">
                  <label htmlFor="modal-industry">Industry Segment</label>
                  <FormSelect
                    id="modal-industry"
                    value={formData.industry}
                    onChange={(industry) => setFormData({ ...formData, industry })}
                    options={INDUSTRY_OPTIONS}
                    ariaLabel="Industry Segment"
                  />
                </div>

                <div className="form-field-group full-width">
                  <label htmlFor="modal-message">Requirements / Message</label>
                  <textarea 
                    id="modal-message"
                    rows={3} 
                    placeholder="Tell us what products, categories or quantities you need..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <div className="form-field-group full-width" style={{ display: 'none' }} aria-hidden="true">
                  <label htmlFor="modal-website">Website</label>
                  <input
                    id="modal-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="form-submit-row">
                  <button type="submit" className="btn-modal-submit" disabled={submitting}>
                    <span>{submitting ? 'Sending…' : 'Send Message'}</span>
                    <Send size={16} />
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Section Divider */}
          <div className="modal-section-divider">
            <span className="divider-line" />
            <span className="divider-label">VISIT OR CONTACT US DIRECTLY</span>
            <span className="divider-line" />
          </div>

          {/* SECTION 2: Map on the Left, Contact Details on the Right (Visible as you scroll down) */}
          <div className="contact-modal-info-section">
            {/* Left: Map */}
            <div className="modal-map-col">
              <div className="modal-map-card">
                <div className="map-card-top">
                  <div>
                    <h3 className="map-card-title">Location Map</h3>
                    <p className="map-card-address">Statue, Trivandrum, Kerala</p>
                  </div>
                  <a 
                    href={CONTACT_INFO.mapDirectionsUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="modal-directions-btn"
                  >
                    <span>Google Maps Location</span>
                    <ExternalLink size={14} />
                  </a>
                </div>

                <div className="modal-map-embed">
                  <iframe
                    src={CONTACT_INFO.mapEmbedUrl}
                    title={`${CONTACT_INFO.company} Location Map`}
                    className="modal-map-iframe"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>

            {/* Right: Contact Information & Details */}
            <div className="modal-details-col">
              <div className="modal-info-card">
                <div className="info-card-header">
                  <span className="info-head-badge">Head Office</span>
                  <h3 className="info-company-title">{CONTACT_INFO.company}</h3>
                </div>

                {/* Address */}
                <div className="info-detail-row">
                  <div className="detail-icon-box">
                    <MapPin size={18} />
                  </div>
                  <div className="detail-text-box">
                    <span className="detail-label">Office Address</span>
                    <p className="detail-value">
                      {CONTACT_INFO.addressLine1}<br />
                      {CONTACT_INFO.addressLine2}<br />
                      {CONTACT_INFO.addressLine3}
                    </p>
                  </div>
                </div>

                {/* Email */}
                <div className="info-detail-row">
                  <div className="detail-icon-box">
                    <Mail size={18} />
                  </div>
                  <div className="detail-text-box">
                    <span className="detail-label">Email</span>
                    <div className="modal-mobile-tags">
                      {CONTACT_INFO.emails.map((em, idx) => (
                        <a 
                          key={idx}
                          href={`mailto:${em}`} 
                          className="modal-mobile-pill"
                        >
                          {em}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Landline */}
                <div className="info-detail-row">
                  <div className="detail-icon-box">
                    <Phone size={18} />
                  </div>
                  <div className="detail-text-box">
                    <span className="detail-label">Phone</span>
                    <div className="modal-mobile-tags">
                      {CONTACT_INFO.landlines.map((ll, idx) => (
                        <a 
                          key={idx}
                          href={`tel:${ll.replace(/\s+/g, '')}`} 
                          className="modal-mobile-pill"
                        >
                          {ll}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mobiles */}
                <div className="info-detail-row">
                  <div className="detail-icon-box">
                    <Smartphone size={18} />
                  </div>
                  <div className="detail-text-box">
                    <span className="detail-label">Mobile</span>
                    <div className="modal-mobile-tags">
                      {CONTACT_INFO.mobiles.map((mob, idx) => (
                        <a 
                          key={idx}
                          href={`tel:${mob.replace(/\s+/g, '')}`} 
                          className="modal-mobile-pill"
                        >
                          {mob}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="info-detail-row">
                  <div className="detail-icon-box detail-icon-whatsapp" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.641-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.609-.391.813-.391.203 0 .406.016.578.016.188 0 .438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.328-.141.641.172.313.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.266.688-.156.281.109 1.781.844 2.094 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z"/>
                    </svg>
                  </div>
                  <div className="detail-text-box">
                    <span className="detail-label">WhatsApp</span>
                    <div className="modal-mobile-tags">
                      <a
                        href={CONTACT_INFO.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="modal-mobile-pill modal-whatsapp-pill"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.641-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.609-.391.813-.391.203 0 .406.016.578.016.188 0 .438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.328-.141.641.172.313.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.266.688-.156.281.109 1.781.844 2.094 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z"/>
                        </svg>
                        <span>{CONTACT_INFO.whatsapp}</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Working Hours */}
                <div className="info-detail-row">
                  <div className="detail-icon-box">
                    <Clock size={18} />
                  </div>
                  <div className="detail-text-box">
                    <span className="detail-label">Working Hours</span>
                    <p className="detail-value">
                      Monday – Saturday: 9:00 AM – 6:30 PM<br />
                      <span className="text-closed">Sunday: Closed</span>
                    </p>
                  </div>
                </div>

                {/* Social Media Links */}
                <div className="info-detail-row info-socials-row">
                  <div className="detail-text-box">
                    <span className="detail-label">Connect With Us</span>
                    <div className="modal-social-links">
                      <button
                        type="button"
                        aria-label="LinkedIn"
                        className="modal-social-btn modal-social-linkedin"
                        title="LinkedIn"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c-.97 0-1.75-.79-1.75-1.76s.78-1.76 1.75-1.76 1.75.79 1.75 1.76-.78 1.76-1.75 1.76m1.4 9.74v-8.37H5.06v8.37h2.8z"/>
                        </svg>
                        <span>LinkedIn</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Facebook"
                        className="modal-social-btn modal-social-facebook"
                        title="Facebook"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/>
                        </svg>
                        <span>Facebook</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Instagram"
                        className="modal-social-btn modal-social-instagram"
                        title="Instagram"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a3.999 3.999 0 1 1 0-7.998 3.999 3.999 0 0 1 0 7.998zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
                        </svg>
                        <span>Instagram</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        .contact-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 28, 45, 0.72);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2100;
          padding: 24px 16px;
          animation: modalFadeIn 0.22s ease-out;
        }

        .contact-modal-dialog {
          background: #ffffff;
          border-radius: 24px;
          width: 100%;
          max-width: 1120px;
          max-height: 92vh;
          max-height: 92dvh;
          position: relative;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.22), 0 4px 16px rgba(0, 0, 0, 0.08);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          animation: modalSlideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .contact-modal-close-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 34px;
          height: 34px;
          border: none;
          background: transparent;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .contact-modal-close-btn:hover {
          color: #0f172a;
          transform: rotate(90deg);
        }

        .contact-modal-scrollable {
          padding: 36px 40px 40px;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 #f8fafc;
        }
        .contact-modal-scrollable::-webkit-scrollbar {
          width: 6px;
        }
        .contact-modal-scrollable::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }

        /* SECTION 1: Form */
        .contact-modal-form-section {
          margin-bottom: 28px;
        }
        .contact-modal-header {
          margin-bottom: 24px;
          padding-right: 48px;
        }
        .contact-badge-pill {
          display: inline-block;
          font-family: var(--font-body);
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--color-accent-red);
          background-color: #fee2e2;
          padding: 4px 12px;
          border-radius: 12px;
          margin-bottom: 10px;
        }
        .contact-modal-title {
          font-family: var(--font-heading);
          font-size: 26px;
          font-weight: 800;
          color: var(--color-navy-dark);
          line-height: 1.25;
          margin-bottom: 8px;
        }
        .contact-modal-subtitle {
          font-family: var(--font-body);
          font-size: 14.5px;
          color: #64748b;
          line-height: 1.5;
        }

        .contact-modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .form-two-col-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .form-field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-field-group.full-width {
          grid-column: 1 / -1;
        }
        .form-field-group label {
          font-family: var(--font-body);
          font-size: 13px;
          font-weight: 600;
          color: #334155;
        }
        .form-field-group input,
        .form-field-group select,
        .form-field-group textarea {
          width: 100%;
          font-family: var(--font-body);
          font-size: 14px;
          padding: 10px 14px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          color: #0f172a;
          transition: all 0.2s ease;
          outline: none;
        }
        .form-field-group input:focus,
        .form-field-group select:focus,
        .form-field-group textarea:focus {
          background: #ffffff;
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(2, 52, 141, 0.12);
        }
        .form-field-group input[aria-invalid="true"],
        .form-field-group textarea[aria-invalid="true"] {
          border-color: var(--color-accent-red);
        }
        .form-error-msg {
          font-size: 12px;
          font-weight: 600;
          color: var(--color-accent-red);
          margin-top: 2px;
        }
        .form-field-group textarea {
          resize: vertical;
          min-height: 80px;
        }

        .form-submit-row {
          margin-top: 4px;
          display: flex;
          justify-content: flex-end;
        }
        .btn-modal-submit {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background-color: var(--color-accent-red);
          color: #ffffff;
          font-family: var(--font-body);
          font-size: 15px;
          font-weight: 700;
          padding: 12px 28px;
          border-radius: 9999px;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 16px rgba(217, 27, 42, 0.28);
        }
        .btn-modal-submit:hover {
          background-color: var(--color-accent-red-hover);
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(217, 27, 42, 0.38);
        }

        /* Success State */
        .contact-modal-success {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 16px;
          padding: 32px 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .success-icon {
          color: #16a34a;
        }
        .success-title {
          font-family: var(--font-heading);
          font-size: 22px;
          font-weight: 800;
          color: #14532d;
        }
        .success-message {
          font-family: var(--font-body);
          font-size: 14.5px;
          color: #166534;
          max-width: 480px;
          line-height: 1.5;
        }
        .btn-modal-reset {
          margin-top: 4px;
          font-family: var(--font-body);
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          background: transparent;
          border: none;
          padding: 6px 14px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .btn-modal-reset:hover {
          color: var(--color-navy-dark);
        }
        .contact-success-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
          width: 100%;
          max-width: 360px;
          margin-top: 6px;
        }
        .btn-contact-whatsapp {
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-accent-red);
          color: #ffffff;
          padding: 11px 20px;
          border-radius: 8px;
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 14px;
          text-decoration: none;
          transition: background 0.15s ease;
        }
        .btn-contact-whatsapp:hover {
          background: var(--color-accent-red-hover);
        }
        .btn-contact-email {
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          color: var(--color-navy-dark);
          padding: 10px 20px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 14px;
          text-decoration: none;
          transition: all 0.15s ease;
        }
        .btn-contact-email:hover {
          background: #f8fafc;
          border-color: #94a3b8;
        }

        /* Section Divider */
        .modal-section-divider {
          display: flex;
          align-items: center;
          gap: 16px;
          margin: 32px 0 28px 0;
        }
        .divider-line {
          flex: 1;
          height: 1px;
          background: #e2e8f0;
        }
        .divider-label {
          font-family: var(--font-body);
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #94a3b8;
          white-space: nowrap;
        }

        /* SECTION 2: Map on the left, Contact details on the right */
        .contact-modal-info-section {
          display: grid;
          grid-template-columns: 1.05fr 1fr;
          gap: 24px;
          align-items: stretch;
        }

        /* Left: Map Card */
        .modal-map-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .map-card-top {
          padding: 16px 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #e2e8f0;
          background: #ffffff;
        }
        .map-card-title {
          font-family: var(--font-heading);
          font-size: 16px;
          font-weight: 700;
          color: var(--color-navy-dark);
          line-height: 1.2;
        }
        .map-card-address {
          font-family: var(--font-body);
          font-size: 12px;
          color: #64748b;
          margin-top: 2px;
        }
        .modal-directions-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-body);
          font-size: 12.5px;
          font-weight: 600;
          color: var(--color-primary);
          background: #eff6ff;
          padding: 6px 12px;
          border-radius: 6px;
          transition: background 0.15s ease;
        }
        .modal-directions-btn:hover {
          background: #dbeafe;
        }
        .modal-map-embed {
          flex: 1;
          min-height: 280px;
          display: flex;
          background: #e2e8f0;
        }
        .modal-map-iframe {
          width: 100%;
          height: 100%;
          min-height: 280px;
          border: 0;
          display: block;
        }
        .detail-icon-whatsapp {
          background: #fef2f2;
          color: var(--color-accent-red);
          border-color: #fecaca;
        }
        .modal-whatsapp-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .info-socials-row {
          padding-top: 8px;
          border-top: 1px dashed #e2e8f0;
        }
        .modal-social-links {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 6px;
        }
        .modal-social-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 8px;
          font-family: var(--font-body);
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: var(--color-navy-dark);
          transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
        }
        .modal-social-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 3px 8px rgba(15, 23, 42, 0.08);
        }
        .modal-social-linkedin { color: #0a66c2; border-color: #bfdbfe; background: #eff6ff; }
        .modal-social-facebook { color: #1877f2; border-color: #bfdbfe; background: #eff6ff; }
        .modal-social-instagram { color: #e1306c; border-color: #fbcfe8; background: #fdf2f8; }

        /* Right: Contact Information */
        .modal-info-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          padding: 22px 22px 18px 22px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          height: 100%;
        }
        .info-card-header {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding-bottom: 12px;
          border-bottom: 1px solid #e2e8f0;
        }
        .info-head-badge {
          display: inline-block;
          align-self: flex-start;
          font-family: var(--font-body);
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--color-primary);
          background: #eff6ff;
          padding: 3px 10px;
          border-radius: 10px;
        }
        .info-company-title {
          font-family: var(--font-heading);
          font-size: 18px;
          font-weight: 800;
          color: var(--color-navy-dark);
          line-height: 1.25;
        }

        .info-detail-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .detail-icon-box {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          color: var(--color-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .detail-text-box {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
        }
        .detail-label {
          font-family: var(--font-body);
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #94a3b8;
        }
        .detail-value {
          font-family: var(--font-body);
          font-size: 13.5px;
          color: #334155;
          line-height: 1.45;
        }
        .phone-link {
          color: var(--color-primary);
          font-weight: 600;
          transition: color 0.15s ease;
        }
        .phone-link:hover {
          color: var(--color-accent-red);
        }
        .modal-mobile-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 4px;
        }
        .modal-mobile-pill {
          font-family: var(--font-body);
          font-size: 12px;
          font-weight: 600;
          color: var(--color-navy-dark);
          background: #ffffff;
          border: 1px solid #e2e8f0;
          padding: 4px 10px;
          border-radius: 6px;
          transition: all 0.15s ease;
        }
        .modal-mobile-pill:hover {
          background: #eff6ff;
          border-color: var(--color-primary);
          color: var(--color-primary);
        }
        .text-closed {
          color: #94a3b8;
          font-size: 12px;
        }

        /* Animations */
        @keyframes modalFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalSlideUp {
          from { opacity: 0; transform: scale(0.97) translateY(12px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        /* Mobile Switcher Bar (hidden above 768px) */
        .contact-mobile-nav {
          display: none;
        }

        /* Mobile responsiveness */
        @media (max-width: 768px) {
          .contact-modal-backdrop {
            padding: 12px 10px;
          }
          .contact-modal-dialog {
            height: auto;
            max-height: 90vh;
            max-height: 90dvh;
            border-radius: 20px;
          }
          .contact-modal-close-btn {
            width: 40px;
            height: 40px;
            top: 8px;
            right: 8px;
          }
          .contact-mobile-nav {
            display: flex;
            flex-direction: column;
            gap: 8px;
            padding: 14px 16px 12px;
            background: #ffffff;
            border-bottom: 1px solid #e2e8f0;
            flex-shrink: 0;
          }
          .contact-mobile-top {
            display: flex;
            align-items: center;
            min-height: 24px;
            padding-right: 40px;
          }
          .contact-mobile-top .contact-badge-pill {
            margin-bottom: 0;
          }
          .contact-mobile-tabs {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 4px;
            background: #f1f5f9;
            padding: 4px;
            border-radius: 12px;
          }
          .contact-mobile-tab {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            padding: 8px 6px;
            border-radius: 9px;
            border: none;
            background: transparent;
            font-family: var(--font-body);
            font-size: 12px;
            font-weight: 600;
            color: #475569;
            white-space: nowrap;
            cursor: pointer;
            transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
          }
          .contact-mobile-tab.active {
            background: var(--color-navy-dark);
            color: #ffffff;
            box-shadow: 0 2px 6px rgba(16, 40, 67, 0.22);
          }

          .contact-modal-scrollable {
            padding: 16px 16px calc(20px + env(safe-area-inset-bottom, 0px));
            -webkit-overflow-scrolling: touch;
          }
          .contact-modal-form-section {
            margin-bottom: 0;
          }
          .contact-modal-header {
            margin-bottom: 12px;
            padding-right: 0;
          }
          .contact-modal-header .contact-badge-pill {
            display: none;
          }
          .contact-modal-title {
            font-size: 20px;
            margin-bottom: 3px;
          }
          .contact-modal-subtitle {
            font-size: 13px;
            line-height: 1.4;
          }
          .contact-modal-form {
            gap: 10px;
          }
          .form-two-col-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }
          .form-field-group {
            min-width: 0;
            gap: 4px;
          }
          .form-field-group label {
            font-size: 12px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          /* 16px prevents iOS Safari from auto-zooming on input focus */
          .form-field-group input,
          .form-field-group select,
          .form-field-group textarea {
            font-size: 16px;
            min-height: 40px;
            padding: 8px 10px;
          }
          .form-field-group textarea {
            min-height: 62px;
          }
          .btn-modal-submit {
            width: 100%;
            justify-content: center;
            min-height: 46px;
            padding: 11px 20px;
          }

          .modal-section-divider {
            display: none;
          }
          .contact-modal-info-section {
            grid-template-columns: 1fr;
            gap: 0;
          }
          .contact-modal-dialog[data-mobile-tab="inquiry"] .contact-modal-info-section {
            display: none;
          }
          .contact-modal-dialog[data-mobile-tab="details"] .contact-modal-form-section,
          .contact-modal-dialog[data-mobile-tab="details"] .modal-map-col {
            display: none;
          }
          .contact-modal-dialog[data-mobile-tab="location"] .contact-modal-form-section,
          .contact-modal-dialog[data-mobile-tab="location"] .modal-details-col {
            display: none;
          }

          .modal-info-card {
            padding: 18px 16px;
            gap: 14px;
          }
          .modal-map-embed {
            min-height: 280px;
          }
          .modal-map-embed iframe {
            height: 280px;
          }
        }
        @media (max-width: 350px) {
          .form-two-col-grid {
            grid-template-columns: 1fr;
          }
          .contact-mobile-tab {
            font-size: 11px;
            gap: 4px;
            padding: 7px 4px;
          }
        }
      `}</style>
    </div>
  );
};
